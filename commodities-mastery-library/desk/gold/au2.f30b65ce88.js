window.fmS=window.fmS||function(s){var m=/^img\/fm\/([0-9a-f]+)\.svg$/.exec(s||'');return m&&window.UFM&&window.UFM[m[1]]?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(window.UFM[m[1]]):s;};
/* Gold and silver desk V2: bank-trade labs, Part 0 physical reader and the in-depth primer treatment.
   Every lab computes in the browser and shows its maths beside it. No storage APIs are used. */
(function () {
  'use strict';
  const W = window.W = window.W || {};
  const plot = o => window.DeskPlot(o);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  const f = (x, d = 0) => (x == null || !isFinite(x)) ? '–' : Number(x).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
  const usd = (x, d = 0) => !isFinite(x) ? '–' : (x < 0 ? '−$' : '$') + f(Math.abs(x), d);
  const big = x => !isFinite(x) ? '–' : Math.abs(x) >= 1e9 ? usd(x / 1e9, 2) + 'bn' : Math.abs(x) >= 1e6 ? usd(x / 1e6, 2) + 'm' : Math.abs(x) >= 1e4 ? usd(x / 1e3, 1) + 'k' : usd(x, 0);
  const pct = (x, d = 2) => (x < 0 ? '−' : '') + f(Math.abs(100 * x), d) + '%';
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const C = () => ({ gold: css('--gold'), navy: css('--navy'), teal: css('--teal'), bad: css('--bad'), good: css('--good'), mid: css('--mid'), muted: css('--muted') });
  const Nc = x => { const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989422804 * Math.exp(-x * x / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; };
  const b76 = (F, K, s, t, r, cp) => { const v = s * Math.sqrt(t), d1 = (Math.log(F / K) + v * v / 2) / v, d2 = d1 - v, df = Math.exp(-r * t); return { p: cp === 'c' ? df * (F * Nc(d1) - K * Nc(d2)) : df * (K * Nc(-d2) - F * Nc(-d1)), d: cp === 'c' ? df * Nc(d1) : -df * Nc(-d1), g: df * Math.exp(-d1 * d1 / 2) / Math.sqrt(2 * Math.PI) / (F * v), vega: df * F * Math.exp(-d1 * d1 / 2) / Math.sqrt(2 * Math.PI) * Math.sqrt(t) / 100 }; };
  const S0 = 3697.20, AG0 = 42.40, SOFR = 4.13, GVZ = 29.15;   // 15 Dec 2026 (Kitco; St Louis Fed; CBOE via FRED)
  const VXSLV = 55.07, AGL = 1.6;                               // 15 Dec 2026 (Perplexity Finance VXSLV); 1 Dec one-month silver lease (SMM via Limpid Markets)
  const AGD = !!(window.DESK && window.DESK.id === 'silver');
  /* Metal profile: the gold desk keeps its gold defaults; the silver desk opens every lab on silver. */
  const M = AGD
    ? { au: false, nm: 'silver', Nm: 'Silver', S: AG0, vol: VXSLV, lease: AGL, cs: 5000, efp0: 0.25, efpN: 0.20, efpk: 0.10, efpmax: 3, efps: 0.01,
        opt: { F: 43.47, kp: 38.5, kc: 49 }, ozF: 5000000, phys: 200, ozL: 2000000, leaseL: 2.5, ozR: 2000000, hairc: 15 }
    : { au: true, nm: 'gold', Nm: 'Gold', S: S0, vol: GVZ, lease: 0.35, cs: 100, efp0: 1.5, efpN: 1.5, efpk: 0.60, efpmax: 80, efps: 0.1,
        opt: { F: 3735, kp: 3400, kc: 4150 }, ozF: 100000, phys: 370, ozL: 50000, leaseL: 1.75, ozR: 50000, hairc: 10 };

  if (!document.getElementById('au2css')) {
    const st = document.createElement('style'); st.id = 'au2css';
    st.textContent = `.lab2{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:1rem;align-items:start}
@media (max-width:900px){.lab2{grid-template-columns:minmax(0,1fr)}}
.lab2-l>h3{display:flex;justify-content:space-between;gap:.5rem;flex-wrap:wrap}
.lab2-l svg.ch{width:100%;height:auto;display:block}
.lab2-m{border-left:3px solid var(--gold);padding:.2rem 0 .2rem .8rem;min-width:0}
.lab2-m h4{margin:.1rem 0 .4rem}
.lab2-m figure{margin:.5rem 0 .2rem;overflow-x:auto}
.lab2-m img{max-width:100%;height:auto;display:block}
.lab2-m .say{font-size:.8rem;color:var(--muted);margin:.15rem 0 .6rem}
.work{font-size:.88rem;background:var(--surface2);border-radius:.4rem;padding:.5rem .75rem;margin:.5rem 0;overflow-x:auto}
.work ol{margin:.2rem 0 .2rem 1.1rem;padding:0}
.deep2 .exs{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:.7rem}
.deep2 .ex{border:1px solid var(--rule);border-radius:.5rem;padding:.6rem .75rem;background:var(--surface2);min-width:0}
.deep2 .ex ol{margin:.3rem 0 .3rem 1.1rem;padding:0}
.deep2 .wrong{border-left:4px solid var(--bad);padding:.4rem .8rem;background:var(--surface2);border-radius:.4rem}
.deep2 .memo{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:.8rem;align-items:center}
@media (max-width:640px){.deep2 .memo{grid-template-columns:minmax(0,1fr)}}
.deep2 figure{margin:.5rem 0}.deep2 figure img{max-width:100%;max-height:440px;width:auto;height:auto;display:block;margin:0 auto;border-radius:.4rem}.deep2 figure figcaption{text-align:center}
table.t th,table.t td{overflow-wrap:normal;word-break:normal;hyphens:manual}
@media(max-width:640px){table.t:has(th:nth-child(3)){min-width:540px}}
@media(max-width:640px){.triad>div{min-width:0}.deep2 figure.dg{overflow-x:auto;-webkit-overflow-scrolling:touch;max-width:100%}.deep2 figure.dg img{width:720px;min-width:720px;max-width:none;max-height:none;height:auto}.deep2 figure.dg figcaption{text-align:left;position:sticky;left:0;max-width:calc(100vw - 4rem)}.deep2 figure.dg::before{content:"Swipe sideways to read the whole chart";display:block;position:sticky;left:0;font-size:.8rem;color:var(--muted,#666)}figure.pic:has(img[src*="img-v2/"]){max-width:100%}figure.pic:has(img[src*="img-v2/"]){overflow-x:auto;-webkit-overflow-scrolling:touch}figure.pic img[src*="img-v2/"]{min-width:760px;max-width:none}figure.pic:has(img[src*="img-v2/"])::after{content:"Swipe sideways to read the whole diagram";display:block;position:sticky;left:0;font-size:.8rem;color:var(--muted,#666);padding:.3rem .2rem 0}}
.idea b:not(:first-child),.cue b:not(:first-child){display:inline;font-size:inherit;letter-spacing:0;text-transform:none;color:inherit;margin:0;font-weight:700}
.deep2 .fm{overflow-x:auto;margin:.4rem 0}.deep2 .fm img{max-width:100%;height:auto}
.deep2 .der{margin:.2rem 0 .6rem 1.1rem;padding:0;font-size:.9rem}
.deep2 .steps{margin:.3rem 0 .6rem 1.1rem;padding:0}
.deep2 .recall details{border:1px solid var(--rule);border-radius:.4rem;padding:.4rem .7rem;margin:.35rem 0;background:var(--surface2)}
.deep2 .recall summary{cursor:pointer;font-weight:600}
.tblwrap{max-width:100%;overflow-x:auto}`;
    document.head.appendChild(st);
  }

  function mathAside(m) {
    if (!m || !m.length) return '';
    return `<aside class="lab2-m" aria-label="The maths"><h4>The maths beside the lab</h4>${m.map(x => `${x.n ? `<p class="small" style="margin:.4rem 0 0"><b>${esc(x.n)}</b></p>` : ''}<figure><img src="${esc(fmS(x.img))}" alt="${esc(x.say || x.n || 'Formula')}" loading="lazy"></figure>${x.say ? `<p class="say">Say it: ${esc(x.say)}</p>` : ''}`).join('')}</aside>`;
  }
  function build(host, title, ctrls, note, m) {
    host.innerHTML = `<div class="lab2"><div class="lab2-l"></div>${mathAside(m)}</div>`;
    const box = host.querySelector('.lab2-l');
    box.innerHTML = `<h3><span>${esc(title)}</span><span class="tag ${note && note.ev ? 'ev' : 'il'}">${note && note.ev ? 'From the primer' : 'Illustrative'}</span></h3>${note && note.d ? `<p class="small muted">${note.d}</p>` : ''}
      <div class="ctrls">${ctrls.map(c => c.type === 'sel' ? `<div><label>${esc(c.l)}<select data-k="${c.k}">${c.o.map(o => `<option value="${esc(o[0])}" ${o[0] == c.v ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select></label></div>`
      : c.type === 'num' ? `<div><label>${esc(c.l)}<input type="number" data-k="${c.k}" value="${c.v}" min="${c.min != null ? c.min : 0}" step="${c.s || 'any'}"></label></div>`
      : `<div><label>${esc(c.l)}: <output data-o="${c.k}"></output><input type="range" data-k="${c.k}" min="${c.min}" max="${c.max}" step="${c.s}" value="${c.v}"></label></div>`).join('')}</div>
      <div class="out" data-out></div><div data-chart></div><div class="work" data-work></div><div class="verdict" data-v hidden></div>`;
    const get = () => { const o = {}; box.querySelectorAll('[data-k]').forEach(i => o[i.dataset.k] = i.tagName === 'SELECT' ? i.value : (isFinite(+i.value) && i.value !== '' ? (i.min !== '' ? Math.max(+i.min, +i.value) : +i.value) : (i.min !== '' ? +i.min : 0))); return o; };
    const fmtO = {}; ctrls.forEach(c => fmtO[c.k] = c.f || (v => f(v, (String(c.s).split('.')[1] || '').length)));
    return {
      get, on(fn) { const run = () => { const v = get(); box.querySelectorAll('[data-o]').forEach(o => o.textContent = fmtO[o.dataset.o](v[o.dataset.o])); fn(v); }; box.addEventListener('input', run); box.addEventListener('change', run); run(); },
      out(items) { box.querySelector('[data-out]').innerHTML = items.map(i => `<div><b class="${i[2] || ''}">${i[0]}</b><span>${esc(i[1])}</span></div>`).join(''); },
      chart(svg) { box.querySelector('[data-chart]').innerHTML = svg; },
      work(lines) { box.querySelector('[data-work]').innerHTML = `<b>The working, line by line</b><ol>${lines.map(l => `<li>${l}</li>`).join('')}</ol>`; },
      verdict(t) { const e = box.querySelector('[data-v]'); e.hidden = !t; e.innerHTML = t || ''; }
    };
  }
  const SRC_D = AGD ? 'Defaults are the 15 December 2026 levels used in the primer: silver $42.40 and gold $3,697.20 (Kitco), SOFR 4.13% (St Louis Fed), VXSLV 55.07% (Perplexity Finance), one-month London silver lease about 1.6% on 1 December (SMM via Limpid Markets). Spreads and sizes are illustrative.' : 'Defaults are the 15 December 2026 levels used in the primer: gold $3,697.20 and silver $42.40 (Kitco), SOFR 4.13% (St Louis Fed), GVZ 29.15% (CBOE via FRED). Lease rates and spreads are illustrative.';

  /* LAB 1: forwards and lease rates */
  W.lab_fwd = (h, p) => {
    const u = build(h, 'Gold and silver forward and lease-rate calculator', [
      { k: 'm', l: 'Metal', type: 'sel', v: M.au ? 'au' : 'ag', o: [['au', 'Gold'], ['ag', 'Silver']] },
      { k: 's', l: 'Spot, $/oz (0 = use the default for the metal)', type: 'num', v: 0 },
      { k: 'r', l: 'Dollar rate r, % a year', min: 0, max: 10, s: 0.01, v: SOFR },
      { k: 'l', l: 'Lease rate l, % a year', min: -1, max: 40, s: 0.05, v: M.lease },
      { k: 'd', l: 'Days to delivery', min: 1, max: 1095, s: 1, v: 182 }],
      { ev: true, d: SRC_D + ' The forward is spot carried at the dollar rate less the lease rate: money market style (simple interest, actual/360) up to one year, continuous beyond.' }, p.m);
    u.on(v => {
      const S = v.s > 0 ? v.s : (v.m === 'au' ? S0 : AG0), r = v.r / 100, l = v.l / 100, t = v.d / 360;
      const F = t <= 1 ? S * (1 + (r - l) * t) : S * Math.exp((r - l) * t), gofo = r - l, sw = F - S;
      u.out([[usd(F, 2), 'forward, $/oz'], [usd(sw, 2), 'forward points (F − S)'], [pct(gofo), 'forward rate, r − l'], [F < S ? 'Backwardation' : 'Contango', 'curve shape'], [usd(sw * (v.m === 'au' ? 100 : 5000), 0), 'points per COMEX contract']]);
      const c = C(), pts = [], pts2 = [];
      for (let d = 1; d <= 365; d += 7) { const tt = d / 360; pts.push([d, S * (1 + (r - l) * tt)]); pts2.push([d, S * (1 + (r - Math.min(l * 4, 0.40)) * tt)]); }
      u.chart(plot({ series: [{ pts, c: c.navy, l: 'Forward at the lease rate set' }, { pts: pts2, c: c.bad, dash: '5 4', l: 'Squeeze: lease four times higher' }], legend: true, xl: 'Days to delivery', yl: '$/oz', alt: 'Forward curve against days', h: 240, yf: x => f(x, S < 100 ? 2 : 0) }));
      u.work([`τ = ${f(v.d)} ÷ 360 = ${f(t, 4)} years.`, `r − l = ${f(v.r, 2)}% − ${f(v.l, 2)}% = ${pct(gofo)}.`,
        t <= 1 ? `F = S × (1 + (r − l) × τ) = ${f(S, 2)} × (1 + ${f(gofo, 4)} × ${f(t, 4)}) = <b>${usd(F, 2)}</b>.` : `F = S × e^((r − l)τ) = ${f(S, 2)} × e^(${f(gofo * t, 4)}) = <b>${usd(F, 2)}</b>.`,
        `Implied lease from any quoted forward: l = r − (F/S − 1)/τ.`]);
      u.verdict(F < S ? 'The lease rate is above the dollar rate, so the forward is below spot: borrowed metal is dearer than borrowed dollars, as in the September 1999 gold and October 2025 silver squeezes (C2, C5).' : 'The forward is above spot: holding metal costs the dollar rate you give up, less what you earn by lending the metal.');
    });
  };

  /* LAB 2: EFP and cash-and-carry */
  W.lab_efp = (h, p) => {
    const u = build(h, 'EFP and cash-and-carry arbitrage', [
      { k: 's', l: 'London spot, $/oz', type: 'num', v: M.S, min: 1 },
      { k: 'efp', l: 'Quoted EFP (COMEX minus London), $/oz', min: M.au ? -5 : -1, max: M.efpmax, s: M.efps, v: M.efp0 },
      { k: 'r', l: 'Dollar rate, %', min: 0, max: 10, s: 0.01, v: SOFR },
      { k: 'l', l: 'Lease rate, %', min: -1, max: 40, s: 0.05, v: M.lease },
      { k: 'd', l: 'Days to futures delivery', min: 1, max: 120, s: 1, v: 30 },
      { k: 'k', l: 'Recast, ship and insure, $/oz', min: 0, max: M.au ? 10 : 1, s: M.au ? 0.05 : 0.01, v: M.efpk },
      { k: 'n', l: `Contracts (${f(M.cs)} oz)`, min: 1, max: M.au ? 10000 : 2000, s: 1, v: M.au ? 1000 : 200 }].concat(M.au ? [
      { k: 'tp', l: 'Probability of a US import tariff, %', min: 0, max: 100, s: 0.5, v: 0 },
      { k: 'th', l: 'Tariff rate if imposed, %', min: 0, max: 50, s: 1, v: 39 }] : []),
      { ev: M.au, d: SRC_D + (M.au ? ' In March 2020 the EFP reached about $60 to $70 when refineries shut and flights stopped (C4). In 2025 the risk of a US tariff took it above $100 on 8 August (Reuters; C7): set a tariff probability to price it.' : ' The silver EFP defaults are illustrative: a normal level of $0.20 and a quote of $0.25. In October 2025 the pull ran the other way: London lease rates near 40% drew metal out of New York (C5).') }, p.m);
    u.on(v => {
      const t = v.d / 360, carry = v.s * (v.r - v.l) / 100 * t, tar = M.au ? v.tp / 100 * v.th / 100 * v.s : 0, fair = carry + v.k + tar, edge = v.efp - fair, oz = v.n * M.cs, E0 = M.efpN;
      u.out([[usd(carry, 2), 'carry, $/oz'], [usd(fair, 2), 'fair EFP, $/oz'], [usd(edge, 2), 'edge over fair', edge >= 0 ? 'up' : 'down'], [big(edge * oz), 'P&L if converged and delivered', edge >= 0 ? 'up' : 'down'], [big(-(v.efp - E0) * oz), `mark-to-market of a short-EFP book against ${usd(E0, 2)}`]]);
      const c = C(), pts = []; for (let i = 0; i <= 40; i++) { const e = M.efpmax * i / 40; pts.push([e, -(e - E0) * oz / 1e6]); }
      u.chart(plot({ series: [{ pts, c: c.bad }], dots: [[v.efp, -(v.efp - E0) * oz / 1e6, c.gold, 5, 'now']], xl: 'EFP, $/oz', xf: x => f(x, M.au ? 0 : 1), yf: x => f(x, 2), yl: 'Short-EFP book, $m', alt: 'Mark-to-market against EFP', h: 230 }));
      u.work([`Carry = S × (r − l) × τ = ${f(v.s, 2)} × (${f(v.r, 2)}% − ${f(v.l, 2)}%) × ${f(t, 4)} = ${usd(carry, 2)}.`, `Fair EFP = carry + logistics${M.au ? ' + p × θ × S' : ''} = ${usd(carry, 2)} + ${usd(v.k, 2)}${M.au ? ' + ' + usd(tar, 2) : ''} = <b>${usd(fair, 2)}</b>.`,
        `Edge = quoted − fair = ${usd(v.efp, 2)} − ${usd(fair, 2)} = ${usd(edge, 2)} an ounce; on ${f(oz)} oz that is ${big(edge * oz)}.`, `A London-long, COMEX-short book marks −Q × (EFP − ${f(E0, 2)}) = ${big(-(v.efp - E0) * oz)}.`]);
      u.verdict(edge > 0 ? 'Buy London, sell COMEX and deliver, if you can recast and fly the bars before expiry. If logistics stop, the edge cannot be captured and the hedge becomes a bet.' : 'The EFP is at or below fair: no cash-and-carry edge.');
    });
  };

  /* LAB 3: Black-76 options and collars with skew */
  W.lab_opt = (h, p) => {
    const u = build(h, 'Black-76 option and collar pricer with skew', [
      { k: 'F', l: 'Forward, $/oz', type: 'num', v: M.opt.F, min: 0.01 },
      { k: 'kp', l: 'Put strike (bought)', type: 'num', v: M.opt.kp, min: 0.01 },
      { k: 'kc', l: 'Call strike (sold)', type: 'num', v: M.opt.kc, min: 0.01 },
      { k: 'v', l: 'At-the-money volatility, %', min: 5, max: M.au ? 80 : 130, s: 0.05, v: M.vol },
      { k: 'sk', l: 'Skew: vol change per 10% of strike, points', min: -10, max: 10, s: 0.1, v: 1.5 },
      { k: 'd', l: 'Days to expiry', min: 7, max: 1095, s: 1, v: 365 },
      { k: 'r', l: 'Dollar rate, %', min: 0, max: 10, s: 0.01, v: SOFR },
      { k: 'q', l: 'Ounces', type: 'num', v: M.au ? 100000 : 3000000, min: 1 }],
      { ev: true, d: SRC_D + ' Volatility at each strike = ATM vol + skew × ln(K/F) ÷ 0.10. A positive skew prices calls dearer than puts, as in gold since 2025.' + (M.au ? '' : ' Silver defaults: forward = $42.40 × (1 + (4.13% − 1.6%) × 1) = $43.47; strikes are illustrative.') }, p.m);
    u.on(v => {
      const t = v.d / 365, r = v.r / 100, vol = K => Math.max(0.01, (v.v + v.sk * Math.log(K / v.F) / 0.10) / 100);
      const P = b76(v.F, v.kp, vol(v.kp), t, r, 'p'), Cc = b76(v.F, v.kc, vol(v.kc), t, r, 'c'), net = P.p - Cc.p;
      u.out([[usd(P.p, 2), `put at ${f(vol(v.kp) * 100, 2)}% vol`], [usd(Cc.p, 2), `call at ${f(vol(v.kc) * 100, 2)}% vol`], [usd(net, 2), 'collar cost per oz (put − call)', net > 0 ? 'down' : 'up'], [big(net * v.q), 'collar cost on the ounces'], [f(P.d - Cc.d, 3), 'collar delta per oz'], [big((P.vega - Cc.vega) * v.q), 'vega per vol point']]);
      const c = C(), pts = [], pp = [];
      for (let s = v.F * 0.6, i = 0; i <= 80; i++, s += v.F / 100) { pts.push([s, (Math.max(v.kp - s, 0) - Math.max(s - v.kc, 0) - net) * v.q / 1e6]); pp.push([s, (s - v.F) * v.q / 1e6]); }
      u.chart(plot({ series: [{ pts, c: c.navy, l: 'Collar at expiry, net of cost' }, { pts: pp, c: c.muted, dash: '4 3', l: 'Unhedged ounces' }], legend: true, vlines: [[v.kp, 'put'], [v.kc, 'call']], xl: M.Nm + ' at expiry, $/oz', yl: '$m', alt: 'Collar payoff', h: 250 }));
      const v1 = vol(v.kp) * Math.sqrt(t), d1 = (Math.log(v.F / v.kp) + v1 * v1 / 2) / v1;
      u.work([`τ = ${f(v.d)} ÷ 365 = ${f(t, 4)}; put vol σ = ${f(vol(v.kp) * 100, 2)}%, so σ√τ = ${f(v1, 4)}.`, `d₁ = [ln(F/K) + σ²τ/2] ÷ σ√τ = [ln(${f(v.F)}/${f(v.kp)}) + ${f(v1 * v1 / 2, 4)}] ÷ ${f(v1, 4)} = ${f(d1, 4)}; d₂ = ${f(d1 - v1, 4)}.`,
        `Put = e^(−rτ)[K N(−d₂) − F N(−d₁)] = <b>${usd(P.p, 2)}</b>; call by the same formula at its own vol = <b>${usd(Cc.p, 2)}</b>.`, `Collar = put − call = ${usd(net, 2)} an ounce × ${f(v.q)} oz = ${big(net * v.q)}.`]);
      u.verdict(Math.abs(net) < 2 ? 'Close to zero cost: the producer gives away upside above the call to pay for the floor. In 1999 sold calls are what turned Ashanti’s hedge into a squeeze (C2).' : net > 0 ? 'The put costs more than the call earns: the hedger pays a premium.' : 'The call earns more than the put costs: the hedger receives cash but has sold more upside.');
    });
  };

  /* LAB 4: gold–silver ratio */
  W.lab_gsr = (h, p) => {
    const u = build(h, 'Gold–silver ratio trade simulator', [
      { k: 'n', l: 'Dollar size of each leg, $m', min: 1, max: 100, s: 1, v: 10 },
      { k: 'side', l: 'Position', type: 'sel', v: 'ls', o: [['ls', 'Long silver, short gold (ratio to fall)'], ['lg', 'Long gold, short silver (ratio to rise)']] },
      { k: 'rg', l: 'Gold return, %', min: -40, max: 40, s: 0.1, v: -9 },
      { k: 'rs', l: 'Silver return, %', min: -60, max: 60, s: 0.1, v: -26.4 }],
      { ev: true, d: `Ratio today ${f(S0 / AG0, 2)} = $3,697.20 ÷ $42.40 (Kitco, 15 Dec 2026). Defaults are the 30 January 2026 moves (CNBC; C6).` }, p.m);
    u.on(v => {
      const sgn = v.side === 'ls' ? 1 : -1, N = v.n * 1e6, pl = sgn * (N * v.rs / 100 - N * v.rg / 100), R0 = S0 / AG0, R1 = R0 * (1 + v.rg / 100) / (1 + v.rs / 100);
      u.out([[big(pl), 'P&L', pl >= 0 ? 'up' : 'down'], [f(R1, 2), 'new ratio'], [pct(R1 / R0 - 1), 'ratio change'], [big(N * 0.11), 'margin on the silver leg at 11% of notional (CME rate from 27 Jan 2026)']]);
      const c = C(), pts = []; for (let s = -60; s <= 60; s += 2) pts.push([s, sgn * (N * s / 100 - N * v.rg / 100) / 1e6]);
      u.chart(plot({ series: [{ pts, c: c.navy }], dots: [[v.rs, pl / 1e6, c.gold, 5, 'now']], xl: 'Silver return, % (gold return held)', yl: '$m', alt: 'Ratio trade P&L', h: 230 }));
      u.work([`P&L = side × N × (r_Ag − r_Au) = ${sgn > 0 ? '+' : '−'}${big(N)} × (${f(v.rs, 1)}% − ${f(v.rg, 1)}%) = <b>${big(pl)}</b>.`, `R₁ = R₀ × (1 + r_Au) ÷ (1 + r_Ag) = ${f(R0, 2)} × ${f(1 + v.rg / 100, 4)} ÷ ${f(1 + v.rs / 100, 4)} = ${f(R1, 2)}.`, 'Equal dollar legs remove the gold level but not the relative move: the trade is a bet on silver’s beta to gold.']);
      u.verdict('On 30 January 2026 the ratio rose 23.69% in one day (Hindu BusinessLine), more than a year of normal movement: stress ratio books with a one-day jump, not a correlation.');
    });
  };

  /* LAB 5: SA-CCR and NSFR */
  W.lab_saccr = (h, p) => {
    const u = build(h, 'SA-CCR and NSFR calculator for bullion', [
      { k: 'oz', l: `Ounces of ${M.nm} forward`, type: 'num', v: M.ozF, min: 1 },
      { k: 's', l: `${M.Nm} price, $/oz`, type: 'num', v: M.S, min: 0.01 },
      { k: 'm', l: 'Maturity, years', min: 0.1, max: 5, s: 0.05, v: 1 },
      { k: 'mtm', l: 'Mark-to-market to the bank, $m', min: -50, max: 50, s: 0.1, v: 0 },
      { k: 'col', l: 'Collateral held, $m', min: 0, max: 50, s: 0.1, v: 0 },
      { k: 'rw', l: 'Counterparty risk weight, %', min: 20, max: 150, s: 5, v: 100 },
      { k: 'phys', l: `Physical ${M.nm} held unencumbered, $m`, min: 0, max: 1000, s: 1, v: M.phys }],
      { ev: true, d: 'Supervisory factor 18% for precious metals (Basel CRE52); EAD = 1.4 × (RC + PFE); capital at 8% of risk-weighted assets; NSFR required stable funding 85% on physical gold (Basel NSFR)' + (M.au ? '.' : '; silver is a physically traded commodity and takes the same 85%.') + ' Unmargined, multiplier taken as 1.' }, p.m);
    u.on(v => {
      const Nn = v.oz * v.s, mf = Math.sqrt(Math.min(v.m, 1)), add = 0.18 * Nn * mf, rc = Math.max(v.mtm * 1e6 - v.col * 1e6, 0), ead = 1.4 * (rc + add), rwa = ead * v.rw / 100, cap = rwa * 0.08, rsf = 0.85 * v.phys * 1e6;
      u.out([[big(Nn), 'adjusted notional'], [big(add), 'PFE add-on'], [big(rc), 'replacement cost'], [big(ead), 'exposure at default'], [big(cap), 'capital at 8%'], [big(cap * 0.10), 'yearly cost at 10% cost of equity'], [big(rsf), 'NSFR stable funding needed for the bars']]);
      const c = C(), pts = []; for (let m = 0.1; m <= 5; m += 0.1) pts.push([m, 1.4 * (rc + 0.18 * Nn * Math.sqrt(Math.min(m, 1))) / 1e6]);
      u.chart(plot({ series: [{ pts, c: c.navy }], dots: [[v.m, ead / 1e6, c.gold, 5, 'now']], xl: 'Maturity, years', yl: 'EAD, $m', alt: 'EAD against maturity', h: 220 }));
      u.work([`Adjusted notional = ${f(v.oz)} oz × ${usd(v.s, 2)} = ${big(Nn)}.`, `Maturity factor = √min(M, 1) = √${f(Math.min(v.m, 1), 2)} = ${f(mf, 4)}.`, `PFE add-on = 18% × ${big(Nn)} × ${f(mf, 4)} = ${big(add)}.`,
        `RC = max(MtM − collateral, 0) = ${big(rc)}; EAD = 1.4 × (${big(rc)} + ${big(add)}) = <b>${big(ead)}</b>.`, `Capital = EAD × ${f(v.rw)}% × 8% = ${big(cap)}. NSFR RSF = 85% × ${big(v.phys * 1e6)} = ${big(rsf)}.`]);
      u.verdict(`The maturity factor stops rising after one year, so long-dated ${M.nm} forwards cost little more capital than one-year ones; collateral only reduces the replacement cost, not the add-on, unless the netting set is margined.`);
    });
  };

  /* LAB 6: fine weight and assay */
  W.lab_assay = (h, p) => {
    const u = build(h, 'Fine-weight and assay calculator', [
      { k: 'g', l: 'Gross weight, troy oz', type: 'num', v: M.au ? 400.125 : 1000.3, min: 1 },
      { k: 'fin', l: 'Fineness, parts per 1,000', min: 900, max: 999.99, s: 0.01, v: M.au ? 995.6 : 999.5 },
      { k: 'm', l: 'Metal', type: 'sel', v: M.au ? 'au' : 'ag', o: [['au', 'Gold (LBMA rounds fine weight down to 0.025 oz)'], ['ag', 'Silver (LBMA rounds to 0.1 oz)']] },
      { k: 'px', l: 'Price, $/fine oz (0 = default)', type: 'num', v: 0 },
      { k: 'n', l: 'Number of bars', min: 1, max: 1000, s: 1, v: 1 }],
      { ev: true, d: 'One troy ounce is 31.1034768 g. London Good Delivery gold: 350–430 fine oz, at least 995.0; silver: 750–1,100 oz, at least 999.0 (LBMA). Unallocated accounts are in fine ounces.' }, p.m);
    u.on(v => {
      const step = v.m === 'au' ? 0.025 : 0.1, raw = v.g * v.fin / 1000, fine = Math.floor(raw / step + 1e-9) * step, px = v.px > 0 ? v.px : (v.m === 'au' ? S0 : AG0);
      u.out([[f(raw, 4), 'fine oz before rounding'], [f(fine, 3), 'fine oz credited per bar'], [usd(fine * px, 2), 'value per bar'], [big(fine * px * v.n), 'value of all bars'], [f(v.g * 31.1034768 / 1000, 3), 'gross kg per bar']]);
      u.work([`Fine = gross × fineness ÷ 1,000 = ${f(v.g, 3)} × ${f(v.fin, 2)} ÷ 1,000 = ${f(raw, 4)} oz.`, `Round down to the nearest ${step} oz: <b>${f(fine, 3)} oz</b>.`, `Value = ${f(fine, 3)} × ${usd(px, 2)} = ${usd(fine * px, 2)}; × ${f(v.n)} bars = ${big(fine * px * v.n)}.`]);
      u.chart('');
      u.verdict(v.m === 'au' && (fine < 350 || fine > 430 || v.fin < 995) ? 'Outside London Good Delivery limits: the bar must be refined or recast before it can settle in London.' : v.m === 'ag' && (v.g < 750 || v.g > 1100 || v.fin < 999) ? 'Outside the London Good Delivery silver range.' : 'Within the London Good Delivery range.');
    });
  };

  /* LAB 7: lease, loan and deposit */
  W.lab_lease = (h, p) => {
    const u = build(h, `${M.Nm} lease, loan and deposit calculator`, [
      { k: 'oz', l: 'Ounces lent', type: 'num', v: M.ozL, min: 1 },
      { k: 's', l: 'Price, $/oz', type: 'num', v: M.S, min: 0.01 },
      { k: 'l', l: 'Lease rate to the borrower, %', min: 0, max: 40, s: 0.05, v: M.leaseL },
      { k: 'dep', l: 'Rate paid to the depositor of the metal, %', min: 0, max: 30, s: 0.05, v: M.au ? 0.35 : 1.0 },
      { k: 'd', l: 'Days', min: 1, max: 730, s: 1, v: 365 },
      { k: 'set', l: 'Fee settled in', type: 'sel', v: 'oz', o: [['oz', 'Ounces'], ['usd', 'Dollars at the fixing']] }],
      { ev: false, d: SRC_D + ' Lease fees accrue on value, actual/360, and are often paid in metal.' }, p.m);
    u.on(v => {
      const t = v.d / 360, fee = v.oz * v.l / 100 * t, cost = v.oz * v.dep / 100 * t, mar = fee - cost;
      u.out([[f(fee, 2) + ' oz', 'lease fee from borrower'], [usd(fee * v.s), 'fee in dollars'], [f(cost, 2) + ' oz', 'paid to depositor'], [usd(mar * v.s), 'bank spread', mar >= 0 ? 'up' : 'down'], [big(v.oz * v.s), 'value of metal at risk']]);
      const c = C(), pts = []; for (let l = 0; l <= 40; l += 1) pts.push([l, v.oz * l / 100 * t * v.s / 1e6]);
      u.chart(plot({ series: [{ pts, c: c.navy }], dots: [[v.l, fee * v.s / 1e6, c.gold, 5, 'now']], xl: 'Lease rate, %', yl: 'Fee, $m', alt: 'Fee against lease rate', h: 220 }));
      u.work([`τ = ${f(v.d)} ÷ 360 = ${f(t, 4)}.`, `Fee = Q × l × τ = ${f(v.oz)} × ${f(v.l, 2)}% × ${f(t, 4)} = <b>${f(fee, 2)} oz</b> (${usd(fee * v.s)} at ${usd(v.s, 2)}).`, `Depositor cost = ${f(v.oz)} × ${f(v.dep, 2)}% × ${f(t, 4)} = ${f(cost, 2)} oz; spread = ${f(mar, 2)} oz = ${usd(mar * v.s)}.`]);
      u.verdict('Fees paid in ounces leave the borrower with price risk on the fee; fees in dollars do not. At the 30% lease rates of October 2025 (C5), the fee on this loan would be ' + usd(v.oz * 0.30 * t * v.s) + '.');
    });
  };

  /* LAB 8: structured note */
  W.lab_note = (h, p) => {
    const u = build(h, 'Structured-note builder: capital protection and participation', [
      { k: 'n', l: 'Note size, $m', min: 1, max: 200, s: 1, v: 50 },
      { k: 'y', l: 'Years', min: 1, max: 7, s: 1, v: 3 },
      { k: 'r', l: 'Bank funding rate, %', min: 0, max: 10, s: 0.01, v: 4.5 },
      { k: 'prot', l: 'Capital protected, %', min: 80, max: 100, s: 1, v: 100 },
      { k: 'fee', l: 'Bank fee and hedging cost, % of note', min: 0, max: 5, s: 0.05, v: 1.5 },
      { k: 'v', l: 'Volatility, %', min: 5, max: M.au ? 60 : 130, s: 0.05, v: M.vol },
      { k: 'cap', l: `Cap on ${M.nm} rise, % (0 = no cap)`, min: 0, max: 150, s: 1, v: 0 }],
      { ev: false, d: SRC_D + ' The note buys a zero-coupon bond to return the protected capital and spends the rest on at-the-money ' + M.nm + ' calls.' }, p.m);
    u.on(v => {
      const zc = v.prot / 100 * Math.exp(-v.r / 100 * v.y), budget = 1 - zc - v.fee / 100, F = M.S * Math.exp((v.r / 100 - M.lease / 100) * v.y);
      const call = b76(F, F, v.v / 100, v.y, v.r / 100, 'c').p / F, capc = v.cap > 0 ? b76(F, F * (1 + v.cap / 100), v.v / 100, v.y, v.r / 100, 'c').p / F : 0;
      const part = budget / (call - capc);
      u.out([[pct(zc), 'zero-coupon cost'], [pct(budget), 'option budget'], [pct(call - capc), v.cap ? 'call-spread cost, % of forward' : 'ATM call cost, % of forward'], [pct(part, 1), `participation in the ${M.nm} rise`, part > 0 ? 'up' : 'down'], [big(v.n * 1e6 * budget), 'option premium spent']]);
      const c = C(), pts = []; for (let g = -50; g <= 150; g += 5) pts.push([g, v.prot + part * 100 * Math.min(Math.max(g / 100, 0), v.cap > 0 ? v.cap / 100 : 9)]);
      u.chart(plot({ series: [{ pts, c: c.navy }], xl: `${M.Nm} change over the term, %`, yl: 'Repaid, % of note', alt: 'Note payoff', h: 220 }));
      u.work([`Zero-coupon = protection × e^(−rT) = ${f(v.prot)}% × e^(−${f(v.r / 100 * v.y, 4)}) = ${pct(zc)}.`, `Budget = 100% − ${pct(zc)} − fee ${f(v.fee, 2)}% = ${pct(budget)}.`, `ATM call (Black-76) = ${pct(call)} of the forward${v.cap ? `; less a call at +${f(v.cap)}% worth ${pct(capc)}` : ''}.`, `Participation = budget ÷ option cost = <b>${pct(part, 1)}</b>.`]);
      u.verdict(part < 0.3 ? 'Low participation: high volatility and low rates make options dear and the bond cheap to build. A cap or less protection raises it.' : 'Participation is the share of every 1% ' + M.nm + ' rise the investor receives at maturity.');
    });
  };

  /* LAB 9: metal repo and haircut */
  W.lab_repo = (h, p) => {
    const u = build(h, `${M.Nm} repo and haircut calculator`, [
      { k: 'oz', l: 'Ounces delivered as collateral', type: 'num', v: M.ozR, min: 1 },
      { k: 's', l: 'Price, $/oz', type: 'num', v: M.S, min: 0.01 },
      { k: 'hc', l: 'Haircut, %', min: 0, max: 60, s: 0.5, v: M.hairc },
      { k: 'r', l: 'Repo rate, %', min: 0, max: 10, s: 0.01, v: 4.60 },
      { k: 'd', l: 'Days', min: 1, max: 365, s: 1, v: 90 },
      { k: 'trig', l: 'Margin trigger: cover below, %', min: 100, max: 130, s: 1, v: 110 },
      { k: 'mpor', l: 'Holding period for the supervisory haircut, days', min: 1, max: 20, s: 1, v: 5 }],
      { ev: true, d: M.au ? 'Supervisory haircut for gold: 20% for a 10-day holding period, scaled by √(days/10) (Basel CRE22). Defaults follow T12 (illustrative fund, 4.60% repo).'
        : 'Gold is eligible financial collateral in Basel CRE22.34 with a 20% supervisory haircut; silver is not on the list, so a silver repo earns no capital relief and the full cash is the exposure. Sizes, haircut and 4.60% repo rate are illustrative.' }, p.m);
    u.on(v => {
      const val = v.oz * v.s, cash = val * (1 - v.hc / 100), int = cash * v.r / 100 * v.d / 360, rep = cash + int, sh = M.au ? 0.20 * Math.sqrt(v.mpor / 10) : 1, trigS = v.trig / 100 * rep / v.oz;
      u.out([[big(val), 'collateral value'], [big(cash), 'cash lent'], [big(int), 'repo interest'], [big(rep), 'repurchase price'], [usd(trigS, 2), `${M.nm} price that triggers a margin call`], [pct((trigS - v.s) / v.s, 1), 'fall to the trigger'], [M.au ? pct(sh) : 'None', M.au ? 'supervisory haircut' : 'collateral recognised for capital (not eligible)'], [big(Math.max(0, cash - val * (1 - sh))), 'exposure after the supervisory haircut']]);
      const c = C(), pts = []; for (let i = 0; i <= 70; i++) { const x = 0.5 + i / 100; pts.push([x * 100 - 100, (v.oz * v.s * x) / rep * 100]); }
      u.chart(plot({ series: [{ pts, c: c.navy }], hlines: [[v.trig, 'trigger'], [100, 'cash lent plus interest']], xl: `${M.Nm} price change, %`, yl: 'Cover, %', alt: `Collateral cover against ${M.nm} move`, h: 220 }));
      u.work([`Cash = Q × S × (1 − h) = ${f(v.oz)} × ${usd(v.s, 2)} × ${f(1 - v.hc / 100, 3)} = ${big(cash)}.`, `Interest = cash × r × days ÷ 360 = ${big(int)}; repurchase = ${big(rep)}.`, `Trigger price = trigger × repurchase ÷ Q = ${f(v.trig)}% × ${big(rep)} ÷ ${f(v.oz)} = <b>${usd(trigS, 2)}</b>.`,
        M.au ? `Supervisory haircut = 20% × √(${f(v.mpor)}/10) = ${pct(sh)}; E* = max(0, cash − value × (1 − H)) = ${big(Math.max(0, cash - val * (1 - sh)))}.` : `Silver is not eligible collateral (CRE22.34), so H is effectively 100%: E* = cash = ${big(cash)}, risk-weighted as an unsecured loan to the fund.`]);
      u.verdict('Silver fell 78% between January and March 1980 (C1): no haircut short of full payment survives that, so lenders also cap the size of any one client.');
    });
  };

  /* In-depth reader */
  /* LAB 10: gold metal loans to Indian and Chinese banks (T14) */
  W.lab_gml = (h, p) => {
    const u = build(h, 'Gold metal loan and lease calculator: London to India or China', [
      { k: 't', l: 'Tonnes lent', type: 'num', v: 5, min: 0.001 },
      { k: 's', l: 'Gold price at drawing, $/oz', type: 'num', v: S0, min: 1 },
      { k: 'sT', l: 'Gold price at maturity (LBMA Gold Price PM), $/oz', type: 'num', v: S0, min: 1 },
      { k: 'l', l: 'London lease rate l, % a year', min: 0, max: 10, s: 0.05, v: 0.2 },
      { k: 'sp', l: 'Bullion bank spread s, basis points', min: 0, max: 200, s: 5, v: 60 },
      { k: 'rj', l: 'Rate the jewellers pay r_j, % a year', min: 0, max: 10, s: 0.05, v: 2.7 },
      { k: 'd', l: 'Days drawn', min: 1, max: 270, s: 1, v: 180 }],
      { ev: false, d: 'Gold $3,697.20 at the 15 December 2026 close (Kitco). Lease rate, spread and jeweller rate are illustrative; jewellers in India paid 2.40–3.10% (Kalyan Jewellers, March 2026). Imports on loan basis run up to 180 days and domestic gold metal loans up to 270 days (RBI).' }, p.m);
    u.on(v => {
      const oz = v.t * 1e6 / 31.1034768, V = oz * v.s, tau = v.d / 360, s = v.sp / 1e4, l = v.l / 100, rj = v.rj / 100;
      const fee = V * (l + s) * tau, bb = V * s * tau, intj = V * rj * tau, mar = intj - fee, ls = rj - s;
      const pay = oz * v.sT, rev = oz * (v.sT - v.s), rwa = 0.5 * V, k = 0.08 * rwa;
      u.out([[f(oz, 0) + ' oz', 'ounces lent'], [big(V), 'value at drawing'], [big(fee), 'lease fee to the bullion bank'], [big(bb), 'bullion bank spread', bb >= 0 ? 'up' : 'down'],
             [big(mar), 'Indian or Chinese bank margin', mar >= 0 ? 'up' : 'down'], [f(100 * ls, 2) + '%', 'breakeven lease rate'], [big(pay), 'dollars paid at maturity']]);
      const c = C(), pts = []; for (let x = 0; x <= 10.0001; x += 0.25) pts.push([x, V * (rj - x / 100 - s) * tau / 1e6]);
      u.chart(plot({ series: [{ pts, c: c.navy }], dots: [[v.l, mar / 1e6, mar >= 0 ? c.gold : c.bad, 5, 'now']], xl: 'London lease rate, %', yl: 'Bank margin, $m', alt: 'Indian or Chinese bank margin against the lease rate', h: 220 }));
      u.work([`Ounces Q = ${(+v.t).toLocaleString('en-GB', { maximumFractionDigits: 3 })} t × 1,000,000 g ÷ 31.1034768 = ${f(oz, 0)} oz; value V = Q × S = ${f(oz, 0)} × ${usd(v.s, 2)} = <b>${big(V)}</b>.`,
              `τ = ${f(v.d)} ÷ 360 = ${f(tau, 4)}. Lease fee = V × (l + s) × τ = ${big(V)} × (${f(v.l, 2)}% + ${f(v.sp / 100, 2)}%) × ${f(tau, 4)} = <b>${big(fee)}</b>, paid in dollars.`,
              `The bullion bank borrows the same ounces in London at l, so it keeps V × s × τ = <b>${big(bb)}</b>.`,
              `Jewellers pay V × r_j × τ = ${big(V)} × ${f(v.rj, 2)}% × ${f(tau, 4)} = ${big(intj)}. Bank margin Π = ${big(intj)} − ${big(fee)} = <b>${big(mar)}</b>.`,
              `Breakeven lease rate l* = r_j − s = ${f(v.rj, 2)}% − ${f(v.sp / 100, 2)}% = <b>${f(100 * ls, 2)}%</b>.`,
              `At maturity the bank pays Q × S_T = ${f(oz, 0)} × ${usd(v.sT, 2)} = <b>${big(pay)}</b> in dollars. Gold loan and gold metal loans both move by ${big(rev)}, so the price change has no profit effect.`,
              `Bullion bank capital: 50% risk weight for a BBB bank, RWA ${big(rwa)}, capital at 8% <b>${big(k)}</b>.`]);
      u.verdict(mar < 0 ? `The lease rate is above the breakeven of ${f(100 * ls, 2)}%: fixed-rate drawings lose ${big(-mar)}. This is the 2024–25 squeeze, when Indian jewellers paid between 2% and 7.5%.` : `The gold stays in India or China; the bullion bank is paid ${big(pay)} in dollars at the fixing. Raise the lease rate above ${f(100 * ls, 2)}% to see the margin turn negative.`);
    });
  };

  /* LAB 11: Shanghai and India premiums */
  W.lab_sge = (h, p) => {
    const u = build(h, 'Shanghai and India premium and import-arbitrage calculator', [
      { k: 's', l: 'London spot, $/oz', type: 'num', v: S0, min: 1 },
      { k: 'pg', l: 'SGE Au99.99, yuan per gram', type: 'num', v: 798.46, min: 1 },
      { k: 'x', l: 'USD/CNY', type: 'num', v: 6.7036, min: 0.1 },
      { k: 'kr', l: 'Recast to kilobars, $/oz', min: 0, max: 5, s: 0.05, v: 1.2 },
      { k: 'kf', l: 'Freight and insurance, $/oz', min: 0, max: 5, s: 0.05, v: 0.8 },
      { k: 'd', l: 'Days of dollar funding', min: 1, max: 60, s: 1, v: 10 },
      { k: 't', l: 'Tonnes imported', min: 0.5, max: 20, s: 0.5, v: 2 },
      { k: 'mcx', l: 'India MCX price converted, $/oz', type: 'num', v: 4285.94, min: 1 },
      { k: 'duty', l: 'India customs duty (basic + AIDC), %', min: 0, max: 20, s: 0.25, v: 15 }],
      { ev: true, d: 'Defaults: SGE ¥798.46/g and USD/CNY 6.7036 (SGE; Trading Economics), London $3,697.20 (Kitco), MCX ₹126,745 per 10 g at ₹91.98 = $4,285.94 (MCX), India duty 15% since 13 May 2026 (Reuters). Recast, freight and funding days are illustrative; only quota-holding banks may import into China (T15).' }, p.m);
    u.on(v => {
      const G = 31.1034768, sus = v.pg * G / v.x, pr = sus - v.s, fin = v.s * SOFR / 100 * v.d / 360, k = v.kr + v.kf + fin, oz = v.t * 1e6 / G, mar = oz * (pr - k);
      const par = v.s * (1 + v.duty / 100), inp = v.mcx - par;
      u.out([[usd(sus, 2), 'SGE price in $/oz'], [usd(pr, 2), 'Shanghai premium over London', pr >= 0 ? 'up' : 'down'], [usd(k, 2), 'breakeven premium'], [big(mar), `importer margin on ${f(v.t, 1)} t`, mar >= 0 ? 'up' : 'down'], [usd(par, 2), 'India duty-paid parity'], [usd(inp, 2), 'India premium (+) or discount (−)', inp >= 0 ? 'up' : 'down']]);
      const c = C(), pts = []; for (let i = 0; i <= 40; i++) { const q = -20 + i * 2; pts.push([q, oz * (q - k) / 1e6]); }
      u.chart(plot({ series: [{ pts, c: c.navy }], dots: [[pr, mar / 1e6, mar >= 0 ? c.gold : c.bad, 5, 'now']], vlines: [[k, 'breakeven']], xl: 'Shanghai premium, $/oz', yl: 'Import margin, $m', alt: 'Import margin against the Shanghai premium', h: 230 }));
      u.work([`SGE in dollars = ¥${f(v.pg, 2)} × 31.1034768 ÷ ${f(v.x, 4)} = <b>${usd(sus, 2)}</b>; premium π = ${usd(sus, 2)} − ${usd(v.s, 2)} = <b>${usd(pr, 2)}</b>.`,
        `Funding = S × r × d ÷ 360 = ${f(v.s, 2)} × ${f(SOFR, 2)}% × ${f(v.d)} ÷ 360 = ${usd(fin, 2)}; breakeven π* = ${f(v.kr, 2)} + ${f(v.kf, 2)} + ${f(fin, 2)} = <b>${usd(k, 2)}</b>.`,
        `Ounces = ${f(v.t, 1)} t × 1,000,000 ÷ 31.1034768 = ${f(oz)}; margin = Q × (π − π*) = <b>${big(mar)}</b>.`,
        `India parity = S × (1 + duty) = ${usd(v.s, 2)} × ${f(1 + v.duty / 100, 4)} = ${usd(par, 2)}; MCX ${usd(v.mcx, 2)} − parity = <b>${usd(inp, 2)}</b> (3% GST is charged on top at retail).`]);
      u.verdict(pr > k ? 'The Shanghai premium covers the cost of getting kilobars into China: a quota-holding bank imports and sells on the SGE.' : 'The premium does not cover recasting, freight and funding: no import. A discount would pull metal out through Hong Kong or the SGE international board.');
    });
  };

  /* LAB 15: Shanghai premium, Hong Kong arbitrage and silver VAT */
  W.lab_shx = (h, p) => {
    const u = build(h, 'Shanghai premium, Hong Kong arbitrage and silver VAT calculator', [
      { k: 'm', l: 'Metal', type: 'sel', v: M.au ? 'au' : 'ag', o: [['au', 'Gold, ¥/g'], ['ag', 'Silver, ¥/kg (with VAT)']] },
      { k: 'pg', l: 'Shanghai gold, ¥/g (SHAU or Au99.99)', type: 'num', v: 798.46, min: 1 },
      { k: 'pk', l: 'Shanghai silver, ¥/kg (Ag(T+D))', type: 'num', v: 10165, min: 1 },
      { k: 'x', l: 'USD/CNY', type: 'num', v: 6.7036, min: 0.1 },
      { k: 'sau', l: 'London gold, $/oz', type: 'num', v: S0, min: 1 },
      { k: 'sag', l: 'London silver, $/oz', type: 'num', v: AG0, min: 0.01 },
      { k: 'rt', l: 'Route', type: 'sel', v: 'hk', o: [['hk', 'Via Hong Kong vault'], ['dir', 'Straight import']] },
      { k: 'kr', l: 'Recast and refining, $/oz', min: 0, max: 5, s: 0.05, v: M.au ? 1.2 : 0.05 },
      { k: 'kf', l: 'Freight, insurance and customs, $/oz', min: 0, max: 5, s: 0.05, v: M.au ? 0.9 : 0.15 },
      { k: 'd', l: 'Days of dollar funding', min: 1, max: 60, s: 1, v: 12 },
      { k: 't', l: 'Tonnes', min: 0.5, max: 50, s: 0.5, v: 2 },
      { k: 'df', l: 'Au(T+D) deferral fee, % a day', min: 0, max: 0.05, s: 0.001, v: 0.011 },
      { k: 'dd', l: 'Hedge and deferral fee', type: 'sel', v: 'off', o: [['off', 'SHAU sale, no fee'], ['rec', 'T+D short, receive'], ['pay', 'T+D short, pay']] }],
      { ev: true, d: 'Defaults: SGE Au99.99 ¥798.46/g and Ag(T+D) ¥10,165/kg, 15 Dec 2026 (SGE daily report); USD/CNY 6.7036 (Trading Economics); London $3,697.20 and $42.40 (Kitco); deferral fee 0.011% a day (SGE notice). Freight, recast and days are illustrative. Shanghai silver prices include 13% VAT (BullionStar); gold traded on the SGE is VAT-free (WGC). T19.' }, p.m);
    u.on(v => {
      const au = v.m === 'au', G = 31.1034768, KG = 32.1507466, S = au ? v.sau : v.sag;
      const gross = au ? v.pg * G / v.x : v.pk / KG / v.x, net = au ? gross : gross / 1.13, raw = gross - S, pr = net - S;
      const fin = S * SOFR / 100 * v.d / 360, k = v.kr + v.kf + fin, oz = v.t * 1e6 / G;
      const fee = v.dd === 'off' ? 0 : (v.dd === 'rec' ? 1 : -1) * net * v.df / 100 * v.d, kk = k - fee;
      const forced = oz * (pr - kk), opt = v.rt === 'hk' ? Math.max(forced, 0) : forced;
      u.out([[usd(gross, 2), au ? 'Shanghai in $/oz' : 'Shanghai in $/oz, with VAT'], [usd(raw, 2), 'headline premium', raw >= 0 ? 'up' : 'down'],
        [usd(pr, 2), au ? 'premium (no VAT on SGE gold)' : 'premium after removing 13% VAT', pr >= 0 ? 'up' : 'down'], [usd(kk, 2), 'breakeven premium'],
        [big(forced), 'import P&L if committed', forced >= 0 ? 'up' : 'down'], [big(opt), v.rt === 'hk' ? 'P&L with the Hong Kong option' : 'P&L, straight import', opt >= 0 ? 'up' : 'down']]);
      const c = C(), a = [], b = [], lo = au ? -200 : -5, hi = au ? 200 : 5, st = (hi - lo) / 40;
      for (let i = 0; i <= 40; i++) { const q = lo + i * st, y = oz * (q - kk) / 1e6; a.push([q, y]); b.push([q, Math.max(y, 0)]); }
      u.chart(plot({ series: [{ pts: a, c: c.bad, l: 'Committed import' }, { pts: b, c: c.navy, dash: '4 3', l: 'Wait in Hong Kong' }], legend: true, dots: [[pr, (v.rt === 'hk' ? opt : forced) / 1e6, c.gold, 5, 'now']], vlines: [[kk, 'breakeven']], xl: 'Premium, $/oz', yl: 'P&L, $m', alt: 'Import P&L against the Shanghai premium, committed and with the Hong Kong option', h: 240 }));
      u.work([au ? `Gold: ¥${f(v.pg, 2)} × 31.1034768 ÷ ${f(v.x, 4)} = <b>${usd(gross, 2)}</b>; premium π = ${usd(gross, 2)} − ${usd(S, 2)} = <b>${usd(pr, 2)}</b>.`
                 : `Silver: ¥${f(v.pk)} ÷ 32.1507466 ÷ ${f(v.x, 4)} = ${usd(gross, 2)} with VAT; ÷ 1.13 = ${usd(net, 2)}; premium = ${usd(net, 2)} − ${usd(S, 2)} = <b>${usd(pr, 2)}</b> (headline ${usd(raw, 2)}, ${f(100 * raw / S, 1)}%).`,
        `Funding S × r × d ÷ 360 = ${usd(fin, 2)}; costs k = ${f(v.kr, 2)} + ${f(v.kf, 2)} + ${f(fin, 2)} = ${usd(k, 2)}.`,
        v.dd === 'off' ? `Sold at the SHAU auction: no deferral fee; breakeven π* = k = <b>${usd(kk, 2)}</b>.` : `Deferral fee on the T+D short (longs pay shorts if you receive): ${usd(net, 2)} × ${f(v.df, 3)}% × ${f(v.d)} days = ${usd(Math.abs(fee), 2)} ${fee >= 0 ? 'received' : 'paid'}; breakeven π* = <b>${usd(kk, 2)}</b>.`,
        `Ounces ${f(oz)}; committed P&L = Q(π − π*) = <b>${big(forced)}</b>; ${v.rt === 'hk' ? `with the Hong Kong option Q max(π − π*, 0) = <b>${big(opt)}</b>` : 'no option: mainland metal cannot be re-exported'}.`]);
      u.verdict(pr > kk ? 'The premium pays for the trip: import under the quota and deliver to the SGE.' : (v.rt === 'hk' ? 'The premium does not pay: keep the metal in the Hong Kong vault or re-export it. The option to wait is worth exactly the loss you avoid.' : 'The premium does not pay and a straight import cannot be undone: the loss is locked in.'));
    });
  };

  /* LAB 12: swap book and NSFR cost of physical gold */
  W.lab_nsfr = (h, p) => {
    const u = build(h, 'Gold swap book, lease DV01 and NSFR funding-cost tool', [
      { k: 't', l: 'Tonnes of physical gold or swap notional', min: 1, max: 100, s: 1, v: 10 },
      { k: 's', l: 'Gold price, $/oz', type: 'num', v: S0, min: 1 },
      { k: 'r', l: 'Dollar rate, %', min: 0, max: 10, s: 0.01, v: SOFR },
      { k: 'l', l: 'Lease rate, %', min: -1, max: 15, s: 0.01, v: 0.35 },
      { k: 'tau', l: 'Tenor, years', min: 0.25, max: 3, s: 0.25, v: 1 },
      { k: 'bo', l: 'Bid-offer earned on the swap rate, bp', min: 0, max: 50, s: 1, v: 10 },
      { k: 'rsf', l: 'Required stable funding factor, %', type: 'sel', v: '85', o: [['85', '85%: Basel NSFR for physical gold'], ['0', '0%: PRA interdependent asset and liability permission (UK)']] },
      { k: 'fs', l: 'Cost of term over short funding, bp', min: 0, max: 150, s: 5, v: 50 }],
      { ev: false, d: 'Basel treats physical gold as a commodity with an 85% RSF factor (BIS); the PRA allows 0% for clearing members’ matched gold (PRA PS17/21). Gold $3,697.20 (Kitco), SOFR 4.13% (St Louis Fed); lease, bid-offer and funding spread are illustrative.' }, p.m);
    u.on(v => {
      const oz = v.t * 32150.7466, V = oz * v.s, w = (v.r - v.l) / 100, F = v.s * (v.tau <= 1 ? 1 + w * v.tau : Math.exp(w * v.tau));
      const inc = V * v.bo / 1e4 * v.tau, dv = V * v.tau * 1e-4, cost = V * (+v.rsf / 100) * (v.fs / 1e4) * v.tau, net = inc - cost;
      u.out([[pct(w), 'swap rate w = r − l'], [usd(F, 2), 'forward, $/oz'], [big(inc), 'bid-offer income', 'up'], [big(dv), 'lease DV01 (1 bp)'], [big(cost), 'NSFR funding cost', cost > 0 ? 'down' : ''], [big(net), 'net', net >= 0 ? 'up' : 'down']]);
      const c = C(), a = [], b = []; for (let x = 0; x <= 150; x += 5) { a.push([x, (inc - V * 0.85 * x / 1e4 * v.tau) / 1e6]); b.push([x, inc / 1e6]); }
      u.chart(plot({ series: [{ pts: a, c: c.bad, l: 'RSF 85%' }, { pts: b, c: c.navy, dash: '4 3', l: 'RSF 0%' }], legend: true, dots: [[v.fs, net / 1e6, c.gold, 5, 'now']], xl: 'Term funding spread, bp', yl: 'Net income, $m', alt: 'Net swap income against funding spread', h: 230 }));
      u.work([`Q = ${f(v.t)} t × 32,150.7466 = ${f(oz)} oz; V = Q × S = <b>${big(V)}</b>.`,
        `w = r − l = ${f(v.r, 2)}% − ${f(v.l, 2)}% = ${pct(w)}; F = S(1 + wτ) = <b>${usd(F, 2)}</b>${v.tau > 1 ? ' (continuous beyond one year)' : ''}.`,
        `Income = V × b × τ = ${big(V)} × ${f(v.bo)} bp × ${f(v.tau, 2)} = ${big(inc)}; DV01 = V × τ × 0.0001 = ${big(dv)}.`,
        `NSFR cost C = V × RSF × s_f × τ = ${big(V)} × ${v.rsf}% × ${f(v.fs)} bp × ${f(v.tau, 2)} = <b>${big(cost)}</b>; net ${big(net)}.`]);
      u.verdict(net < 0 ? 'At an 85% RSF the cost of stable funding exceeds the swap spread: this is why the LBMA lobbied for the PRA’s interdependent treatment.' : 'The spread covers the stable-funding cost.');
    });
  };

  /* LAB 13: FX-style gold options and DCDs */
  W.lab_dcd = (h, p) => {
    const u = build(h, 'Gold smile, 25-delta strikes and dual-currency deposit builder', [
      { k: 's', l: 'Gold spot, $/oz', type: 'num', v: S0, min: 1 },
      { k: 'atm', l: 'ATM volatility, %', min: 5, max: 80, s: 0.1, v: 26.8 },
      { k: 'rr', l: '25-delta risk reversal (call − put), vol points', min: -10, max: 10, s: 0.1, v: -0.7 },
      { k: 'bf', l: '25-delta butterfly, vol points', min: 0, max: 5, s: 0.1, v: 0.9 },
      { k: 'm', l: 'Smile tenor, months', min: 1, max: 12, s: 1, v: 3 },
      { k: 'dep', l: 'DCD deposit, $', type: 'num', v: 1000000, min: 1000 },
      { k: 'md', l: 'DCD tenor, months', min: 1, max: 12, s: 1, v: 1 },
      { k: 'vd', l: 'DCD put volatility, %', min: 5, max: 80, s: 0.1, v: 28.0 },
      { k: 'kd', l: 'DCD strike, % of spot', min: 85, max: 100, s: 0.5, v: 97 },
      { k: 'sh', l: 'Share of put value paid to the client, %', min: 0, max: 100, s: 5, v: 75 }],
      { ev: true, d: 'ATM 26.8% on GC futures (FlashAlpha); 25-delta put over call 0.7 points on GLD (thetrading.tools), both 15 December 2026. Butterfly, DCD strike, DCD volatility (ATM plus 1.2 points of put skew) and share are illustrative. Rates from Part 0: three-month dollar rate 4.00% and lease 0.10%.' }, p.m);
    u.on(v => {
      const t = v.m / 12, r = 0.04, F = v.s * (1 + (r - 0.001) * t), z = 0.6744898;   // three-month dollar rate and lease from the Part 0 curve
      const sc = (v.atm + v.bf + v.rr / 2) / 100, sp = (v.atm + v.bf - v.rr / 2) / 100;
      const kc = F * Math.exp(z * sc * Math.sqrt(t) + sc * sc * t / 2), kp = F * Math.exp(-z * sp * Math.sqrt(t) + sp * sp * t / 2);
      const Cc = b76(F, kc, sc, t, r, 'c'), Pp = b76(F, kp, sp, t, r, 'p');
      const K = v.s * v.kd / 100, td = v.md / 12, FD = v.s * (1 + (r - 0.001) * td), vk = v.vd / 100;
      const PD = b76(FD, K, vk, td, r, 'p'), noz = v.dep / K, pv = noz * PD.p, y = r + v.sh / 100 * pv / v.dep / td;
      u.out([[usd(kc, 0), `25Δ call strike at ${f(sc * 100, 2)}%`], [usd(kp, 0), `25Δ put strike at ${f(sp * 100, 2)}%`], [usd(Cc.p, 2), 'call premium, $/oz'], [usd(Pp.p, 2), 'put premium, $/oz'], [pct(y), 'DCD yield a year', 'up'], [f(noz, 1) + ' oz', 'ounces repaid if below strike']]);
      const c = C(), pts = []; for (let x = 0.7; x <= 1.3001; x += 0.02) { const g = v.s * x, val = g >= K ? v.dep * (1 + y * td) : noz * g + v.dep * y * td; pts.push([g, (val - v.dep) / 1e3]); }
      u.chart(plot({ series: [{ pts, c: c.navy }], vlines: [[K, 'strike']], xl: 'Gold at maturity, $/oz', yl: 'DCD gain or loss, $k', alt: 'DCD payoff', h: 230 }));
      u.work([`Wing vols: σ_C = ATM + BF + RR/2 = ${f(sc * 100, 2)}%; σ_P = ATM + BF − RR/2 = ${f(sp * 100, 2)}%.`,
        `F = ${usd(F, 2)}; 25Δ call K = F·exp(0.6745 σ√τ + σ²τ/2) = <b>${usd(kc, 2)}</b>; 25Δ put K = F·exp(−0.6745 σ√τ + σ²τ/2) = <b>${usd(kp, 2)}</b>.`,
        `DCD: ${f(v.md)}-month forward ${usd(FD, 2)}, strike ${usd(K, 2)} at ${f(vk * 100, 2)}% (ATM plus put skew); put ${usd(PD.p, 2)} × ${f(noz, 1)} oz = ${big(pv)}.`,
        `Yield y = r + h × P ÷ (D × τ) = 4.00% + ${f(v.sh)}% × ${big(pv)} ÷ (${big(v.dep)} × ${f(td, 4)}) = <b>${pct(y)}</b>; the bank keeps ${big((1 - v.sh / 100) * pv)}.`]);
      u.verdict(`Not capital-protected: below ${usd(K, 0)} the client is repaid ${f(noz, 1)} oz, worth less than the deposit. ${v.rr < 0 ? 'Puts are dearer than calls (negative risk reversal), which raises the DCD yield.' : 'Calls are dearer than puts, which favours central-bank call overwriting.'}`);
    });
  };

  /* LAB 14: gold prepay and project-finance collar */
  W.lab_prepay = (h, p) => {
    const u = build(h, 'Gold prepay implied-rate and project-finance collar tool', [
      { k: 'up', l: 'Prepay upfront, $m', type: 'num', v: 360, min: 1 },
      { k: 'oz', l: 'Total ounces delivered', type: 'num', v: 144887, min: 1 },
      { k: 'fp', l: 'Average forward price used, $/oz', type: 'num', v: 2834, min: 1 },
      { k: 'st', l: 'Months to first delivery', min: 1, max: 36, s: 1, v: 1 },
      { k: 'n', l: 'Monthly deliveries', min: 1, max: 60, s: 1, v: 36 },
      { k: 'kp', l: 'Collar put strike, $/oz', type: 'num', v: 3200, min: 1 },
      { k: 'q', l: 'Collar ounces a month', type: 'num', v: 8000, min: 1 },
      { k: 'nt', l: 'Collar months', min: 1, max: 48, s: 1, v: 24 },
      { k: 'px', l: 'Average gold price over the collar, $/oz', min: 1500, max: 7000, s: 10, v: 2800 }],
      { ev: true, d: 'Defaults: Orla’s US$360m prepay for 144,887 oz over 36 months at forwards of about $2,834 (Orla). Collar on the primer curve: gold $3,697.20 (Kitco), ATM vol 26.8% (FlashAlpha), one-year dollar rate 3.85% and lease 0.35% from Part 0; tranche sizes illustrative.' }, p.m);
    u.on(v => {
      const qm = v.oz / v.n, pv = r => { let s = 0; for (let k = v.st; k < v.st + v.n; k++) s += qm * v.fp / Math.pow(1 + r / 12, k); return s - v.up * 1e6; };
      let lo = -0.5, hi = 1; for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; pv(m) > 0 ? lo = m : hi = m; }
      const irr = (lo + hi) / 2, r = 0.0385, vol = 0.268;   // one-year dollar rate from the Part 0 curve
      const fk = k => { const t = k / 12; return S0 * (t <= 1 ? 1 + (0.0385 - 0.0035) * t : Math.exp((0.0375 - 0.005) * t)); };
      let P = 0; for (let k = 1; k <= v.nt; k++) P += b76(fk(k), v.kp, vol, k / 12, r, 'p').p;
      const CS = K => { let s = 0; for (let k = 1; k <= v.nt; k++) s += b76(fk(k), K, vol, k / 12, r, 'c').p; return s; };
      let a = S0 * 0.8, b = S0 * 4; for (let i = 0; i < 80; i++) { const m = (a + b) / 2; CS(m) > P ? a = m : b = m; } const kc = (a + b) / 2;
      const set = x => v.nt * v.q * (Math.max(v.kp - x, 0) - Math.max(x - kc, 0));
      u.out([[pct(irr), 'implied prepay rate a year', 'up'], [usd(v.up * 1e6 / v.oz, 0), 'upfront per ounce'], [big(P * v.q), 'put strip cost'], [usd(kc, 0), 'zero-cost call strike'], [big(set(v.px)), 'collar settlement to the miner', set(v.px) >= 0 ? 'up' : 'down'], [big(v.oz * (S0 - v.fp)), 'upside given away at today’s price']]);
      const c = C(), pts = []; for (let x = 1500; x <= 7000; x += 100) pts.push([x, set(x) / 1e6]);
      u.chart(plot({ series: [{ pts, c: c.navy }], dots: [[v.px, set(v.px) / 1e6, c.gold, 5, 'now']], vlines: [[v.kp, 'put'], [kc, 'call']], xl: 'Average gold price, $/oz', yl: 'Collar settlement, $m', alt: 'Collar settlement', h: 230 }));
      u.work([`q = ${f(v.oz)} ÷ ${f(v.n)} = ${f(qm)} oz a month; solve U = Σ q F ÷ (1 + r/12)^k for k = ${f(v.st)} to ${f(v.st + v.n - 1)}: <b>r = ${pct(irr)}</b>.`,
        `Put strip: Σ Black-76 puts at ${usd(v.kp)} over ${f(v.nt)} months, vol 26.8% = ${usd(P, 2)} an ounce-month set × ${f(v.q)} oz = <b>${big(P * v.q)}</b>.`,
        `Zero-cost call strike: Σ calls(K_c) = Σ puts, found by bisection: <b>${usd(kc, 2)}</b>.`,
        `At an average of ${usd(v.px)}: settlement = ${f(v.nt * v.q)} oz × (max(K_p − S, 0) − max(S − K_c, 0)) = <b>${big(set(v.px))}</b>.`]);
      u.verdict(set(v.px) > 0 ? 'The puts pay: debt service is protected, which is what the lenders asked for.' : set(v.px) < 0 ? 'Gold is above the cap: the miner pays on the calls and gives away the upside.' : 'Between the strikes: nothing is paid either way.');
    });
  };

  W.deep = (h, p) => {
    const ex = (p.ex || []).map((e, i) => `<div class="ex"><b>Worked example ${i + 1}: ${md(e.t)}</b><ol>${e.lines.map(l => `<li>${md(l)}</li>`).join('')}</ol>${e.src && e.src.length ? `<p class="src">Sources: ${e.src.map(s => `<a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.n)}</a>`).join(' · ')}</p>` : '<p class="src">Illustrative inputs.</p>'}</div>`).join('');
    const maths = (p.maths || []).map(m => `<div><p style="margin:.6rem 0 .2rem"><b>${md(m.n)}</b></p><div class="fm"><img src="${esc(fmS(m.img))}" alt="${esc(m.say || m.n)}" loading="lazy"></div>${m.der && m.der.length ? `<ol class="der">${m.der.map(d => `<li>${md(d[0])}${d[1] ? `<div class="fm"><img src="${esc(fmS(d[1]))}" alt="Step formula" loading="lazy"></div>` : ''}</li>`).join('')}</ol>` : ''}${m.say ? `<p class="small muted">Say it: ${esc(m.say)}</p>` : ''}</div>`).join('');
    const pics = (p.pics || []).map(q => `<figure${q[2] ? ' class="dg"' : ''}><img src="${esc(q[0])}" alt="${esc(q[1])}" loading="lazy"><figcaption class="src">${esc(q[1])}</figcaption></figure>`).join('');
    const tabs = (p.tables || []).map(t => `<div class="tblwrap">${window.DeskTable(t)}</div>`).join('');
    const steps = (p.steps || []).length ? `<h4>${esc(p.steps_head || 'The mechanism, step by step')}</h4><ol class="steps">${p.steps.map(s => `<li><b>${md(s[0])}:</b> ${md(s[1])}</li>`).join('')}</ol>` : '';
    const rec = (p.recall || []).length ? `<h4>Check yourself</h4><div class="recall">${p.recall.map(q => `<details><summary>${md(q[0])}</summary><p>${md(q[1])}</p></details>`).join('')}</div>` : '';
    h.classList.add('deep2');
    h.innerHTML = `<h3><span>In depth: the full primer treatment</span><span class="tag ev">From the primer</span></h3>
      ${pics}${steps}
      ${maths ? `<h4>The maths, from first principles</h4>${maths}` : ''}
      ${ex ? `<h4>Worked examples</h4><div class="exs">${ex}</div>` : ''}
      ${tabs ? `<h4>Tables</h4>${tabs}` : ''}
      ${p.wrong && p.wrong.length ? `<h4>What can go wrong</h4><div class="wrong"><ul class="pts">${p.wrong.map(w => `<li>${md(w)}</li>`).join('')}</ul></div>` : ''}
      ${p.mem ? `<h4>Memory aid</h4><div class="memo"><figure><img src="${esc(fmS(p.mem.img))}" alt="${esc(p.mem.pic)}" loading="lazy"></figure><div><p><b>Cue:</b> ${md(p.mem.cue)}</p><p><b>Idea:</b> ${md(p.mem.idea)}</p><p class="small muted">Picture: ${esc(p.mem.pic)}.</p></div></div>` : ''}
      ${rec}`;
  };
})();
