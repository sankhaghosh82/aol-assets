window.fmS=window.fmS||function(s){var m=/^img\/fm\/([0-9a-f]+)\.svg$/.exec(s||'');return m&&window.UFM&&window.UFM[m[1]]?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(window.UFM[m[1]]):s;};
/* Power desk V2: checkpoint labs, Part 0 explainers and the in-depth reader.
   Every lab computes in the browser and shows its maths beside it. No storage APIs are used. */
(function () {
  'use strict';
  const W = window.W = window.W || {};
  const plot = o => window.DeskPlot(o);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  const f = (x, d = 0) => (x == null || !isFinite(x)) ? '–' : Number(x).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
  const cur = s => (x, d = 0) => (!isFinite(x) ? '–' : (x < 0 ? '−' + s : s) + f(Math.abs(x), d));
  const eur = cur('€'), usd = cur('$');
  const big = (x, c = eur) => !isFinite(x) ? '–' : Math.abs(x) >= 1e9 ? c(x / 1e9, 2) + 'bn' : Math.abs(x) >= 1e6 ? c(x / 1e6, 2) + 'm' : Math.abs(x) >= 1e4 ? c(x / 1e3, 0) + 'k' : c(x, 0);
  const pct = (x, d = 1) => f(100 * x, d) + '%';
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const C = () => ({ gold: css('--gold'), navy: css('--navy'), teal: css('--teal'), bad: css('--bad'), good: css('--good'), mid: css('--mid'), muted: css('--muted') });
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 1e9 + 0.5) / 1e9; }; }
  function gauss(r) { const u = r(), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

  /* one-off styles for the two-column lab layout (lab left, maths right; stacked on phones) */
  if (!document.getElementById('pw2css')) {
    const st = document.createElement('style'); st.id = 'pw2css';
    st.textContent = `#segbar{gap:1px;overflow:hidden}#segbar .seg{min-width:0}
.lab2{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:1rem;align-items:start}
@media (max-width:900px){.lab2{grid-template-columns:minmax(0,1fr)}}
.lab2-l>h3{display:flex;justify-content:space-between;gap:.5rem;flex-wrap:wrap}
.lab2-l svg.ch{width:100%;height:auto;display:block}
.lab2-m{border-left:3px solid var(--gold);padding:.2rem 0 .2rem .8rem;min-width:0}
.lab2-m h4{margin:.1rem 0 .4rem}
.lab2-m figure{margin:.5rem 0 .2rem;overflow-x:auto}
.lab2-m img{max-width:100%;height:auto;display:block}
.lab2-m .say{font-size:.8rem;color:var(--muted);margin:.15rem 0 .6rem}
.deep2 .exs{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:.7rem}
.deep2 .ex{border:1px solid var(--rule);border-radius:.5rem;padding:.6rem .75rem;background:var(--surface2);min-width:0}
.deep2 .ex ol{margin:.3rem 0 .3rem 1.1rem;padding:0}
.deep2 .wrong{border-left:4px solid var(--bad);padding:.4rem .8rem;background:var(--surface2);border-radius:.4rem}
.deep2 .memo{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:.8rem;align-items:center}
@media (max-width:640px){.deep2 .memo{grid-template-columns:minmax(0,1fr)}}
.deep2 figure{margin:.5rem 0}.deep2 figure img{max-width:100%;height:auto;display:block;border-radius:.4rem}
.deep2 .fm{overflow-x:auto;margin:.4rem 0}.deep2 .fm img{max-width:100%;height:auto}
.deep2 .der{margin:.2rem 0 .6rem 1.1rem;padding:0;font-size:.9rem}
.tblwrap{max-width:100%;overflow-x:auto}`;
    document.head.appendChild(st);
  }

  function mathAside(m) {
    if (!m || !m.length) return '';
    return `<aside class="lab2-m" aria-label="The maths"><h4>The maths beside the lab</h4>${m.map(x => `${x.n ? `<p class="small" style="margin:.4rem 0 0"><b>${esc(x.n)}</b></p>` : ''}<figure><img src="${esc(fmS(x.img))}" alt="${esc(x.say || x.n || 'Formula')}" loading="lazy"></figure>${x.say ? `<p class="say">Say it: ${esc(x.say)}</p>` : ''}`).join('')}</aside>`;
  }
  /* build(): same contract as the desk builder, with a maths column */
  function build(host, title, ctrls, note, m) {
    host.innerHTML = `<div class="lab2"><div class="lab2-l"></div>${mathAside(m)}</div>`;
    const box = host.querySelector('.lab2-l');
    box.innerHTML = `<h3><span>${esc(title)}</span><span class="tag ${note && note.ev ? 'ev' : 'il'}">${note && note.ev ? 'From the primer' : 'Illustrative'}</span></h3>${note && note.d ? `<p class="small muted">${note.d}</p>` : ''}
      <div class="ctrls">${ctrls.map(c => c.type === 'sel' ? `<div><label>${esc(c.l)}<select data-k="${c.k}">${c.o.map(o => `<option value="${esc(o[0])}" ${o[0] == c.v ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select></label></div>`
      : c.type === 'num' ? `<div><label>${esc(c.l)}<input type="number" data-k="${c.k}" value="${c.v}" step="${c.s || 'any'}"></label></div>`
      : `<div><label>${esc(c.l)}: <output data-o="${c.k}"></output><input type="range" data-k="${c.k}" min="${c.min}" max="${c.max}" step="${c.s}" value="${c.v}"></label></div>`).join('')}</div>
      <div class="out" data-out></div><div data-chart></div><div data-chart2></div><div class="verdict" data-v hidden></div>`;
    const get = () => { const o = {}; box.querySelectorAll('[data-k]').forEach(i => o[i.dataset.k] = i.tagName === 'SELECT' ? i.value : (isFinite(+i.value) ? +i.value : 0)); return o; };
    const fmtO = {}; ctrls.forEach(c => fmtO[c.k] = c.f || (v => f(v, (String(c.s).split('.')[1] || '').length)));
    return {
      get, on(fn) { const run = () => { const v = get(); box.querySelectorAll('[data-o]').forEach(o => o.textContent = fmtO[o.dataset.o](v[o.dataset.o])); fn(v); }; box.addEventListener('input', run); box.addEventListener('change', run); run(); },
      out(items) { box.querySelector('[data-out]').innerHTML = items.map(i => `<div><b class="${i[2] || ''}">${i[0]}</b><span>${esc(i[1])}</span></div>`).join(''); },
      chart(svg) { box.querySelector('[data-chart]').innerHTML = svg; },
      chart2(svg) { box.querySelector('[data-chart2]').innerHTML = svg; },
      verdict(t) { const e = box.querySelector('[data-v]'); e.hidden = !t; e.innerHTML = t || ''; }
    };
  }
  const H24 = [...Array(24).keys()];
  const solarShape = h => Math.max(0, Math.sin(Math.PI * (h + 0.5 - 6) / 12));
  const loadShape = h => .78 + .14 * Math.exp(-((h - 9) ** 2) / 6) + .22 * Math.exp(-((h - 18.5) ** 2) / 5) - .1 * Math.exp(-((h - 3.5) ** 2) / 6);

  /* ===================== LAB 1: MWh and notional with clock changes and leap years ===================== */
  const dow = (y, m, d) => new Date(Date.UTC(y, m - 1, d)).getUTCDay();          // 0 = Sunday
  const dim = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
  const lastSun = (y, m) => { const n = dim(y, m); return n - dow(y, m, n); };
  const nthDow = (y, m, wd, k) => { const first = dow(y, m, 1); return 1 + ((wd - first + 7) % 7) + 7 * (k - 1); };
  const leap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  function dstShift(mkt, y, m, d) {           // −1 on the short day, +1 on the long day, 0 otherwise
    if (mkt === 'us') { if (m === 3 && d === nthDow(y, 3, 0, 2)) return -1; if (m === 11 && d === nthDow(y, 11, 0, 1)) return 1; return 0; }
    if (mkt === 'jp') return 0;
    if (m === 3 && d === lastSun(y, 3)) return -1; if (m === 10 && d === lastSun(y, 10)) return 1; return 0;
  }
  function nercHol(y, m, d) {
    const obs = (mm, dd) => (dow(y, mm, dd) === 0 ? [mm, dd + 1] : [mm, dd]);
    const n = dim(y, 5), memorial = n - ((dow(y, 5, n) + 6) % 7);      // last Monday of May
    const H = [obs(1, 1), [5, memorial], obs(7, 4), [9, nthDow(y, 9, 1, 1)], [11, nthDow(y, 11, 4, 4)], obs(12, 25)];
    return H.some(h => h[0] === m && h[1] === d);
  }
  function hoursOf(mkt, block, y, m) {
    let H = 0, days = 0, shifts = [];
    const n = dim(y, m);
    for (let d = 1; d <= n; d++) {
      const wd = dow(y, m, d), sh = dstShift(mkt, y, m, d), wkend = wd === 0 || wd === 6;
      const hol = mkt === 'us' && nercHol(y, m, d);
      let h = 0;
      if (block === 'base') h = 24 + sh;
      else if (block === 'peak') h = (!wkend && !(mkt === 'us' && hol)) ? 12 : 0;          // European peak 08:00–20:00 Mon–Fri
      else if (block === '5x16') h = (!wkend && !hol) ? 16 : 0;                              // HE7–HE22 weekdays, NERC holidays off
      else if (block === '2x16') h = (wkend || hol) ? 16 : 0;
      else if (block === '7x8') h = 8 + sh;                                                // HE1–HE6 and HE23–HE24, where the clock change sits
      if (h) days++;
      if (sh && (block === 'base' || block === '7x8')) shifts.push(`${d} ${['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m]}: ${24 + sh}-hour day`);
      H += h;
    }
    return { H, days, shifts };
  }
  W.lab_notional = (h, p) => {
    const MON = [[0, 'Whole calendar year'], ...['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((x, i) => [i + 1, x])];
    const u = build(h, 'MWh and notional calculator: clock changes and leap years', [
      { k: 'mkt', l: 'Market and clock rules', type: 'sel', v: 'eu', o: [['eu', 'Germany / EU (CET, clocks change last Sundays of March and October)'], ['gb', 'Great Britain (UK time, same Sundays)'], ['us', 'PJM / ERCOT (US Eastern or Central, second Sunday March, first Sunday November)'], ['jp', 'Japan (no clock change)']] },
      { k: 'blk', l: 'Block', type: 'sel', v: 'base', o: [['base', 'Baseload (all hours)'], ['peak', 'European peak (08:00–20:00, Mon–Fri)'], ['5x16', 'US 5x16 on-peak (HE7–HE22, NERC holidays off)'], ['2x16', 'US 2x16 (weekends and NERC holidays)'], ['7x8', 'US 7x8 off-peak nights']] },
      { k: 'y', l: 'Year', type: 'sel', v: 2027, o: [2025, 2026, 2027, 2028, 2029, 2030].map(x => [x, String(x) + (leap(x) ? ' (leap year)' : '')]) },
      { k: 'm', l: 'Delivery period', type: 'sel', v: 3, o: MON },
      { k: 'mw', l: 'Contract size, MW', min: 1, max: 500, s: 1, v: 10 },
      { k: 'px', l: 'Price per MWh', min: -50, max: 600, s: 0.05, v: 145.25 }],
      { ev: true, d: 'Defaults: a 10 MW German baseload March 2027 at the primer’s Cal-27 level of €145.25. March has 743 hours in Europe because one hour vanishes when clocks go forward; October has 745. A leap year adds 24 hours to February.' }, p.m);
    u.on(v => {
      const y = +v.y, m = +v.m, months = m ? [m] : [...Array(12).keys()].map(i => i + 1);
      let H = 0, days = 0, shifts = [];
      months.forEach(mm => { const r = hoursOf(v.mkt === 'gb' ? 'eu' : v.mkt, v.blk, y, mm); H += r.H; days += r.days; shifts = shifts.concat(r.shifts); });
      const naive = months.reduce((a, mm) => a + dim(y, mm), 0) * (v.blk === 'base' ? 24 : 0);
      const mwh = v.mw * H, not = mwh * v.px, c = v.mkt === 'us' ? usd : v.mkt === 'gb' ? cur('£') : v.mkt === 'jp' ? cur('¥') : eur;
      u.out([[f(H), 'delivery hours'], [f(days), 'delivery days'], [f(mwh), 'MWh'], [big(not, c), 'notional'], [v.blk === 'base' ? f(H - naive) : '–', 'hours against the naive 24 × days'], [f(v.mw * 1), 'MWh per delivery hour']]);
      const col = C(), per = months.map(mm => [mm, hoursOf(v.mkt === 'gb' ? 'eu' : v.mkt, v.blk, y, mm).H]);
      u.chart(plot({ series: [], bars: per.map(q => [q[0], q[1], (y % 4 === 0 && q[0] === 2) || (q[0] === 3 || q[0] === 10 || q[0] === 11) ? col.gold : col.navy, 10]), xr: [0.5, 12.5], yr: [0, Math.max(...per.map(q => q[1])) * 1.15 + 1], xl: 'Month', yl: 'Hours in block', xt: 12, alt: 'Hours per month in the chosen block', h: 220 }));
      u.verdict((shifts.length ? 'Clock-change days in this period: ' + shifts.join('; ') + '. ' : 'No clock-change day falls inside this block. ') + (leap(y) && months.includes(2) ? `${y} is a leap year, so February has 29 days (${v.blk === 'base' ? 696 : 'one extra day of'} hours). ` : '') + `MWh = ${f(v.mw)} MW × ${f(H)} h = <b>${f(mwh)} MWh</b>; notional = ${f(mwh)} × ${f(v.px, 2)} = <b>${big(not, c)}</b>.`);
    });
  };

  /* ===================== LAB 2: merit-order stack price forecaster ===================== */
  W.lab_merit = (h, p) => {
    const u = build(h, 'Merit-order stack price forecaster', [
      { k: 'ttf', l: 'Gas (TTF), € per MWh thermal', min: 10, max: 200, s: 0.1, v: 69.9 },
      { k: 'api2', l: 'Coal (API2), $ per tonne', min: 50, max: 400, s: 0.1, v: 133.2 },
      { k: 'fx', l: 'Euro-dollar', min: 0.9, max: 1.3, s: 0.01, v: 1.05 },
      { k: 'eua', l: 'Carbon (EUA), € per tonne', min: 0, max: 200, s: 0.01, v: 79.99 },
      { k: 'd', l: 'Demand, GW', min: 40, max: 85, s: 0.5, v: 68 },
      { k: 'w', l: 'Wind output, GW', min: 0, max: 60, s: 0.5, v: 5.5 },
      { k: 's', l: 'Solar output, GW', min: 0, max: 45, s: 0.5, v: 1.5 },
      { k: 'imp', l: 'Net imports, GW', min: -10, max: 15, s: 0.5, v: 6 }],
      { ev: true, d: 'Defaults are the primer’s December 2026 readings: TTF €69.90, API2 $133.20, EUA €79.99 and a Dunkelflaute evening with 5.5 GW of wind. The fleet is a stylised German one. Each plant’s short-run marginal cost (SRMC) is fuel divided by efficiency plus carbon plus variable operation and maintenance.' }, p.m);
    u.on(v => {
      const coalTh = v.api2 / v.fx / 25.12 * 3.6;      // €/MWh thermal (25.12 GJ/t)
      const P = [
        ['Run-of-river, biomass and must-run', 9, () => 5, 0],
        ['Lignite (38%)', 15, () => 5.4 / 0.38 + 0.364 / 0.38 * v.eua + 4, 0.364 / 0.38],
        ['Hard coal (40%)', 6, () => coalTh / 0.40 + 0.341 / 0.40 * v.eua + 4, 0.341 / 0.40],
        ['Hard coal (36%)', 5, () => coalTh / 0.36 + 0.341 / 0.36 * v.eua + 4, 0.341 / 0.36],
        ['CCGT (58%)', 10, () => v.ttf / 0.58 + 0.202 / 0.58 * v.eua + 3, 0.202 / 0.58],
        ['CCGT (52%)', 10, () => v.ttf / 0.52 + 0.202 / 0.52 * v.eua + 3, 0.202 / 0.52],
        ['Older gas steam (42%)', 5, () => v.ttf / 0.42 + 0.202 / 0.42 * v.eua + 4, 0.202 / 0.42],
        ['Open-cycle gas turbine (36%)', 6, () => v.ttf / 0.36 + 0.202 / 0.36 * v.eua + 6, 0.202 / 0.36],
        ['Oil and reserve plant (33%)', 3, () => 90 / 0.33 + 0.267 / 0.33 * v.eua + 8, 0.267 / 0.33]
      ].map(q => ({ n: q[0], cap: q[1], c: q[2](), ef: q[3] })).sort((a, b) => a.c - b.c);
      const R = v.d - v.w - v.s - v.imp;      // residual demand on the thermal fleet
      let cum = 0, marg = null, pts = [[0, 0]];
      for (const q of P) { pts.push([cum, q.c]); cum += q.cap; pts.push([cum, q.c]); if (!marg && cum >= R) marg = q; }
      const total = cum, short = R > total, px = R <= 0 ? 0 : short ? 4000 : marg.c;
      const col = C();
      u.out([[f(R, 1) + ' GW', 'residual demand (demand − wind − solar − imports)'], [R <= 0 ? '€0 or below' : short ? 'Scarcity' : eur(px, 2), 'clearing price per MWh'], [R <= 0 ? 'renewables' : short ? 'none: demand response and the price cap' : marg.n, 'marginal plant'], [eur(coalTh, 2), 'coal per MWh thermal'], [eur(v.ttf / 0.55 + 0.202 / 0.55 * v.eua, 2), 'SRMC of a 55% CCGT before O&M'], [eur((v.ttf / 0.55 - coalTh / 0.40) / (0.341 / 0.40 - 0.202 / 0.55), 0), 'carbon price that switches coal and gas']]);
      u.chart(plot({ series: [{ pts, c: col.navy, wd: 2.5, l: 'Supply stack' }], vlines: [[Math.max(0, Math.min(R, total)), 'residual demand ' + f(R, 1) + ' GW', col.bad]], hlines: R > 0 && !short ? [[px, 'price ' + eur(px, 0), col.gold]] : [], xr: [0, total + 2], yr: [0, Math.max(320, P[P.length - 1].c * 1.1)], xl: 'Cumulative capacity, GW', yl: '€ per MWh', legend: true, alt: 'Merit-order stack with residual demand', h: 260 }));
      u.verdict(R <= 0 ? 'Wind, solar and imports cover all demand: the price falls towards zero or below.' : short ? `Residual demand exceeds the thermal fleet by ${f(R - total, 1)} GW: the price is set by scarcity (here capped at €4,000 for illustration).` : `The ${esc(marg.n)} plant is marginal: price = fuel / efficiency + emission factor × carbon + O&M = <b>${eur(px, 2)}</b>. Every GW of wind that returns moves the vertical line left along the stack.`);
    });
  };

  /* ===================== LAB 3: 24-hour battery dispatch optimiser (exact dynamic programme) ===================== */
  const PRICES = {
    de3dec: { n: 'Germany, 3 Dec 2026: Dunkelflaute day (shape illustrative, scaled to the €558.05 average)', c: eur, p: (() => { const s = H24.map(h => 0.55 + 0.35 * Math.exp(-((h - 8.5) ** 2) / 3) + 0.9 * Math.exp(-((h - 17.5) ** 2) / 3.5) + 0.12 * Math.sin(h / 3)); const m = s.reduce((a, b) => a + b) / 24; return s.map(x => x / m * 558.05); })() },
    spring: { n: 'Sunny spring Sunday: negative midday prices (illustrative)', c: eur, p: H24.map(h => 95 * loadShape(h) - 140 * solarShape(h) + 10) },
    ercot: { n: 'ERCOT summer: evening ramp spike (illustrative)', c: usd, p: H24.map(h => 28 + 18 * loadShape(h) - 25 * solarShape(h) + 900 * Math.exp(-((h - 19.5) ** 2) / 0.9)) }
  };
  function bessDP(pr, P, E, rte, deg, s0) {
    const N = 48, dE = E / N, ec = Math.sqrt(rte), ed = Math.sqrt(rte), maxStep = Math.max(1, Math.floor(P / dE + 1e-9));
    const T = pr.length, V = Array.from({ length: T + 1 }, () => new Float64Array(N + 1).fill(-1e18)), A = Array.from({ length: T }, () => new Int16Array(N + 1));
    const i0 = Math.round(s0 * N);
    V[T][i0] = 0;      // end where we started, so the day is self-contained
    for (let t = T - 1; t >= 0; t--) for (let i = 0; i <= N; i++) {
      let best = -1e18, arg = 0;
      for (let k = -maxStep; k <= maxStep; k++) {
        const j = i + k; if (j < 0 || j > N || V[t + 1][j] < -1e17) continue;
        const de = k * dE, grid = de > 0 ? -de / ec : -de * ed;      // grid > 0 means energy sold
        const cash = grid * pr[t] - deg * Math.abs(de);
        if (cash + V[t + 1][j] > best) { best = cash + V[t + 1][j]; arg = j; }
      }
      V[t][i] = best; A[t][i] = arg;
    }
    const soc = [i0], act = []; let i = i0, thr = 0;
    for (let t = 0; t < T; t++) { const j = A[t][i], de = (j - i) * dE; act.push(de > 0 ? -de / ec : -de * ed); thr += Math.abs(de); soc.push(j); i = j; }
    return { profit: V[0][i0], soc: soc.map(x => x * dE), grid: act, cycles: thr / 2 / E };
  }
  W.lab_bess = (h, p) => {
    const u = build(h, '24-hour battery dispatch optimiser', [
      { k: 'day', l: 'Price day', type: 'sel', v: 'de3dec', o: Object.keys(PRICES).map(k => [k, PRICES[k].n]) },
      { k: 'P', l: 'Power, MW', min: 10, max: 200, s: 5, v: 100 },
      { k: 'dur', l: 'Duration, hours', min: 1, max: 8, s: 0.5, v: 2 },
      { k: 'rte', l: 'Round-trip efficiency', min: 0.6, max: 0.95, s: 0.01, v: 0.88, f: v => pct(v, 0) },
      { k: 'deg', l: 'Degradation cost per MWh moved', min: 0, max: 40, s: 1, v: 8 },
      { k: 's0', l: 'Starting and ending charge', min: 0, max: 1, s: 0.05, v: 0.5, f: v => pct(v, 0) }],
      { d: 'The optimiser is an exact dynamic programme over 49 charge levels; it gives the same answer as the linear programme beside it at this resolution. Charging loses √(round-trip efficiency) on the way in and the same on the way out.' }, p.m);
    u.on(v => {
      const D = PRICES[v.day], E = v.P * v.dur, r = bessDP(D.p, v.P, E, v.rte, v.deg, v.s0), col = C();
      const spread = Math.max(...D.p) - Math.min(...D.p);
      u.out([[big(r.profit, D.c), 'optimal margin for the day'], [f(r.cycles, 2), 'full cycles'], [big(r.profit / (v.P), D.c), 'per MW of power'], [D.c(spread, 0), 'max − min price spread'], [f(E), 'MWh energy capacity'], [D.c(Math.max(...D.p) * v.rte - Math.min(...D.p), 0), 'best single-cycle margin per MWh']]);
      const ymax = Math.max(...D.p), ymin = Math.min(0, ...D.p);
      u.chart(plot({ series: [{ pts: D.p.map((x, i) => [i + 0.5, x]), c: col.navy, l: 'Price' }], bars: r.grid.map((g, i) => [i + 0.5, g / v.P * (ymax - ymin) * 0.45, g > 0 ? col.good : col.bad, 7]), xr: [0, 24], xl: 'Hour (bars: green sells, red charges, scaled)', yl: 'Price per MWh', legend: true, alt: 'Prices and battery dispatch', h: 240 }));
      u.chart2(plot({ series: [{ pts: r.soc.map((x, i) => [i, x]), c: col.teal, wd: 2.5, l: 'Stored energy, MWh' }], xr: [0, 24], yr: [0, E * 1.05], xl: 'Hour', yl: 'MWh stored', legend: true, alt: 'State of charge through the day', h: 180 }));
      u.verdict(r.profit > 0 ? `The battery charges in the cheapest hours and sells in the dearest, making <b>${big(r.profit, D.c)}</b> after ${f(100 - 100 * v.rte)}% round-trip losses and wear. It only cycles when the price ratio beats the efficiency: sell price × η must exceed buy price plus wear.` : 'No pair of hours is far enough apart to beat the losses and wear: the optimiser stays idle.');
    });
  };

  /* ===================== LAB 4: FTR congestion valuation on a three-bus network ===================== */
  W.lab_ftr = (h, p) => {
    const u = build(h, 'FTR congestion valuation: three buses, one tight line', [
      { k: 'c1', l: 'Cheap generator at bus 1, $ per MWh', min: 10, max: 60, s: 1, v: 25 },
      { k: 'c2', l: 'Dear generator at bus 2, $ per MWh', min: 30, max: 150, s: 1, v: 60 },
      { k: 'F', l: 'Limit on line 1–3, MW', min: 100, max: 600, s: 10, v: 300 },
      { k: 'L', l: 'Average load at bus 3, MW', min: 100, max: 800, s: 10, v: 520 },
      { k: 'sd', l: 'Hour-to-hour load variation (standard deviation), MW', min: 0, max: 200, s: 5, v: 80 },
      { k: 'q', l: 'FTR size, bus 1 to bus 3, MW', min: 10, max: 300, s: 10, v: 100 },
      { k: 'ap', l: 'Auction price paid, $ per MWh', min: 0, max: 80, s: 0.5, v: 18 },
      { k: 'kind', l: 'Instrument', type: 'sel', v: 'obl', o: [['obl', 'FTR obligation (can pay or receive)'], ['opt', 'FTR option (never negative)']] }],
      { d: 'All three lines have equal reactance, so power from bus 1 to bus 3 splits two-thirds on the direct line and one-third through bus 2. When line 1–3 binds, the price at bus 3 is 2 × c₂ − c₁: higher than either generator’s cost. The FTR pays the price difference between sink and source.' }, p.m);
    function clear(c1, c2, F, L) {
      L = Math.max(0, Math.min(L, 2.95 * F));
      if (L <= 1.5 * F) return { g1: L, g2: 0, l1: c1, l2: c1, l3: c1, mu: 0, flow13: 2 / 3 * L };
      const g1 = Math.max(0, 3 * F - L), g2 = L - g1;
      return { g1, g2, l1: c1, l2: c2, l3: 2 * c2 - c1, mu: 3 * (c2 - c1), flow13: F };
    }
    u.on(v => {
      const now = clear(v.c1, v.c2, v.F, v.L), r = rng(7), hours = 744, col = C();
      let sum = 0, sumO = 0, bound = 0; const hist = [];
      for (let t = 0; t < hours; t++) { const L = v.L * (0.85 + 0.3 * loadShape(t % 24) - 0.27) + v.sd * gauss(r); const c = clear(v.c1, v.c2, v.F, L); const d = c.l3 - c.l1; sum += d; sumO += Math.max(d, 0); if (d > 0) bound++; if (t < 168) hist.push([t, d]); }
      const avg = (v.kind === 'obl' ? sum : sumO) / hours, val = v.q * hours * (avg - v.ap);
      u.out([['$' + f(now.l1, 2), 'price at bus 1 (source)'], ['$' + f(now.l2, 2), 'price at bus 2'], ['$' + f(now.l3, 2), 'price at bus 3 (sink)'], [f(now.flow13, 0) + ' MW', 'flow on line 1–3'], ['$' + f(avg, 2), 'average congestion payout per MWh over a 744-hour month'], [usd(val), 'FTR month P&L after the auction price'], [pct(bound / hours, 0), 'share of hours the line binds'], ['$' + f(now.mu, 2), 'shadow price of line 1–3']]);
      u.chart(plot({ series: [{ pts: hist, c: col.navy, l: 'Bus 3 − bus 1 price, first week' }], hlines: [[v.ap, 'auction price', col.gold]], xr: [0, 168], xl: 'Hour of the month', yl: '$ per MWh', legend: true, alt: 'Hourly congestion spread', h: 220 }));
      u.verdict(`Right now the line ${now.mu > 0 ? 'binds' : 'is slack'}. ${now.mu > 0 ? `Bus 3 pays ${'$' + f(now.l3, 2)}, because the last MW at bus 3 must come one-third from bus 1 and two-thirds from bus 2 at the margin.` : 'All buses share the cheap price.'} Expected value of the ${v.kind === 'obl' ? 'obligation' : 'option'} = Q × hours × (E[λ₃ − λ₁] − auction price) = <b>${usd(val)}</b>.`);
    });
  };

  /* ===================== LAB 5: PPA capture rate and cannibalisation ===================== */
  function captureModel(share, flex, base, wshare) {
    // 12 months × 3 weather types (windy and dull, average, still and sunny) × 24 hours
    const days = [];
    for (let m = 0; m < 12; m++) {
      const seasL = 1 + 0.12 * Math.cos(2 * Math.PI * (m + 0.5) / 12), seasS = 1 - 0.45 * Math.cos(2 * Math.PI * (m + 0.5) / 12), seasW = 1 + 0.35 * Math.cos(2 * Math.PI * (m + 0.5) / 12);
      for (let wx = 0; wx < 3; wx++) for (let hh = 0; hh < 24; hh++) days.push({ L: loadShape(hh) * seasL, s: solarShape(hh) * seasS * [0.45, 1, 1.4][wx], w: seasW * [1.6, 0.9, 0.5][wx] });
    }
    const avg = k => days.reduce((a, d) => a + d[k], 0) / days.length, Lbar = avg('L'), sbar = avg('s'), wbar = avg('w');
    const R = days.map(d => d.L - share * Lbar * d.s / sbar - wshare * Lbar * d.w / wbar);
    const Rm = R.reduce((a, b) => a + b) / R.length;
    const Re = R.map(x => x + flex * (Rm - x));
    const pr = Re.map(x => x <= 0 ? Math.max(-20, 60 * x) : base * (0.2 + 0.8 * Math.pow(Math.min(x, 1.5) / 0.7, 1.4)));
    const pm = pr.reduce((a, b) => a + b) / pr.length, ssum = days.reduce((a, d) => a + d.s, 0), cap = days.reduce((a, d, i) => a + d.s * pr[i], 0) / ssum;
    return { pm, cap, rate: cap / pm, neg: pr.filter(x => x < 0).length / pr.length };
  }
  W.lab_ppa = (h, p) => {
    const u = build(h, 'PPA capture-rate valuation', [
      { k: 'sh', l: 'Solar share of annual demand', min: 0, max: 0.45, s: 0.01, v: 0.15, f: v => pct(v, 0) },
      { k: 'wsh', l: 'Wind share of annual demand', min: 0, max: 0.5, s: 0.01, v: 0.3, f: v => pct(v, 0) },
      { k: 'fx', l: 'Flexibility (storage, interconnectors, demand response)', min: 0, max: 0.9, s: 0.05, v: 0.5, f: v => pct(v, 0) },
      { k: 'b', l: 'Price scale, € per MWh', min: 40, max: 300, s: 1, v: 140 },
      { k: 'K', l: 'PPA strike, € per MWh', min: 20, max: 150, s: 0.5, v: 60 },
      { k: 'mw', l: 'Solar farm, MW', min: 10, max: 500, s: 10, v: 100 },
      { k: 'cf', l: 'Capacity factor', min: 0.08, max: 0.3, s: 0.005, v: 0.11, f: v => pct(v, 1) }],
      { d: 'A stylised year of 36 representative days (12 months, each with a windy, an average and a still, sunny day). Solar output is subtracted from demand; the residual sets the price on a convex stack; flexibility pulls the residual towards its average. The capture rate is the output-weighted price divided by the time-weighted (baseload) price.' }, p.m);
    u.on(v => {
      const r = captureModel(v.sh, v.fx, v.b, v.wsh), col = C(), mwh = v.mw * 8760 * v.cf;
      const curve = []; for (let s = 0; s <= 0.4501; s += 0.025) curve.push([100 * s, 100 * captureModel(s, v.fx, v.b, v.wsh).rate]);
      const pap = (r.cap - v.K) * mwh;
      u.out([[pct(r.rate, 1), 'solar capture rate'], [eur(r.pm, 2), 'baseload (time-weighted) price'], [eur(r.cap, 2), 'solar capture price'], [pct(r.neg, 1), 'share of hours at negative prices'], [f(mwh), 'MWh a year'], [big(pap), 'offtaker’s annual P&L on a pay-as-produced PPA (capture − strike)'], [big((r.pm - v.K) * mwh), 'same volume valued at baseload (the cannibalisation trap)']]);
      u.chart(plot({ series: [{ pts: curve, c: col.navy, wd: 2.5, l: 'Capture rate vs solar share' }], dots: [[100 * v.sh, 100 * r.rate, col.gold, 5, pct(r.rate, 0)]], xr: [0, 45], yr: [0, 115], xl: 'Solar share of demand, %', yl: 'Capture rate, %', legend: true, alt: 'Cannibalisation curve', h: 230 }));
      u.verdict(`At a ${pct(v.sh, 0)} solar share the farm captures <b>${pct(r.rate, 0)}</b> of the baseload price. Valuing the PPA at baseload would overstate it by ${big((r.pm - r.cap) * mwh)} a year. More flexibility flattens the curve; more solar steepens it.`);
    });
  };

  /* ===================== LAB 6: mean reversion plus jumps ===================== */
  W.lab_ou = (h, p) => {
    const u = build(h, 'Mean reversion plus jumps simulator', [
      { k: 'x0', l: 'Starting price, € per MWh', min: 20, max: 600, s: 1, v: 200 },
      { k: 'th', l: 'Long-run level θ, € per MWh', min: 20, max: 300, s: 1, v: 145 },
      { k: 'k', l: 'Speed of reversion κ, per year', min: 1, max: 200, s: 1, v: 60 },
      { k: 'sg', l: 'Volatility σ, € per MWh per √year', min: 20, max: 800, s: 10, v: 250 },
      { k: 'lam', l: 'Jump frequency λ, per year', min: 0, max: 30, s: 0.5, v: 6 },
      { k: 'mj', l: 'Mean jump size, € per MWh', min: 0, max: 600, s: 10, v: 180 },
      { k: 'seed', l: 'Random seed', min: 1, max: 50, s: 1, v: 3 }],
      { d: 'Daily steps over one year, 2,000 paths. Between jumps the price is pulled back towards θ at speed κ; jumps arrive at rate λ with exponential sizes and decay at the same speed. Defaults start near the 14 December German day-ahead price and revert to the Cal-27 level.' }, p.m);
    u.on(v => {
      const r = rng(v.seed * 97 + 1), dt = 1 / 365, n = 365, M = 2000, e = Math.exp(-v.k * dt), sd = v.sg * Math.sqrt((1 - e * e) / (2 * v.k)), col = C();
      const show = [], ends = [], maxs = []; let jumps = 0;
      for (let m = 0; m < M; m++) {
        let x = v.x0, mx = x; const path = m < 5 ? [[0, x]] : null;
        for (let t = 1; t <= n; t++) {
          x = v.th + (x - v.th) * e + sd * gauss(r);
          if (r() < v.lam * dt) { x += -v.mj * Math.log(r()); jumps++; }
          if (x > mx) mx = x; if (path) path.push([t, x]);
        }
        ends.push(x); maxs.push(mx); if (path) show.push(path);
      }
      ends.sort((a, b) => a - b); maxs.sort((a, b) => a - b);
      const q = (a, z) => a[Math.min(a.length - 1, Math.floor(z * a.length))], mean = ends.reduce((a, b) => a + b) / M;
      const theo = v.th + v.lam * v.mj / v.k;
      u.out([[f(Math.log(2) / v.k * 365, 1) + ' days', 'half-life of a shock, ln 2 / κ'], [eur(v.sg / Math.sqrt(2 * v.k), 1), 'stationary standard deviation σ / √(2κ)'], [eur(theo, 1), 'long-run mean with jumps θ + λ·E[J]/κ'], [eur(mean, 1), 'simulated mean at one year'], [eur(q(ends, 0.05), 0) + ' to ' + eur(q(ends, 0.95), 0), '90% range at one year'], [eur(q(maxs, 0.99), 0), '99th percentile of the year’s peak'], [f(jumps / M, 1), 'jumps per path']]);
      const pal = [col.navy, col.teal, col.gold, col.bad, col.mid];
      u.chart(plot({ series: show.map((pp, i) => ({ pts: pp, c: pal[i], wd: 1.3 })), hlines: [[v.th, 'θ', col.muted]], xr: [0, 365], xl: 'Day', yl: '€ per MWh', alt: 'Five simulated price paths', h: 240 }));
      u.verdict(`Shocks halve in ${f(Math.log(2) / v.k * 365, 1)} days, so a spike today says little about next month. Jumps raise the mean by λ·E[J]/κ = ${eur(v.lam * v.mj / v.k, 1)} and fatten the right tail: the 99th-percentile annual peak is ${eur(q(maxs, 0.99), 0)}.`);
    });
  };

  /* ===================== LAB 7: tolling engine by least-squares Monte Carlo ===================== */
  function solve3(A, b) {      // 3×3 normal equations by Gaussian elimination
    const M = A.map((r, i) => [...r, b[i]]);
    for (let i = 0; i < 3; i++) { let p = i; for (let j = i + 1; j < 3; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j; [M[i], M[p]] = [M[p], M[i]]; const d = M[i][i] || 1e-12; for (let j = i; j < 4; j++) M[i][j] /= d; for (let k = 0; k < 3; k++) if (k !== i) { const fct = M[k][i]; for (let j = i; j < 4; j++) M[k][j] -= fct * M[i][j]; } }
    return M.map(r => r[3]);
  }
  W.lab_toll = (h, p) => {
    const u = build(h, 'Tolling engine by least-squares Monte Carlo (start-up cost and ramp)', [
      { k: 'pw', l: 'Power forward, € per MWh', min: 40, max: 300, s: 0.5, v: 145.25 },
      { k: 'gas', l: 'Gas forward, € per MWh thermal', min: 10, max: 150, s: 0.1, v: 69.9 },
      { k: 'eua', l: 'Carbon, € per tonne', min: 0, max: 200, s: 0.5, v: 79.99 },
      { k: 'eta', l: 'Efficiency', min: 0.4, max: 0.62, s: 0.005, v: 0.55, f: v => pct(v, 1) },
      { k: 'cap', l: 'Capacity, MW', min: 100, max: 900, s: 10, v: 400 },
      { k: 'K', l: 'Start-up cost, €', min: 0, max: 300000, s: 5000, v: 60000 },
      { k: 'ramp', l: 'Output on a start day (ramp), share of full', min: 0.3, max: 1, s: 0.05, v: 0.7, f: v => pct(v, 0) },
      { k: 'sg', l: 'Daily spread volatility, € per MWh', min: 2, max: 80, s: 1, v: 25 },
      { k: 'kap', l: 'Spread reversion speed, per day', min: 0.02, max: 1, s: 0.01, v: 0.15 },
      { k: 'D', l: 'Days in the toll', min: 10, max: 90, s: 1, v: 31 }],
      { d: 'Daily clean spark spread s = power − gas/η − carbon × 0.202/η − €3 follows a mean-reverting process around today’s forward spread. Each day the plant is on or off; starting costs K and the first day only reaches the ramp share. The continuation value of each state is regressed on 1, s and s² (Longstaff and Schwartz), working backwards from the last day.' }, p.m);
    u.on(v => {
      const s0 = v.pw - v.gas / v.eta - 0.202 / v.eta * v.eua - 3, M = 1200, D = v.D, r = rng(11), e = Math.exp(-v.kap), col = C();
      const S = Array.from({ length: M }, () => { const a = new Float64Array(D); let x = s0; for (let t = 0; t < D; t++) { x = s0 + (x - s0) * e + v.sg * gauss(r); a[t] = x; } return a; });
      const E24 = v.cap * 24;
      const cash = (s, prev, on) => on ? (prev ? E24 * s : E24 * s * v.ramp - v.K) : 0;
      // value arrays V[state][path] for t+1; beta[t][state] regression coefficients of continuation
      let Vn = [new Float64Array(M), new Float64Array(M)]; const B = [];
      for (let t = D - 1; t >= 0; t--) {
        const coef = [0, 1].map(st => { if (t === D - 1) return [0, 0, 0]; const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], b = [0, 0, 0]; for (let m = 0; m < M; m++) { const x = S[m][t] / 50, ph = [1, x, x * x]; for (let i = 0; i < 3; i++) { b[i] += ph[i] * Vn[st][m]; for (let j = 0; j < 3; j++) A[i][j] += ph[i] * ph[j]; } } return solve3(A, b); });
        B[t] = coef;
        const cont = (st, s) => { const x = s / 50, c = coef[st]; return c[0] + c[1] * x + c[2] * x * x; };
        const Vc = [new Float64Array(M), new Float64Array(M)];
        for (let m = 0; m < M; m++) for (let prev = 0; prev < 2; prev++) {
          const s = S[m][t];
          const dOn = cash(s, prev, 1) + cont(1, s), dOff = cash(s, prev, 0) + cont(0, s);
          Vc[prev][m] = dOn >= dOff ? cash(s, prev, 1) + Vn[1][m] : cash(s, prev, 0) + Vn[0][m];      // realised cash along the chosen policy
        }
        Vn = Vc;
      }
      const lsmc = Vn[0].reduce((a, b) => a + b) / M;
      // fresh paths to test the policy out of sample
      const r2 = rng(29); let oos = 0, starts = 0, onDays = 0;
      for (let m = 0; m < 600; m++) { let x = s0, prev = 0, tot = 0; for (let t = 0; t < D; t++) { x = s0 + (x - s0) * e + v.sg * gauss(r2); const c = B[t]; const cont = st => c[st][0] + c[st][1] * x / 50 + c[st][2] * (x / 50) ** 2; const on = cash(x, prev, 1) + cont(1) >= cash(x, prev, 0) + cont(0) ? 1 : 0; tot += cash(x, prev, on); if (on && !prev) starts++; onDays += on; prev = on; } oos += tot; }
      oos /= 600;
      const intrinsic = s0 > 0 ? Math.max(0, E24 * s0 * (D - 1 + v.ramp) - v.K) : 0;
      let strip = 0; for (let m = 0; m < M; m++) for (let t = 0; t < D; t++) strip += Math.max(S[m][t], 0); strip = strip / M * E24;
      u.out([[eur(s0, 2), 'forward clean spark spread per MWh'], [big(intrinsic), 'intrinsic value (run every day if the forward spread is positive)'], [big(lsmc), 'least-squares Monte Carlo value'], [big(oos), 'same policy on 600 fresh paths'], [big(lsmc - intrinsic), 'extrinsic (option) value'], [big(strip), 'daily spread-option strip (no start costs, an upper bound)'], [f(starts / 600, 1), 'starts per path'], [pct(onDays / 600 / D, 0), 'share of days running']]);
      const ex = S[0], pol = []; let prev = 0; for (let t = 0; t < D; t++) { const x = ex[t], c = B[t]; const cont = st => c[st][0] + c[st][1] * x / 50 + c[st][2] * (x / 50) ** 2; const on = cash(x, prev, 1) + cont(1) >= cash(x, prev, 0) + cont(0) ? 1 : 0; pol.push([t + 0.5, on]); prev = on; }
      u.chart(plot({ series: [{ pts: [...ex].map((x, t) => [t + 0.5, x]), c: col.navy, l: 'One simulated spread path' }], bars: pol.map(q => [q[0], q[1] ? Math.max(...ex) * 0.15 : 0, col.good, 4]), hlines: [[0, 'zero spread', col.muted]], xr: [0, D], xl: 'Day (green bars: plant running)', yl: '€ per MWh', legend: true, alt: 'Spread path and dispatch', h: 230 }));
      u.verdict(`The toll is worth <b>${big(lsmc)}</b>, of which ${big(lsmc - intrinsic)} is option value from being able to switch off on bad days. Start-up costs and ramping push the value below the simple strip of ${big(strip)}: the plant waits for a spread that pays back the start.`);
    });
  };

  /* ===================== LAB 8: intraday weather-delta strategy with a Winter Storm Uri stress ===================== */
  W.lab_weather = (h, p) => {
    const u = build(h, 'Intraday weather-delta strategy with a Winter Storm Uri stress', [
      { k: 'beta', l: 'Load sensitivity, GW per heating degree-day', min: 0.2, max: 2.5, s: 0.05, v: 1.1 },
      { k: 'slope', l: 'Stack slope, $ per MWh per GW', min: 0.5, max: 15, s: 0.5, v: 3 },
      { k: 'skill', l: 'Forecast skill (correlation of revision with outcome)', min: 0, max: 0.95, s: 0.05, v: 0.6 },
      { k: 'pos', l: 'Position per °C-day of revision, MW', min: 0, max: 200, s: 5, v: 50 },
      { k: 'cost', l: 'Trading cost, $ per MWh', min: 0, max: 5, s: 0.1, v: 0.8 },
      { k: 'L0', l: 'Stress: retail book normal load, MW', min: 100, max: 3000, s: 50, v: 1000 },
      { k: 'H', l: 'Stress: fixed-price hedge, MW', min: 0, max: 3000, s: 50, v: 1100 },
      { k: 'up', l: 'Stress: load rise in the freeze', min: 0, max: 1, s: 0.05, v: 0.4, f: v => pct(v, 0) },
      { k: 'hrs', l: 'Stress: hours at the price cap', min: 0, max: 120, s: 1, v: 32 },
      { k: 'cap', l: 'Stress: price cap, $ per MWh', min: 1000, max: 10000, s: 500, v: 9000 }],
      { ev: true, d: 'Strategy: when the weather forecast is revised colder, buy for each delivery hour an amount proportional to the revision; the price then moves with the realised change in load along the stack. Stress: Winter Storm Uri held ERCOT prices at the $9,000 cap while load soared; the primer’s M4.2 example uses 32 hours. A book hedged with a fixed block is short whatever load exceeds the block.' }, p.m);
    u.on(v => {
      const r = rng(5), days = 90, col = C(); let pnl = 0, cum = [[0, 0]], wins = 0, grossAbs = 0;
      for (let d = 1; d <= days; d++) for (let k = 0; k < 4; k++) {
        const rev = 1.5 * gauss(r), real = v.skill * rev + Math.sqrt(1 - v.skill ** 2) * 1.5 * gauss(r);
        const q = v.pos * rev, dp = v.slope * v.beta * real + 2 * gauss(r);
        const pl = q * dp * 16 - Math.abs(q) * 16 * v.cost; pnl += pl; grossAbs += Math.abs(q) * 16; if (pl > 0) wins++;
        if (k === 3) cum.push([d, pnl]);
      }
      const Ls = v.L0 * (1 + v.up), shortMW = Math.max(0, Ls - v.H), loss = shortMW * v.hrs * (v.cap - 50), longMW = Math.max(0, v.H - Ls);
      u.out([[usd(pnl), 'strategy P&L over 90 winter days (4 revisions a day)'], [pct(wins / (days * 4), 0), 'hit rate'], [usd(pnl / grossAbs, 2), 'P&L per MWh traded'], [f(Ls) + ' MW', 'stressed load'], [f(shortMW) + ' MW', 'short against the hedge in the freeze'], [usd(-loss), 'stress loss buying the shortfall at the cap (versus $50 normal)'], [longMW ? f(longMW) + ' MW long' : '–', 'surplus sold at the cap if the hedge was larger']]);
      u.chart(plot({ series: [{ pts: cum, c: col.navy, wd: 2.5, l: 'Cumulative strategy P&L, $' }], xr: [0, days], xl: 'Winter day', yl: '$', legend: true, alt: 'Cumulative strategy P&L', h: 220 }));
      u.verdict(`Expected edge per trade is position × slope × β × skill × revision variance, so the strategy only pays when skill is high and costs are low. The stress is the opposite lesson: a ${f(shortMW)} MW shortfall for ${f(v.hrs)} hours at ${usd(v.cap)} costs <b>${usd(loss)}</b>, larger than many years of trading edge. Hedge the tail with volume, not only price.`);
    });
  };


  /* ===================== Supply desk P&L simulator (bank as physical power supplier, B.5 S0–S10) ===================== */
  W.lab_supply = (h, p) => {
    const u = build(h, 'Supply desk P&L simulator: hourly position, P&L and collateral call', [
      { k: 'L', l: 'Client peak load, MW', min: 100, max: 1500, s: 10, v: 700 },
      { k: 'dT', l: 'Temperature against normal, °C', min: -15, max: 15, s: 0.5, v: 0 },
      { k: 'spike', l: 'Evening price spike (hours ending 17–21), $ per MWh', min: 0, max: 5000, s: 50, v: 0 },
      { k: 'shape', l: 'Load shape (0 flat, 1 very peaky)', min: 0, max: 1, s: 0.05, v: 0.5 },
      { k: 'hed', l: 'Hedge, share of forecast load', min: 0, max: 1.2, s: 0.05, v: 0.95, f: v => pct(v, 0) },
      { k: 'band', l: 'Volume band passed to the client', min: 0, max: 0.3, s: 0.05, v: 0, f: v => v ? '±' + pct(v, 0) : 'none' },
      { k: 'K', l: 'Contract price to the client, $ per MWh', min: 30, max: 150, s: 1, v: 62 },
      { k: 'P0', l: 'Normal day average price, $ per MWh', min: 10, max: 150, s: 1, v: 45 },
      { k: 'days', l: 'Days of purchases the grid operator holds as collateral', min: 1, max: 14, s: 1, v: 2 }],
      { d: 'The bank supplies a client’s load hour by hour (a retail provider or a default-service tranche), buys every MWh from the grid operator at the real-time price, and holds shaped hedges at forward prices. Load rises 3% for each degree away from normal; prices rise with load and with the evening spike. The grid operator holds 115% of the chosen days of estimated purchases as collateral, as ERCOT does after a Level II call. Illustrative.' }, p.m);
    u.on(v => {
      const col = C();
      const sh = H24.map(x => { const ls = loadShape(x) / 1.05; return (1 - v.shape) * 0.82 + v.shape * ls; });
      const mx = Math.max(...sh);
      const fc = sh.map(s => v.L * s / mx);                                   // forecast MW
      const wx = 1 + 0.03 * Math.abs(v.dT);
      const act = fc.map(x => x * wx);                                        // actual MW
      const fwd = sh.map(s => v.P0 * (0.55 + 0.6 * s / mx));                  // forward price by hour
      const px = H24.map(x => fwd[x] * (1 + 0.05 * Math.abs(v.dT)) + ((x >= 16 && x <= 20) ? v.spike : 0));
      const hed = fc.map(x => v.hed * x);
      let pnl = 0, short = 0, sup = 0, cost = 0, base = 0, pass = 0;
      const pos = [], cum = [[0, 0]], pr = [];
      for (let x = 0; x < 24; x++) {
        const cap = v.band ? Math.min(act[x], fc[x] * (1 + v.band)) : act[x];     // volume the bank must serve at K
        const extra = act[x] - cap;                                                // passed through at the real-time price
        const pl = cap * (v.K - px[x]) + hed[x] * (px[x] - fwd[x]);
        pnl += pl; pass += extra * px[x]; sup += cap; cost += act[x] * px[x];
        base += fc[x] * fwd[x];
        short += Math.max(0, cap - hed[x]);
        pos.push([x + 1, hed[x] - cap]); cum.push([x + 1, pnl]); pr.push([x + 1, px[x]]);
      }
      const coll = 1.15 * v.days * cost, coll0 = 1.15 * v.days * base, call = coll - coll0;
      u.out([[f(sup) + ' MWh', 'served at the contract price today'], [f(short) + ' MWh', 'short against the hedge (bought at real time)'], [usd(pnl), 'bank P&L for the day', pnl < 0 ? 'bad' : 'good'],
        [usd(pnl / Math.max(1, sup), 2), 'P&L per MWh served'], [big(coll, usd), 'collateral held by the grid operator'], [big(call, usd), 'collateral call against a normal day', call > 0 ? 'bad' : ''],
        [v.band ? big(pass, usd) : '–', 'cost passed to the client above the band']]);
      u.chart(plot({ series: [{ pts: fc.map((y, i) => [i + 1, y]), c: col.muted, wd: 2, dash: '5 4', l: 'Forecast load, MW' }, { pts: act.map((y, i) => [i + 1, y]), c: col.navy, wd: 2.5, l: 'Actual load, MW' }, { pts: hed.map((y, i) => [i + 1, y]), c: col.teal, wd: 2.5, l: 'Hedge, MW' }],
        bars: pos.map(q => [q[0], q[1], q[1] < 0 ? col.bad : col.good, 5]), xr: [0.5, 24.5], xl: 'Hour ending', yl: 'MW', legend: true, alt: 'Hourly load, hedge and position', h: 240 }));
      u.chart2(plot({ series: [{ pts: pr, c: col.gold, wd: 2.5, l: 'Real-time price, $/MWh' }, { pts: cum.map(q => [q[0], q[1] / 1000]), c: col.navy, wd: 2.5, l: 'Cumulative P&L, $ thousand' }], xr: [0, 24.5], xl: 'Hour ending', yl: '$/MWh and $ thousand', legend: true, alt: 'Hourly price and cumulative P&L', h: 220 }));
      u.verdict(pnl < 0 ? `The bank loses <b>${usd(pnl)}</b> today: it is short ${f(short)} MWh against its hedge and buys them at up to ${usd(Math.max(...px))}/MWh while the client pays ${usd(v.K)}. The grid operator wants <b>${big(call, usd)}</b> more collateral at once. ${v.band ? 'The volume band moves the load above it to the client.' : 'A volume band, weather call options or a larger peak hedge would cut this loss.'}` : `The bank earns <b>${usd(pnl)}</b> today on ${f(sup)} MWh. Try a 10 °C cold snap with a $3,000 evening spike to see why suppliers buy peak options and why grid-operator collateral can double in two days.`);
    });
  };

  W.lab_hrco = (h, p) => {
    const u = build(h, 'Heat rate call option lab: strike, premium, breakeven and fair value', [
      { k: 'khr', l: 'Strike heat rate, MMBtu per MWh', min: 6, max: 12, s: 0.1, v: 7.5 },
      { k: 'g', l: 'Gas price, $ per MMBtu', min: 1, max: 12, s: 0.05, v: 4 },
      { k: 'vom', l: 'Variable upkeep (VOM), $ per MWh', min: 0, max: 10, s: 0.25, v: 3 },
      { k: 'pr', l: 'Premium the bank pays, $ per MWh', min: 0, max: 30, s: 0.25, v: 6.5 },
      { k: 'F', l: 'Forward power price for the day, $ per MWh', min: 10, max: 150, s: 1, v: 36 },
      { k: 'sg', l: 'Annualised volatility of daily power', min: 0.2, max: 2.5, s: 0.05, v: 0.9, f: v => pct(v, 0) },
      { k: 'T', l: 'Months to the delivery day', min: 0.5, max: 24, s: 0.5, v: 3 },
      { k: 'mw', l: 'Notional MW (16 peak hours a day, 365 days)', min: 50, max: 1000, s: 10, v: 400 }],
      { d: 'Defaults follow the client briefing: strike heat rate 7.5, gas $4.00 and VOM $3.00 give a strike of $33.0/MWh; a $6.50 premium puts the bank’s breakeven at $39.5/MWh. Fair value uses the Black model on the daily power price with gas held fixed. Illustrative.' }, p.m);
    const Nc = x => { const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989423 * Math.exp(-x * x / 2), q = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - q : q; };
    u.on(v => {
      const col = C(), K = v.khr * v.g + v.vom, be = K + v.pr, T = v.T / 12, sd = v.sg * Math.sqrt(T);
      const d1 = (Math.log(v.F / K) + sd * sd / 2) / sd, d2 = d1 - sd, fv = v.F * Nc(d1) - K * Nc(d2);
      const vol = v.mw * 16 * 365, ihr = v.F / v.g;
      const xs = []; for (let x = 0; x <= Math.max(120, be * 2); x += 1) xs.push(x);
      u.out([[usd(K, 2), 'strike, K × gas + VOM'], [usd(be, 2), 'bank breakeven power price'], [usd(fv, 2), 'fair value of one daily call, $ per MWh'], [usd(fv - v.pr, 2), 'bank edge per MWh (fair value − premium)', fv - v.pr < 0 ? 'bad' : 'good'],
        [big(v.pr * vol, usd), 'premium a year to the plant'], [f(ihr, 2), 'implied market heat rate, forward ÷ gas']]);
      u.chart(plot({ series: [{ pts: xs.map(x => [x, x - K]), c: col.navy, wd: 2.5, l: 'Unhedged spark margin, P − K·G − VOM' }, { pts: xs.map(x => [x, Math.max(x - K, 0) - v.pr]), c: col.gold, wd: 2.5, l: 'Bank long HRCO net payoff' }, { pts: xs.map(x => [x, Math.min(x - K, 0) + v.pr]), c: col.teal, wd: 2, dash: '5 4', l: 'Plant after selling the call' }],
        vlines: [[K, 'strike ' + usd(K, 1), col.muted], [be, 'breakeven ' + usd(be, 1), col.bad, 14]], hlines: [[0, '', col.muted]], xr: [0, xs[xs.length - 1]], xl: 'Daily power price, $ per MWh', yl: '$ per MWh', legend: true, alt: 'Heat rate call option payoff against the unhedged spark margin', h: 260 }));
      u.verdict(`At gas ${usd(v.g, 2)} the call is struck at <b>${usd(K, 1)}</b>. The bank pays ${usd(v.pr, 2)} and needs power above <b>${usd(be, 1)}</b> on average to profit; the model says one daily call is worth ${usd(fv, 2)}, so the bank ${fv > v.pr ? 'is buying volatility cheaply' : 'is overpaying for volatility'}. The plant swaps its upside above the strike for ${big(v.pr * vol, usd)} a year of fixed income its lenders can count on.`);
    });
  };

  W.lab_tb = (h, p) => {
    const u = build(h, 'Battery top-bottom spread pricer: TB2 and TB4 floors and virtual tolls', [
      { k: 'n', l: 'Battery duration, hours (TB n)', min: 1, max: 4, s: 1, v: 2 },
      { k: 'base', l: 'Average price, $ per MWh', min: 10, max: 120, s: 1, v: 40 },
      { k: 'pk', l: 'Evening peak height above average, $ per MWh', min: 0, max: 200, s: 1, v: 45 },
      { k: 'tr', l: 'Midday solar trough below average, $ per MWh', min: 0, max: 80, s: 1, v: 30 },
      { k: 'sp', l: 'Chance of a scarcity day', min: 0, max: 0.15, s: 0.005, v: 0.03, f: v => pct(v, 1) },
      { k: 'vol', l: 'Day-to-day noise', min: 0, max: 1, s: 0.05, v: 0.35, f: v => pct(v, 0) },
      { k: 'eta', l: 'Round-trip efficiency', min: 0.7, max: 0.95, s: 0.01, v: 0.85, f: v => pct(v, 0) },
      { k: 'K', l: 'Floor strike on the TB spread, $ per MWh', min: 0, max: 150, s: 1, v: 40 },
      { k: 'fee', l: 'Virtual toll fee, $ per kW-month', min: 0, max: 15, s: 0.05, v: 3.25 }],
      { d: 'Simulates a year of 24-hour day-ahead prices from an average, an evening peak, a midday solar trough, random noise and occasional scarcity days. TB n is the average of the n dearest hours minus the n cheapest. A floor pays max(0, K − TB n) on the battery’s energy each day; a virtual toll pays the owner a fixed fee and gives the bank the spread. CAISO hedges started on TB4; ERCOT uses TB2. Illustrative; fixed random seed.' }, p.m);
    u.on(v => {
      const col = C(), r = rng(29), D = 365, tb = [], hist = new Array(16).fill(0);
      let sum = 0, fl = 0, rev = 0;
      for (let d = 0; d < D; d++) {
        const z = 1 + v.vol * (r() * 2 - 1), sc = r() < v.sp ? 500 + 2000 * r() : 0, pr = [];
        for (let x = 0; x < 24; x++) {
          const pk = Math.exp(-((x - 19) ** 2) / 4) * v.pk * z, tr = Math.exp(-((x - 12.5) ** 2) / 8) * v.tr * z;
          pr.push(v.base + pk - tr + (x >= 18 && x <= 20 ? sc / 3 : 0) + v.base * 0.15 * (r() - 0.5));
        }
        const s_ = [...pr].sort((a, b) => a - b), n = v.n;
        const top = s_.slice(24 - n).reduce((a, b) => a + b, 0) / n, bot = s_.slice(0, n).reduce((a, b) => a + b, 0) / n;
        const t = top - bot; tb.push([d + 1, t]); sum += t; fl += Math.max(0, v.K - t); rev += Math.max(0, top * v.eta - bot);
        hist[Math.min(15, Math.max(0, Math.floor(t / 20)))]++;
      }
      const mwh = v.n, kw = 1000;      // per MW of power: n MWh a day
      const floorPV = fl * mwh / kw, tollR = rev * mwh / kw, feeY = v.fee * 12;
      u.out([[usd(sum / D, 2), 'average TB' + v.n + ' spread, $ per MWh'], [usd(floorPV, 2), 'floor fair value, $ per kW-year'], [usd(floorPV / 12, 2), 'floor premium, $ per kW-month'],
        [usd(tollR, 2), 'arbitrage revenue after efficiency, $ per kW-year'], [usd(feeY, 2), 'toll fee, $ per kW-year'], [usd(tollR - feeY, 2), 'bank toll margin, $ per kW-year', tollR - feeY < 0 ? 'bad' : 'good']]);
      u.chart(plot({ series: [{ pts: tb, c: col.navy, wd: 1.2, l: 'Daily TB' + v.n + ' spread' }], hlines: [[v.K, 'floor strike', col.bad]], xr: [0, 366], xl: 'Day of the year', yl: '$ per MWh', legend: true, alt: 'Daily top-bottom spread across a simulated year', h: 230 }));
      u.chart2(plot({ series: [], bars: hist.map((c, i) => [i * 20 + 10, c, i * 20 + 10 < v.K ? col.bad : col.teal, 14]), xr: [0, 320], yr: [0, Math.max(...hist) * 1.1 + 1], xl: 'TB spread bucket, $ per MWh (red: below the floor)', yl: 'Days', alt: 'Histogram of daily spreads', h: 200 }));
      u.verdict(`A ${v.n}-hour battery earns about <b>${usd(tollR, 0)}/kW-year</b> from arbitrage in this simulated year. A floor struck at ${usd(v.K, 0)} is worth ${usd(floorPV, 2)}/kW-year; a virtual toll at ${usd(v.fee, 2)}/kW-month leaves the bank ${usd(tollR - feeY, 2)}/kW-year. Raise the solar trough or cut the peak to see why floors written two years ago are now in the money.`);
    });
  };

  W.lab_capdebt = (h, p) => {
    const u = build(h, 'Capacity-backed debt sizer: capacity price, de-rating, penalties, DSCR and debt', [
      { k: 'cp', l: 'Capacity price, $ per MW-day', min: 0, max: 600, s: 1, v: 333.44 },
      { k: 'mw', l: 'Installed MW', min: 50, max: 1500, s: 10, v: 450 },
      { k: 'dr', l: 'De-rating (accredited share)', min: 0.2, max: 1, s: 0.01, v: 0.62, f: v => pct(v, 0) },
      { k: 'ph', l: 'Performance hours missed a year', min: 0, max: 30, s: 1, v: 2 },
      { k: 'pen', l: 'Penalty rate, $ per MWh of shortfall', min: 0, max: 6000, s: 50, v: 3500 },
      { k: 'em', l: 'Energy and ancillary margin, $ per kW-year', min: 0, max: 150, s: 1, v: 28 },
      { k: 'om', l: 'Fixed operation and maintenance, $ per kW-year', min: 0, max: 80, s: 1, v: 22 },
      { k: 'r', l: 'Interest rate', min: 0.02, max: 0.12, s: 0.0025, v: 0.07, f: v => pct(v, 2) },
      { k: 'n', l: 'Tenor, years', min: 3, max: 20, s: 1, v: 7 },
      { k: 'dc', l: 'Target DSCR on capacity revenue', min: 1, max: 2, s: 0.05, v: 1.35 },
      { k: 'dm', l: 'Target DSCR on merchant margin', min: 1.2, max: 4, s: 0.05, v: 2.0 },
      { k: 'cx', l: 'Project cost, $ per kW', min: 200, max: 2500, s: 10, v: 1100 }],
      { d: 'Capacity revenue = installed MW × de-rating × price × 365. Expected penalties = missed hours × penalty rate × accredited MW. Debt service is sized layer by layer: capacity revenue after penalties and upkeep divided by its cover ratio, plus merchant margin divided by a larger one. Debt is that annual service discounted as a level annuity. Defaults follow PJM 2027/28 ($333.44/MW-day cap); de-rating and costs are illustrative. GB users: £75/kW/yr cap and £27.10 clearing equal about $281 and $102 per MW-day at $1.37/£.' }, p.m);
    u.on(v => {
      const col = C(), ucap = v.mw * v.dr, cap = ucap * v.cp * 365, pen = v.ph * v.pen * ucap, em = v.em * v.mw * 1000, om = v.om * v.mw * 1000;
      const capNet = Math.max(0, cap - pen - om), cfads = cap - pen + em - om;
      const ds = capNet / v.dc + Math.max(0, em) / v.dm, ann = (1 - Math.pow(1 + v.r, -v.n)) / v.r, debt = ds * ann, cost = v.cx * v.mw * 1000;
      const dscr = ds > 0 ? cfads / ds : 0;
      u.out([[f(ucap, 0) + ' MW', 'accredited capacity'], [big(cap, usd), 'capacity revenue a year'], [big(pen, usd), 'expected penalties a year', pen > 0.2 * cap ? 'bad' : ''], [big(cfads, usd), 'cash flow available for debt service'],
        [big(ds, usd), 'sized annual debt service'], [f(dscr, 2) + '×', 'blended DSCR'], [big(debt, usd), 'debt quantum'], [pct(debt / cost, 0), 'debt as share of project cost', debt / cost > 0.85 ? 'bad' : 'good']]);
      const pts = []; for (let c = 0; c <= 600; c += 10) { const cp2 = ucap * c * 365, cn = Math.max(0, cp2 - pen - om); pts.push([c, (cn / v.dc + Math.max(0, em) / v.dm) * ann / 1e6]); }
      u.chart(plot({ series: [{ pts, c: col.navy, wd: 2.5, l: 'Debt quantum, $m' }], vlines: [[v.cp, 'your price', col.gold], [333.44, '2027/28 cap', col.muted, 14]], hlines: [[cost / 1e6, 'project cost', col.bad]], xr: [0, 600], xl: 'Capacity price, $ per MW-day', yl: '$m', legend: true, alt: 'Debt quantum against capacity price', h: 240 }));
      u.chart2(plot({ series: [], bars: [[1, cap / 1e6, col.teal, 40], [2, -pen / 1e6, col.bad, 40], [3, em / 1e6, col.gold, 40], [4, -om / 1e6, col.muted, 40], [5, cfads / 1e6, col.navy, 40]], xr: [0.3, 5.7], yr: [Math.min(0, -pen / 1e6, -om / 1e6, cfads / 1e6) * 1.15, Math.max(cap / 1e6, em / 1e6, cfads / 1e6, 0.1) * 1.15], xl: 'Capacity, penalties, energy margin, upkeep, cash flow', yl: '$m a year', alt: 'Cash flow waterfall', h: 200 }));
      u.verdict(`At ${usd(v.cp, 2)}/MW-day the plant earns ${big(cap, usd)} a year for standing by. After ${big(pen, usd)} of expected penalties and upkeep, lenders can size about <b>${big(debt, usd)}</b> over ${v.n} years (${pct(debt / cost, 0)} of cost) at a blended cover of <b>${f(dscr, 2)}×</b>. Push missed hours to 10 to see how quickly performance penalties eat the debt capacity.`);
    });
  };

  /* ===================== Part 0 explainers ===================== */
  W.expl_wind = (h, p) => {
    const u = build(h, 'Wind power-curve explainer', [
      { k: 'v10', l: 'Forecast wind at 10 m, m/s', min: 0, max: 20, s: 0.1, v: 6 },
      { k: 'hub', l: 'Hub height, m', min: 60, max: 180, s: 5, v: 120 },
      { k: 'a', l: 'Shear exponent α', min: 0.05, max: 0.45, s: 0.005, v: 0.143 },
      { k: 'T', l: 'Air temperature, °C', min: -25, max: 40, s: 1, v: 15 },
      { k: 'D', l: 'Rotor diameter, m', min: 80, max: 240, s: 1, v: 150 },
      { k: 'cp', l: 'Power coefficient Cₚ', min: 0.25, max: 0.593, s: 0.005, v: 0.45 },
      { k: 'rated', l: 'Rated power, MW', min: 1, max: 15, s: 0.1, v: 5.6 }],
      { ev: true, d: 'Defaults follow primer F.8: a 150 m rotor, Cₚ 0.45, rated 5.6 MW, a 6 m/s forecast at 10 m lifted to 120 m with the 1/7 shear law (NREL). Air density is p/(R·T) at sea-level pressure. Cut-in 3 m/s, cut-out 25 m/s.' }, p.m);
    u.on(v => {
      const rho = 101325 / (287.05 * (v.T + 273.15)), A = Math.PI * (v.D / 2) ** 2, vh = v.v10 * Math.pow(v.hub / 10, v.a), col = C();
      const Pw = s => (s < 3 || s > 25) ? 0 : Math.min(v.rated, 0.5 * rho * A * s ** 3 * v.cp / 1e6);
      const P = Pw(vh), curve = []; for (let s = 0; s <= 27; s += 0.25) curve.push([s, Pw(s)]);
      const vr = Math.cbrt(v.rated * 1e6 / (0.5 * rho * A * v.cp));
      u.out([[f(rho, 3) + ' kg/m³', 'air density'], [f(vh, 2) + ' m/s', 'wind at hub height'], [f(P, 2) + ' MW', 'output'], [pct(P / v.rated, 0), 'share of rating'], [f(vr, 1) + ' m/s', 'rated wind speed'], [pct(rho / 1.225 - 1, 1), 'density against 1.225 kg/m³']]);
      u.chart(plot({ series: [{ pts: curve, c: col.navy, wd: 2.5, l: 'Power curve' }], dots: [[Math.min(vh, 27), P, col.gold, 5, f(P, 2) + ' MW']], vlines: [[3, 'cut-in', col.muted], [25, 'cut-out', col.muted, 14]], xr: [0, 27], yr: [0, v.rated * 1.15], xl: 'Hub-height wind, m/s', yl: 'MW', legend: true, alt: 'Wind turbine power curve', h: 230 }));
      u.verdict(vh < 3 ? 'Below cut-in: the turbine is idle.' : vh > 25 ? 'Above cut-out: the turbine shuts down to protect itself, and output falls from full to zero.' : P >= v.rated ? 'At or above rated speed the blades pitch to hold output flat: forecast errors matter little here.' : `On the steep part of the curve a 10% wind error is about a 30% output error (output rises with the cube of speed).`);
    });
  };
  W.expl_hr = (h, p) => {
    const u = build(h, 'Heat-rate and efficiency calculator', [
      { k: 'eta', l: 'Efficiency (electric out / fuel in)', min: 0.25, max: 0.63, s: 0.005, v: 0.55, f: v => pct(v, 1) },
      { k: 'fuel', l: 'Fuel', type: 'sel', v: 'gas', o: [['gas', 'Natural gas (0.202 t CO₂ per MWh thermal)'], ['coal', 'Hard coal (0.341 t)'], ['lig', 'Lignite (0.364 t)']] },
      { k: 'fp', l: 'Fuel price, € per MWh thermal', min: 2, max: 200, s: 0.1, v: 69.9 },
      { k: 'eua', l: 'Carbon, € per tonne', min: 0, max: 200, s: 0.01, v: 79.99 },
      { k: 'pw', l: 'Power price, € per MWh', min: 0, max: 600, s: 0.05, v: 200.34 }],
      { ev: true, d: 'One megawatt-hour of electricity is 3.6 gigajoules or 3.412 million British thermal units. Heat rate is fuel in per unit of electricity out, so it is the reciprocal of efficiency. Defaults: TTF €69.90, EUA €79.99 and the 14 December German day-ahead €200.34.' }, p.m);
    u.on(v => {
      const EF = { gas: 0.202, coal: 0.341, lig: 0.364 }[v.fuel], hr = 3.412142 / v.eta, fuelC = v.fp / v.eta, co2 = EF / v.eta, srmc = fuelC + co2 * v.eua;
      u.out([[f(hr * 1000, 0) + ' Btu/kWh', 'heat rate'], [f(hr, 3) + ' MMBtu/MWh', 'heat rate'], [f(3.6 / v.eta, 3) + ' GJ/MWh', 'heat rate'], [eur(fuelC, 2), 'fuel cost per MWh'], [f(co2, 3) + ' t', 'CO₂ per MWh'], [eur(srmc, 2), 'fuel plus carbon per MWh'], [eur(v.pw - srmc, 2), 'clean spread per MWh'], [f(v.pw / v.fp, 2), 'market implied heat rate (power / fuel)']]);
      u.verdict(`A ${pct(v.eta, 0)} plant burns ${f(1 / v.eta, 2)} MWh of fuel for every MWh it sells. ${v.pw > srmc ? 'At these prices it earns ' + eur(v.pw - srmc, 2) + ' per MWh before operation and maintenance.' : 'At these prices it loses money on every MWh and should stay off.'}`);
    });
  };
  W.expl_loss = (h, p) => {
    const u = build(h, 'Transmission-loss calculator', [
      { k: 'P', l: 'Power carried, MW', min: 10, max: 3000, s: 10, v: 1000 },
      { k: 'V', l: 'Line voltage, kV', min: 10, max: 800, s: 5, v: 400 },
      { k: 'R', l: 'Resistance per conductor, ohms per km', min: 0.005, max: 0.3, s: 0.001, v: 0.03 },
      { k: 'km', l: 'Length, km', min: 1, max: 1000, s: 1, v: 200 },
      { k: 'pf', l: 'Power factor', min: 0.8, max: 1, s: 0.01, v: 0.95 }],
      { d: 'Three-phase alternating current: current I = P / (√3 × V × power factor) and losses are 3 × I² × R. Doubling the voltage halves the current and quarters the losses, which is why long lines run at 400 kV and above.' }, p.m);
    u.on(v => {
      const I = v.P * 1e6 / (Math.sqrt(3) * v.V * 1e3 * v.pf), R = v.R * v.km, loss = 3 * I * I * R / 1e6, col = C();
      const curve = []; for (let kv = 50; kv <= 800; kv += 10) { const Ii = v.P * 1e6 / (Math.sqrt(3) * kv * 1e3 * v.pf); curve.push([kv, Math.min(100, 100 * 3 * Ii * Ii * R / 1e6 / v.P)]); }
      u.out([[f(I, 0) + ' A', 'current per phase'], [f(R, 2) + ' Ω', 'resistance per conductor'], [f(loss, 1) + ' MW', 'losses'], [pct(loss / v.P, 2), 'loss as a share of power carried'], [f(loss * 8760 * 0.6 / 1000, 0) + ' GWh', 'yearly energy lost at a 60% average loading']]);
      u.chart(plot({ series: [{ pts: curve, c: col.navy, wd: 2.5, l: 'Loss % against voltage' }], dots: [[v.V, Math.min(100, 100 * loss / v.P), col.gold, 5, pct(loss / v.P, 1)]], xr: [50, 800], xl: 'Voltage, kV', yl: 'Loss, %', legend: true, alt: 'Losses fall with the square of voltage', h: 220 }));
      u.verdict(loss / v.P > 0.1 ? 'Losses above 10%: this line is too long or the voltage too low for the power carried.' : `Losses are ${pct(loss / v.P, 1)}. Marginal losses are twice average losses, because losses grow with the square of the flow; that is the loss component of a locational price.`);
    });
  };
  W.expl_soc = (h, p) => {
    const u = build(h, 'Battery state-of-charge simulator', [
      { k: 'E', l: 'Energy capacity, MWh', min: 10, max: 800, s: 10, v: 200 },
      { k: 'P', l: 'Power, MW', min: 5, max: 400, s: 5, v: 50 },
      { k: 'rte', l: 'Round-trip efficiency', min: 0.6, max: 0.95, s: 0.01, v: 0.88, f: v => pct(v, 0) },
      { k: 'cs', l: 'Charge from hour', min: 0, max: 20, s: 1, v: 10 },
      { k: 'ch', l: 'Charge for hours', min: 0, max: 8, s: 1, v: 4 },
      { k: 'ds', l: 'Discharge from hour', min: 0, max: 23, s: 1, v: 17 },
      { k: 'dh', l: 'Discharge for hours', min: 0, max: 8, s: 1, v: 3 },
      { k: 'lo', l: 'Minimum state of charge', min: 0, max: 0.3, s: 0.01, v: 0.05, f: v => pct(v, 0) }],
      { d: 'State of charge moves by charging power × √η each hour and falls by discharging power / √η, and must stay between the floor and the full capacity. The simulator clips any hour that would break a limit and shows how much was lost.' }, p.m);
    u.on(v => {
      const ec = Math.sqrt(v.rte), lo = v.lo * v.E, col = C(); let s = lo, bought = 0, sold = 0, clipped = 0; const soc = [[0, s]];
      for (let t = 0; t < 24; t++) {
        let pin = (t >= v.cs && t < v.cs + v.ch) ? v.P : 0, pout = (t >= v.ds && t < v.ds + v.dh) ? v.P : 0;
        if (pin && pout) { pin = 0; pout = 0; }
        if (pin) { const room = (v.E - s) / ec, take = Math.min(pin, room); clipped += pin - take; s += take * ec; bought += take; }
        if (pout) { const avail = (s - lo) * ec, give = Math.min(pout, avail); clipped += pout - give; s -= give / ec; sold += give; }
        soc.push([t + 1, s]);
      }
      u.out([[f(bought, 0) + ' MWh', 'energy bought'], [f(sold, 0) + ' MWh', 'energy sold'], [pct(bought ? sold / bought : 0, 1), 'achieved return (sold / bought)'], [f(clipped, 0) + ' MWh', 'requests clipped by the limits'], [f(v.E / v.P, 1) + ' h', 'duration (energy / power)']]);
      u.chart(plot({ series: [{ pts: soc, c: col.teal, wd: 2.5, l: 'Stored energy, MWh' }], hlines: [[v.E, 'full', col.muted], [lo, 'floor', col.bad]], bands: [[v.cs, v.cs + v.ch, col.bad, 0.08], [v.ds, v.ds + v.dh, col.good, 0.1]], xr: [0, 24], yr: [0, v.E * 1.08], xl: 'Hour (red band: charging, green band: discharging)', yl: 'MWh', legend: true, alt: 'Battery state of charge', h: 230 }));
      u.verdict(clipped > 0 ? `${f(clipped, 0)} MWh of requests could not be met: the battery hit a limit. Real optimisers plan the state of charge across the whole day.` : 'Every request fitted inside the limits. Try a longer discharge to see the floor bite.');
    });
  };
  W.expl_hdd = (h, p) => {
    const u = build(h, 'Degree-day to load regression', [
      { k: 'base', l: 'Base temperature used in the regression, °C', min: 10, max: 20, s: 0.5, v: 15.5 },
      { k: 'b', l: 'True sensitivity, GW per degree-day', min: 0.2, max: 3, s: 0.05, v: 1.1 },
      { k: 'a', l: 'Base load, GW', min: 20, max: 80, s: 1, v: 52 },
      { k: 'n', l: 'Noise (standard deviation), GW', min: 0, max: 6, s: 0.1, v: 1.8 },
      { k: 'tf', l: 'Forecast temperature, °C', min: -15, max: 25, s: 0.5, v: -3 }],
      { d: 'Ninety winter days are simulated with a true base temperature of 15.5 °C. Heating degree-days are HDD = max(0, base − T). Ordinary least squares gives the slope b̂ = cov(HDD, load) / var(HDD); a wrong base temperature lowers the fit.' }, p.m);
    u.on(v => {
      const r = rng(21), col = C(), pts = [];
      for (let i = 0; i < 90; i++) { const T = 4 + 6 * gauss(r); const L = v.a + v.b * Math.max(0, 15.5 - T) + v.n * gauss(r); pts.push([T, L]); }
      const X = pts.map(q => Math.max(0, v.base - q[0])), Y = pts.map(q => q[1]), mx = X.reduce((a, b) => a + b) / 90, my = Y.reduce((a, b) => a + b) / 90;
      let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < 90; i++) { sxy += (X[i] - mx) * (Y[i] - my); sxx += (X[i] - mx) ** 2; syy += (Y[i] - my) ** 2; }
      const bh = sxy / (sxx || 1), ah = my - bh * mx, r2 = sxy * sxy / ((sxx || 1) * (syy || 1)), fc = ah + bh * Math.max(0, v.base - v.tf);
      const line = []; for (let T = -15; T <= 25; T += 0.5) line.push([T, ah + bh * Math.max(0, v.base - T)]);
      u.out([[f(bh, 3) + ' GW', 'fitted slope per degree-day'], [f(ah, 1) + ' GW', 'fitted intercept'], [f(r2, 3), 'R² of the fit'], [f(fc, 1) + ' GW', 'load forecast at the chosen temperature'], [f(bh * 1, 2) + ' GW', 'load added by 1 °C colder (below base)']]);
      u.chart(plot({ series: [{ pts: line, c: col.navy, wd: 2.5, l: 'Fitted load = â + b̂ × HDD' }], dots: pts.map(q => [q[0], q[1], col.teal, 2.5]).concat([[v.tf, fc, col.gold, 6, f(fc, 1) + ' GW']]), xr: [-15, 25], xl: 'Daily average temperature, °C', yl: 'Load, GW', legend: true, alt: 'Load against temperature with a fitted hockey stick', h: 240 }));
      u.verdict(`Each degree colder below ${f(v.base, 1)} °C adds about ${f(bh, 2)} GW. ${Math.abs(v.base - 15.5) > 1.5 ? 'The base temperature is off from the true 15.5 °C, so the hockey-stick kink is in the wrong place and R² drops.' : 'The base temperature is close to the true one, so the fit is tight.'}`);
    });
  };

  /* ===================== In-depth reader for each deep record ===================== */
  W.deep = (h, p) => {
    const ex = (p.ex || []).map((e, i) => `<div class="ex"><b>Worked example ${i + 1}: ${md(e.t)}</b><ol>${e.lines.map(l => `<li>${md(l)}</li>`).join('')}</ol>${e.src && e.src.length ? `<p class="src">Sources: ${e.src.map(s => `<a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.n)}</a>`).join(' · ')}</p>` : '<p class="src">Illustrative inputs.</p>'}</div>`).join('');
    const maths = (p.maths || []).map(m => `<div><p style="margin:.6rem 0 .2rem"><b>${md(m.n)}</b></p><div class="fm"><img src="${esc(fmS(m.img))}" alt="${esc(m.say || m.n)}" loading="lazy"></div>${m.der && m.der.length ? `<ol class="der">${m.der.map(d => `<li>${md(d[0])}${d[1] ? `<div class="fm"><img src="${esc(fmS(d[1]))}" alt="Step formula" loading="lazy"></div>` : ''}</li>`).join('')}</ol>` : ''}${m.say ? `<p class="small muted">Say it: ${esc(m.say)}</p>` : ''}</div>`).join('');
    const pics = (p.pics || []).map(q => `<figure><img src="${esc(q[0])}" alt="${esc(q[1])}" loading="lazy"><figcaption class="src">${esc(q[1])}</figcaption></figure>`).join('');
    const tabs = (p.tables || []).map(t => window.DeskTable(t)).join('');
    h.classList.add('deep2');
    h.innerHTML = `<h3><span>In depth: the full primer treatment</span><span class="tag ev">From the primer</span></h3>
      ${pics}
      ${maths ? `<h4>The maths, from first principles</h4>${maths}` : ''}
      ${ex ? `<h4>Worked examples</h4><div class="exs">${ex}</div>` : ''}
      ${tabs ? `<h4>Tables</h4>${tabs}` : ''}
      ${p.wrong && p.wrong.length ? `<h4>What can go wrong</h4><div class="wrong"><ul class="pts">${p.wrong.map(w => `<li>${md(w)}</li>`).join('')}</ul></div>` : ''}
      ${p.mem ? `<h4>Memory aid</h4><div class="memo"><figure><img src="${esc(fmS(p.mem.img))}" alt="${esc(p.mem.pic)}" loading="lazy"></figure><div><p><b>Cue:</b> ${md(p.mem.cue)}</p><p><b>Idea:</b> ${md(p.mem.idea)}</p><p class="small muted">Picture: ${esc(p.mem.pic)}.</p></div></div>` : ''}`;
  };
})();
/* Media in parts: the media host keeps every file small, so long films and the podcast are stored
   as several parts. This makes one video or audio element behave as a single continuous programme:
   the source, time and duration are reported and set on the whole-programme clock, and each part
   hands over to the next when it ends. Unsplit media pass straight through. */
(function () {
  'use strict';
  const L = window.DESK_LIBRARY, F = window.DESK_FILMS || [], M = HTMLMediaElement.prototype;
  const D = k => Object.getOwnPropertyDescriptor(M, k), ct = D('currentTime'), du = D('duration'), sr = D('src');
  const reg = {};
  F.forEach(f => { if (f.parts && f.parts.length > 1) reg[f.video] = { P: f.parts, dur: f.dur }; });
  if (L && L.audioParts && L.audioParts.length > 1) reg[L.audio] = { P: L.audioParts, dur: L.dur };
  const find = v => { if (!v) return null; for (const k in reg) if (String(v).endsWith(k) || k.endsWith(String(v))) return reg[k]; return null; };
  function patch(a) {
    if (a._parts) return; a._parts = true;
    let R = null, logical = '', cur = 0, pend = null;
    const partAt = t => { let j = 0; R.P.forEach((p, i) => { if (p.s <= t + 1e-3) j = i; }); return j; };
    const load = (j, local, play) => {
      cur = j; pend = local; sr.set.call(a, R.P[j].u);
      a.addEventListener('loadedmetadata', () => { if (pend != null) { ct.set.call(a, pend); pend = null; } if (play) a.play().catch(() => {}); }, { once: true });
      a.load();
    };
    const init = v => { R = find(v); logical = v || ''; cur = 0; pend = null; };
    init(a.getAttribute('src'));
    Object.defineProperty(a, 'src', { configurable: true,
      get() { return R ? logical : sr.get.call(a); },
      set(v) { init(v); sr.set.call(a, R ? R.P[0].u : v); } });
    Object.defineProperty(a, 'currentTime', { configurable: true,
      get() { return R ? R.P[cur].s + (pend != null ? pend : ct.get.call(a)) : ct.get.call(a); },
      set(t) { if (!R) return ct.set.call(a, t); t = Math.max(0, Math.min(R.dur, +t || 0)); const j = partAt(t), loc = t - R.P[j].s;
        if (j === cur && a.readyState > 0 && pend == null) ct.set.call(a, loc); else load(j, loc, !a.paused); } });
    Object.defineProperty(a, 'duration', { configurable: true, get() { return R ? R.dur : du.get.call(a); } });
    const play0 = a.play.bind(a);
    a.play = () => { if (R && pend != null && a.readyState === 0) { a.addEventListener('loadedmetadata', () => play0().catch(() => {}), { once: true }); return Promise.resolve(); } return play0(); };
    a.addEventListener('ended', () => { if (R && cur + 1 < R.P.length) load(cur + 1, 0, true); });
  }
  function links() {
    if (!L) return; const b = document.querySelector('#p-library [data-lib="pod"][data-v="0"]'); if (!b || b.closest('.libitem').querySelector('.podparts')) return;
    const it = (L.items || []).find(x => x.k === 'pod'); if (!it || !it.parts) return;
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const row = (lab, arr, ext) => `<p class="tiny" style="margin:.35rem 0 0"><b>${lab}:</b> ${arr.map(x => `<a href="${esc(x.u)}" download="Power-podcast-VII-1-part${x.n}.${ext}" title="${esc(x.first)} to ${esc(x.last)}">part ${x.n} (${x.mb} MB)</a>`).join(' · ')}</p>`;
    const d = document.createElement('div'); d.className = 'podparts';
    d.innerHTML = row('Audiobook parts, M4B with chapters', it.parts, 'm4b') + (it.mp3parts ? row('MP3 parts', it.mp3parts, 'mp3') : '');
    b.closest('.libitem').querySelector('.filmrow').after(d);
  }
  const scan = () => { ['aud', 'vid'].forEach(id => { const a = document.getElementById(id); if (a) patch(a); }); links(); };
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', scan);
})();
