/* First-principles derivations and mathematical labs for the QIS desk. All data illustrative and computed live. */
(function () {
  'use strict';
  const W = window.W = window.W || {};
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const f = (x, d = 0) => (x == null || !isFinite(x)) ? '–' : Number(x).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
  const sg = (x, d = 1) => (x > 0 ? '+' : x < 0 ? '−' : '') + f(Math.abs(x), d);
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#888';
  const C = () => ({ gold: css('--gold'), navy: css('--navy'), teal: css('--teal'), bad: css('--bad'), good: css('--good'), muted: css('--muted'), rule: css('--rule'), text: css('--text'), surface: css('--surface') });
  const sum = a => a.reduce((x, y) => x + y, 0), mean = a => sum(a) / a.length;
  const sd = a => { const m = mean(a); return Math.sqrt(sum(a.map(x => (x - m) ** 2)) / Math.max(1, a.length - 1)); };
  const skew = a => { const m = mean(a), s = sd(a); return mean(a.map(x => ((x - m) / s) ** 3)); };
  const kurt = a => { const m = mean(a), s = sd(a); return mean(a.map(x => ((x - m) / s) ** 4)); };
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) + 0.5) / 4294967296; }; }
  function gauss(r) { return Math.sqrt(-2 * Math.log(r())) * Math.cos(2 * Math.PI * r()); }
  const Phi = x => { const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989423 * Math.exp(-x * x / 2); const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; };
  const iPhi = p => { // Acklam
    const a = [-39.6968302866538, 220.946098424521, -275.928510446969, 138.357751867269, -30.6647980661472, 2.50662827745924], b = [-54.4760987982241, 161.585836858041, -155.698979859887, 66.8013118877197, -13.2806815528857], c = [-0.00778489400243029, -0.322396458041136, -2.40075827716184, -2.54973253934373, 4.37466414146497, 2.93816398269878], d = [0.00778469570904146, 0.32246712907004, 2.445134137143, 3.75440866190742];
    if (p < 0.02425) { const q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    if (p > 1 - 0.02425) return -iPhi(1 - p);
    const q = p - 0.5, r = q * q; return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  };

  if (!document.getElementById('labs-css')) {
    const st = document.createElement('style'); st.id = 'labs-css';
    st.textContent = `.lb-ctl{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:.45rem .9rem;margin:.4rem 0 .6rem}.lb-ctl label{display:flex;flex-direction:column;font-size:.8rem;gap:.15rem}.lb-ctl label b{font-weight:600}.lb-ctl input[type=range]{width:100%}.lb-ctl select{font:inherit;font-size:.85rem;padding:.2rem}
.lb-pic svg{width:100%;height:auto;display:block}.lb-kpi{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:.4rem;margin:.5rem 0}.lb-kpi div{background:var(--surface);border:1px solid var(--rule);border-radius:.5rem;padding:.35rem .5rem}.lb-kpi small{display:block;font-size:.72rem;color:var(--muted)}.lb-kpi b{font-size:1.05rem}
.lb-say{margin:.5rem 0;padding:.55rem .8rem;border-left:4px solid var(--teal);background:color-mix(in srgb,var(--teal) 8%,transparent);border-radius:.4rem;font-size:.9rem}.lb-tag{font-size:.72rem;color:var(--muted);margin-top:.3rem}
.dv-steps{display:flex;flex-wrap:wrap;gap:.3rem;margin:.4rem 0}.dv-steps button{font:inherit;font-size:.78rem;padding:.25rem .6rem;border-radius:999px;border:1px solid var(--rule);background:var(--surface);color:var(--text);cursor:pointer}.dv-steps button.on{background:var(--navy);color:#fff;border-color:var(--navy)}
.dv-card{border:1px solid var(--rule);border-radius:.7rem;padding:.7rem .8rem;background:var(--surface)}.dv-card h4{margin:0 0 .4rem;font-size:1rem}.dv-fx{overflow-x:auto;padding:.5rem;background:#FBF9F2;border-radius:.5rem;margin:.3rem 0 .5rem;text-align:center}.dv-fx img{max-width:none;height:auto;max-height:110px}
@media (max-width:600px){.dv-fx img{max-height:80px}}.dv-all{margin-top:.6rem}.dv-all details{border-top:1px solid var(--rule);padding:.3rem 0}.dv-all summary{cursor:pointer;font-size:.85rem}`;
    document.head.appendChild(st);
  }

  let CW = 640;
  /* ---------- line chart ---------- */
  function chart(series, o = {}) {
    const c = C(), w = CW, R = 12, B = 44; let L = CW < 500 ? 46 : 58;
    let LG = '', lx = L, ly = 14; series.filter(x => x.l).forEach(se => { const lw = 26 + se.l.length * 6.6; if (lx + lw > w - R && lx > L) { lx = L; ly += 17; } LG += `<rect x="${lx}" y="${ly - 6}" width="14" height="4" fill="${se.c || c.navy}"/><text x="${lx + 18}" y="${ly}" font-size="12" fill="${c.text}">${esc(se.l)}</text>`; lx += lw + 10; });
    const T = LG ? ly + 14 : 14, h = Math.round((o.h || 300) * (CW < 500 ? 1.1 : 1)) + (LG ? ly : 0);
    let xs = [], ys = [];
    series.forEach(s => s.pts.forEach(p => { if (isFinite(p[0]) && isFinite(p[1])) { xs.push(p[0]); ys.push(p[1]); } }));
    (o.hl || []).forEach(v => ys.push(v)); (o.vl || []).forEach(v => xs.push(v));
    let x0 = o.x0 != null ? o.x0 : Math.min(...xs), x1 = o.x1 != null ? o.x1 : Math.max(...xs), y0 = o.y0 != null ? o.y0 : Math.min(...ys), y1 = o.y1 != null ? o.y1 : Math.max(...ys);
    if (y1 - y0 < 1e-12) { y1 += 1; y0 -= 1; } const pad = (y1 - y0) * 0.06; if (o.y0 == null) y0 -= pad; if (o.y1 == null) y1 += pad; if (x1 - x0 < 1e-12) x1 = x0 + 1;
    const bs = series.find(se => se.bars && se.pts.length > 1); if (bs && o.x0 == null) { const hs = (x1 - x0) / (bs.pts.length - 1) / 2; x0 -= hs; x1 += hs; }
    const tick = (a, b, n) => { const st = Math.pow(10, Math.floor(Math.log10((b - a) / n))); const m = [1, 2, 5, 10].find(m => (b - a) / (st * m) <= n) * st; const out = []; for (let v = Math.ceil(a / m) * m; v <= b + 1e-9; v += m) out.push(+v.toFixed(10)); out.dp = Math.max(0, -Math.floor(Math.log10(m) + 1e-9)); return out; };
    const ty = tick(y0, y1, 5), tx = tick(x0, x1, 6);
    const tl = Math.max(...ty.map(v => String((o.yf || (v => f(v, ty.dp)))(v)).length)); L = Math.max(L, 34 + tl * 7.2);
    const X = x => L + (x - x0) / (x1 - x0) * (w - L - R), Y = y => T + (y1 - y) / (y1 - y0) * (h - T - B);
    let s = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(o.alt || 'Chart')}">`; ty.forEach(v => { s += `<line x1="${L}" x2="${w - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="${c.rule}" stroke-width="1"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="12" fill="${c.muted}">${(o.yf || (v => f(v, ty.dp)))(v)}</text>`; });
    tx.forEach(v => { s += `<text x="${X(v)}" y="${h - B + 15}" text-anchor="middle" font-size="12" fill="${c.muted}">${(o.xf || (v => f(v, tx.dp)))(v)}</text>`; });
    if (y0 < 0 && y1 > 0) s += `<line x1="${L}" x2="${w - R}" y1="${Y(0)}" y2="${Y(0)}" stroke="${c.muted}" stroke-width="1.2"/>`;
    (o.hl || []).forEach((v, k) => { s += `<line x1="${L}" x2="${w - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="${c.gold}" stroke-dasharray="5 4" stroke-width="1.5"/>`; });
    (o.vl || []).forEach(v => { s += `<line y1="${T}" y2="${h - B}" x1="${X(v)}" x2="${X(v)}" stroke="${c.gold}" stroke-dasharray="5 4" stroke-width="1.5"/>`; });
    (o.band || []).forEach(b => { s += `<rect x="${L}" width="${w - L - R}" y="${Y(b[1])}" height="${Math.max(0, Y(b[0]) - Y(b[1]))}" fill="${c.gold}" opacity=".12"/>`; });
    series.forEach(se => {
      const col = se.c || c.navy;
      if (se.dots) se.pts.forEach(p => { if (isFinite(p[1])) s += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="${se.r || 2.6}" fill="${col}" opacity="${se.op || .55}"/>`; });
      else if (se.bars) { const bw = Math.max(1, (w - L - R) / se.pts.length * .8); se.pts.forEach(p => { const y = Y(Math.max(0, p[1])), y2 = Y(Math.min(0, p[1])); s += `<rect x="${X(p[0]) - bw / 2}" y="${y}" width="${bw}" height="${Math.max(.5, y2 - y)}" fill="${p[2] || col}" opacity=".85"/>`; }); }
      else { const d = se.pts.filter(p => isFinite(p[1])).map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(''); s += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${se.w || 2.4}" ${se.dash ? `stroke-dasharray="${se.dash}"` : ''}/>`; }
      (se.mark || []).forEach(p => { s += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="6" fill="${c.gold}" stroke="${c.navy}" stroke-width="2"/>`; });
    });
    s += `<text x="${(L + w - R) / 2}" y="${h - 6}" text-anchor="middle" font-size="13" fill="${c.text}">${esc(o.xl || '')}</text><text x="14" y="${(T + h - B) / 2}" text-anchor="middle" font-size="13" fill="${c.text}" transform="rotate(-90 14 ${(T + h - B) / 2})">${esc(o.yl || '')}</text>`;
    s += LG;
    return s + '</svg>';
  }

  /* ---------- generic lab shell ---------- */
  function lab(host, ctl, run, note) {
    host.innerHTML = '';
    const box = document.createElement('div'); box.className = 'lb';
    const cw = document.createElement('div'); cw.className = 'lb-ctl';
    const st = {};
    ctl.forEach(k => {
      const lb = document.createElement('label'); st[k.id] = k.v;
      if (k.opts) { lb.innerHTML = `<b>${esc(k.l)}</b>`; const se = document.createElement('select'); se.dataset.k = k.id; k.opts.forEach(o => { const op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; se.appendChild(op); }); se.value = k.v; se.onchange = () => { st[k.id] = se.value; go(); }; lb.appendChild(se); }
      else { const sp = document.createElement('span'); const inp = document.createElement('input'); inp.type = 'range'; inp.min = k.min; inp.max = k.max; inp.step = k.s; inp.value = k.v; inp.setAttribute('aria-label', k.l); inp.dataset.k = k.id;
        const show = () => { sp.innerHTML = `<b>${esc(k.l)}</b>: ${esc(k.fmt ? k.fmt(+inp.value) : f(+inp.value, (String(k.s).split('.')[1] || '').length))}`; };
        inp.oninput = () => { st[k.id] = +inp.value; show(); go(); }; show(); lb.appendChild(sp); lb.appendChild(inp); }
      cw.appendChild(lb);
    });
    const pic = document.createElement('div'); pic.className = 'lb-pic';
    const out = document.createElement('div'); out.className = 'lb-out';
    const tag = document.createElement('div'); tag.className = 'lb-tag'; tag.textContent = 'Illustrative: simulated or stylised data computed in your browser. ' + (note || '');
    box.append(cw, pic, out, tag); host.appendChild(box);
    function go() { CW = Math.max(300, Math.min(680, Math.round(pic.clientWidth || box.clientWidth || 640))); const r = run(st); pic.innerHTML = r.svg || ''; out.innerHTML = (r.kpi ? '<div class="lb-kpi">' + r.kpi.map(k => `<div><small>${esc(k[0])}</small><b>${k[1]}</b></div>`).join('') + '</div>' : '') + (r.say ? `<div class="lb-say">${r.say}</div>` : ''); }
    go();
  }

  /* ---------- derivation stepper ---------- */
  W.derive = (host, p) => {
    const steps = (window.DERIVE || {})[p.id] || []; host.innerHTML = '';
    if (!steps.length) { host.textContent = 'Derivation not available.'; return; }
    let i = 0;
    const head = document.createElement('div'); head.innerHTML = `<div class="lb-tag" style="margin:0 0 .2rem">Derivation, step by step (${steps.length} steps)</div>`;
    const pills = document.createElement('div'); pills.className = 'dv-steps';
    const card = document.createElement('div'); card.className = 'dv-card';
    const nav = document.createElement('div'); nav.className = 'al-nav'; nav.style.cssText = 'display:flex;gap:.4rem;margin-top:.5rem';
    const mk = (t, fn) => { const b = document.createElement('button'); b.className = 'btn'; b.textContent = t; b.onclick = fn; return b; };
    const prev = mk('Previous', () => show(i - 1)), next = mk('Next', () => show(i + 1)), all = mk('Show all steps', () => { allBox.hidden = !allBox.hidden; all.textContent = allBox.hidden ? 'Show all steps' : 'Hide all steps'; });
    nav.append(prev, next, all);
    const allBox = document.createElement('div'); allBox.className = 'dv-all'; allBox.hidden = true;
    allBox.innerHTML = steps.map(s => `<details><summary>${esc(s.t)}</summary><div class="dv-fx"><img src="${esc(s.img)}" alt="${esc(s.t)}" loading="lazy"></div><p>${esc(s.e)}</p></details>`).join('');
    steps.forEach((s, k) => { const b = document.createElement('button'); b.textContent = k + 1; b.title = s.t; b.onclick = () => show(k); pills.appendChild(b); });
    function show(k) { i = Math.max(0, Math.min(steps.length - 1, k)); const s = steps[i];
      card.innerHTML = `<h4>${esc(s.t)}</h4><div class="dv-fx"><img src="${esc(s.img)}" alt="${esc(s.t)}"></div><p style="margin:.2rem 0">${esc(s.e)}</p>`;
      [...pills.children].forEach((b, j) => b.classList.toggle('on', j === i)); prev.disabled = i === 0; next.disabled = i === steps.length - 1; }
    host.append(head, pills, card, nav, allBox); host.dvGo = show; host.dvN = steps.length; show(0);
  };

  /* ===== P labs ===== */
  W.fwd_lab = h => lab(h, [
    { id: 'S', l: 'Spot price ($)', min: 40, max: 120, s: 1, v: 80 }, { id: 'r', l: 'Interest rate (%)', min: 0, max: 8, s: .25, v: 4 },
    { id: 'u', l: 'Storage cost (% a year)', min: 0, max: 15, s: .5, v: 3 }, { id: 'y', l: 'Convenience yield (% a year)', min: 0, max: 40, s: .5, v: 10 },
    { id: 'pi', l: 'Risk premium paid to longs (% a year)', min: -4, max: 10, s: .5, v: 4 }], st => {
    const c = C(), net = (st.r + st.u - st.y) / 100, pts = [], exp = [];
    for (let t = 0; t <= 2.0001; t += .05) { pts.push([t, st.S * Math.exp(net * t)]); exp.push([t, st.S * Math.exp((net + st.pi / 100) * t)]); }
    const F1 = st.S * Math.exp(net), shape = net > 0 ? 'contango' : net < 0 ? 'backwardation' : 'flat';
    return { svg: chart([{ pts, c: c.navy, l: 'Futures curve F(0,T)' }, { pts: exp, c: c.teal, dash: '6 4', l: 'Expected spot E[S_T]' }], { xl: 'Maturity (years)', yl: 'Price ($)', alt: 'Futures curve and expected spot' }),
      kpi: [['One-year future', '$' + f(F1, 2)], ['Net cost of carry', sg((st.r + st.u - st.y), 2) + '%'], ['Curve shape', shape], ['Expected one-year gain to a long', sg(st.S * Math.exp(net + st.pi / 100) - F1, 2) + ' $']],
      say: `No-arbitrage pins the future at S·e^{(r+u−y)T}: with a ${f(st.r, 2)}% rate, ${f(st.u, 1)}% storage and ${f(st.y, 1)}% convenience yield the curve is in <b>${shape}</b>. The future is not a forecast. If longs are paid a premium of ${f(st.pi, 1)}% a year, expected spot sits above the future (teal line) and the gap is what carry and long-only strategies harvest. Set the premium to zero and the two lines meet: the future becomes an unbiased forecast.` };
  });

  W.storage_lab = h => lab(h, [
    { id: 'I', l: 'Inventories (% of normal)', min: 40, max: 160, s: 1, v: 100 }, { id: 'a', l: 'Scarcity sensitivity', min: 10, max: 60, s: 1, v: 30 }, { id: 'u', l: 'Storage plus financing cost (% a year)', min: 2, max: 12, s: .5, v: 7 }], st => {
    const c = C(), y = I => st.a * Math.exp(-(I - 40) / 30) , pts = [], cur = [];
    for (let I = 40; I <= 160; I += 2) pts.push([I, y(I) - st.u]);
    const carry = y(st.I) - st.u; const S = 80;
    for (let m = 0; m <= 12; m++) cur.push([m, S * Math.exp(-carry / 100 * m / 12)]);
    return { svg: chart([{ pts, c: c.navy, l: 'Carry = convenience yield − storage cost', mark: [[st.I, carry]] }], { xl: 'Inventories (% of normal)', yl: 'Annual carry (%)', h: 240, alt: 'Carry versus inventories' }) + chart([{ pts: cur, c: c.teal, l: 'Implied 12-month curve' }], { xl: 'Contract month', yl: 'Price ($)', h: 200, alt: 'Implied futures curve' }),
      kpi: [['Convenience yield', f(y(st.I), 1) + '%'], ['Carry (annual)', sg(carry, 1) + '%'], ['Twelfth month vs front', '$' + f(cur[12][1] - S, 2)], ['Regime', carry > 0 ? 'Scarce: backwardation' : 'Plentiful: contango']],
      say: `Kaldor, Working and Brennan: the value of holding physical stock rises steeply as inventories fall, because a firm that runs out must shut its plant. At ${f(st.I)}% of normal inventories the convenience yield is ${f(y(st.I), 1)}%, against ${f(st.u, 1)}% storage and financing, so the curve is ${carry > 0 ? 'backwardated and longs earn roll yield' : 'in contango and longs pay to roll'}. Deaton and Laroque add the non-negativity of stocks: when stocks hit zero prices can spike without limit, which is why low-inventory markets carry positive skew.` };
  });

  W.hp_lab = h => lab(h, [
    { id: 'g', l: 'Speculator risk aversion γ', min: .5, max: 6, s: .1, v: 2 }, { id: 's', l: 'Volatility σ (% a year)', min: 10, max: 60, s: 1, v: 30 },
    { id: 'H', l: 'Net hedger short position H (units)', min: -50, max: 150, s: 5, v: 80 }, { id: 'N', l: 'Speculator capital N (units)', min: 50, max: 400, s: 10, v: 150 }], st => {
    const c = C(), prem = H => st.g * (st.s / 100) ** 2 * H / st.N * 100, pts = [];
    for (let H = -50; H <= 150; H += 5) pts.push([H, prem(H)]);
    const p = prem(st.H);
    return { svg: chart([{ pts, c: c.navy, l: 'Premium to speculator longs', mark: [[st.H, p]] }], { xl: 'Net hedger short position H', yl: 'Risk premium (% a year)', alt: 'Hedging pressure premium' }),
      kpi: [['Premium π = γσ²H ÷ N', sg(p, 2) + '%'], ['Who is paid', p > 0 ? 'Speculator longs' : p < 0 ? 'Speculator shorts' : 'Nobody'], ['Doubling capital N', 'halves π to ' + sg(p / 2, 2) + '%']],
      say: `Keynes and Hicks, formalised by Hirshleifer and Bessembinder: hedgers who are net short (producers) must induce speculators to take the other side, and speculators need compensation proportional to risk aversion, variance and the size of the imbalance per unit of capital. Here π = ${f(st.g, 1)} × ${f(st.s / 100, 2)}² × ${f(st.H)} ÷ ${f(st.N)} = ${f(p, 2)}% a year. Two lessons: the premium is largest in volatile markets with heavy one-sided hedging, and it shrinks as more speculative capital arrives, which is the story of commodity index flows after 2004.` };
  });

  W.ss_lab = h => lab(h, [
    { id: 'k', l: 'Mean reversion κ (a year)', min: .2, max: 4, s: .1, v: 1.5 }, { id: 'chi', l: 'Short-term deviation χ₀ (log)', min: -.3, max: .3, s: .01, v: .12 },
    { id: 'sc', l: 'Short-term volatility σχ (%)', min: 10, max: 60, s: 1, v: 35 }, { id: 'sx', l: 'Long-term volatility σξ (%)', min: 5, max: 30, s: 1, v: 15 }, { id: 'mu', l: 'Long-term drift μξ (% a year)', min: -5, max: 5, s: .5, v: 0 }], st => {
    const c = C(), xi0 = Math.log(70), k = st.k, sc = st.sc / 100, sx = st.sx / 100, rho = .3, cur = [], vol = [];
    for (let T = 0.02; T <= 3.0001; T += .05) {
      const A = st.mu / 100 * T + .5 * ((1 - Math.exp(-2 * k * T)) * sc * sc / (2 * k) + sx * sx * T + 2 * (1 - Math.exp(-k * T)) * rho * sc * sx / k);
      cur.push([T, Math.exp(Math.exp(-k * T) * st.chi + xi0 + A)]);
      vol.push([T, 100 * Math.sqrt(Math.exp(-2 * k * T) * sc * sc + sx * sx + 2 * Math.exp(-k * T) * rho * sc * sx)]);
    }
    return { svg: chart([{ pts: cur, c: c.navy, l: 'Futures curve' }], { xl: 'Maturity (years)', yl: 'Price ($)', h: 230, hl: [70], alt: 'Schwartz–Smith futures curve' }) + chart([{ pts: vol, c: c.bad, l: 'Volatility of each future (Samuelson effect)' }], { xl: 'Maturity (years)', yl: 'Volatility (%)', h: 200, y0: 0, alt: 'Volatility term structure' }),
      kpi: [['Front future', '$' + f(cur[0][1], 2)], ['Three-year future', '$' + f(cur[cur.length - 1][1], 2)], ['Half-life of a shock', f(Math.log(2) / k * 12, 1) + ' months'], ['Front vs long volatility', f(vol[0][1], 0) + '% vs ' + f(vol[vol.length - 1][1], 0) + '%']],
      say: `Schwartz and Smith split the log price into a short-term deviation χ that mean-reverts at speed κ and a long-term level ξ that wanders. A positive χ₀ of ${f(st.chi, 2)} lifts the front above the $70 long-run level (dashed) and backwardates the curve; it fades with a half-life of ${f(Math.log(2) / k * 12, 1)} months. The second chart is the Samuelson effect: near contracts carry the short-term volatility, far contracts only the long-term volatility. This is why front-month options are dearer and why carry (≈ κχ) predicts returns.` };
  });

  W.flaw_lab = h => lab(h, [
    { id: 'ic', l: 'Information coefficient IC', min: .01, max: .15, s: .005, v: .05 }, { id: 'n', l: 'Markets N', min: 1, max: 80, s: 1, v: 30 },
    { id: 'rho', l: 'Average correlation of bets ρ', min: 0, max: .8, s: .02, v: .25 }, { id: 'f', l: 'Independent decisions per market a year', min: 1, max: 52, s: 1, v: 6 }], st => {
    const c = C(), br = n => n / (1 + (n - 1) * st.rho) * st.f, pts = [], pts0 = [];
    for (let n = 1; n <= 80; n++) { pts.push([n, st.ic * Math.sqrt(br(n))]); pts0.push([n, st.ic * Math.sqrt(n * st.f)]); }
    const ir = st.ic * Math.sqrt(br(st.n));
    return { svg: chart([{ pts: pts0, c: c.muted, dash: '5 4', l: 'If bets were independent' }, { pts, c: c.navy, l: 'With correlation ρ', mark: [[st.n, ir]] }], { xl: 'Number of markets', yl: 'Information ratio', y0: 0, alt: 'Fundamental law' }),
      kpi: [['Effective breadth', f(br(st.n), 1)], ['Information ratio', f(ir, 2)], ['Ceiling as N → ∞', f(st.ic * Math.sqrt(st.f / Math.max(st.rho, 1e-6)), 2)]],
      say: `Grinold’s fundamental law: IR ≈ IC × √breadth. Breadth is not the number of markets but the number of independent bets. With correlation ${f(st.rho, 2)}, ${f(st.n)} markets behave like ${f(st.n / (1 + (st.n - 1) * st.rho), 1)} independent ones; at ${f(st.f)} decisions a year that is ${f(br(st.n), 0)} bets, and an IC of ${f(st.ic, 3)} gives an IR of ${f(ir, 2)}. Adding markets beyond about 1 ÷ ρ helps little: the ceiling is IC × √(f ÷ ρ). Diversifying across uncorrelated signals lowers ρ, which is why multi-signal blends matter.` };
  });

  W.skew_lab = h => lab(h, [
    { id: 'p', l: 'Monthly crash probability (%)', min: 0, max: 8, s: .5, v: 2 }, { id: 'L', l: 'Crash loss (%)', min: 0, max: 30, s: 1, v: 12 }, { id: 'g', l: 'Normal-month gain (%)', min: 0, max: 2, s: .05, v: .7 }], st => {
    const c = C(), r = rng(7), xs = [];
    for (let i = 0; i < 6000; i++) xs.push(r() < st.p / 100 ? -st.L + gauss(r) * 2 : st.g + gauss(r) * 2);
    const m = mean(xs), s = sd(xs), sk = skew(xs), bins = {}, wbin = 1;
    xs.forEach(x => { const b = Math.floor(x / wbin) * wbin; bins[b] = (bins[b] || 0) + 1; });
    const pts = Object.keys(bins).map(Number).sort((a, b) => a - b).map(b => [b + wbin / 2, bins[b] / xs.length * 100, b < -6 ? c.bad : c.teal]);
    return { svg: chart([{ pts, bars: 1, c: c.teal }], { xl: 'Monthly return (%)', yl: 'Frequency (%)', y0: 0, alt: 'Return distribution' }),
      kpi: [['Mean (annual)', sg(m * 12, 1) + '%'], ['Volatility (annual)', f(s * Math.sqrt(12), 1) + '%'], ['Sharpe', f(m * 12 / (s * Math.sqrt(12)), 2)], ['Skewness', f(sk, 2)]],
      say: `Why premia survive: many commodity premia look like this, steady small gains and rare large losses. With a ${f(st.p, 1)}% monthly crash probability and a ${f(st.L)}% crash loss, the Sharpe ratio is ${f(m * 12 / (s * Math.sqrt(12)), 2)} but skewness is ${f(sk, 2)}. Investors dislike negative skew and the crashes arrive when capital is scarce (Brunnermeier, Nagel and Pedersen), so arbitrage capital stays limited and the premium persists. A high Sharpe with heavy negative skew is compensation for crash risk, not a free lunch.` };
  });

  /* ===== Q labs ===== */
  W.convex_lab = h => lab(h, [
    { id: 'rho', l: 'Daily return autocorrelation', min: -.1, max: .15, s: .01, v: .05 }, { id: 'n', l: 'Trend filter span (days)', min: 5, max: 120, s: 5, v: 40 }, { id: 'seed', l: 'Random seed', min: 1, max: 20, s: 1, v: 3 }], st => {
    const c = C(), r = rng(st.seed * 101), Q = 63, nq = 160, a = 2 / (st.n + 1); let prev = 0, sig = 0; const dots = []; let tot = 0, vs = 0, vl = 0;
    const rets = []; for (let i = 0; i < Q * nq; i++) { const e = gauss(r) * .01; const x = st.rho * prev + Math.sqrt(1 - st.rho * st.rho) * e; rets.push(x); prev = x; }
    for (let q = 0; q < nq; q++) { let pl = 0, cum = 0; for (let d = 0; d < Q; d++) { const i = q * Q + d, x = rets[i]; pl += Math.sign(sig) * Math.min(1, Math.abs(sig) / .004) * x; cum += x; sig = (1 - a) * sig + a * x * 10; } dots.push([cum * 100, pl * 100]); tot += pl; }
    // fitted parabola y = b0 + b2 x^2
    const X2 = dots.map(d => d[0] ** 2), b2 = (mean(dots.map((d, i) => X2[i] * d[1])) - mean(X2) * mean(dots.map(d => d[1]))) / (mean(X2.map(x => x * x)) - mean(X2) ** 2), b0 = mean(dots.map(d => d[1])) - b2 * mean(X2);
    const fit = []; const mx = Math.max(...dots.map(d => Math.abs(d[0]))); for (let x = -mx; x <= mx; x += mx / 30) fit.push([x, b0 + b2 * x * x]);
    const varS = sd(rets) ** 2 * 252 * 1e4, blocks = []; for (let i = 0; i + st.n <= rets.length; i += st.n) blocks.push(sum(rets.slice(i, i + st.n))); const varL = sd(blocks) ** 2 * 252 / st.n * 1e4;
    return { svg: chart([{ pts: dots, dots: 1, c: c.navy }, { pts: fit, c: c.gold, w: 3, l: 'Fitted smile' }], { xl: 'Market return over the quarter (%)', yl: 'Trend P&L over the quarter (%)', alt: 'Trend convexity scatter' }),
      kpi: [['Average quarterly P&L', sg(tot / nq * 100, 2) + '%'], ['Curvature of smile', f(b2, 3)], ['Long-horizon variance', f(varL, 0)], ['Daily variance (annualised)', f(varS, 0)]],
      say: `Each dot is one quarter. The trend follower holds a position in the direction of an exponential average of past returns (span ${f(st.n)} days). The fitted smile shows convexity: big quarters in either direction pay. In expectation, average P&L is proportional to the variance difference; in this sample long-horizon variance is ${f(varL, 0)} versus daily variance ${f(varS, 0)} (both annualised, in squared basis points ÷ 100). With only about 160 quarters the sample estimates are noisy, so change the seed to see how much a single history can mislead. Set autocorrelation to zero and the smile remains but the average P&L falls to about zero; make it negative and the strategy bleeds, which is chop.` };
  });

  W.kernel_lab = h => lab(h, [
    { id: 'rule', l: 'Trend rule', v: 'xo', opts: [['box', '12-month return (box)'], ['ema', 'EMA of returns'], ['xo', 'EMA crossover (fast/slow)'], ['brk', 'Breakout (approximate)']] },
    { id: 'n', l: 'Span or window (days)', min: 8, max: 256, s: 4, v: 64 }, { id: 'fr', l: 'Crossover fast ÷ slow ratio', min: .1, max: .5, s: .05, v: .25 }], st => {
    const c = C(), K = 300, w = [];
    for (let k = 1; k <= K; k++) {
      let v = 0;
      if (st.rule === 'box') v = k <= st.n ? 1 : 0;
      else if (st.rule === 'ema') { const a = 1 - 2 / (st.n + 1); v = Math.pow(a, k - 1); }
      else if (st.rule === 'xo') { const as = 1 - 2 / (st.n + 1), af = 1 - 2 / (st.n * st.fr + 1); v = Math.pow(as, k - 1) - Math.pow(af, k - 1); }
      else { const m = st.n / 2; v = k <= m ? 1 - k / (m * 1.2) : 0; }
      w.push(v);
    }
    const sw = sum(w), wn = w.map(x => x / sw), lag = sum(wn.map((x, i) => x * (i + 1))), neff = 1 / sum(wn.map(x => x * x));
    return { svg: chart([{ pts: wn.map((x, i) => [i + 1, x * 100]), c: c.navy, l: 'Weight on each past daily return' }], { xl: 'Days ago', yl: 'Weight (%)', y0: 0, vl: [lag], alt: 'Signal kernel' }),
      kpi: [['Centre of mass (lag)', f(lag, 0) + ' days'], ['Effective days averaged', f(neff, 0)], ['Weight on last 5 days', f(sum(wn.slice(0, 5)) * 100, 1) + '%']],
      say: `Every linear trend rule is a weighted sum of past returns. The dashed line marks the average age of the information: ${f(lag, 0)} days. ${st.rule === 'xo' ? 'The crossover hump puts little weight on the most recent days because both averages contain them: it is deliberately deaf to yesterday’s noise.' : st.rule === 'box' ? 'The box weights every day equally and then drops each day abruptly when it leaves the window, which causes jumps in the signal.' : st.rule === 'ema' ? 'The EMA puts most weight on the latest days: fast to react, but noisier.' : 'A breakout behaves like a short, front-loaded window that switches on at the edge of the range.'} Effective averaging of ${f(neff, 0)} days sets the noise: more days means a smoother but later signal.` };
  });

  W.kalman_lab = h => lab(h, [
    { id: 'lq', l: 'Signal-to-noise log₁₀(q ÷ r)', min: -5, max: -1.5, s: .1, v: -3 }, { id: 'm', l: 'Your gain ÷ optimal gain', min: .2, max: 5, s: .1, v: 1 }, { id: 'seed', l: 'Random seed', min: 1, max: 20, s: 1, v: 4 }], st => {
    const c = C(), r = rng(st.seed * 31), R = 1, Q = Math.pow(10, st.lq), N = 750; let mu = 0; const tru = [], obs = [];
    for (let t = 0; t < N; t++) { mu += Math.sqrt(Q) * gauss(r); tru.push(mu); obs.push(mu + gauss(r)); }
    const K = (-Q + Math.sqrt(Q * Q + 4 * Q * R)) / (2 * R), run = g => { let e = 0; return obs.map(x => (e = e + g * (x - e))); };
    const opt = run(K), mine = run(Math.min(.9, K * st.m)), rmse = a => Math.sqrt(mean(a.map((x, i) => (x - tru[i]) ** 2)));
    const ro = rmse(opt), rm = rmse(mine);
    return { svg: chart([{ pts: tru.map((x, i) => [i, x]), c: c.muted, w: 3, l: 'True hidden drift' }, { pts: opt.map((x, i) => [i, x]), c: c.navy, l: 'Optimal Kalman (EMA)' }, { pts: mine.map((x, i) => [i, x]), c: c.gold, dash: st.m === 1 ? '4 3' : '', l: 'Your gain' }], { xl: 'Day', yl: 'Drift (units of daily noise)', alt: 'Kalman filter estimate' }),
      kpi: [['Optimal gain K', f(K, 4)], ['Equivalent EMA span', f(2 / K - 1, 0) + ' days'], ['Error, optimal', f(ro, 3)], ['Error, your gain', f(rm, 3) + (rm > ro * 1.05 ? ' (worse)' : '')]],
      say: `The hidden drift (grey) moves slowly; each day’s return adds noise ten to a hundred times larger. The Kalman filter’s steady-state gain is K ≈ √(q ÷ r) = ${f(K, 4)}, an EMA with a span of about ${f(2 / K - 1, 0)} days. ${st.m > 1.2 ? 'Your faster gain chases noise: the gold line is jagged and its error is higher.' : st.m < .8 ? 'Your slower gain lags the turns: smooth but late, with higher error.' : 'Your gain is close to optimal.'} This is the theoretical case for exponential moving averages and for spans of 60 to 200 days in commodities.` };
  });

  W.varswap_lab = h => lab(h, [
    { id: 'atm', l: 'At-the-money implied volatility (%)', min: 15, max: 80, s: 1, v: 35 }, { id: 'sk', l: 'Skew (vol points per 10% down)', min: -6, max: 8, s: .5, v: 3 }, { id: 'spk', l: 'Realised ÷ implied at expiry', min: .5, max: 3, s: .05, v: .85 }, { id: 'vega', l: 'Vega notional ($ per vol point)', min: 10000, max: 200000, s: 10000, v: 50000 }], st => {
    const c = C(), F = 100, T = 1 / 12, bs = (K, v, call) => { const d1 = (Math.log(F / K) + v * v * T / 2) / (v * Math.sqrt(T)), d2 = d1 - v * Math.sqrt(T); return call ? F * Phi(d1) - K * Phi(d2) : K * Phi(-d2) - F * Phi(-d1); };
    const vol = K => Math.max(.05, (st.atm - st.sk * Math.log(K / F) / Math.log(1.1) * -1 * -1 * (K < F ? 1 : .4)) / 100);
    let kv = 0; const dK = .5, bars = [];
    for (let K = 40; K <= 180; K += dK) { const p = bs(K, vol(K), K >= F); kv += p / (K * K) * dK; if (Math.abs(K - Math.round(K / 5) * 5) < 1e-9) bars.push([K, 1e4 / (K * K), K < F ? c.bad : c.teal]); }
    kv = 2 / T * kv; const kvol = Math.sqrt(kv) * 100, rv = st.atm * st.spk, nvar = st.vega / (2 * kvol), pnl = nvar * (kvol * kvol - rv * rv);
    return { svg: chart([{ pts: bars, bars: 1 }], { xl: 'Option strike (forward = 100)', yl: 'Weight 1/K² (scaled)', h: 220, y0: 0, alt: 'Variance swap strip weights' }) + chart([{ pts: Array.from({ length: 60 }, (_, i) => { const m = .3 + i * .05, x = st.atm * m; return [m, nvar * (kvol * kvol - x * x) / 1000]; }), c: c.navy, l: 'Short variance P&L ($000)', mark: [[st.spk, pnl / 1000]] }], { xl: 'Realised ÷ implied', yl: 'P&L ($000)', h: 220, alt: 'Short variance P&L' }),
      kpi: [['Variance strike (as vol)', f(kvol, 1) + '%'], ['ATM implied', f(st.atm, 0) + '%'], ['Variance notional', '$' + f(nvar, 0) + ' per var point'], ['Short variance P&L', (pnl < 0 ? '−$' : '$') + f(Math.abs(pnl), 0)]],
      say: `The strip weights every out-of-the-money option by 1/K² (red puts, teal calls) so the portfolio has flat dollar gamma and pays realised minus strike variance. With skew of ${f(st.sk, 1)} points the variance strike is ${f(kvol, 1)}%, ${kvol > st.atm ? 'above' : 'below'} the ${f(st.atm)}% at-the-money volatility: selling variance sells the wings too. If realised volatility ends at ${f(st.spk, 2)}× implied, the short pays ${(pnl < 0 ? '−$' : '$') + f(Math.abs(pnl), 0)}. Losses are quadratic: if realised doubles the strike, the loss is about 1.5 × vega notional × strike, ${(()=>{return '$' + f(1.5*st.vega*kvol,0)})()} here.` };
  });

  W.ou_lab = h => lab(h, [
    { id: 'hl', l: 'Half-life (days)', min: 3, max: 80, s: 1, v: 15 }, { id: 'z', l: 'Entry threshold z*', min: .5, max: 3, s: .1, v: 1.5 }, { id: 'cost', l: 'Cost per round trip (% of σ_eq)', min: 0, max: 60, s: 2, v: 10 }, { id: 'seed', l: 'Random seed', min: 1, max: 20, s: 1, v: 5 }], st => {
    const c = C(), r = rng(st.seed * 17), k = Math.log(2) / st.hl, sig = 1, seq = sig / Math.sqrt(2 * k), N = 500; let x = 0, pos = 0, ent = 0, pl = 0, n = 0; const path = [], eq = [];
    for (let t = 0; t < N; t++) {
      x += k * (0 - x) + sig * gauss(r); const z = x / seq;
      if (!pos && z > st.z) { pos = -1; ent = x; n++; } else if (!pos && z < -st.z) { pos = 1; ent = x; n++; }
      else if (pos && ((pos === -1 && z <= 0) || (pos === 1 && z >= 0))) { pl += pos * (x - ent) - st.cost / 100 * seq; pos = 0; }
      path.push([t, z]); eq.push([t, pl / seq]);
    }
    return { svg: chart([{ pts: path, c: c.navy, w: 1.6, l: 'Spread z-score' }], { xl: 'Day', yl: 'z-score', h: 230, hl: [st.z, -st.z], alt: 'Spread path' }) + chart([{ pts: eq, c: c.teal, l: 'Cumulative P&L (units of σ_eq)' }], { xl: 'Day', yl: 'P&L', h: 180, alt: 'Cumulative P&L' }),
      kpi: [['Mean reversion κ', f(k, 3) + ' a day'], ['Equilibrium width σ_eq', f(seq, 2)], ['Round trips', f(n)], ['P&L per trade', f(n ? pl / seq / n : 0, 2) + ' σ_eq']],
      say: `An Ornstein–Uhlenbeck spread with a half-life of ${f(st.hl)} days strays about ${f(seq, 2)} units. The rule shorts above +${f(st.z, 1)}σ, buys below −${f(st.z, 1)}σ and exits at the mean. ${f(n)} round trips earned ${f(n ? pl / seq / n : 0, 2)} σ_eq each after costs. Raise the threshold: fewer trades, more per trade. Lengthen the half-life: trades take longer and the capital is tied up, so the Sharpe ratio falls roughly with √(half-life).` };
  });

  /* ===== R labs ===== */
  W.volest_lab = h => lab(h, [
    { id: 'gap', l: 'Overnight gap share of variance (%)', min: 0, max: 50, s: 5, v: 20 }, { id: 'n', l: 'Days in the window', min: 10, max: 120, s: 10, v: 20 }], st => {
    const c = C(), r = rng(11), sims = 150, sig = .02, steps = 100, g = st.gap / 100, est = { 'Close-to-close': [], Parkinson: [], 'Garman–Klass': [], 'Yang–Zhang': [] };
    for (let s = 0; s < sims; s++) {
      let pc = 0; const cc = [], pk = [], gk = [], ov = [], oc = [], rs = [];
      for (let d = 0; d < st.n; d++) {
        const o = pc + Math.sqrt(g) * sig * gauss(r); let p = o, hi = o, lo = o;
        for (let i = 0; i < steps; i++) { p += Math.sqrt(1 - g) * sig / Math.sqrt(steps) * gauss(r); hi = Math.max(hi, p); lo = Math.min(lo, p); }
        cc.push(p - pc); pk.push((hi - lo) ** 2 / (4 * Math.log(2))); gk.push(.5 * (hi - lo) ** 2 - (2 * Math.log(2) - 1) * (p - o) ** 2);
        ov.push(o - pc); oc.push(p - o); rs.push((hi - p) * (hi - o) + (lo - p) * (lo - o)); pc = p;
      }
      const v = a => sum(a.map(x => x * x)) / a.length, va = a => { const m = mean(a); return sum(a.map(x => (x - m) ** 2)) / (a.length - 1); };
      est['Close-to-close'].push(Math.sqrt(v(cc)));
      est.Parkinson.push(Math.sqrt(mean(pk) + mean(ov.map(x => x * x)) * 0)); est['Garman–Klass'].push(Math.sqrt(mean(gk)));
      const kk = .34 / (1.34 + (st.n + 1) / (st.n - 1)); est['Yang–Zhang'].push(Math.sqrt(va(ov) + kk * va(oc) + (1 - kk) * mean(rs)));
    }
    const names = Object.keys(est), rows = names.map(n => ({ n, bias: (mean(est[n]) / sig - 1) * 100, se: sd(est[n]) / sig * 100 }));
    const bars = rows.map((x, i) => [i + 1, x.se, i === 3 ? c.gold : c.teal]);
    return { svg: chart([{ pts: bars, bars: 1 }], { xl: 'Estimator', yl: 'Error (% of true vol)', y0: 0, x0: .5, x1: 4.5, xf: v => (CW < 500 ? {1: 'Close', 2: 'Park.', 3: 'G–K', 4: 'Y–Z'} : {1: 'Close', 2: 'Parkinson', 3: 'Garman–Klass', 4: 'Yang–Zhang'})[v] || '', alt: 'Estimator error' }),
      kpi: rows.map(x => [x.n, 'error ' + f(x.se, 1) + '%, bias ' + sg(x.bias, 1) + '%']),
      say: `Over ${f(st.n)} days, estimates that use the high and low have far smaller error than close-to-close. But range estimators that ignore the overnight gap (Parkinson, Garman–Klass) are biased low when ${f(st.gap)}% of the variance arrives overnight: bias ${sg(rows[1].bias, 1)}% and ${sg(rows[2].bias, 1)}%. Yang–Zhang combines the overnight, open-to-close and range pieces, so it keeps the low error of a range estimator with a much smaller bias (${sg(rows[3].bias, 1)}%; the remainder comes from sampling the high and low discretely), which suits commodities that trade in sessions.` };
  });

  W.kelly_lab = h => lab(h, [
    { id: 'sr', l: 'True Sharpe ratio', min: .1, max: 1.5, s: .05, v: .6 }, { id: 'vol', l: 'Strategy volatility at 1× leverage (%)', min: 5, max: 30, s: 1, v: 10 }, { id: 'fr', l: 'Fraction of Kelly bet', min: .1, max: 2.5, s: .05, v: .5 }, { id: 'err', l: 'Over-estimate of Sharpe (%)', min: 0, max: 100, s: 5, v: 0 }], st => {
    const c = C(), mu = st.sr * st.vol / 100, s2 = (st.vol / 100) ** 2, fk = mu / s2, fu = fk * (1 + st.err / 100) * st.fr, g = f_ => (f_ * mu - .5 * f_ * f_ * s2) * 100, pts = [];
    for (let x = 0; x <= fk * 3; x += fk / 40) pts.push([x, g(x)]);
    return { svg: chart([{ pts, c: c.navy, l: 'Long-run growth rate', mark: [[fu, g(fu)]] }], { xl: 'Leverage', yl: 'Growth (% a year)', vl: [fk], alt: 'Kelly growth curve' }),
      kpi: [['Kelly leverage μ ÷ σ²', f(fk, 2) + '×'], ['Your leverage', f(fu, 2) + '×'], ['Your growth', sg(g(fu), 2) + '%'], ['Your volatility', f(fu * st.vol, 1) + '%']],
      say: `Growth is a parabola in leverage, peaking at Kelly (dashed) where growth = SR² ÷ 2 = ${f(st.sr * st.sr / 2 * 100, 1)}% a year. Betting ${f(st.fr, 2)} of Kelly${st.err ? ` on a Sharpe you over-estimated by ${f(st.err)}%` : ''} gives ${f(fu, 2)}× leverage, ${sg(g(fu), 2)}% growth and ${f(fu * st.vol, 1)}% volatility. Half Kelly keeps 75% of the growth with half the volatility; beyond 2× Kelly growth turns negative, which is how over-confident estimates destroy capital.` };
  });

  W.impact_lab = h => lab(h, [
    { id: 'Y', l: 'Impact constant Y', min: .3, max: 1.5, s: .05, v: .7 }, { id: 'sig', l: 'Daily volatility (%)', min: .5, max: 4, s: .1, v: 1.8 }, { id: 'edge', l: 'Gross edge (% a year)', min: 1, max: 15, s: .5, v: 6 }, { id: 'turn', l: 'Turnover (× capital a year)', min: 2, max: 60, s: 1, v: 15 }, { id: 'adv', l: 'Daily volume per market ($ million)', min: 100, max: 5000, s: 100, v: 1500 }], st => {
    const c = C(), nm = 40, days = 250, pts = [], net = [];
    let cap = 0;
    for (let a = 0.1; a <= 400; a *= 1.12) { // AUM $bn
      const daily = a * 1e3 * st.turn / days / nm; const q = daily / st.adv; const costpct = st.Y * st.sig * Math.sqrt(q); const annual = costpct * st.turn;
      pts.push([Math.log10(a), annual]); net.push([Math.log10(a), st.edge - annual]); if (!cap && annual > st.edge) cap = a;
    }
    return { svg: chart([{ pts, c: c.bad, l: 'Annual impact cost (%)' }, { pts: net, c: c.teal, l: 'Net edge (%)' }], { xl: 'Assets under management ($ billion, log scale)', yl: '% a year', hl: [st.edge], xf: v => Number.isInteger(+v.toFixed(6)) ? f(Math.pow(10, v), v < 0 ? 1 : 0) : '', alt: 'Capacity' }),
      kpi: [['Theoretical capacity', cap ? '$' + f(cap, 1) + ' billion' : 'above $400 billion'], ['Practical capacity (one third)', cap ? '$' + f(cap / 3, 1) + ' billion' : '–'], ['Cost at $5 billion', f(st.Y * st.sig * Math.sqrt(5e3 * st.turn / days / nm / st.adv) * st.turn, 2) + '% a year']],
      say: `Square-root law: impact per trade ≈ Y σ √(Q ÷ V). With ${f(st.turn)}× turnover across ${nm} markets of $${f(st.adv)} million daily volume, annual cost rises with the square root of assets and meets the ${f(st.edge, 1)}% gross edge at about ${cap ? '$' + f(cap, 1) + ' billion' : 'more than $400 billion'}. Halve turnover with buffers and slower signals and capacity rises roughly fourfold, which is why large CTAs trade slowly.` };
  });

  W.dsr_lab = h => lab(h, [
    { id: 'N', l: 'Strategy variants tried', min: 1, max: 1000, s: 1, v: 50 }, { id: 'T', l: 'Years of data', min: 2, max: 40, s: 1, v: 10 }, { id: 'sr', l: 'Best observed Sharpe', min: 0, max: 2, s: .05, v: .9 }, { id: 'sk', l: 'Skewness of returns', min: -2, max: 1, s: .1, v: -.5 }], st => {
    const c = C(), r = rng(9), se = 1 / Math.sqrt(st.T), g = .5772, emax = st.N > 1 ? se * ((1 - g) * iPhi(1 - 1 / st.N) + g * iPhi(1 - 1 / (st.N * Math.E))) : 0;
    const srs = []; for (let i = 0; i < Math.min(st.N, 1000); i++) srs.push(gauss(r) * se);
    const bins = {}; srs.forEach(x => { const b = Math.floor(x / .1) * .1; bins[b.toFixed(1)] = (bins[b.toFixed(1)] || 0) + 1; });
    const pts = Object.keys(bins).map(Number).sort((a, b) => a - b).map(b => [b + .05, bins[b.toFixed(1)]]);
    const k4 = 3 + 1, den = Math.sqrt(1 - st.sk * st.sr / Math.sqrt(1) * se * 0 - st.sk * st.sr + (k4 - 1) / 4 * st.sr * st.sr), dsr = Phi((st.sr - emax) * Math.sqrt(st.T) / Math.max(.2, den));
    return { svg: chart([{ pts, bars: 1, c: c.teal }], { xl: 'Sharpe ratios of skill-free variants', yl: 'Count', y0: 0, vl: [emax, st.sr], alt: 'Distribution of lucky Sharpe ratios' }),
      kpi: [['Expected best Sharpe with no skill', f(emax, 2)], ['t-statistic of your Sharpe', f(st.sr * Math.sqrt(st.T), 2)], ['Deflated Sharpe probability', f(dsr * 100, 0) + '%'], ['Passes t > 3?', st.sr * Math.sqrt(st.T) > 3 ? 'Yes' : 'No']],
      say: `Bars are Sharpe ratios of ${f(st.N)} variants with zero true skill over ${f(st.T)} years. The best of them is expected to show ${f(emax, 2)} by luck (left dashed line). Your best observed ${f(st.sr, 2)} (right line) has a ${f(dsr * 100, 0)}% probability of reflecting real skill after deflating for the trials and negative skew. ${dsr < .95 ? 'Not enough evidence: test out of sample or reduce the variants.' : 'Strong enough to proceed to out-of-sample testing.'}` };
  });

  W.combo_lab = h => lab(h, [
    { id: 'wt', l: 'Trend weight', min: 0, max: 1, s: .05, v: .4 }, { id: 'wc', l: 'Carry weight', min: 0, max: 1, s: .05, v: .3 }, { id: 'wv', l: 'Value weight', min: 0, max: 1, s: .05, v: .15 }, { id: 'wo', l: 'Volatility carry weight', min: 0, max: 1, s: .05, v: .15 }, { id: 'seed', l: 'Random seed', min: 1, max: 20, s: 1, v: 2 }], st => {
    const c = C(), sr = [.5, .5, .35, .6], cor = [[1, 0, -.4, -.1], [0, 1, .1, .3], [-.4, .1, 1, 0], [-.1, .3, 0, 1]], w0 = [st.wt, st.wc, st.wv, st.wo], sw = sum(w0) || 1, w = w0.map(x => x / sw);
    // Cholesky
    const L = [[], [], [], []]; for (let i = 0; i < 4; i++) for (let j = 0; j <= i; j++) { let s = cor[i][j]; for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k]; L[i][j] = i === j ? Math.sqrt(s) : s / L[j][j]; }
    const r = rng(st.seed * 13), M = 240, vol = .1 / Math.sqrt(12); let eqB = 0, eqT = 0, pkB = 0, pkT = 0, ddB = 0, ddT = 0; const cb = [], ct = [], rb = [];
    for (let m = 0; m < M; m++) { const z = [gauss(r), gauss(r), gauss(r), gauss(r)], e = L.map(row => row.reduce((a, l, k) => a + l * z[k], 0)), rs = e.map((x, i) => sr[i] * .1 / 12 + vol * x);
      const b = sum(rs.map((x, i) => x * w[i])); rb.push(b); eqB += b; eqT += rs[0]; pkB = Math.max(pkB, eqB); pkT = Math.max(pkT, eqT); ddB = Math.min(ddB, eqB - pkB); ddT = Math.min(ddT, eqT - pkT); cb.push([m / 12, eqB * 100]); ct.push([m / 12, eqT * 100]); }
    let vp = 0, mp = 0; for (let i = 0; i < 4; i++) { mp += w[i] * sr[i] * .1; for (let j = 0; j < 4; j++) vp += w[i] * w[j] * cor[i][j] * .01; }
    const srb = mp / Math.sqrt(vp);
    return { svg: chart([{ pts: ct, c: c.muted, l: 'Trend alone' }, { pts: cb, c: c.navy, l: 'Blend (same risk per sleeve)' }], { xl: 'Years', yl: 'Cumulative return (%)', alt: 'Blend versus trend' }),
      kpi: [['Theoretical blend Sharpe', f(srb, 2)], ['Blend volatility before re-scaling', f(Math.sqrt(vp) * 100, 1) + '%'], ['Max drawdown, blend', f(ddB * 100, 1) + '%'], ['Max drawdown, trend', f(ddT * 100, 1) + '%']],
      say: `Each sleeve runs at 10% volatility with Sharpe ratios of 0.5 (trend), 0.5 (carry), 0.35 (value) and 0.6 (volatility carry); trend and value correlate at −0.4. Your blend has a theoretical Sharpe of ${f(srb, 2)} at only ${f(Math.sqrt(vp) * 100, 1)}% volatility, so it can be levered back to 10% with a far better ratio of return to drawdown. Even so, 20-year paths show drawdowns of ${f(-ddB * 100, 0)}% for the blend: decide in advance what you will tolerate.` };
  });

  /* ===== E labs (Gregoriou et al. themes) ===== */
  W.straddle_lab = h => lab(h, [
    { id: 'vol', l: 'Market volatility (% a year)', min: 10, max: 50, s: 1, v: 25 }, { id: 'cost', l: 'Option premium paid (% of the expected range)', min: 50, max: 120, s: 5, v: 90 }, { id: 'seed', l: 'Random seed', min: 1, max: 20, s: 1, v: 1 }], st => {
    const c = C(), r = rng(st.seed * 7), n = 63, s = st.vol / 100 / Math.sqrt(252), er = 2 * Math.sqrt(2 / Math.PI) * s * Math.sqrt(n) * 100, prem = er * st.cost / 100, dots = []; let tot = 0;
    for (let q = 0; q < 200; q++) { let p = 0, hi = 0, lo = 0; for (let d = 0; d < n; d++) { p += s * gauss(r); hi = Math.max(hi, p); lo = Math.min(lo, p); } const pay = (hi - lo) * 100 - prem; dots.push([p * 100, pay]); tot += pay; }
    return { svg: chart([{ pts: dots, dots: 1, c: c.navy }], { xl: 'Market return over the quarter (%)', yl: 'Lookback straddle P&L (%)', alt: 'Lookback straddle payoff' }),
      kpi: [['Expected range E[max − min]', f(er, 1) + '%'], ['Premium paid', f(prem, 1) + '%'], ['Average P&L', sg(tot / 200, 2) + '%']],
      say: `Fung and Hsieh model a trend follower as a lookback straddle: it pays the full range from the lowest to the highest price, max − min, like a trader who bought the low and sold the high with hindsight. The expected range is 2√(2/π) σ√T = ${f(er, 1)}% a quarter at ${f(st.vol)}% volatility. The dots trace the same smile as the convexity lab. Their primitive trend-following strategy factors built from lookback straddles explain CTA returns far better than equity or bond indices, which makes them the right benchmark.` };
  });

  W.persist_lab = h => lab(h, [
    { id: 'skill', l: 'Share of return dispersion due to skill (%)', min: 0, max: 60, s: 5, v: 15 }, { id: 'n', l: 'Managers', min: 40, max: 400, s: 20, v: 200 }, { id: 'seed', l: 'Random seed', min: 1, max: 20, s: 1, v: 3 }], st => {
    const c = C(), r = rng(st.seed * 5), k = Math.sqrt(st.skill / 100), mgr = [];
    for (let i = 0; i < st.n; i++) { const a = gauss(r) * k; mgr.push({ p1: a + gauss(r) * Math.sqrt(1 - k * k), p2: a + gauss(r) * Math.sqrt(1 - k * k) }); }
    mgr.sort((a, b) => b.p1 - a.p1); const q = Math.floor(st.n / 4), res = [0, 1, 2, 3].map(i => mean(mgr.slice(i * q, (i + 1) * q).map(m => m.p2)) * 5);
    return { svg: chart([{ pts: res.map((v, i) => [i + 1, v, i === 0 ? c.good : i === 3 ? c.bad : c.teal]), bars: 1 }], { xl: 'Quartile in period 1 (1 = best)', yl: 'Next-period excess return (%)', x0: .5, x1: 4.5, xf: v => Number.isInteger(v) ? String(v) : '', alt: 'Persistence by quartile' }),
      kpi: [['Top quartile next period', sg(res[0], 2) + '%'], ['Bottom quartile next period', sg(res[3], 2) + '%'], ['Spread', sg(res[0] - res[3], 2) + '%']],
      say: `Rank managers on one period, then check the next. If ${f(st.skill)}% of the dispersion is skill, the top quartile keeps an edge of ${sg(res[0] - res[3], 2)} points over the bottom; at zero skill the bars are noise. Gregoriou, Hübner and Kooli find CTA performance persists over about three months but fades over longer horizons, and Brorsen and Townsend find small but real persistence. Practical lesson: past CTA returns are weak evidence; process, costs and capacity matter more.` };
  });

  W.surv_lab = h => lab(h, [
    { id: 'dd', l: 'Fund closes after a drawdown of (%)', min: 10, max: 60, s: 5, v: 25 }, { id: 'y', l: 'Years', min: 3, max: 20, s: 1, v: 10 }, { id: 'seed', l: 'Random seed', min: 1, max: 20, s: 1, v: 6 }], st => {
    const c = C(), r = rng(st.seed * 3), N = 400, M = st.y * 12; let alive = 0; const all = [], surv = [], hist = [];
    for (let i = 0; i < N; i++) { let eq = 0, pk = 0, dead = false, ret = 0, m = 0; const a = gauss(r) * .002;
      for (; m < M; m++) { const x = a + .045 * gauss(r); eq += x; ret += x; pk = Math.max(pk, eq); if (eq - pk < -st.dd / 100) { dead = true; m++; break; } }
      const ann = ret / m * 12 * 100; all.push(ann); if (!dead) { surv.push(ann); alive++; } }
    if (!surv.length) return { svg: '', kpi: [['Survivors', '0%']], say: `No fund survives a ${f(st.dd)}% drawdown rule over ${f(st.y)} years in this sample, so a survivor-only database would be empty: the bias is total.` };
    return { svg: chart([{ pts: [[1, mean(all), c.muted], [2, mean(surv), c.gold]], bars: 1 }], { xl: 'Sample', yl: 'Average annual return (%)', x0: .5, x1: 2.5, xf: v => ({1: 'All funds ever', 2: 'Survivors only'})[v] || '', alt: 'Survivorship bias' }),
      kpi: [['Survivors', f(alive / N * 100, 0) + '%'], ['Average return, all funds', sg(mean(all), 2) + '%'], ['Average return, survivors', sg(mean(surv), 2) + '%'], ['Survivorship bias', sg(mean(surv) - mean(all), 2) + ' points']],
      say: `400 funds with little true skill run for ${f(st.y)} years; each closes after a ${f(st.dd)}% drawdown. Only ${f(alive / N * 100, 0)}% survive, and a database of survivors overstates returns by ${sg(mean(surv) - mean(all), 2)} points a year. Capocci’s sample had 1,350 dissolved funds out of 1,892, and Gregoriou and co-authors find poor returns and high risk hasten CTA death while larger funds live longer. Always ask whether a CTA index includes dead funds.` };
  });

  W.fee_lab = h => lab(h, [
    { id: 'g', l: 'Gross return above cash (% a year)', min: 0, max: 15, s: .5, v: 6 }, { id: 'v', l: 'Volatility (%)', min: 5, max: 25, s: 1, v: 15 }, { id: 'mf', l: 'Management fee (%)', min: 0, max: 3, s: .25, v: 2 }, { id: 'pf', l: 'Performance fee (%)', min: 0, max: 30, s: 1, v: 20 }], st => {
    const c = C(), r = rng(21), Y = 15; let gross = 1, net = 1, hwm = 1; const pg = [[0, 0]], pn = [[0, 0]];
    for (let y = 1; y <= Y; y++) { const x = st.g / 100 + st.v / 100 * gauss(r); gross *= 1 + x; let nv = net * (1 + x) - net * st.mf / 100; if (nv > hwm) { nv -= (nv - hwm) * st.pf / 100; hwm = nv; } net = nv; pg.push([y, (gross - 1) * 100]); pn.push([y, (net - 1) * 100]); }
    const ga = (Math.pow(gross, 1 / Y) - 1) * 100, na = (Math.pow(Math.max(net, 1e-6), 1 / Y) - 1) * 100;
    return { svg: chart([{ pts: pg, c: c.navy, l: 'Gross' }, { pts: pn, c: c.bad, l: 'Net of fees' }], { xl: 'Year', yl: 'Cumulative excess return (%)', alt: 'Gross versus net' }),
      kpi: [['Gross (annualised)', sg(ga, 2) + '%'], ['Net (annualised)', sg(na, 2) + '%'], ['Fee drag', f(ga - na, 2) + ' points'], ['Share of gross taken by fees', ga > 0 ? f((ga - na) / ga * 100, 0) + '%' : '–']],
      say: `A ${f(st.mf, 2)} and ${f(st.pf)} fee structure with a high-water mark turns a ${sg(ga, 1)}% gross excess return into ${sg(na, 1)}% net. Bhardwaj, Gorton and Rouwenhorst find CTAs earned about 5.4% gross excess but only 85 basis points net from 1994 to 2007, statistically insignificant: fees absorbed most of the value. This is the economic case for low-cost QIS indices that replicate the core trend and carry premia.` };
  });

  W.msr_lab = h => lab(h, [
    { id: 'm', l: 'Mean monthly return (%)', min: 0, max: 2, s: .05, v: .6 }, { id: 's', l: 'Monthly volatility (%)', min: 1, max: 8, s: .1, v: 3 }, { id: 'sk', l: 'Skewness', min: -2, max: 2, s: .1, v: .5 }, { id: 'ku', l: 'Excess kurtosis', min: 0, max: 8, s: .2, v: 2 }], st => {
    const c = C(), z = iPhi(.05), zcf = z + (z * z - 1) * st.sk / 6 + (z ** 3 - 3 * z) * st.ku / 24 - (2 * z ** 3 - 5 * z) * st.sk * st.sk / 36;
    const varN = -(st.m + z * st.s), varM = -(st.m + zcf * st.s), sh = st.m / st.s * Math.sqrt(12), msr = st.m / varM, msrN = st.m / varN, qn = [], qm = [];
    for (let p = .01; p <= .99; p += .01) { const zz = iPhi(p), cf = zz + (zz * zz - 1) * st.sk / 6 + (zz ** 3 - 3 * zz) * st.ku / 24 - (2 * zz ** 3 - 5 * zz) * st.sk * st.sk / 36; qn.push([p * 100, st.m + zz * st.s]); qm.push([p * 100, st.m + cf * st.s]); }
    return { svg: chart([{ pts: qn, c: c.muted, dash: '5 4', l: 'Normal quantiles' }, { pts: qm, c: c.navy, l: 'Cornish–Fisher quantiles' }], { xl: 'Percentile', yl: 'Monthly return (%)', vl: [5], alt: 'Quantile comparison' }),
      kpi: [['Sharpe (annual)', f(sh, 2)], ['95% value at risk, normal', f(varN, 2) + '%'], ['95% modified value at risk', f(varM, 2) + '%'], ['Modified Sharpe vs normal', f(msr, 3) + ' vs ' + f(msrN, 3)]],
      say: `The modified Sharpe ratio divides return by a Cornish–Fisher value at risk that adjusts the normal quantile for skewness and kurtosis. With skew ${f(st.sk, 1)} and excess kurtosis ${f(st.ku, 1)}, the 95% loss is ${f(varM, 2)}% against ${f(varN, 2)}% under normality. CTAs typically have positive skew, so the modified measure ${msr > msrN ? 'rewards' : 'penalises'} them relative to the normal one; short-volatility funds with negative skew look much worse. Eling and Schuhmacher find rankings are fairly stable across measures, but tail-aware measures matter for skewed strategies.` };
  });

  W.alloc_lab = h => lab(h, [
    { id: 'alt', l: 'Alternatives share of the portfolio (%)', min: 0, max: 40, s: 5, v: 20 }, { id: 'mf', l: 'Managed futures share of alternatives (%)', min: 0, max: 100, s: 5, v: 50 }], st => {
    const c = C(), r = rng(33), N = 6000, ps = [], pts = [];
    const sims = []; for (let i = 0; i < N; i++) { const crash = r() < .03; const eq = crash ? -.12 + .04 * gauss(r) : .009 + .04 * gauss(r); const bd = .003 + .015 * gauss(r) - (crash ? -.01 : 0); const hf = .006 + .4 * eq - (crash ? .03 : 0) + .012 * gauss(r); const mf = .004 + 2.2 * eq * eq + (crash ? .03 : 0) + .03 * gauss(r); sims.push([eq, bd, hf, mf]); }
    const stats = (a, m) => { const rr = sims.map(s => (1 - a) * (.6 * s[0] + .4 * s[1]) + a * (m * s[3] + (1 - m) * s[2])); return { sd: sd(rr) * Math.sqrt(12) * 100, sk: skew(rr), ku: kurt(rr) - 3, mu: mean(rr) * 1200 }; };
    for (let m = 0; m <= 1.0001; m += .05) { const s = stats(st.alt / 100, m); pts.push([m * 100, s.sd]); ps.push([m * 100, s.sk]); }
    const now = stats(st.alt / 100, st.mf / 100), base = stats(0, 0);
    return { svg: chart([{ pts, c: c.navy, l: 'Portfolio volatility (%)', mark: [[st.mf, now.sd]] }], { xl: 'Managed futures share of alternatives (%)', yl: 'Volatility (%)', h: 210, alt: 'Volatility by mix' }) + chart([{ pts: ps, c: c.teal, l: 'Portfolio skewness', mark: [[st.mf, now.sk]] }], { xl: 'Managed futures share of alternatives (%)', yl: 'Skewness', h: 190, alt: 'Skew by mix' }),
      kpi: [['Volatility', f(now.sd, 1) + '% (60/40 alone ' + f(base.sd, 1) + '%)'], ['Skewness', f(now.sk, 2) + ' (60/40 ' + f(base.sk, 2) + ')'], ['Excess kurtosis', f(now.ku, 2)], ['Mean return', f(now.mu, 1) + '%']],
      say: `Kat’s result, reproduced on stylised data: adding hedge funds to a 60/40 portfolio lowers volatility but worsens skewness and kurtosis, because hedge funds lose in equity crashes. Managed futures are convex in equity returns (they gain in large moves either way), so shifting the alternatives allocation towards them cuts volatility further while repairing skewness. Kat suggests keeping at least 45–50% of the alternatives allocation in managed futures.` };
  });

  W.pca_lab = h => lab(h, [
    { id: 'l', l: 'Level shock', min: -3, max: 3, s: .1, v: 1 }, { id: 's', l: 'Slope shock', min: -3, max: 3, s: .1, v: -.5 }, { id: 'c', l: 'Curvature shock', min: -3, max: 3, s: .1, v: 0 }], st => {
    const c = C(), M = 24, base = Array.from({ length: M }, (_, i) => 70 - 6 * (1 - Math.exp(-i / 6))), L = i => 1, Sl = i => 1 - 2 * i / (M - 1), Cv = i => 1 - 2 * Math.abs(i - (M - 1) / 2) / ((M - 1) / 2) * .9 - .1;
    const vol = [2.2, .9, .4]; const cur = base.map((b, i) => b + st.l * vol[0] * L(i) * (1 - i / M * .5) + st.s * vol[1] * Sl(i) * 2 + st.c * vol[2] * Cv(i) * 2);
    return { svg: chart([{ pts: base.map((b, i) => [i + 1, b]), c: c.muted, dash: '5 4', l: 'Today' }, { pts: cur.map((b, i) => [i + 1, b]), c: c.navy, l: 'After the shocks' }], { xl: 'Contract month', yl: 'Price ($)', h: 230, alt: 'Curve shocks' }) + chart([{ pts: base.map((_, i) => [i + 1, L(i) * (1 - i / M * .5)]), c: c.navy, l: 'Level' }, { pts: base.map((_, i) => [i + 1, Sl(i)]), c: c.teal, l: 'Slope' }, { pts: base.map((_, i) => [i + 1, Cv(i)]), c: c.gold, l: 'Curvature' }], { xl: 'Contract month', yl: 'Loading', h: 200, alt: 'Principal component loadings' }),
      kpi: [['Variance explained, level', 'about 90%'], ['Slope', 'about 7%'], ['Curvature', 'about 2%'], ['Front move', sg(cur[0] - base[0], 2) + ' $']],
      say: `Like Litterman and Scheinkman for bonds, principal components of commodity futures curves reduce two dozen prices to three factors. Level (all months together, the front slightly more because of the Samuelson effect) typically explains around 90% of daily variance, slope most of the rest, curvature a little. Trading desks hedge level with the front, slope with calendar spreads and curvature with butterflies; QIS curve strategies are bets on slope and curvature that are neutral to level.` };
  });
  window.QL = { lab, chart, rng, gauss, f, sg, C, sum, mean, sd, skew, kurt, Phi, iPhi, esc };
})();
