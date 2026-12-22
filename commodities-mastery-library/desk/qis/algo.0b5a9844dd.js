/* Algorithms step by step: each QIS or CTA algorithm as a stepper with pseudocode, a picture and the numbers. Illustrative data. */
(function () {
  'use strict';
  const W = window.W = window.W || {};
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const f = (x, d = 0) => (x == null || !isFinite(x)) ? '–' : Number(x).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
  const sg = (x, d = 1) => (x > 0 ? '+' : x < 0 ? '−' : '') + f(Math.abs(x), d);
  const pc = (x, d = 1) => sg(x, d) + '%';
  const usd = (x, d = 0) => (x < 0 ? '−$' : '$') + f(Math.abs(x), d);
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#888';
  const C = () => ({ gold: css('--gold'), navy: css('--navy'), teal: css('--teal'), bad: css('--bad'), good: css('--good'), muted: css('--muted'), rule: css('--rule'), text: css('--text'), surface: css('--surface') });
  const sum = a => a.reduce((x, y) => x + y, 0), mean = a => sum(a) / a.length;
  const sd = a => { const m = mean(a); return Math.sqrt(sum(a.map(x => (x - m) ** 2)) / Math.max(1, a.length - 1)); };
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) + 0.5) / 4294967296; }; }
  function gauss(r) { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  const ema = (a, n) => { const k = 2 / (n + 1), o = [a[0]]; for (let i = 1; i < a.length; i++) o.push(o[i - 1] + k * (a[i] - o[i - 1])); return o; };

  if (!document.getElementById('algo-css')) {
    const st = document.createElement('style'); st.id = 'algo-css';
    st.textContent = `.al-steps{display:flex;flex-wrap:wrap;gap:.3rem;margin:.6rem 0}.al-steps button{font:inherit;font-size:.78rem;padding:.25rem .55rem;border-radius:999px;border:1px solid var(--rule);background:var(--surface);color:var(--text);cursor:pointer}
.al-steps button.on{background:var(--navy);color:#fff;border-color:var(--navy)}.al-grid{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:.8rem;align-items:start}
@media (max-width:760px){.al-grid{grid-template-columns:minmax(0,1fr)}}.al-code{font-family:var(--mono,ui-monospace,Menlo,monospace);font-size:.78rem;line-height:1.45;background:var(--surface);border:1px solid var(--rule);border-radius:.6rem;padding:.5rem .2rem;overflow-x:auto}
.al-code div{padding:0 .55rem;white-space:pre;border-left:3px solid transparent;opacity:.55}.al-code div.on{opacity:1;background:color-mix(in srgb,var(--gold) 22%,transparent);border-left-color:var(--gold);font-weight:600}
.al-pic svg{width:100%;height:auto;display:block}.al-say{margin:.6rem 0;padding:.6rem .8rem;border-left:4px solid var(--teal);background:color-mix(in srgb,var(--teal) 8%,transparent);border-radius:.4rem}
.al-say h4{margin:0 0 .3rem;font-size:1rem}.al-say p{margin:.2rem 0}.al-nav{display:flex;flex-wrap:wrap;gap:.4rem;align-items:center;margin-top:.5rem}.al-nav .grow{flex:1}
.al-tbl{overflow-x:auto}.al-tbl table{border-collapse:collapse;width:100%;font-size:.8rem}.al-tbl th,.al-tbl td{padding:.25rem .45rem;border-bottom:1px solid var(--rule);text-align:right;white-space:nowrap}
.al-tbl th:first-child,.al-tbl td:first-child{text-align:left}.al-tbl tr.hi td{background:color-mix(in srgb,var(--gold) 18%,transparent);font-weight:600}.al-tbl tr.lo td{background:color-mix(in srgb,var(--bad) 10%,transparent)}
.al-formula{font-family:var(--mono,ui-monospace,monospace);font-size:.82rem;background:var(--surface);border:1px dashed var(--rule);padding:.35rem .55rem;border-radius:.4rem;margin:.35rem 0;overflow-x:auto;white-space:nowrap}`;
    document.head.appendChild(st);
  }

  const NW = () => (window.innerWidth < 600 ? 400 : 640), Z = n => (window.innerWidth < 600 ? +(n * 1.3).toFixed(1) : n);
  /* ---------- drawing ---------- */
  function bars(items, o = {}) {
    const c = C(), w = NW(), rh = o.rh || 26, top = 10, L = o.L || 110, cw = Z(12) * .6, tw = Math.max(0, ...items.map(i => i.tag ? i.tag.length * Z(11) * .65 + 12 : 0)), lwM = Math.max(...items.map(i => String(i.t != null ? i.t : f(i.v, 1)).length)) * cw + 10, R = Math.max(20, tw + (items.some(i => i.v >= 0) ? lwM : 10)), h = top + items.length * rh + 18;
    const vals = items.map(i => i.v), mx = Math.max(1e-9, ...vals.map(Math.abs)), hasNeg = vals.some(v => v < 0);
    const x0 = hasNeg ? L + (w - L - R) / 2 : L, sc = (hasNeg ? (w - L - R) / 2 : (w - L - R)) / mx;
    let s = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(o.alt || 'Bar chart')}"><line x1="${x0}" y1="${top - 4}" x2="${x0}" y2="${h - 12}" stroke="${c.muted}"/>`;
    items.forEach((it, k) => {
      const y = top + k * rh, bw = Math.abs(it.v) * sc, x = it.v >= 0 ? x0 : x0 - bw, col = it.c || (it.v >= 0 ? c.teal : c.bad);
      s += `<text x="${L - 8}" y="${y + rh / 2 + 4}" text-anchor="end" font-size="${Z(13)}" fill="${c.text}" font-weight="${it.hi ? 700 : 400}">${esc(it.l)}</text>`;
      s += `<rect x="${x}" y="${y + 4}" width="${Math.max(1, bw)}" height="${rh - 8}" rx="3" fill="${col}" opacity="${it.dim ? .3 : .9}" ${it.hi ? `stroke="${c.gold}" stroke-width="2.5"` : ''}/>`;
      const lw = String(it.t != null ? it.t : f(it.v, 1)).length * cw + 8, ins = it.v < 0 && x - L < lw && bw >= lw, rgt = it.v < 0 && x - L < lw && bw < lw;
      s += `<text x="${it.v >= 0 ? x + bw + 5 : ins ? x + 5 : rgt ? x0 + 5 : x - 5}" y="${y + rh / 2 + 4}" text-anchor="${it.v >= 0 || ins || rgt ? 'start' : 'end'}" font-size="${Z(12)}" fill="${ins ? '#fff' : c.text}" ${ins ? 'font-weight="700"' : ''}>${esc(it.t != null ? it.t : f(it.v, 1))}</text>`;
      if (it.tag) s += `<text x="${w - 4}" y="${y + rh / 2 + 4}" text-anchor="end" font-size="${Z(11)}" font-weight="700" fill="${it.tagc || c.gold}">${esc(it.tag)}</text>`;
    });
    return s + '</svg>';
  }
  function lines(series, o = {}) {
    const c = C(), w = NW(), h0 = Math.round((o.h || 260) * (w < 500 ? .85 : 1)), L = 50, R = 14, LGN = series.some(s => s.l), T = LGN ? 30 : 12, h = h0 + (LGN ? 18 : 0), B = 30;
    const xs = series.flatMap(s => s.pts.map(p => p[0])), ys = series.flatMap(s => s.pts.map(p => p[1])).concat(o.ys || []);
    const x0 = o.xr ? o.xr[0] : Math.min(...xs), x1 = o.xr ? o.xr[1] : Math.max(...xs);
    let y0 = o.yr ? o.yr[0] : Math.min(...ys), y1 = o.yr ? o.yr[1] : Math.max(...ys); if (y1 - y0 < 1e-9) { y0 -= 1; y1 += 1; } const pad = (y1 - y0) * .06; if (!o.yr) { y0 -= pad; y1 += pad; }
    const X = v => L + (v - x0) / (x1 - x0 || 1) * (w - L - R), Y = v => T + (1 - (v - y0) / (y1 - y0)) * (h - T - B);
    let s = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(o.alt || 'Chart')}">`;
    (o.bands || []).forEach(b => { s += `<rect x="${X(b[0])}" y="${T}" width="${Math.max(1, X(b[1]) - X(b[0]))}" height="${h - T - B}" fill="${b[2] || c.gold}" opacity="${b[3] || .14}"/>`; });
    for (let i = 0; i <= 4; i++) { const v = y0 + (y1 - y0) * i / 4; s += `<line x1="${L}" x2="${w - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="${c.rule}" stroke-width=".6"/><text x="${L - 6}" y="${Y(v) + 4}" font-size="${Z(11)}" text-anchor="end" fill="${c.muted}">${esc((o.yf || (v => f(v, Math.abs(y1 - y0) < 5 ? 2 : 0)))(v))}</text>`; }
    (o.hl || []).forEach(l => { s += `<line x1="${L}" x2="${w - R}" y1="${Y(l[0])}" y2="${Y(l[0])}" stroke="${l[1] || c.muted}" stroke-dasharray="4 3"/>${l[2] ? `<text x="${L + 4}" y="${Y(l[0]) - 4}" font-size="${Z(11)}" text-anchor="start" fill="${l[1] || c.muted}">${esc(l[2])}</text>` : ''}`; });
    series.forEach(sr => { if (!sr.pts.length) return; s += `<polyline fill="none" stroke="${sr.c || c.navy}" stroke-width="${sr.w || 2}" ${sr.dash ? `stroke-dasharray="${sr.dash}"` : ''} points="${sr.pts.map(p => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' ')}"/>`; });
    (o.dots || []).forEach(d => { s += `<circle cx="${X(d[0])}" cy="${Y(d[1])}" r="${d[3] || 5}" fill="${d[2] || c.gold}" stroke="#fff" stroke-width="1"/>${d[4] ? `<text x="${X(d[0]) + (d[5] || 7)}" y="${Y(d[1]) - 7}" font-size="${Z(11.5)}" font-weight="700" fill="${d[2] || c.gold}" text-anchor="${(d[5] || 7) < 0 ? 'end' : 'start'}">${esc(d[4])}</text>` : ''}`; });
    const lg = series.filter(s => s.l); lg.forEach((sr, k) => { const x = L + 8 + k * (w < 500 ? 112 : 150); s += `<line x1="${x}" x2="${x + 18}" y1="${T - 18}" y2="${T - 18}" stroke="${sr.c}" stroke-width="3" ${sr.dash ? `stroke-dasharray="${sr.dash}"` : ''}/><text x="${x + 23}" y="${T - 14}" font-size="${Z(11.5)}" fill="${c.text}">${esc(sr.l)}</text>`; });
    if (o.xl) s += `<text x="${(L + w - R) / 2}" y="${h - 6}" font-size="${Z(11.5)}" text-anchor="middle" fill="${c.muted}">${esc(o.xl)}</text>`;
    (o.xt || []).forEach(t => { s += `<text x="${X(t[0])}" y="${h - B + 14}" font-size="${Z(11)}" text-anchor="middle" fill="${c.muted}">${esc(t[1])}</text>`; });
    return s + '</svg>';
  }
  function tbl(h, rows, cls = []) { return `<table><thead><tr>${h.map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.map((r, i) => `<tr class="${cls[i] || ''}">${r.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`; }
  const F = t => `<div class="al-formula">${esc(t)}</div>`;

  /* ---------- the stepper ---------- */
  function stepper(host, A) {
    let step = 0, timer = null;
    host.innerHTML = `<h3><span>${esc(A.title)}</span><span class="tag il">Illustrative</span></h3><p class="small muted">${A.d}</p>
      <div class="ctrls">${(A.ctrls || []).map(c => c.o ? `<div><label>${esc(c.l)}<select data-k="${c.k}">${c.o.map(o => `<option value="${esc(o[0])}" ${o[0] == c.v ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select></label></div>`
        : `<div><label>${esc(c.l)}: <output data-o="${c.k}"></output><input type="range" data-k="${c.k}" min="${c.min}" max="${c.max}" step="${c.s}" value="${c.v}"></label></div>`).join('')}</div>
      <div class="al-steps" role="tablist">${A.steps.map((s, i) => `<button data-i="${i}" role="tab">${i + 1}. ${esc(s.t)}</button>`).join('')}</div>
      <div class="al-grid"><div><div class="al-code" aria-label="Pseudocode">${A.code.map(l => `<div>${esc(l)}</div>`).join('')}</div></div><div class="al-pic"></div></div>
      <div class="al-say"></div><div class="al-tbl"></div>
      <div class="al-nav"><button class="btn sm" data-a="prev">◀ Previous</button><button class="btn sm pri" data-a="next">Next step ▶</button><button class="btn sm" data-a="play">Play all</button><span class="grow"></span><span class="small muted" data-pos></span></div>`;
    const get = () => { const o = {}; host.querySelectorAll('[data-k]').forEach(i => o[i.dataset.k] = i.tagName === 'SELECT' ? i.value : +i.value); return o; };
    const draw = () => {
      const v = get(); host.querySelectorAll('[data-o]').forEach(o => { const c = A.ctrls.find(x => x.k === o.dataset.o); o.textContent = c.f ? c.f(v[c.k]) : v[c.k]; });
      const M = A.model(v), S = A.steps[step];
      host.querySelectorAll('.al-steps button').forEach((b, i) => b.classList.toggle('on', i === step));
      host.querySelectorAll('.al-code div').forEach((d, i) => d.classList.toggle('on', S.code.includes(i)));
      host.querySelector('.al-pic').innerHTML = S.pic(M, v);
      host.querySelector('.al-say').innerHTML = `<h4>Step ${step + 1} of ${A.steps.length}: ${esc(S.t)}</h4>${S.say(M, v)}`;
      host.querySelector('.al-tbl').innerHTML = S.tbl ? S.tbl(M, v) : '';
      host.querySelector('[data-pos]').textContent = `Step ${step + 1} of ${A.steps.length}`;
    };
    const go = i => { step = Math.max(0, Math.min(A.steps.length - 1, i)); draw(); };
    host.addEventListener('input', draw);
    host.querySelector('.al-steps').onclick = e => { const b = e.target.closest('button'); if (b) { stop(); go(+b.dataset.i); } };
    const stop = () => { if (timer) { clearInterval(timer); timer = null; host.querySelector('[data-a="play"]').textContent = 'Play all'; } };
    host.querySelector('.al-nav').onclick = e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
      if (a === 'prev') { stop(); go(step - 1); } else if (a === 'next') { stop(); go(step + 1); }
      else if (a === 'play') { if (timer) return stop(); b.textContent = 'Pause'; if (step === A.steps.length - 1) go(0); timer = setInterval(() => { if (step >= A.steps.length - 1) return stop(); go(step + 1); }, 7000); } };
    host.algoGo = go; host.algoN = A.steps.length;
    draw();
  }

  /* ================= A.1 Carry ================= */
  const CARRY_U = [
    { n: 'Heating oil', s: 'Energy', f1: 2.880, f2: 2.820, m: 1, vol: 33, r: -2.0 }, { n: 'Brent', s: 'Energy', f1: 84.78, f2: 83.62, m: 1, vol: 34, r: -3.0 },
    { n: 'WTI', s: 'Energy', f1: 77.52, f2: 76.60, m: 1, vol: 36, r: -3.5 }, { n: 'Sugar', s: 'Softs', f1: 15.10, f2: 14.85, m: 2, vol: 28, r: 1.0 },
    { n: 'Gold', s: 'Metals', f1: 3690, f2: 3716, m: 2, vol: 18, r: 1.5 }, { n: 'Copper', s: 'Metals', f1: 5.080, f2: 5.110, m: 1, vol: 22, r: 1.0 },
    { n: 'Corn', s: 'Grains', f1: 4.420, f2: 4.550, m: 2, vol: 20, r: 2.0 }, { n: 'Natural gas', s: 'Energy', f1: 4.210, f2: 4.480, m: 1, vol: 60, r: -8.0 }];
  function carryModel(v) {
    const U = CARRY_U.map(u => ({ ...u, carry: (u.f1 - u.f2) / u.f2 * 12 / u.m * 100 }));
    const R = [...U].sort((a, b) => b.carry - a.carry), n = +v.n;
    R.forEach((u, i) => u.side = i < n ? 1 : i >= R.length - n ? -1 : 0);
    const raw = R.map(u => u.side ? (v.wt === 'iv' ? 1 / u.vol : 1) : 0);
    ['1', '-1'].forEach(sd => { const idx = R.map((u, i) => u.side == sd ? i : -1).filter(i => i >= 0), tot = sum(idx.map(i => raw[i])); idx.forEach(i => R[i].w = u => 0); idx.forEach(i => R[i].wt = R[i].side * 50 * raw[i] / tot); });
    R.forEach(u => { if (!u.side) u.wt = 0; u.fret = u.r + u.carry / 12; u.contrib = u.wt / 100 * u.fret; });
    const port = sum(R.map(u => u.contrib)), energyLong = sum(R.filter(u => u.side > 0 && u.s === 'Energy').map(u => u.wt));
    return { U, R, port, energyLong, n };
  }
  W.algo_carry = h => stepper(h, {
    title: 'Algorithm A.1: cross-sectional carry, step by step',
    d: 'Rank commodities by the annualised slope between the first two contracts, buy the most backwardated, sell the most contango, size by risk and hold for a month. The definition follows Koijen, Moskowitz, Pedersen and Vrugt; prices are December 2026 style, illustrative.',
    ctrls: [{ k: 'n', l: 'Markets on each side', o: [['2', '2 long, 2 short'], ['3', '3 long, 3 short'], ['4', '4 long, 4 short']], v: '3' }, { k: 'wt', l: 'Weighting', o: [['iv', 'Inverse volatility'], ['eq', 'Equal weight']], v: 'iv' }],
    code: ['for each commodity i:', '    F1, F2 = first and second futures prices', '    carry[i] = (F1 − F2) / F2 × 12 / months_apart', 'rank commodities by carry, highest first', 'long  = top n;  short = bottom n', 'w[i] ∝ 1 / vol[i]  within each side', 'scale: longs sum to +50%, shorts to −50%', 'hold one month; P&L = Σ w[i] × futures return[i]', 'repeat next month (rebalance)'],
    model: carryModel,
    steps: [
      { t: 'Read the curve', code: [0, 1], pic: M => bars(M.U.map(u => ({ l: u.n, v: (u.f1 - u.f2) / u.f2 * 100, t: `${f(u.f1, u.f1 < 10 ? 3 : 2)} vs ${f(u.f2, u.f2 < 10 ? 3 : 2)}` })), { alt: 'Front over second contract' }),
        say: () => `<p>For each market take the two nearest futures. When the front is <b>above</b> the second the curve is in backwardation (bar to the right): a long position rolls up the curve. When it is below, the curve is in contango (bar to the left). Bars show (F1 − F2) ÷ F2 for one roll, before annualising.</p>`,
        tbl: M => tbl(['Market', 'Sector', 'F1', 'F2', 'Months apart'], M.U.map(u => [u.n, u.s, f(u.f1, u.f1 < 10 ? 3 : 2), f(u.f2, u.f2 < 10 ? 3 : 2), u.m])) },
      { t: 'Compute carry', code: [2], pic: M => bars(M.U.map(u => ({ l: u.n, v: u.carry, t: pc(u.carry) })), { alt: 'Annualised carry' }),
        say: M => { const b = M.U[1], g = M.U[4]; return `<p>Annualise the slope so contracts one and two months apart are comparable.</p>${F(`Brent: (${b.f1} − ${b.f2}) ÷ ${b.f2} × 12 ÷ 1 = ${pc(b.carry)}`)}${F(`Gold:  (${g.f1} − ${g.f2}) ÷ ${g.f2} × 12 ÷ 2 = ${pc(g.carry)}`)}<p>Gold’s carry is roughly minus the dollar interest rate plus the lease rate: it is almost always slightly negative. Natural gas in winter can show a huge negative number because the curve is seasonal; production indices seasonally adjust this.</p>`; },
        tbl: M => tbl(['Market', 'F1 − F2', '÷ F2', '× 12 ÷ months', 'Carry a year'], M.U.map(u => [u.n, f(u.f1 - u.f2, 3), pc((u.f1 - u.f2) / u.f2 * 100, 2), `× ${12 / u.m}`, pc(u.carry)])) },
      { t: 'Rank', code: [3], pic: M => bars(M.R.map((u, i) => ({ l: `${i + 1}. ${u.n}`, v: u.carry, t: pc(u.carry) })), { alt: 'Ranked carry' }),
        say: M => `<p>Sort from highest to lowest carry. Today the top is <b>${M.R[0].n}</b> at ${pc(M.R[0].carry)} and the bottom is <b>${M.R[7].n}</b> at ${pc(M.R[7].carry)}. The strategy does not care about the level of prices, only about who is relatively more backwardated.</p>` },
      { t: 'Select longs and shorts', code: [4], pic: M => bars(M.R.map(u => ({ l: u.n, v: u.carry, t: pc(u.carry), dim: !u.side, tag: u.side > 0 ? 'LONG' : u.side < 0 ? 'SHORT' : '', tagc: u.side > 0 ? C().teal : C().bad })), { alt: 'Selection' }),
        say: M => `<p>Buy the top ${M.n} and sell the bottom ${M.n}. The middle is left flat. Because the long and short books are equal in size, the portfolio is close to market-neutral: it earns the spread in carry, not the direction of commodities.</p>` },
      { t: 'Size by risk', code: [5, 6], pic: M => bars(M.R.filter(u => u.side).map(u => ({ l: u.n, v: u.wt, t: pc(u.wt) })), { alt: 'Weights' }),
        say: (M, v) => `<p>${v.wt === 'iv' ? 'Each position gets weight in proportion to one over its volatility, so natural gas at 60% volatility gets about a third of the weight of copper at 22%.' : 'Equal weights: simple, but the most volatile market (natural gas) will dominate the risk.'} Longs are scaled to sum to +50% and shorts to −50% of capital.</p>${M.energyLong > 40 ? `<p><b>Risk check:</b> ${f(M.energyLong, 0)}% of the long book is energy. A production index would cap sector weights or run carry within each sector to avoid one oil shock deciding the month.</p>` : ''}`,
        tbl: M => tbl(['Market', 'Side', 'Volatility', '1 ÷ vol', 'Weight'], M.R.filter(u => u.side).map(u => [u.n, u.side > 0 ? 'Long' : 'Short', u.vol + '%', f(1 / u.vol, 4), pc(u.wt)])) },
      { t: 'Hold a month: P&L', code: [7, 8], pic: M => bars(M.R.filter(u => u.side).map(u => ({ l: u.n, v: u.contrib, t: pc(u.contrib, 2) })).concat([{ l: 'Portfolio', v: M.port, t: pc(M.port, 2), hi: 1, c: C().gold }]), { alt: 'Contributions' }),
        say: M => `<p>A futures position earns the spot change plus the roll: return ≈ spot move + carry ÷ 12. In this illustrative month oil fell 3–3.5%, but the long oil legs still earned about 1.3% from rolling up a backwardated curve, and the short natural gas leg made money twice: the price fell 8% <i>and</i> the contango roll worked in the short’s favour.</p>${F(`Portfolio return = Σ weight × futures return = ${pc(M.port, 2)} for the month`)}<p>Then the whole recipe runs again next month with new curves.</p>`,
        tbl: M => tbl(['Market', 'Weight', 'Spot move', '+ carry ÷ 12', '= futures return', 'Contribution'], M.R.filter(u => u.side).map(u => [u.n, pc(u.wt), pc(u.r), pc(u.carry / 12, 2), pc(u.fret, 2), pc(u.contrib, 2)]).concat([['Portfolio', '', '', '', '', pc(M.port, 2)]]), M.R.filter(u => u.side).map(() => '').concat(['hi'])) }]
  });

  /* ================= A.2 Time-series momentum ================= */
  const TS_U = [
    { n: 'Brent', p: [70, 72, 75, 73, 78, 82, 88, 95, 92, 90, 87, 86, 84.8], nx: -2.5 },
    { n: 'Natural gas', p: [3.40, 3.20, 3.00, 3.30, 3.60, 3.90, 3.70, 3.50, 3.80, 4.00, 4.30, 4.40, 4.21], nx: 6.0 },
    { n: 'Gold', p: [2650, 2780, 2900, 3050, 3300, 3600, 4100, 5200, 4600, 4100, 3900, 3750, 3690], nx: 1.5 },
    { n: 'Copper', p: [4.40, 4.50, 4.70, 4.90, 5.00, 5.30, 5.20, 5.00, 4.90, 5.00, 5.10, 5.15, 5.08], nx: -1.0 },
    { n: 'Corn', p: [4.90, 4.80, 4.70, 4.60, 4.50, 4.40, 4.30, 4.20, 4.25, 4.30, 4.35, 4.40, 4.42], nx: 0.5 },
    { n: 'Coffee', p: [3.90, 4.10, 4.00, 3.80, 3.60, 3.50, 3.30, 3.40, 3.20, 3.10, 3.00, 2.95, 2.90], nx: -4.0 }];
  function tsModel(v) {
    const L = +v.lb, tgt = +v.tgt;
    const U = TS_U.map(u => { const r = (u.p[12] / u.p[12 - L] - 1) * 100, mr = u.p.slice(1).map((x, i) => Math.log(x / u.p[i])), vol = sd(mr) * Math.sqrt(12) * 100;
      const sgn = Math.sign(r), lev = tgt / vol, w = sgn * lev / TS_U.length * 100; return { ...u, r, vol, sgn, lev, w, contrib: w / 100 * u.nx }; });
    return { U, L, tgt, port: sum(U.map(u => u.contrib)), net: sum(U.map(u => u.w)), gross: sum(U.map(u => Math.abs(u.w))) };
  }
  function sparks(M) {
    const c = C(), w = 640, cols = 3, cw = w / cols, ch = 110; let s = `<svg viewBox="0 0 ${w} ${ch * 2}" role="img" aria-label="Twelve-month price paths">`;
    M.U.forEach((u, k) => { const x0 = (k % cols) * cw + 10, y0 = Math.floor(k / cols) * ch + 8, mn = Math.min(...u.p), mx = Math.max(...u.p);
      const X = i => x0 + i / 12 * (cw - 30), Y = p => y0 + 26 + (1 - (p - mn) / (mx - mn || 1)) * (ch - 50);
      s += `<text x="${x0}" y="${y0 + 12}" font-size="12.5" font-weight="700" fill="${c.text}">${esc(u.n)}</text><text x="${x0 + cw - 30}" y="${y0 + 12}" font-size="12" text-anchor="end" font-weight="700" fill="${u.r >= 0 ? c.teal : c.bad}">${pc(u.r, 0)}</text>`;
      s += `<rect x="${X(12 - M.L)}" y="${y0 + 20}" width="${X(12) - X(12 - M.L)}" height="${ch - 40}" fill="${c.gold}" opacity=".13"/>`;
      s += `<polyline fill="none" stroke="${c.navy}" stroke-width="2" points="${u.p.map((p, i) => X(i).toFixed(1) + ',' + Y(p).toFixed(1)).join(' ')}"/>`;
      s += `<circle cx="${X(12 - M.L)}" cy="${Y(u.p[12 - M.L])}" r="4" fill="${c.gold}"/><circle cx="${X(12)}" cy="${Y(u.p[12])}" r="4.5" fill="${u.r >= 0 ? c.teal : c.bad}"/>`; });
    return s + '</svg>';
  }
  W.algo_tsmom = h => stepper(h, {
    title: 'Algorithm A.2: time-series momentum (trend), step by step',
    d: 'Each market is judged against its own past: long if its return over the look-back is positive, short if negative, with the position scaled so every market carries the same volatility. This is the Moskowitz, Ooi and Pedersen (2012) recipe; prices are illustrative month-ends.',
    ctrls: [{ k: 'lb', l: 'Look-back', o: [['12', '12 months'], ['6', '6 months'], ['3', '3 months']], v: '12' }, { k: 'tgt', l: 'Volatility target per market, %', min: 10, max: 40, s: 5, v: 40 }],
    code: ['for each market i:', '    r[i] = price_now / price_(L months ago) − 1', '    signal[i] = sign(r[i])        # +1 long, −1 short', '    vol[i] = stdev(monthly log returns) × √12', '    leverage[i] = target_vol / vol[i]', '    w[i] = signal[i] × leverage[i] / N', 'P&L next month = Σ w[i] × return[i]', 'net exposure = Σ w[i]   # directional!'],
    model: tsModel,
    steps: [
      { t: 'Look back', code: [0, 1], pic: sparks, say: M => `<p>Shade the last ${M.L} months on each chart. The gold dot is the price ${M.L} months ago and the coloured dot is today. The return between them is the only input to the direction.</p>${F(`Brent: ${M.U[0].p[12]} ÷ ${M.U[0].p[12 - M.L]} − 1 = ${pc(M.U[0].r)}`)}<p>Try the 3-month look-back: Brent’s rally earlier in the year no longer counts, and the signal flips to short. Speed choice is the biggest design decision in trend following.</p>` },
      { t: 'Take the sign', code: [2], pic: M => bars(M.U.map(u => ({ l: u.n, v: u.r, t: pc(u.r), tag: u.sgn > 0 ? 'LONG' : 'SHORT', tagc: u.sgn > 0 ? C().teal : C().bad })), { alt: 'Look-back returns' }),
        say: M => `<p>The signal is simply the sign: ${M.U.filter(u => u.sgn > 0).map(u => u.n).join(', ')} go long; ${M.U.filter(u => u.sgn < 0).map(u => u.n).join(', ') || 'none'} go short. No ranking against other markets: if everything rose, everything is long.</p>` },
      { t: 'Measure volatility', code: [3], pic: M => bars(M.U.map(u => ({ l: u.n, v: u.vol, t: f(u.vol, 1) + '%', c: C().navy })), { alt: 'Volatility' }),
        say: M => `<p>Estimate each market’s annual volatility from its monthly returns: the standard deviation of log returns times √12. Natural gas is about ${f(M.U[1].vol, 0)}% and corn about ${f(M.U[4].vol, 0)}%. (Production systems use daily data with an exponentially weighted window.)</p>`,
        tbl: M => tbl(['Market', 'Monthly stdev', '× √12', '= annual vol'], M.U.map(u => [u.n, f(u.vol / Math.sqrt(12), 2) + '%', '× 3.46', f(u.vol, 1) + '%'])) },
      { t: 'Scale to the target', code: [4, 5], pic: M => bars(M.U.map(u => ({ l: u.n, v: u.w, t: pc(u.w) })), { alt: 'Weights' }),
        say: M => `<p>Leverage = target ÷ volatility, so each market contributes the same risk. With a ${M.tgt}% target, corn (low volatility) gets ${f(M.U[4].lev, 2)}× its capital share and natural gas only ${f(M.U[1].lev, 2)}×. Divide by the ${M.U.length} markets to get portfolio weights.</p>${F(`Gold: +1 × ${M.tgt}% ÷ ${f(M.U[2].vol, 1)}% ÷ 6 = ${pc(M.U[2].w)}`)}`,
        tbl: M => tbl(['Market', 'Signal', 'Vol', 'Leverage', 'Weight'], M.U.map(u => [u.n, u.sgn > 0 ? '+1' : '−1', f(u.vol, 1) + '%', f(u.lev, 2) + '×', pc(u.w)])) },
      { t: 'Next month’s P&L', code: [6], pic: M => bars(M.U.map(u => ({ l: u.n, v: u.contrib, t: pc(u.contrib, 2) })).concat([{ l: 'Portfolio', v: M.port, t: pc(M.port, 2), hi: 1, c: C().gold }]), { alt: 'Contributions' }),
        say: M => `<p>Hold for a month. Illustrative next-month moves: Brent ${pc(TS_U[0].nx)}, natural gas ${pc(TS_U[1].nx)}, gold ${pc(TS_U[2].nx)}, copper ${pc(TS_U[3].nx)}, corn ${pc(TS_U[4].nx)}, coffee ${pc(TS_U[5].nx)}. The portfolio makes ${pc(M.port, 2)}: trends that continue pay, reversals cost.</p>`,
        tbl: M => tbl(['Market', 'Weight', 'Next month', 'Contribution'], M.U.map(u => [u.n, pc(u.w), pc(u.nx), pc(u.contrib, 2)]).concat([['Portfolio', '', '', pc(M.port, 2)]]), M.U.map(() => '').concat(['hi'])) },
      { t: 'Check the net exposure', code: [7], pic: M => bars([{ l: 'Gross', v: M.gross, t: pc(M.gross, 0), c: C().navy }, { l: 'Net', v: M.net, t: pc(M.net, 0), c: M.net >= 0 ? C().teal : C().bad }], { alt: 'Gross and net', rh: 40 }),
        say: M => `<p>Unlike the carry book, time-series momentum is <b>directional</b>: net exposure is ${pc(M.net, 0)} of capital. In a broad commodity sell-off it can be heavily long at the top, which is why CTAs lose in sharp reversals (2023 and 2025 in the crises chapter) and win in long trends such as 2008 and 2022.</p>` }]
  });

  /* ================= A.3 Basis-momentum ================= */
  const BM_U = [{ n: 'Brent', r1: 24, r2: 15, m: 21 }, { n: 'Natural gas', r1: 18, r2: 22, m: 24 }, { n: 'Gold', r1: 38, r2: 38.5, m: 39 }, { n: 'Copper', r1: 14, r2: 13, m: 15 }, { n: 'Corn', r1: -12, r2: -9, m: -10 }, { n: 'Coffee', r1: -22, r2: -26, m: -26 }];
  function bmModel(v) {
    const U = BM_U.map(u => ({ ...u, bm: u.r1 - u.r2 })), R = [...U].sort((a, b) => b.bm - a.bm), n = +v.n;
    R.forEach((u, i) => u.side = i < n ? 1 : i >= R.length - n ? -1 : 0);
    const M2 = [...U].sort((a, b) => b.m - a.m); M2.forEach((u, i) => u.mside = i < n ? 1 : i >= R.length - n ? -1 : 0);
    return { U, R, n, sel: U.find(u => u.n === v.c) || U[0] };
  }
  function bmPaths(u) { const p1 = [], p2 = []; for (let i = 0; i <= 12; i++) { const s = i / 12, wob = Math.sin(i * 1.3) * 2; p1.push([i, 100 * (1 + u.r1 / 100 * s) + wob]); p2.push([i, 100 * (1 + u.r2 / 100 * s) + wob * .9]); } return [p1, p2]; }
  W.algo_bm = h => stepper(h, {
    title: 'Algorithm A.3: basis-momentum, step by step',
    d: 'Basis-momentum (Boons and Porras Prado, 2019) compares the past return of the front contract with the return of the second contract. If the front has outperformed, the curve is tightening into backwardation, which predicts future returns better than plain momentum or carry. Returns are illustrative.',
    ctrls: [{ k: 'c', l: 'Show the paths for', o: BM_U.map(u => [u.n, u.n]), v: 'Brent' }, { k: 'n', l: 'Markets on each side', o: [['1', '1 long, 1 short'], ['2', '2 long, 2 short']], v: '2' }],
    code: ['for each commodity i:', '    R1[i] = 12-month return holding the front contract (rolled)', '    R2[i] = 12-month return holding the second contract (rolled)', '    BM[i] = R1[i] − R2[i]', 'rank by BM; long top n, short bottom n', 'compare with plain momentum (rank by R1)'],
    model: bmModel,
    steps: [
      { t: 'Two return series', code: [0, 1, 2], pic: M => { const [a, b] = bmPaths(M.sel); return lines([{ pts: a, c: C().navy, w: 2.5, l: 'Front contract' }, { pts: b, c: C().gold, w: 2.5, dash: '5 3', l: 'Second contract' }], { xl: 'Months', yf: x => f(x, 0), alt: 'Front and second contract index' }); },
        say: M => `<p>Build two rolled return indices for <b>${M.sel.n}</b>: one always holds the front contract, the other always holds the second. Over the year the front returned ${pc(M.sel.r1, 1)} and the second ${pc(M.sel.r2, 1)}.</p>` },
      { t: 'Take the difference', code: [3], pic: M => bars(M.U.map(u => ({ l: u.n, v: u.bm, t: sg(u.bm, 1) + ' pts' })), { alt: 'Basis-momentum' }),
        say: M => `<p>Basis-momentum is the gap. ${F(`Brent: ${pc(BM_U[0].r1, 0)} − ${pc(BM_U[0].r2, 0)} = ${sg(BM_U[0].r1 - BM_U[0].r2, 0)} points`)} A positive number means the near end of the curve rose faster than the next contract: inventories are tightening and the backwardation is steepening.</p>`,
        tbl: M => tbl(['Market', 'R1 front', 'R2 second', 'BM = R1 − R2'], M.U.map(u => [u.n, pc(u.r1), pc(u.r2), sg(u.bm, 1)])) },
      { t: 'Rank and select', code: [4], pic: M => bars(M.R.map(u => ({ l: u.n, v: u.bm, t: sg(u.bm, 1), dim: !u.side, tag: u.side > 0 ? 'LONG' : u.side < 0 ? 'SHORT' : '', tagc: u.side > 0 ? C().teal : C().bad })), { alt: 'Selection' }),
        say: M => `<p>Long the ${M.n} highest, short the ${M.n} lowest. Today: long ${M.R.filter(u => u.side > 0).map(u => u.n).join(' and ')}, short ${M.R.filter(u => u.side < 0).map(u => u.n).join(' and ')}.</p>` },
      { t: 'Versus plain momentum', code: [5], pic: M => bars(M.U.map(u => ({ l: u.n, v: u.m, t: pc(u.m, 0), tag: (u.mside > 0 ? 'MOM L' : u.mside < 0 ? 'MOM S' : '—') + ' · ' + (M.R.find(x => x.n === u.n).side > 0 ? 'BM L' : M.R.find(x => x.n === u.n).side < 0 ? 'BM S' : '—'), tagc: C().navy })), { alt: 'Momentum versus basis-momentum' }),
        say: () => `<p>Plain momentum ranks on the price trend, so it would short coffee (down 26%). Basis-momentum <b>buys</b> coffee, because its front fell less than its second contract: the curve is tightening even as prices fall. Gold, with a curve set by interest rates, shows almost no basis-momentum despite the biggest price rally. The paper finds basis-momentum explains returns that carry and momentum miss, with a long-short premium of roughly 20% a year in its sample before costs.</p>` }]
  });

  /* ================= A.4 Value ================= */
  const VAL_U = [{ n: 'Brent', old: 70, now: 84.8, mom: 21 }, { n: 'Natural gas', old: 3.9, now: 4.21, mom: 24 }, { n: 'Gold', old: 1800, now: 3690, mom: 39 }, { n: 'Copper', old: 4.3, now: 5.08, mom: 15 }, { n: 'Corn', old: 5.6, now: 4.42, mom: -10 }, { n: 'Coffee', old: 1.9, now: 2.9, mom: -26 }, { n: 'Sugar', old: 18.5, now: 15.1, mom: -12 }, { n: 'Wheat', old: 7.1, now: 5.4, mom: -8 }];
  const z = a => { const m = mean(a), s = sd(a) || 1; return a.map(x => (x - m) / s); };
  function valModel(v) {
    const wv = v.wv / 100; const val = VAL_U.map(u => Math.log(u.old / u.now)), zv = z(val), zm = z(VAL_U.map(u => u.mom));
    const U = VAL_U.map((u, i) => ({ ...u, val: val[i], zv: zv[i], zm: zm[i], comb: wv * zv[i] + (1 - wv) * zm[i] }));
    const cm = mean(U.map(u => u.comb)), g = sum(U.map(u => Math.abs(u.comb - cm))); U.forEach(u => u.w = (u.comb - cm) / g * 100);
    const corr = (() => { const a = zv, b = zm; return sum(a.map((x, i) => x * b[i])) / (a.length - 1); })();
    return { U, wv, corr };
  }
  W.algo_value = h => stepper(h, {
    title: 'Algorithm A.4: value and the value–momentum blend, step by step',
    d: 'Commodity value (Asness, Moskowitz and Pedersen, 2013) compares today’s price with the average price four and a half to five and a half years ago: high prices invite new supply and fall back. It is negatively correlated with momentum, so blending the two smooths returns. Prices are illustrative.',
    ctrls: [{ k: 'wv', l: 'Weight on value in the blend, %', min: 0, max: 100, s: 10, v: 50 }],
    code: ['for each commodity i:', '    value[i] = ln( avg price 4.5–5.5 years ago / price now )', 'z_value = cross-sectional z-score of value', 'z_mom   = z-score of 12-month return', 'score = a × z_value + (1 − a) × z_mom', 'w[i] = (score[i] − mean) / Σ|score − mean|   # dollar-neutral'],
    model: valModel,
    steps: [
      { t: 'Compute value', code: [0, 1], pic: M => bars(M.U.map(u => ({ l: u.n, v: u.val, t: f(u.val, 2) })), { alt: 'Value signal' }),
        say: M => `<p>Value is the log of the old price over today’s. Positive means cheap against history.</p>${F(`Gold: ln(1,800 ÷ 3,690) = ${f(M.U[2].val, 2)}  (very expensive)`)}${F(`Wheat: ln(7.10 ÷ 5.40) = ${f(M.U[7].val, 2)}  (cheap)`)}`,
        tbl: M => tbl(['Market', 'Avg 4.5–5.5 years ago', 'Now', 'Value'], M.U.map(u => [u.n, f(u.old, u.old < 20 ? 2 : 0), f(u.now, u.now < 20 ? 2 : 0), f(u.val, 3)])) },
      { t: 'Standardise', code: [2, 3], pic: M => bars(M.U.map(u => ({ l: u.n, v: u.zv, t: 'V ' + sg(u.zv, 2) + '  M ' + sg(u.zm, 2) })), { alt: 'Z-scores' }),
        say: M => `<p>Convert both signals to z-scores across the eight markets so they share a scale. The correlation between the value and momentum z-scores here is <b>${f(M.corr, 2)}</b>: markets that have risen (momentum) are usually the expensive ones (value). That negative correlation is the whole point of blending.</p>`,
        tbl: M => tbl(['Market', 'Value z', 'Momentum z'], M.U.map(u => [u.n, sg(u.zv, 2), sg(u.zm, 2)])) },
      { t: 'Blend', code: [4], pic: M => bars(M.U.map(u => ({ l: u.n, v: u.comb, t: sg(u.comb, 2) })), { alt: 'Combined score' }),
        say: M => `<p>Score = ${f(M.wv, 1)} × value z + ${f(1 - M.wv, 1)} × momentum z. Move the slider: at 100% value the book shorts gold and buys wheat; at 0% it does the opposite. At 50% the two half-cancel on markets where they disagree and reinforce where they agree.</p>` },
      { t: 'Weights', code: [5], pic: M => bars(M.U.map(u => ({ l: u.n, v: u.w, t: pc(u.w) })), { alt: 'Weights' }),
        say: () => `<p>Subtract the average score and scale so that the absolute weights add to 100%: half long, half short. Asness, Moskowitz and Pedersen found value and momentum each have positive premia in commodities and a correlation of about −0.4 to −0.6 between them, so the 50/50 blend has a higher Sharpe ratio than either alone.</p>`,
        tbl: M => tbl(['Market', 'Score', 'Weight'], M.U.map(u => [u.n, sg(u.comb, 2), pc(u.w)])) }]
  });

  /* ================= A.5 Optimised roll ================= */
  const CURVES = { WTI: [77.52, 76.60, 75.80, 75.10, 74.50, 73.95, 73.45, 73.00, 72.60, 72.25, 71.90, 71.60], 'Natural gas': [4.21, 3.95, 3.55, 3.30, 3.32, 3.45, 3.62, 3.66, 3.60, 3.68, 4.00, 4.40], Copper: [5.080, 5.110, 5.138, 5.165, 5.190, 5.214, 5.237, 5.259, 5.280, 5.300, 5.319, 5.337] };
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function rollModel(v) {
    const c = CURVES[v.c], mx = +v.mx, ry = c.map((x, k) => k ? (c[k - 1] - x) / x * 12 * 100 : null);
    let best = 1; for (let k = 1; k < mx; k++) if (ry[k] > ry[best]) best = k;
    return { c, ry, best, mx, name: v.c, gain: ry[best] - ry[1] };
  }
  W.algo_roll = h => stepper(h, {
    title: 'Algorithm A.5: optimised roll, step by step',
    d: 'A standard index always rolls from the first to the second contract. An optimised-roll index looks along the curve and holds the contract with the best implied roll yield, within a liquidity limit. This is the idea behind Deutsche Bank’s Optimum Yield and many enhanced-beta indices. Curves are illustrative, January 2027 to December 2027.',
    ctrls: [{ k: 'c', l: 'Commodity', o: Object.keys(CURVES).map(k => [k, k]), v: 'Natural gas' }, { k: 'mx', l: 'Furthest contract allowed (liquidity limit)', min: 3, max: 12, s: 1, v: 12 }],
    code: ['read futures curve F[1..12]', 'for k in 2..max_contract:', '    roll_yield[k] = (F[k−1] − F[k]) / F[k] × 12', 'standard index: hold k = 2  (roll front to second)', 'optimised: hold k* = argmax roll_yield[k]', 'saving = roll_yield[k*] − roll_yield[2]', 'repeat each month as the curve moves'],
    model: rollModel,
    steps: [
      { t: 'Read the curve', code: [0], pic: M => lines([{ pts: M.c.map((x, i) => [i + 1, x]), c: C().navy, w: 2.5 }], { dots: M.c.map((x, i) => [i + 1, x, C().navy, 3.5]), xt: M.c.map((x, i) => [i + 1, MON[i]]), alt: 'Futures curve' }),
        say: M => `<p>The ${M.name} curve for the next twelve months. ${M.name === 'WTI' ? 'A smooth backwardation: every contract is cheaper than the one before.' : M.name === 'Copper' ? 'A gentle contango set by interest and storage costs.' : 'A seasonal curve: winter contracts are expensive, spring and summer cheap.'}</p>` },
      { t: 'Roll yield at each point', code: [1, 2], pic: M => bars(M.ry.slice(1).map((r, i) => ({ l: MON[i + 1], v: r, t: pc(r, 1), dim: i + 2 > M.mx })), { alt: 'Roll yield by contract', rh: 22, L: 60 }),
        say: M => `<p>If the curve stays put, a contract rolls down (or up) towards the price of the contract one month nearer. Annualise that one-month change for each point on the curve.</p>${F(`${MON[2]}: (${M.c[1]} − ${M.c[2]}) ÷ ${M.c[2]} × 12 = ${pc(M.ry[2], 1)}`)}` },
      { t: 'Pick the best contract', code: [3, 4], pic: M => lines([{ pts: M.c.map((x, i) => [i + 1, x]), c: C().navy, w: 2.5 }], { dots: [[2, M.c[1], C().muted, 7, 'Standard: ' + MON[1], 8], [M.best + 1, M.c[M.best], C().gold, 8, 'Optimised: ' + MON[M.best], 8]], bands: [[M.mx + .5, 12.5, C().bad, .08]], xt: M.c.map((x, i) => [i + 1, MON[i]]), alt: 'Chosen contract' }),
        say: M => `<p>The standard index holds ${MON[1]} (roll yield ${pc(M.ry[1], 1)}). The optimised index holds <b>${MON[M.best]}</b> (${pc(M.ry[M.best], 1)}), the best inside the liquidity limit of ${M.mx} months (red shading is excluded).</p>` },
      { t: 'The saving', code: [5, 6], pic: M => bars([{ l: 'Standard', v: M.ry[1], t: pc(M.ry[1], 1) }, { l: 'Optimised', v: M.ry[M.best], t: pc(M.ry[M.best], 1), hi: 1 }, { l: 'Pick-up', v: M.gain, t: pc(M.gain, 1), c: C().gold }], { rh: 40, alt: 'Saving' }),
        say: M => `<p>The pick-up is ${pc(M.gain, 1)} a year <i>if the curve shape holds</i>. In practice the gain is smaller: deferred contracts are less liquid, the curve moves, and in steep contango the far end also moves less with spot (lower beta). Over 1990–2020 optimised and deferred-roll indices beat front-month indices by roughly 2–4% a year, mostly in contango markets such as natural gas.</p>` }]
  });

  /* ================= A.6 Roll front-running ================= */
  function frModel(v) {
    const aum = +v.aum, wti = .21, tot = aum * wti, perDay = tot / 5, px = 77.52, lots = perDay * 1e9 / (px * 1000), oi = 380000, share = lots / oi * 100, k = .006;
    const days = Array.from({ length: 12 }, (_, i) => i + 1), old = days.map(d => d < 5 ? 100 : d > 9 ? 0 : 100 - 20 * (d - 4));
    let sp = -0.40, path = [], pre = +v.pre, pos = 0, posPath = [], pnl = 0;
    days.forEach(d => { const idx = d >= 5 && d <= 9, fr = d >= 5 - pre && d < 5; if (idx) sp -= k * share; else if (fr) sp -= k * share * .35; else if (d > 9) sp += (-0.40 - sp) * .4; path.push([d, sp]);
      if (fr) pos += 1; if (idx && pos > 0) pos = Math.max(0, pos - pre / 5 * 1); posPath.push([d, pos]); });
    const widen = -0.40 - Math.min(...path.map(p => p[1])), frGain = pre ? widen * .55 * 1000 * 5000 : 0;
    return { aum, tot, perDay, lots, share, old, path, widen, frGain, pre };
  }
  W.algo_front = h => stepper(h, {
    title: 'Algorithm A.6: front-running the index roll, step by step',
    d: 'The S&amp;P GSCI moves 20% of its holdings from the front to the next contract on each of business days 5 to 9 (the Bloomberg index uses days 6 to 10). The flow is huge and published in advance, so traders sell the front and buy the next contract early, then unwind into the index’s orders. Mou (CFTC study) found Sharpe ratios up to 4.39 for this in 2000–2010. Sizes are illustrative.',
    ctrls: [{ k: 'aum', l: 'Money tracking the index, $bn', min: 40, max: 200, s: 10, v: 120 }, { k: 'pre', l: 'Front-runner starts this many days early', min: 0, max: 4, s: 1, v: 3 }],
    code: ['schedule: on days 5..9 move 20% a day from front to next', 'flow_per_day = AUM × weight_WTI / 5', 'contracts = flow_per_day / (price × 1,000 barrels)', 'pressure: index sells front, buys next  →  spread (F1 − F2) falls', 'front-runner: sell F1 / buy F2 on days 5−pre .. 4', 'unwind into the index flow on days 5..9', 'P&L = spread move × position'],
    model: frModel,
    steps: [
      { t: 'The published schedule', code: [0], pic: M => lines([{ pts: M.old.map((x, i) => [i + 1, x]), c: C().navy, w: 3, l: 'Held in front contract, %' }, { pts: M.old.map((x, i) => [i + 1, 100 - x]), c: C().gold, w: 3, dash: '5 3', l: 'Held in next contract, %' }], { bands: [[4.5, 9.5, C().gold, .12]], yr: [0, 100], xt: M.old.map((x, i) => [i + 1, 'D' + (i + 1)]), alt: 'Roll schedule' }),
        say: () => `<p>Business days 5 to 9 of the month (gold shading): the index sells 20% of its front-month position and buys the next contract each day. Everyone knows the dates and the sizes, because the methodology is public.</p>` },
      { t: 'How big is the flow?', code: [1, 2], pic: M => bars([{ l: 'Index WTI money', v: M.tot, t: '$' + f(M.tot, 1) + 'bn', c: C().navy }, { l: 'Per roll day', v: M.perDay, t: '$' + f(M.perDay, 1) + 'bn', c: C().navy }], { rh: 40, alt: 'Flow' }),
        say: M => `<p>With $${f(M.aum, 0)}bn tracking the index and about 21% in WTI:</p>${F(`$${f(M.aum, 0)}bn × 21% ÷ 5 days = $${f(M.perDay, 2)}bn a day`)}${F(`÷ ($77.52 × 1,000 barrels) = ${f(M.lots, 0)} contracts a day`)}<p>That is about <b>${f(M.share, 1)}%</b> of front-month open interest every day for five days.</p>` },
      { t: 'The spread gets pushed', code: [3], pic: M => lines([{ pts: M.path, c: C().navy, w: 2.5 }], { bands: [[4.5, 9.5, C().gold, .12], [Math.max(.5, 4.5 - M.pre), 4.5, C().bad, M.pre ? .1 : 0]], hl: [[-0.40, C().muted, 'normal spread']], yf: x => '$' + f(x, 2), xt: M.path.map(p => [p[0], 'D' + p[0]]), alt: 'Calendar spread' }),
        say: M => `<p>Selling the front and buying the next contract pushes the front-minus-next spread down (more contango). Here it widens by about $${f(M.widen, 2)} a barrel at the peak, then drifts back after day 9 as the pressure ends.</p>` },
      { t: 'The front-runner’s trade', code: [4, 5, 6], pic: M => bars([{ l: 'Spread widening', v: M.widen * 100, t: f(M.widen * 100, 0) + '¢', c: C().navy }, { l: 'Captured (55%)', v: M.widen * 55, t: f(M.widen * 55, 0) + '¢', c: C().gold }], { rh: 40, alt: 'Captured' }),
        say: M => M.pre ? `<p>The front-runner sells the spread ${M.pre} day${M.pre > 1 ? 's' : ''} early (red shading) and buys it back from the index during the window. On 5,000 spreads (5 million barrels) capturing about 55% of the move:</p>${F(`$${f(M.widen, 2)} × 55% × 1,000 × 5,000 = ${usd(M.frGain, 0)}`)}<p>The index pays this every month. That is why roll-select, deferred and “roll early or late” versions exist, and why the window is now crowded.</p>` : `<p>With no head start the trader simply provides liquidity during the window. Move the slider to see the pre-positioning trade.</p>` }]
  });

  /* ================= A.7 Volatility carry ================= */
  const VZ = [0.6, -1.1, 0.3, 1.8, -0.4, -0.9, 0.2, 2.6, -1.5, 0.5];
  function vcModel(v) {
    const S = 77.52, iv = v.iv / 100, rv = v.rv / 100, T = 21 / 252, lots = 100, bbl = lots * 1000;
    const prem = .8 * iv * S * Math.sqrt(T), gam = 2 * .3989 / (S * iv * Math.sqrt(T)), theta = .5 * gam * S * S * iv * iv / 252, be = iv * S / Math.sqrt(252);
    let px = S, cum = 0; const days = VZ.map((zz, i) => { const d = zz * rv * px / Math.sqrt(252); px += d; const g = -.5 * gam * d * d; const net = theta + g; cum += net; return { i: i + 1, d, px, g, th: theta, net, cum }; });
    return { S, iv, rv, prem, gam, theta, be, days, bbl, total: cum * bbl };
  }
  W.algo_volcarry = h => stepper(h, {
    title: 'Algorithm A.7: volatility carry (delta-hedged short straddle), step by step',
    d: 'Sell a one-month at-the-money straddle on WTI, hedge the delta every day, and keep the difference between implied and realised volatility. Each day the option seller earns time decay (theta) and loses on the size of the move (gamma). Gamma is held constant for clarity; inputs are illustrative around OVX 40.',
    ctrls: [{ k: 'iv', l: 'Implied volatility sold, %', min: 20, max: 70, s: 1, v: 40 }, { k: 'rv', l: 'Volatility that actually happens, %', min: 10, max: 80, s: 1, v: 30 }],
    code: ['sell 1-month ATM straddle at implied vol σi', 'premium ≈ 0.8 × σi × S × √T', 'each day:', '    delta-hedge with futures (position back to zero delta)', '    theta  = + ½ × Γ × S² × σi² / 252       # earned', '    gamma  = − ½ × Γ × (ΔS)²                 # paid', '    P&L_day = theta + gamma', 'break-even daily move = σi × S / √252', 'total ≈ ½ Γ S² (σi² − σr²) × days'],
    model: vcModel,
    steps: [
      { t: 'Sell the straddle', code: [0, 1], pic: M => { const pts = []; for (let x = 55; x <= 100; x += 1) pts.push([x, M.prem - Math.abs(x - 77.5)]); return lines([{ pts, c: C().navy, w: 2.5 }], { hl: [[0, C().muted]], dots: [[77.5, M.prem, C().gold, 6, 'premium $' + f(M.prem, 2)], [77.5 - M.prem, 0, C().bad, 5, 'break-even', -8], [77.5 + M.prem, 0, C().bad, 5, 'break-even']], xl: 'WTI at expiry', yf: x => '$' + f(x, 0), alt: 'Short straddle payoff' }); },
        say: M => `<p>Sell a call and a put struck at $77.50 with WTI at $${M.S} and implied volatility ${f(M.iv * 100, 0)}%.</p>${F(`premium ≈ 0.8 × ${f(M.iv, 2)} × ${M.S} × √(21/252) = $${f(M.prem, 2)} a barrel`)}<p>On 100 lots (100,000 barrels) that is ${usd(M.prem * M.bbl)} collected. At expiry it is profitable between $${f(77.5 - M.prem, 2)} and $${f(77.5 + M.prem, 2)}, but a volatility seller does not wait for expiry: it hedges daily.</p>` },
      { t: 'Theta versus gamma', code: [2, 3, 4, 5, 7], pic: M => { const pts = [], pts2 = []; for (let d = 0; d <= 4; d += .1) { pts.push([d, M.theta - .5 * M.gam * d * d]); } return lines([{ pts, c: C().navy, w: 2.5 }], { hl: [[0, C().muted]], dots: [[M.be, 0, C().gold, 6, 'break-even $' + f(M.be, 2)], [0, M.theta, C().teal, 5, 'theta +$' + f(M.theta, 3)]], xl: 'Size of the daily move in WTI, $', yf: x => '$' + f(x, 2), alt: 'Daily P&L versus move size' }); },
        say: M => `<p>After hedging delta, each day's P&L depends only on the size of the move. The option seller earns theta of $${f(M.theta, 3)} a barrel a day and pays ½ × Γ × move². Gamma here is ${f(M.gam, 4)} per barrel.</p>${F(`break-even move = ${f(M.iv, 2)} × ${M.S} ÷ √252 = $${f(M.be, 2)}`)}<p>Days quieter than $${f(M.be, 2)} make money; bigger days lose, and losses grow with the square of the move.</p>` },
      { t: 'Ten days of hedging', code: [6], pic: M => bars(M.days.map(d => ({ l: 'Day ' + d.i + ' (' + sg(d.d, 2) + ')', v: d.net * M.bbl, t: usd(d.net * M.bbl) })), { alt: 'Daily P&L', L: 130 }),
        say: M => `<p>A path with realised volatility of ${f(M.rv * 100, 0)}%. Most days are small and earn theta. Day 8 is a 2.6-standard-deviation move of $${f(M.days[7].d, 2)}: it costs ${usd(-M.days[7].g * M.bbl)} in gamma, several days of theta at once. This is the shape of short volatility: small, steady gains and occasional sharp losses.</p>`,
        tbl: M => tbl(['Day', 'WTI move', 'Theta earned', 'Gamma paid', 'Net per barrel', '× 100,000 barrels'], M.days.map(d => [d.i, sg(d.d, 2), '+' + f(d.th, 3), sg(d.g, 3), sg(d.net, 3), usd(d.net * M.bbl)]), M.days.map(d => d.i === 8 ? 'lo' : '')) },
      { t: 'The cumulative P&L', code: [8], pic: M => lines([{ pts: [[0, 0]].concat(M.days.map(d => [d.i, d.cum * M.bbl])), c: M.total >= 0 ? C().teal : C().bad, w: 3 }], { hl: [[0, C().muted]], yf: x => usd(x / 1000) + 'k', xl: 'Trading day', alt: 'Cumulative P&L' }),
        say: M => `<p>After ten days: <b>${usd(M.total)}</b>. Set realised above implied (move the sliders) and the same strategy loses. The rule of thumb: P&L ≈ ½ Γ S² (σ<sub>implied</sub>² − σ<sub>realised</sub>²) per day. Commodity implied volatility has exceeded realised on average (Trolle and Schwartz find a negative variance risk premium in crude and natural gas), so the recipe earns over time, provided the index caps size, buys wings and avoids event days such as OPEC meetings.</p>` }]
  });

  /* ================= A.8 Turtle ================= */
  function path(seed, n, drift, vol, start) { const r = rng(seed), p = [start]; for (let i = 1; i < n; i++) p.push(Math.max(5, p[i - 1] * (1 + drift(i) + vol * gauss(r)))); return p; }
  function turtleModel(v) {
    const sc = v.sc, P = sc === 'trend' ? path(11, 90, i => i > 30 ? .006 : -.001, .014, 70) : path(29, 90, i => Math.sin(i / 6) * .006, .016, 70);
    const n = P.length, TR = P.map((x, i) => i ? Math.abs(x - P[i - 1]) * 1.25 : x * .02), Nn = ema(TR, 20), eq = +v.eq * 1e6;
    const hi20 = P.map((x, i) => i >= 20 ? Math.max(...P.slice(i - 20, i)) : null), lo10 = P.map((x, i) => i >= 10 ? Math.min(...P.slice(i - 10, i)) : null);
    let units = 0, entries = [], stop = null, trades = [], unitSize = 0, lastAdd = 0, Nent = 0, pnl = 0, marks = [];
    for (let i = 21; i < n; i++) {
      if (!units && P[i] > hi20[i]) { Nent = Nn[i]; unitSize = Math.floor(.01 * eq / (Nent * 1000)); units = 1; lastAdd = P[i]; entries.push([i, P[i]]); stop = P[i] - 2 * Nent; marks.push([i, P[i], 'Entry']); continue; }
      if (units) {
        while (units < 4 && P[i] >= lastAdd + .5 * Nent) { lastAdd += .5 * Nent; units++; entries.push([i, lastAdd]); stop = lastAdd - 2 * Nent; marks.push([i, lastAdd, 'Add']); }
        const ex = P[i] < stop ? 'stop' : P[i] < lo10[i] ? '10-day low' : null;
        if (ex) { const px = ex === 'stop' ? stop : P[i]; const g = sum(entries.map(e => (px - e[1]) * unitSize * 1000)); pnl += g; trades.push({ i, px, ex, g, units, entries: entries.slice() }); marks.push([i, px, 'Exit']); units = 0; entries = []; stop = null; }
      }
    }
    if (units) { const px = P[n - 1], g = sum(entries.map(e => (px - e[1]) * unitSize * 1000)); trades.push({ i: n - 1, px, ex: 'still open', g, units, entries: entries.slice() }); pnl += g; }
    return { P, Nn, hi20, lo10, eq, trades, marks, pnl, first: trades[0], unitSize: trades[0] ? Math.floor(.01 * eq / (Nn[trades[0].entries[0][0]] * 1000)) : 0 };
  }
  W.algo_turtle = h => stepper(h, {
    title: 'Algorithm A.8: the Turtle breakout system, step by step',
    d: 'Generation 1 trend following, from Richard Dennis’s 1983 Turtle rules: buy a 20-day high, size by N (a 20-day average of the true range), add a unit every half N up to four, stop at 2N below the last entry, and exit on a 10-day low. Prices are a simulated crude market; contract size 1,000 barrels.',
    ctrls: [{ k: 'sc', l: 'Market', o: [['trend', 'Trending market'], ['chop', 'Choppy market']], v: 'trend' }, { k: 'eq', l: 'Account size, $m', min: 1, max: 20, s: 1, v: 10 }],
    code: ['N = 20-day exponential average of true range', 'unit = 1% × equity / (N × $ per point)', 'if close > highest high of last 20 days: buy 1 unit', 'every +½N above the last entry: add 1 unit (max 4)', 'stop for all units = last entry − 2N', 'exit all if price < stop or < lowest low of last 10 days', 'P&L = Σ (exit − entry) × units × 1,000'],
    model: turtleModel,
    steps: [
      { t: 'Draw the channels', code: [2, 5], pic: M => lines([{ pts: M.P.map((x, i) => [i, x]), c: C().navy, w: 2, l: 'Price' }, { pts: M.hi20.map((x, i) => [i, x]).filter(p => p[1] != null), c: C().teal, w: 1.5, dash: '4 3', l: '20-day high' }, { pts: M.lo10.map((x, i) => [i, x]).filter(p => p[1] != null), c: C().bad, w: 1.5, dash: '4 3', l: '10-day low' }], { xl: 'Trading day', alt: 'Donchian channels' }),
        say: () => `<p>The 20-day high (green dashes) is the entry trigger; the 10-day low (red dashes) is the exit. When price closes above the highest high of the previous 20 days, the system buys. Richard Donchian used channels like this in the 1950s and 1960s; the Turtles made them famous.</p>` },
      { t: 'Measure N and size a unit', code: [0, 1], pic: M => lines([{ pts: M.Nn.map((x, i) => [i, x]), c: C().gold, w: 2.5 }], { xl: 'Trading day', yf: x => '$' + f(x, 2), alt: 'N' }),
        say: M => { const t = M.first; if (!t) return '<p>No breakout yet in this path.</p>'; const i = t.entries[0][0], N = M.Nn[i]; return `<p>N is the market’s typical daily range in dollars. On the entry day N = $${f(N, 2)} a barrel, so one contract moves about $${f(N * 1000, 0)} a day.</p>${F(`unit = 1% × $${f(M.eq / 1e6, 0)}m ÷ ($${f(N, 2)} × 1,000) = ${M.unitSize} contracts`)}<p>One unit risks about 1% of the account per N move, whatever the market.</p>`; } },
      { t: 'Enter and pyramid', code: [2, 3], pic: M => lines([{ pts: M.P.map((x, i) => [i, x]), c: C().navy, w: 2 }, { pts: M.hi20.map((x, i) => [i, x]).filter(p => p[1] != null), c: C().teal, w: 1.2, dash: '4 3' }], { dots: M.marks.filter(m => m[2] !== 'Exit').map(m => [m[0], m[1], m[2] === 'Entry' ? C().teal : C().gold, 5]), xl: 'Trading day', alt: 'Entries' }),
        say: M => { const t = M.first; if (!t) return '<p>No breakout in this path.</p>'; return `<p>First trade: buy at $${f(t.entries[0][1], 2)} on day ${t.entries[0][0]}, then add a unit each time price rises half an N: ${t.entries.slice(1).map(e => '$' + f(e[1], 2)).join(', ') || 'no adds'}. Pyramiding puts more size on only when the trade is already working.</p>`; },
        tbl: M => M.first ? tbl(['Unit', 'Day', 'Entry price', 'Contracts'], M.first.entries.map((e, k) => [k + 1, e[0], '$' + f(e[1], 2), M.unitSize])) : '' },
      { t: 'Trail the stop and exit', code: [4, 5, 6], pic: M => lines([{ pts: M.P.map((x, i) => [i, x]), c: C().navy, w: 2 }, { pts: M.lo10.map((x, i) => [i, x]).filter(p => p[1] != null), c: C().bad, w: 1.2, dash: '4 3' }], { dots: M.marks.map(m => [m[0], m[1], m[2] === 'Exit' ? C().bad : m[2] === 'Entry' ? C().teal : C().gold, 5, m[2] === 'Exit' ? 'Exit' : '']), xl: 'Trading day', alt: 'Exits' }),
        say: M => `<p>Each add raises the stop for every unit to 2N below the latest entry, so risk is locked in as the trend grows. The position closes on the stop or on a 10-day low. Trades in this path: ${M.trades.length}; total P&L <b>${usd(M.pnl)}</b> on a $${f(M.eq / 1e6, 0)}m account.</p><p>Switch to the choppy market: several small losing breakouts appear. Trend systems typically win on fewer than 40% of trades and make their money from a handful of long trends.</p>`,
        tbl: M => tbl(['Exit day', 'Exit price', 'Reason', 'Units', 'P&L'], M.trades.map(t => [t.i, '$' + f(t.px, 2), t.ex, t.units, usd(t.g)])) }]
  });

  /* ================= A.9 EWMAC ================= */
  const SPEEDS = [[8, 32, 5.95], [16, 64, 4.10], [32, 128, 2.79]];
  function ewModel(v) {
    const sc = v.sc, P = path(sc === 'up' ? 7 : sc === 'down' ? 13 : 23, 320, i => sc === 'up' ? (i > 160 ? .0022 : 0) : sc === 'down' ? (i > 150 ? -.0025 : .0004) : Math.sin(i / 25) * .002, .016, 75);
    const n = P.length, dP = P.map((x, i) => i ? x - P[i - 1] : 0);
    const ewv = (() => { const k = 2 / 37, o = [Math.abs(dP[1])]; for (let i = 1; i < n; i++) o.push(Math.sqrt((1 - k) * o[i - 1] ** 2 + k * dP[i] ** 2)); return o; })();
    const sp = SPEEDS.map(([a, b, s]) => { const fa = ema(P, a), sl = ema(P, b), raw = P.map((x, i) => fa[i] - sl[i]), fc = raw.map((r, i) => Math.max(-20, Math.min(20, r / ewv[i] * s))); return { a, b, s, fa, sl, raw, fc }; });
    const fdm = 1.15, comb = P.map((x, i) => Math.max(-20, Math.min(20, fdm * mean(sp.map(q => q.fc[i])))));
    const t = n - 1, cap = +v.cap * 1e6, tau = .20, wgt = .10, annVolPct = ewv[t] * Math.sqrt(256) / P[t];
    const pos = comb[t] / 10 * cap * tau * wgt / (1000 * P[t] * annVolPct);
    return { P, sp, ewv, comb, t, cap, tau, wgt, annVolPct, pos, fdm, posPath: comb.map((c, i) => c / 10 * cap * tau * wgt / (1000 * P[i] * (ewv[i] * 16 / P[i]))) };
  }
  W.algo_ewmac = h => stepper(h, {
    title: 'Algorithm A.9: multi-speed EWMAC trend signal, step by step',
    d: 'Generation 3 trend following, as published by Robert Carver: exponential moving-average crossovers, divided by price volatility, scaled to an average absolute forecast of 10, capped at ±20, blended across speeds and turned into contracts with a volatility target. Forecast scalars are Carver’s (5.95, 4.10, 2.79). The market is simulated crude; 1,000 barrels a contract.',
    ctrls: [{ k: 'sc', l: 'Market', o: [['up', 'Uptrend'], ['down', 'Downtrend'], ['chop', 'Range-bound']], v: 'up' }, { k: 'cap', l: 'Capital, $m', min: 5, max: 100, s: 5, v: 20 }],
    code: ['for each speed (fast, slow, scalar):', '    raw = EMA(price, fast) − EMA(price, slow)', '    σp  = EW stdev of daily price changes (span 36)', '    forecast = clip(raw / σp × scalar, −20, +20)', 'combined = clip(FDM × mean(forecasts), −20, +20)', 'σ% = σp × 16 / price            # annual vol, %', 'contracts = combined/10 × capital × τ × weight', '            / (1,000 × price × σ%)'],
    model: ewModel,
    steps: [
      { t: 'Two moving averages', code: [0, 1], pic: M => { const q = M.sp[1]; return lines([{ pts: M.P.map((x, i) => [i, x]), c: C().muted, w: 1.3, l: 'Price' }, { pts: q.fa.map((x, i) => [i, x]), c: C().teal, w: 2.4, l: 'EMA 16' }, { pts: q.sl.map((x, i) => [i, x]), c: C().gold, w: 2.4, l: 'EMA 64' }], { xl: 'Trading day', alt: 'EMAs' }); },
        say: M => { const q = M.sp[1], t = M.t; return `<p>The fast average (16 days) reacts quickly, the slow one (64 days) lags. Their gap is the raw trend.</p>${F(`today: EMA16 ${f(q.fa[t], 2)} − EMA64 ${f(q.sl[t], 2)} = ${sg(q.raw[t], 2)}`)}<p>A dollar gap means little on its own: $2 is a lot for corn and nothing for gold. So the next step normalises it.</p>`; } },
      { t: 'Normalise by volatility', code: [2], pic: M => lines([{ pts: M.ewv.map((x, i) => [i, x]), c: C().navy, w: 2 }], { xl: 'Trading day', yf: x => '$' + f(x, 2), alt: 'Price volatility' }),
        say: M => { const q = M.sp[1], t = M.t; return `<p>Divide by the standard deviation of daily price changes, σp = $${f(M.ewv[t], 2)}. Now the signal is in units of daily volatility and comparable across markets.</p>${F(`${sg(q.raw[t], 2)} ÷ ${f(M.ewv[t], 2)} = ${sg(q.raw[t] / M.ewv[t], 2)}`)}`; } },
      { t: 'Scale and cap each speed', code: [3], pic: M => lines(M.sp.map((q, k) => ({ pts: q.fc.map((x, i) => [i, x]).filter((p, i) => i > 40), c: [C().teal, C().navy, C().gold][k], w: 1.8, l: q.a + '/' + q.b })), { hl: [[20, C().bad, 'cap +20'], [-20, C().bad, 'cap −20'], [10, C().muted, 'average 10']], yr: [-24, 24], xl: 'Trading day', alt: 'Forecasts' }),
        say: M => { const t = M.t; return `<p>Multiply by a forecast scalar so that each speed’s average absolute forecast is about 10, then cap at ±20 so one wild reading cannot dominate.</p>${M.sp.map(q => F(`${q.a}/${q.b}: ${sg(q.raw[t] / M.ewv[t], 2)} × ${q.s} = ${sg(q.fc[t], 1)}`)).join('')}`; },
        tbl: M => tbl(['Speed', 'Raw', '÷ σp', '× scalar', 'Forecast (capped)'], M.sp.map(q => [q.a + '/' + q.b, sg(q.raw[M.t], 2), sg(q.raw[M.t] / M.ewv[M.t], 2), '× ' + q.s, sg(q.fc[M.t], 1)])) },
      { t: 'Blend the speeds', code: [4], pic: M => lines([{ pts: M.comb.map((x, i) => [i, x]).filter((p, i) => i > 40), c: C().navy, w: 2.6 }], { hl: [[20, C().bad], [-20, C().bad], [0, C().muted]], yr: [-22, 22], xl: 'Trading day', alt: 'Combined forecast' }),
        say: M => `<p>Average the three forecasts and multiply by a forecast diversification multiplier (${M.fdm}) because averaging imperfectly correlated signals shrinks them. Cap again at ±20.</p>${F(`${M.fdm} × mean(${M.sp.map(q => sg(q.fc[M.t], 1)).join(', ')}) = ${sg(M.comb[M.t], 1)}`)}` },
      { t: 'Turn it into contracts', code: [5, 6, 7], pic: M => lines([{ pts: M.posPath.map((x, i) => [i, x]).filter((p, i) => i > 40), c: C().teal, w: 2.4 }], { hl: [[0, C().muted]], xl: 'Trading day', yf: x => f(x, 0), alt: 'Position in contracts' }),
        say: M => `<p>Size with a 20% annual volatility target (τ) and a 10% risk weight for this market.</p>${F(`σ% = ${f(M.ewv[M.t], 2)} × 16 ÷ ${f(M.P[M.t], 2)} = ${f(M.annVolPct * 100, 1)}%`)}${F(`${f(M.comb[M.t] / 10, 2)} × $${f(M.cap / 1e6, 0)}m × 20% × 10% ÷ (1,000 × ${f(M.P[M.t], 2)} × ${f(M.annVolPct, 3)}) = ${f(M.pos, 1)} contracts`)}<p>The chart shows how the position would have built and shrunk through the year: it scales in as the trend strengthens rather than flipping all at once, which is the main advance over the Turtle system.</p>` }]
  });

  /* ================= A.10 Multi-factor rebalance ================= */
  const MF = [{ n: 'Brent', c: 16.6, m: 21, v: -0.19, vol: 34, prev: 9 }, { n: 'WTI', c: 14.4, m: 18, v: -0.15, vol: 36, prev: 7 }, { n: 'Natural gas', c: -72, m: 24, v: -0.08, vol: 60, prev: -6 }, { n: 'Gold', c: -4.2, m: 39, v: -0.72, vol: 18, prev: -2 }, { n: 'Copper', c: -7.0, m: 15, v: -0.17, vol: 22, prev: 1 }, { n: 'Corn', c: -17.1, m: -10, v: 0.24, vol: 20, prev: -4 }, { n: 'Sugar', c: 10.1, m: -12, v: 0.20, vol: 28, prev: 3 }, { n: 'Wheat', c: -9.0, m: -8, v: 0.27, vol: 26, prev: 0 }];
  function mfModel(v) {
    const wc = v.wc, wm = v.wm, wvv = v.wv, tot = wc + wm + wvv || 1;
    const rk = a => { const o = a.map((x, i) => [x, i]).sort((p, q) => p[0] - q[0]), r = Array(a.length); o.forEach((p, k) => r[p[1]] = k); return z(r); };
    const zc = rk(MF.map(u => u.c)), zm = z(MF.map(u => u.m)), zv = z(MF.map(u => u.v));
    const U = MF.map((u, i) => ({ ...u, zc: zc[i], zm: zm[i], zv: zv[i], s: (wc * zc[i] + wm * zm[i] + wvv * zv[i]) / tot }));
    const raw = U.map(u => u.s / u.vol), mr = mean(raw), adj = raw.map(x => x - mr), g = sum(adj.map(Math.abs));
    U.forEach((u, i) => u.w0 = adj[i] / g * 100);
    const rho = .3, vv = sum(U.map((a, i) => sum(U.map((b, j) => a.w0 / 100 * b.w0 / 100 * a.vol * b.vol * (i === j ? 1 : rho))))), pv = Math.sqrt(vv), lev = 10 / pv;
    U.forEach(u => { u.w = u.w0 * lev; u.trade = u.w - u.prev; });
    const turn = sum(U.map(u => Math.abs(u.trade))), cost = turn / 100 * 0.0010 * 100;
    return { U, pv, lev, turn, cost };
  }
  W.algo_multi = h => stepper(h, {
    title: 'Algorithm A.10: a multi-factor commodity index rebalance, step by step',
    d: 'How a bank QIS combines carry, momentum and value into one long-short book: rank-based z-scores, a weighted composite, risk weights, a portfolio volatility target and a turnover check. Inputs reuse A.1, A.2 and A.4; previous weights are illustrative.',
    ctrls: [{ k: 'wc', l: 'Weight on carry', min: 0, max: 100, s: 5, v: 40 }, { k: 'wm', l: 'Weight on momentum', min: 0, max: 100, s: 5, v: 35 }, { k: 'wv', l: 'Weight on value', min: 0, max: 100, s: 5, v: 25 }],
    code: ['z_carry = z-score of rank(carry)       # ranks tame outliers', 'z_mom   = z-score of 12-month return', 'z_val   = z-score of value', 'score = (a·z_carry + b·z_mom + c·z_val) / (a + b + c)', 'raw[i] = score[i] / vol[i];  demean;  scale to 100% gross', 'σ_port = √(wᵀ Σ w)  with correlation 0.3', 'leverage = 10% / σ_port;  w = w × leverage', 'trade = w_new − w_old;  cost = Σ|trade| × 10 bp'],
    model: mfModel,
    steps: [
      { t: 'Standardise each factor', code: [0, 1, 2], pic: M => bars(M.U.map(u => ({ l: u.n, v: u.zc, t: `C ${sg(u.zc, 1)}  M ${sg(u.zm, 1)}  V ${sg(u.zv, 1)}` })), { alt: 'Carry z-scores' }),
        say: () => `<p>Put the three signals on one scale. Carry uses ranks first, so natural gas’s −72% winter carry counts as “lowest”, not as a number six times bigger than anything else. The bars show carry; the labels show all three z-scores.</p>`,
        tbl: M => tbl(['Market', 'Carry', 'z', 'Momentum', 'z', 'Value', 'z'], M.U.map(u => [u.n, pc(u.c), sg(u.zc, 2), pc(u.m, 0), sg(u.zm, 2), f(u.v, 2), sg(u.zv, 2)])) },
      { t: 'Composite score', code: [3], pic: M => bars(M.U.map(u => ({ l: u.n, v: u.s, t: sg(u.s, 2) })), { alt: 'Composite' }),
        say: (M, v) => `<p>Score = (${v.wc} × carry + ${v.wm} × momentum + ${v.wv} × value) ÷ ${v.wc + v.wm + v.wv}. Factors that disagree cancel: gold has strong momentum but poor carry and value, so its composite is ${sg(M.U[3].s, 2)}.</p>` },
      { t: 'Risk weights', code: [4], pic: M => bars(M.U.map(u => ({ l: u.n, v: u.w0, t: pc(u.w0) })), { alt: 'Weights before leverage' }),
        say: () => `<p>Divide each score by the market’s volatility so that natural gas does not dominate, subtract the average so the book is dollar-neutral, and scale to 100% gross.</p>` },
      { t: 'Target 10% volatility', code: [5, 6], pic: M => bars(M.U.map(u => ({ l: u.n, v: u.w, t: pc(u.w) })), { alt: 'Final weights' }),
        say: M => `<p>Estimate portfolio volatility from the weights, the market volatilities and a uniform correlation of 0.3: σ = ${f(M.pv, 1)}%. To hit the 10% target, multiply every weight by ${f(M.lev, 2)}.</p>${F(`leverage = 10% ÷ ${f(M.pv, 1)}% = ${f(M.lev, 2)}×`)}` },
      { t: 'Trade and cost', code: [7], pic: M => bars(M.U.map(u => ({ l: u.n, v: u.trade, t: pc(u.trade) })), { alt: 'Trades' }),
        say: M => `<p>Compare with last month’s weights: total turnover ${f(M.turn, 0)}% of capital, about ${f(M.cost, 2)}% in costs at 10 basis points a trade. Production indices cap turnover, trade over several days and avoid the index roll window (A.6) to keep this down.</p>`,
        tbl: M => tbl(['Market', 'Previous', 'New', 'Trade'], M.U.map(u => [u.n, pc(u.prev, 0), pc(u.w), pc(u.trade)])) }]
  });

  W.algo = (h, p) => { const fn = W['algo_' + (p.id || '')]; if (fn) fn(h); else h.textContent = 'Algorithm missing'; };
})();
