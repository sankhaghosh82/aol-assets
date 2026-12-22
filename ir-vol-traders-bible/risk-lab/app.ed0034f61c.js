/* Risk Lab application: modules, sliders, Play sweeps, explanations. */
(function () {
  'use strict';
  const E = window.ENG, H = window.HOUSE, C = window.RLC, N = 1e8;
  const $ = (s, r) => (r || document).querySelector(s);
  const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  /* ---------- formatting ---------- */
  const MINUS = '\u2212';
  const sgn = v => (v < 0 ? MINUS : '');
  const usd = v => !isFinite(v) ? 'n/a' : (Math.round(Math.abs(v)) ? sgn(v) : '') + '$' + Math.round(Math.abs(v)).toLocaleString('en-US');
  const usdK = v => !isFinite(v) ? 'n/a' : Math.abs(v) >= 1e6 ? sgn(v) + '$' + (Math.abs(v) / 1e6).toFixed(2) + 'm' : Math.abs(v) >= 1e4 ? sgn(v) + '$' + (Math.abs(v) / 1e3).toFixed(1) + 'k' : usd(v);
  const num = (v, d) => !isFinite(v) ? 'n/a' : sgn(v) + Math.abs(v).toFixed(d == null ? 1 : d);
  const pct = (v, d) => num(v * 100, d == null ? 1 : d) + '%';
  const bp = (v, d) => num(v, d == null ? 1 : d) + ' bp';
  const T = (key, label) => `<button type="button" class="term" data-t="${key}">${label || key}</button>`;
  const yrs = t => (Math.abs(t - Math.round(t)) < 1e-9 ? Math.round(t) : t.toFixed(1)) + 'y';
  const Pf = t => { const P = H.P, i = Math.floor(t), f = t - i; if (i >= P.length - 1) return P[P.length - 1] * Math.pow(P[P.length - 1] / P[P.length - 2], t - P.length + 1); return Math.exp((1 - f) * Math.log(P[i]) + f * Math.log(P[i + 1])); };
  const fwdSwap = (T0, n) => { let A = 0; for (let j = 1; j <= n; j++) A += Pf(T0 + j); return { A, F: (Pf(T0) - Pf(T0 + n)) / A }; };
  const lin = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
  const cnd = E.cnd, npdf = E.npdf;

  /* ---------- worker ---------- */
  let worker = null, wseq = 0; const pend = new Map();
  function wcall(kind, p, scen) {
    if (!worker) {
      worker = new Worker('worker.js?v=c23a12a0c3');
      worker.onmessage = ev => { const r = pend.get(ev.data.id); if (!r) return; pend.delete(ev.data.id); ev.data.err ? r.rej(ev.data.err) : r.res(ev.data.res); };
    }
    return new Promise((res, rej) => { const id = ++wseq; pend.set(id, { res, rej }); worker.postMessage({ id, kind, p, scen }); });
  }

  /* ---------- Bachelier Greeks (per unit notional) ---------- */
  function bachG(F, K, sig, Tx, A, kind) {
    const s = sig * Math.sqrt(Tx), d = (F - K) / s, ph = npdf(d), Pd = cnd(d);
    const pay = { v: A * ((F - K) * Pd + s * ph), d: A * Pd }, rec = { v: A * ((K - F) * (1 - Pd) + s * ph), d: -A * (1 - Pd) };
    const g = A * ph / s, vg = A * Math.sqrt(Tx) * ph, th = -A * sig * ph / (2 * Math.sqrt(Tx)), va = -A * ph * d / sig, vo = A * Math.sqrt(Tx) * ph * d * d / sig;
    const m = kind === 'straddle' ? 2 : 1, base = kind === 'rec' ? rec : pay;
    return { v: kind === 'straddle' ? pay.v + rec.v : base.v, d: kind === 'straddle' ? pay.d + rec.d : base.d, g: g * m, vega: vg * m, th: th * m, vanna: va * m, volga: vo * m, dd: d, s };
  }

  /* ---------- tooltip for terms ---------- */
  const tip = h('div', 'gtip'); tip.setAttribute('role', 'tooltip'); tip.hidden = true;
  document.addEventListener('DOMContentLoaded', () => document.body.appendChild(tip));
  let tipFor = null;
  function showTip(btn) {
    const k = btn.dataset.t, d = window.GLOSS[k]; if (!d) return;
    tip.innerHTML = `<b>${btn.textContent}</b><span>${d}</span>`; tip.hidden = false; tipFor = btn;
    const r = btn.getBoundingClientRect(), tw = Math.min(340, window.innerWidth - 24);
    tip.style.width = tw + 'px';
    let left = r.left + window.scrollX + r.width / 2 - tw / 2; left = Math.max(12 + window.scrollX, Math.min(left, window.scrollX + window.innerWidth - tw - 12));
    tip.style.left = left + 'px'; tip.style.top = (r.bottom + window.scrollY + 8) + 'px';
  }
  function hideTip() { tip.hidden = true; tipFor = null; }
  document.addEventListener('click', e => { const b = e.target.closest('.term'); if (b) { e.preventDefault(); tipFor === b ? hideTip() : showTip(b); } else if (!e.target.closest('.gtip')) hideTip(); });
  document.addEventListener('mouseover', e => { const b = e.target.closest('.term'); if (b && matchMedia('(hover: hover)').matches) showTip(b); });
  document.addEventListener('mouseout', e => { const b = e.target.closest('.term'); if (b && matchMedia('(hover: hover)').matches && !b.contains(e.relatedTarget)) hideTip(); });
  document.addEventListener('focusin', e => { const b = e.target.closest('.term'); if (b) showTip(b); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hideTip(); });

  const kpi = (label, value, sub, cls) => `<div class="kpi ${cls || ''}"><span class="kpi__l">${label}</span><span class="kpi__v">${value}</span>${sub ? `<span class="kpi__s">${sub}</span>` : ''}</div>`;
  const was = (v, b, f) => (b == null || Math.abs(v - b) < 1e-9 * Math.max(1, Math.abs(b))) ? 'same as baseline' : 'baseline ' + f(b);

  /* ---------- equation panels: the maths behind each module ---------- */
  const EQ = (lhs, rhs, note) => `<div class="eq"><div class="eq__m"><span class="eq__l">${lhs}</span><span class="eq__e">=</span><span class="eq__r">${rhs}</span></div>${note ? `<p class="eq__n">${note}</p>` : ''}</div>`;
  const EQS = {
    'm-greeks': [EQ('V<sub>pay</sub>', 'A [ (F − K) Φ(d) + σ√T φ(d) ],&nbsp;&nbsp; d = (F − K) / (σ√T)', 'Bachelier (normal) price; A is the annuity, σ the normal vol in rate units, Φ and φ the normal distribution and density.'),
      EQ('Δ = ∂V/∂F', 'A Φ(d)', 'Delta per unit of forward; × 10<sup>−4</sup> × notional gives dollars per bp.'), EQ('Γ = ∂²V/∂F²', 'A φ(d) / (σ√T)', 'Gamma is largest at the money and grows as expiry shrinks.'),
      EQ('𝒱 = ∂V/∂σ', 'A √T φ(d)', 'At the money φ(0) = 0.399, so vega ≈ 0.4 A √T: Rule 2, vega ≈ premium ÷ vol.'), EQ('Θ', '− A σ φ(d) / (2√T) = −½ Γ σ²', 'Theta pays for gamma: the daily breakeven move is σ ÷ √252 ≈ σ ÷ 16.'),
      EQ('Vanna = ∂𝒱/∂F', '− A φ(d) d / σ', 'dVega/dRates: zero at the money, opposite signs either side.'), EQ('Volga = ∂𝒱/∂σ', 'A √T φ(d) d² / σ', 'dVega/dVol: zero at the money, positive in the wings.')],
    'm-smile': [EQ('σ<sub>N</sub>(K)', 'α [1 + (2 − 3ρ²) ν² T / 24] · ζ / x(ζ)', 'Normal SABR with β = 0 (Hagan): ζ = ν (F − K) / α, x(ζ) = ln[(√(1 − 2ρζ + ζ²) + ζ − ρ) / (1 − ρ)].'),
      EQ('∂σ<sub>N</sub>/∂K at the money', '− ρ ν / 2', 'Skew slope in bp of vol per bp of strike (Rule 9).'), EQ('Δ<sub>Bartlett</sub>', 'Δ<sub>flat</sub> + 𝒱 · (∂σ/∂F + ρν ∂σ/∂α)', 'With β = 0, 𝔼[δα | δF] = ρν δF: Bartlett delta lets α move with the forward; sticky-α delta holds α fixed.'),
      EQ('Smile price effect', '𝒱(K) × [σ<sub>SABR</sub>(K) − σ<sub>ATM</sub>]', 'Back of the envelope for any strike.')],
    'm-berm': [EQ('dx', 'σ(t) dW,&nbsp;&nbsp; ζ(t) = ∫<sub>0</sub><sup>t</sup> σ(s)² ds', 'Linear Gauss–Markov (LGM, the Hull–White model in another coordinate): one Gaussian state x with variance ζ(t).'),
      EQ('P(t, T | x)', 'P(0,T)/P(0,t) · exp[ −(H<sub>T</sub> − H<sub>t</sub>) x − ½ (H<sub>T</sub>² − H<sub>t</sub>²) ζ<sub>t</sub> ],&nbsp; H<sub>t</sub> = (1 − e<sup>−κt</sup>)/κ', 'Zero-coupon bonds in closed form; κ is mean reversion.'),
      EQ('V<sub>t</sub>(x)', 'max[ U<sub>t</sub>(x), 𝔼<sub>t</sub>(V<sub>t+1</sub>) ]', 'Backward induction: exercise value U against the continuation value on each date.'),
      EQ('Bermudan', 'best European + switch option', 'Chapter V · 1; the switch is the right to choose the date after seeing rates.'), EQ('Strip weight w<sub>i</sub>', '𝒱<sub>B,i</sub> / 𝒱<sub>E,i</sub>', 'Bucket vega of the Bermudan to expiry i divided by the vega of the co-terminal European i (Rule 7: Σ w ≈ 2).')],
    'm-switch': [EQ('𝔼[max(X, Y)]', '𝔼[Y] + 𝔼[(X − Y)<sup>+</sup>]', 'The switch is an option on the difference of two payoffs.'), EQ('s<sub>D</sub>', '√(s<sub>X</sub>² + s<sub>Y</sub>² − 2ρ s<sub>X</sub> s<sub>Y</sub>)', 'Volatility of the difference; only correlation ρ changes it once vols are fixed.'),
      EQ('Switch at the money', '≈ 0.4 s √(2(1 − ρ))', 'With equal sizes: worthless at ρ = 1, as much as a whole option at ρ = 0.5.'), EQ('ρ<sub>LGM</sub>(1y, 3y)', '√(ζ(1) / ζ(3))', 'In LGM, mean reversion sets the correlation between exercise dates: mean reversion is correlation.')],
    'm-notes': [EQ('Callable note', 'non-call note − issuer\u2019s Bermudan call', 'The investor sells the call; the extra coupon is its premium spread over the expected life.'),
      EQ('Coupon pick-up', 'call value / annuity of expected life', ''), EQ('Range accrual coupon', 'c × Σ<sub>days</sub> 1{L ≤ r ≤ U} / N', 'Each day is a pair of digitals: long a digital at L, short a digital at U.'),
      EQ('Digital', '− ∂C/∂K ≈ [C(K − ε) − C(K + ε)] / 2ε', 'Priced and hedged as a tight call spread: the overhedge.'), EQ('CMS rate', 'forward swap rate + convexity ≈ F + σ² T · D', 'D ≈ annuity duration; about 5 for a 10-year swap.'),
      EQ('Inverse floater', 'c<sub>max</sub> − L × index, floored at 0', '(1 + L) bonds less L floaters plus L caps at c<sub>max</sub>/L.')],
    'm-spread': [EQ('σ<sub>spread</sub>', '√(σ<sub>10</sub>² + σ<sub>2</sub>² − 2ρ σ<sub>10</sub> σ<sub>2</sub>)', 'Normal model: the 10s2s spread is normal.'), EQ('Spread call', 'P [ (S − K) Φ(d) + σ<sub>s</sub>√T φ(d) ]', 'Bachelier on the spread.'),
      EQ('∂V/∂ρ', '− (σ<sub>10</sub> σ<sub>2</sub> / σ<sub>s</sub>) · ∂V/∂σ<sub>s</sub>', 'Higher correlation, lower spread vol: long spread options are short correlation.')],
    'm-hedge': [EQ('dΠ (delta-hedged)', '½ Γ (δF)² + Θ δt + 𝒱 δσ + ...', ''), EQ('Θ', '− ½ Γ σ<sub>impl</sub>²', 'So gamma minus theta = ½ Γ (σ<sub>real</sub>² − σ<sub>impl</sub>²) per unit time.'), EQ('Life-of-trade', '≈ 𝒱 (σ<sub>real</sub> − σ<sub>impl</sub>)', 'At the money (Rule 17).')],
    'm-boe': [EQ('ATM premium', '0.4 × σ × √T × A', 'Rule 1; φ(0) = 1/√(2π) = 0.399.'), EQ('Breakeven daily move', 'σ / 16', 'Rule 3; √252 = 15.9.'), EQ('Bermudan', '≈ 1.3–1.4 × best European', 'Rule 5.'), EQ('CMS convexity', '≈ σ² T × D', '')],
    'm-pin': [EQ('V<sub>T</sub>(S)', 'max[ A<sub>9</sub>(S − K), C(S) ]', 'On the date: exercise into the 9-year swap or keep the 1y8y continuation C.'),
      EQ('Boundary S*', 'A<sub>9</sub>(S* − K) = C(S*)', 'Above S* exercise; delta jumps from ∂C/∂S to A<sub>9</sub>.'),
      EQ('V<sub>τ</sub>(S)', '𝔼[ V<sub>T</sub>(S + σ√τ Z) ]', 'Before the date the jump is smoothed over σ√τ.'), EQ('Γ<sub>peak</sub>', '≈ jump in delta × φ(0) / (σ√τ)', 'Pin risk grows like 1/√τ.'),
      EQ('Θ (forward-held)', '− A σ φ(d) / (2√T)', 'Breakeven daily move σ/16.')],
    'm-hbm': [EQ('Π', 'V<sub>B</sub> − Σ<sub>i</sub> h<sub>i</sub> E<sub>i</sub> + h<sub>s</sub> Swap', 'The book: long Bermudan, short Europeans, a swap for delta.'),
      EQ('h (one European)', '𝒱<sub>B</sub> / 𝒱<sub>E,3y7y</sub>', 'Vega-matched; the book has zero vega today but not tomorrow.'), EQ('h<sub>i</sub> (strip)', '𝒱<sub>B,i</sub> / 𝒱<sub>E,i</sub>', 'Bucket by bucket.'),
      EQ('h<sub>s</sub>', '− (Δ<sub>B</sub> − Σ h<sub>i</sub> Δ<sub>E,i</sub>) / Δ<sub>swap</sub>', ''),
      EQ('δΠ', 'Δ δr + ½ Γ δr² + 𝒱 δσ + ½ Volga δσ² + Vanna δr δσ + 𝒱<sub>tilt</sub> τ + ...', 'The P&L explain; every Greek is the net Greek of the book.'),
      EQ('dVega/dRates', 'Vanna = ∂𝒱<sub>B</sub>/∂r − Σ h<sub>i</sub> ∂𝒱<sub>E,i</sub>/∂r', 'The Bermudan\u2019s vega migrates across expiries as rates move; a fixed hedge does not, so net vega appears.')]
  };

  /* ======================================================================
     Generic module framework
     ====================================================================== */
  function build(def) {
    const root = $('#' + def.id);
    const p = {}; def.params.forEach(q => p[q.k] = q.v);
    let base = JSON.parse(JSON.stringify(p)), baseRes = null, last = null, moved = null, busy = 0, reqSeq = 0;
    root.innerHTML = '';
    const head = h('header', 'mod__head', `<p class="eyebrow">${def.num}</p><h2 class="mod__title">${def.title}</h2><div class="mod__lede">${def.lede}</div>`);
    root.appendChild(head);
    if (EQS[def.id]) { const eqd = h('details', 'eqs', `<summary>The equations behind this module</summary><div class="eqs__g">${EQS[def.id].join('')}</div>`); root.appendChild(eqd); }
    const grid = h('div', 'mod__grid'); root.appendChild(grid);
    const ctrl = h('aside', 'ctrl'); grid.appendChild(ctrl);
    const out = h('div', 'out'); grid.appendChild(out);
    // controls
    const cbox = h('div', 'ctrl__box'); ctrl.appendChild(cbox);
    cbox.appendChild(h('p', 'ctrl__h', 'Inputs'));
    const rows = {};
    def.params.forEach(q => {
      const row = h('div', 'ctl'); rows[q.k] = row;
      if (q.opts) {
        row.innerHTML = `<label class="ctl__l" for="${def.id}-${q.k}">${q.label}</label><select class="ctl__sel" id="${def.id}-${q.k}">${q.opts.map(o => `<option value="${o[0]}">${o[1]}</option>`).join('')}</select>`;
        const s = row.querySelector('select'); s.value = q.v;
        s.addEventListener('change', () => { p[q.k] = s.value; moved = q.k; if (def.onSelect) def.onSelect(p, q.k, set); update(); });
      } else {
        row.innerHTML = `<div class="ctl__top"><label class="ctl__l" for="${def.id}-${q.k}">${q.label}</label><output class="ctl__v" id="${def.id}-${q.k}-o"></output></div><input type="range" id="${def.id}-${q.k}" min="${q.min}" max="${q.max}" step="${q.step}" value="${q.v}">${q.help ? `<p class="ctl__h2">${q.help}</p>` : ''}`;
        const r = row.querySelector('input'), o = row.querySelector('output');
        o.textContent = q.fmt(q.v);
        r.addEventListener('input', () => { p[q.k] = +r.value; o.textContent = q.fmt(+r.value); moved = q.k; r.closest('.ctl').classList.toggle('is-changed', Math.abs(p[q.k] - base[q.k]) > 1e-12); update(); });
      }
      cbox.appendChild(row);
    });
    function set(k, v) {
      p[k] = v; const r = rows[k]; if (!r) return;
      const inp = r.querySelector('input,select'); inp.value = v;
      const o = r.querySelector('output'); const q = def.params.find(x => x.k === k); if (o) o.textContent = q.fmt(+v);
      r.classList.toggle('is-changed', String(p[k]) !== String(base[k]));
    }
    function vis() { def.params.forEach(q => { rows[q.k].hidden = q.show ? !q.show(p) : false; }); }
    const btns = h('div', 'ctrl__btns', `<button type="button" class="btn-line btn-sm" data-a="base">Make this the baseline</button><button type="button" class="btn-line btn-sm" data-a="reset">Reset all</button>`);
    cbox.appendChild(btns);
    btns.addEventListener('click', e => {
      const a = e.target.closest('button'); if (!a) return;
      if (a.dataset.a === 'reset') { def.params.forEach(q => set(q.k, q.v)); base = JSON.parse(JSON.stringify(p)); baseRes = null; moved = null; vis(); update(true); }
      if (a.dataset.a === 'base') { base = JSON.parse(JSON.stringify(p)); baseRes = last; def.params.forEach(q => rows[q.k].classList.remove('is-changed')); render(last); }
    });
    // sweep
    let sweepParams = def.params.filter(q => q.sweep);
    let sw = null;
    if (sweepParams.length) {
      sw = h('div', 'ctrl__box sweep');
      sw.innerHTML = `<p class="ctrl__h">Play a sweep</p><p class="sweep__note">Moves one input from its lowest to its highest value while every other input stays exactly where it is. The track chart records how the risk changes.</p>
        <div class="ctl"><label class="ctl__l" for="${def.id}-sp">Input to sweep</label><select class="ctl__sel" id="${def.id}-sp">${sweepParams.map(q => `<option value="${q.k}">${q.label}</option>`).join('')}</select></div>
        <div class="ctl"><label class="ctl__l" for="${def.id}-sm">Track</label><select class="ctl__sel" id="${def.id}-sm">${def.trace.map((t, i) => `<option value="${i}">${t.label}</option>`).join('')}</select></div>
        <div class="sweep__row"><button type="button" class="btn-solid sweep__play" aria-pressed="false"><svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="M7 5v14l12-7z" fill="currentColor"/></svg><span>Play</span></button><span class="sweep__stat" aria-live="polite"></span></div>
        <div class="sweep__bar" aria-hidden="true"><i></i></div>`;
      ctrl.appendChild(sw);
    }
    const held = h('p', 'held'); ctrl.appendChild(held);
    // outputs
    const status = h('p', 'calc', ''); status.setAttribute('aria-live', 'polite'); out.appendChild(status);
    const kp = h('div', 'kpis'); out.appendChild(kp);
    const figs = {};
    const fwrap = h('div', 'figs'); out.appendChild(fwrap);
    def.figs.forEach(f => {
      const fig = h('figure', 'fig' + (f.wide ? ' fig--wide' : ''), `<figcaption><span class="fig__t">${f.title}</span>${f.note ? `<span class="fig__n">${f.note}</span>` : ''}</figcaption><div class="fig__c"></div>${f.after ? `<div class="fig__after"></div>` : ''}`);
      fwrap.appendChild(fig); figs[f.id] = fig.querySelector('.fig__c'); if (f.after) figs[f.id + '_after'] = fig.querySelector('.fig__after');
    });
    let trFig = null;
    if (sw) {
      trFig = h('figure', 'fig fig--wide', `<figcaption><span class="fig__t">Track: <span class="tr__name"></span></span><span class="fig__n">Press Play to record how this changes as one input moves</span></figcaption><div class="fig__c"></div>`);
      fwrap.appendChild(trFig);
    }
    const ex = h('div', 'explain'); out.appendChild(ex);
    const trader = h('section', 'xbox xbox--trader', ''); const boe = h('section', 'xbox xbox--boe', '');
    ex.appendChild(trader); ex.appendChild(boe);
    if (def.extra) { const xt = h('section', 'xbox xbox--wide'); ex.appendChild(xt); figs.extra = xt; }

    const ctx = { p, figs, get base() { return base; }, get baseRes() { return baseRes; } };
    function heldText() {
      const others = def.params.filter(q => q.k !== moved && !q.opts && !(q.show && !q.show(p)));
      const mv = moved ? def.params.find(q => q.k === moved) : null;
      held.innerHTML = (mv ? `<b>Moving:</b> ${mv.label}. ` : '') + `<b>Held fixed:</b> ` + others.map(q => `${q.short || q.label} ${q.fmt(p[q.k])}`).join(' · ');
    }
    function render(r) {
      if (!r) return; last = r;
      const res = def.render(r, ctx);
      kp.innerHTML = res.kpis || '';
      trader.innerHTML = `<h3 class="xbox__h">What the trader does</h3>${res.trader || ''}`;
      boe.innerHTML = `<h3 class="xbox__h">Back of the envelope</h3>${res.boe || ''}`;
      if (res.extra && figs.extra) figs.extra.innerHTML = res.extra;
      heldText();
    }
    async function compute(pp) { return def.async ? await wcall(def.async, def.toWorker ? def.toWorker(pp) : pp) : def.compute(pp); }
    let timer = null;
    async function update(now) {
      vis();
      const mySeq = ++reqSeq;
      if (!def.async) { if (!baseRes) baseRes = def.compute(JSON.parse(JSON.stringify(base))); render(def.compute(p)); return; }
      clearTimeout(timer);
      const go = async () => {
        status.textContent = 'Recalculating with full recalibration\u2026'; status.classList.add('is-busy');
        try {
          if (!baseRes) baseRes = await compute(JSON.parse(JSON.stringify(base)));
          const r = await compute(JSON.parse(JSON.stringify(p)));
          if (mySeq === reqSeq) { render(r); status.textContent = ''; status.classList.remove('is-busy'); }
        } catch (e) { status.textContent = 'Calculation error: ' + e; }
      };
      if (now) go(); else timer = setTimeout(go, 160);
    }
    // sweep logic
    if (sw) {
      const sel = sw.querySelector(`#${def.id}-sp`), msel = sw.querySelector(`#${def.id}-sm`), play = sw.querySelector('.sweep__play'), stat = sw.querySelector('.sweep__stat'), bar = sw.querySelector('.sweep__bar i');
      let trace = [], tk = sel.value, running = false, stop = false;
      if (def.sweepDefault) { sel.value = def.sweepDefault; tk = def.sweepDefault; }
      const drawTrace = () => {
        const q = def.params.find(x => x.k === tk), mi = +msel.value, tm = def.trace[mi];
        trFig.querySelector('.tr__name').textContent = `${tm.label} as ${q.label.toLowerCase()} moves`;
        const pts = trace.map(t => [t.x, tm.get(t.r)]);
        const series = [{ pts, color: 'var(--c1)', label: tm.label, width: 2.6 }];
        if (tm.get2) series.push({ pts: trace.map(t => [t.x, tm.get2(t.r)]), color: 'var(--c2)', label: tm.label2, dash: '6 4' });
        const dots = last && trace.length ? [{ x: p[tk], y: tm.get(last) }] : [];
        C.line(trFig.querySelector('.fig__c'), { series, dots, xmin: q.min, xmax: q.max, xfmt: q.fmt, yfmt: tm.fmt, xlabel: q.label, h: 240, yzero: tm.zero });
      };
      sel.addEventListener('change', () => { tk = sel.value; trace = []; drawTrace(); });
      msel.addEventListener('change', drawTrace);
      drawTrace();
      play.addEventListener('click', async () => {
        if (running) { stop = true; return; }
        running = true; stop = false; play.setAttribute('aria-pressed', 'true'); play.querySelector('span').textContent = 'Pause';
        const q = def.params.find(x => x.k === tk), nF = def.async ? (q.frames || 11) : (q.frames || 41);
        const vals = lin(q.min, q.max, nF).map(v => Math.round(v / q.step) * q.step);
        const start = p[tk]; trace = []; moved = tk;
        for (let i = 0; i < vals.length && !stop; i++) {
          set(tk, vals[i]); vis();
          stat.textContent = `${q.label} ${q.fmt(vals[i])}  (${i + 1} of ${vals.length})`; bar.style.width = ((i + 1) / vals.length * 100) + '%';
          const r = await compute(JSON.parse(JSON.stringify(p)));
          if (!baseRes) baseRes = await compute(JSON.parse(JSON.stringify(base)));
          render(r); trace.push({ x: vals[i], r }); drawTrace();
          await new Promise(res => setTimeout(res, def.async ? 120 : 90));
        }
        if (stop) { stat.textContent = 'Paused. Press Play to run the sweep again.'; }
        else stat.textContent = 'Sweep finished. Drag the slider to explore any point.';
        running = false; play.setAttribute('aria-pressed', 'false'); play.querySelector('span').textContent = 'Play';
        void start;
      });
    }
    vis(); update(true);
    return { p, update };
  }

  /* ======================================================================
     Module 1: European swaption Greeks
     ====================================================================== */
  const GREEKS = { d: ['Delta', '$ per bp'], g: ['Gamma', '$ of delta per bp'], vega: ['Vega', '$ per bp of vol'], th: ['Theta', '$ per day'], vanna: ['Vanna', '$ of vega per bp of forward'], volga: ['dVega/dVol (volga)', '$ of vega per bp of vol'] };
  const scaleG = { d: 1e-4, g: 1e-8, vega: 1e-4, th: 1 / 365, vanna: 1e-8, volga: 1e-8, v: 1 };
  function m1compute(p) {
    const { A, F: F0 } = fwdSwap(p.T, +p.n), F = F0 + p.fs * 1e-4, K = F0 + p.k * 1e-4, sig = p.vol * 1e-4;
    const g = bachG(F, K, sig, p.T, A, p.kind);
    const xs = lin(K - 0.025, K + 0.025, 121);
    const prof = xs.map(x => bachG(x, K, sig, p.T, A, p.kind));
    const intr = xs.map(x => A * (p.kind === 'pay' ? Math.max(x - K, 0) : p.kind === 'rec' ? Math.max(K - x, 0) : Math.abs(x - K)));
    const atm = bachG(F, F, sig, p.T, A, p.kind);
    return { A, F0, F, K, sig, g, xs, prof, intr, atm, p: Object.assign({}, p) };
  }
  function m1render(r, ctx) {
    const p = r.p, b = ctx.baseRes, gk = p.gk, sc = scaleG[gk];
    const xf = x => (x * 100).toFixed(2) + '%';
    C.line(ctx.figs.val, {
      series: [
        ...(b ? [{ pts: b.xs.map((x, i) => [x, b.prof[i].v * N]), ghost: true, color: 'var(--ghost)', label: 'Baseline', dash: '5 4' }] : []),
        { pts: r.xs.map((x, i) => [x, r.intr[i] * N]), color: 'var(--c3)', dash: '2 4', label: 'Value at expiry', width: 1.6 },
        { pts: r.xs.map((x, i) => [x, r.prof[i].v * N]), color: 'var(--c1)', label: 'Value today' }],
      dots: [{ x: r.F, y: r.g.v * N }], vlines: [{ x: r.K, label: 'strike' }], xfmt: xf, yfmt: usdK, xlabel: 'Forward swap rate', h: 250, yzero: true
    });
    C.line(ctx.figs.greek, {
      series: [
        ...(b ? [{ pts: b.xs.map((x, i) => [x, b.prof[i][gk] * sc * N]), ghost: true, color: 'var(--ghost)', label: 'Baseline', dash: '5 4' }] : []),
        { pts: r.xs.map((x, i) => [x, r.prof[i][gk] * sc * N]), color: 'var(--c2)', label: GREEKS[gk][0] }],
      dots: [{ x: r.F, y: r.g[gk] * sc * N, color: 'var(--c2)' }], vlines: [{ x: r.K, label: 'strike' }], xfmt: xf, yfmt: usdK, xlabel: 'Forward swap rate', ylabel: GREEKS[gk][1], h: 250, yzero: true
    });
    const g = r.g, bg = b && b.g;
    const nm = { pay: 'payer', rec: 'receiver', straddle: 'straddle' }[p.kind];
    const label = `${yrs(p.T)}${p.n}y ${nm}`;
    const kp = [
      kpi('Premium on $100m', usdK(g.v * N), `${num(g.v / r.A * 1e4, 1)} bp running · ${bg ? was(g.v * N, bg.v * N, usdK) : ''}`),
      kpi(T('delta', 'Delta'), usd(g.d * 1e-4 * N) + ' /bp', `${pct(g.d / r.A, 0)} of the forward swap`),
      kpi(T('gamma', 'Gamma'), usd(g.g * 1e-8 * N), 'change in delta per bp'),
      kpi(T('vega', 'Vega'), usd(g.vega * 1e-4 * N) + ' /bp', bg ? was(g.vega * 1e-4 * N, bg.vega * 1e-4 * N, usd) : ''),
      kpi(T('theta', 'Theta'), usd(g.th / 365 * N) + ' /day', `${T('breakeven', 'breakeven')} ${num(p.vol / Math.sqrt(252), 1)} bp a day`),
      kpi(T('vanna', 'Vanna'), usd(g.vanna * 1e-8 * N), 'vega change per bp of forward'),
      kpi(T('dvega/dvol', 'dVega/dVol'), usd(g.volga * 1e-8 * N), 'vega change per bp of vol'),
      kpi('Moneyness d', num(g.dd, 2), `forward minus strike in standard deviations (${bp((r.F - r.K) * 1e4, 0)})`)
    ].join('');
    const hedgeN = Math.abs(g.d / r.A) * 100, dir = g.d > 0 ? 'receive fixed on' : 'pay fixed on';
    const move10 = 0.5 * g.g * 1e-8 * N * 100, thd = g.th / 365 * N;
    let tr = `<p>You hold a ${label} on $100 million, struck at ${(r.K * 100).toFixed(3)}% with the forward at ${(r.F * 100).toFixed(3)}%. The forward swap ${T('annuity')} is ${r.A.toFixed(3)}, so a 1 bp move in the underlying swap is worth ${usd(r.A * 1e-4 * N)}.</p>`;
    tr += `<p><b>Delta hedge.</b> The option behaves like ${pct(Math.abs(g.d / r.A), 0)} of the forward swap. To be flat, ${dir} about $${hedgeN.toFixed(1)}m of the ${yrs(p.T)}-forward ${p.n}-year swap. Re-hedge when the forward moves: each bp changes delta by ${usd(g.g * 1e-8 * N)}.</p>`;
    tr += `<p><b>Gamma against theta.</b> Holding the option costs ${usd(-thd)} a day in time decay. A 10 bp move in a day earns about ½ × gamma × 10² = ${usd(move10)} from re-hedging. You break even if the forward moves about ${num(p.vol / Math.sqrt(252), 1)} bp a day, which is the implied ${T('normal vol', 'normal vol')} of ${p.vol} bp divided by 16.</p>`;
    if (Math.abs(g.dd) < 0.25) tr += `<p><b>At the money.</b> Gamma and vega are near their peak and ${T('vanna')} and ${T('volga')} are close to zero, so this is a clean vol position: it makes money if vol rises or rates move a lot.</p>`;
    else tr += `<p><b>Away from the money.</b> The option is ${Math.abs(g.dd).toFixed(2)} standard deviations ${g.dd * (p.kind === 'rec' ? -1 : 1) > 0 ? 'in' : 'out of'} the money. dVega/dVol is ${usd(g.volga * 1e-8 * N)} per bp: if vol rises 20 bp, vega becomes about ${usd((g.vega * 1e-4 + 20 * g.volga * 1e-8) * N)}. Vanna is ${usd(g.vanna * 1e-8 * N)}: as the forward moves toward the strike, vega ${g.vanna * (r.K - r.F) > 0 ? 'rises' : 'falls'}. Desks hedge these with options at other strikes, not with swaps.</p>`;
    const atmV = 0.4 * p.vol * 1e-4 * Math.sqrt(p.T) * r.A * N * (p.kind === 'straddle' ? 2 : 1), exactAtm = r.atm.v * N;
    const ratio = x => (npdf(x) - Math.abs(x) * cnd(-Math.abs(x))) / npdf(0);
    let bo = `<table class="boe"><thead><tr><th>Quantity</th><th>Mental maths</th><th>Rule</th><th>Exact</th></tr></thead><tbody>`;
    bo += `<tr><td>ATM premium</td><td>0.4 × ${p.vol} bp × √${p.T.toFixed(2)} × ${r.A.toFixed(2)}${p.kind === 'straddle' ? ' × 2' : ''}</td><td>${usdK(atmV)}</td><td>${usdK(exactAtm)}</td></tr>`;
    bo += `<tr><td>ATM vega per bp</td><td>premium ÷ vol = ${usdK(exactAtm)} ÷ ${p.vol}</td><td>${usd(exactAtm / p.vol)}</td><td>${usd(r.atm.vega * 1e-4 * N)}</td></tr>`;
    bo += `<tr><td>Daily theta (ATM)</td><td>premium ÷ (2 × expiry × 365)</td><td>${usd(-exactAtm / (2 * p.T * 365))}</td><td>${usd(r.atm.th / 365 * N)}</td></tr>`;
    bo += `<tr><td>Breakeven daily move</td><td>${p.vol} ÷ 16</td><td>${num(p.vol / 16, 1)} bp</td><td>${num(p.vol / Math.sqrt(252), 2)} bp</td></tr>`;
    if (p.kind !== 'straddle') bo += `<tr><td>This strike vs ATM</td><td>value ratio at ${Math.abs(g.dd).toFixed(2)} sd: 1 sd ≈ ⅕, 2 sd ≈ 1/50</td><td>${usdK(exactAtm * ratio(g.dd) + (g.dd * (p.kind === 'rec' ? -1 : 1) > 0 ? Math.abs(r.F - r.K) * r.A * N : 0))}</td><td>${usdK(g.v * N)}</td></tr>`;
    bo += `</tbody></table><p class="boe__n">The 0.4 is 1/√(2π) = 0.3989. Gamma, vega and theta are all proportional to the bell curve at the strike, so they fall together as the option goes out of the money.</p>`;
    return { kpis: kp, trader: tr, boe: bo };
  }

  /* ======================================================================
     Module 2: SABR smile
     ====================================================================== */
  function sabrN(F, K, Tx, a, rho, nu) { // F, K, a in bp; returns normal vol in bp
    const z = nu / a * (F - K); let ratio;
    if (Math.abs(z) < 1e-6) ratio = 1 - rho * z / 2;
    else { const x = Math.log((Math.sqrt(1 - 2 * rho * z + z * z) + z - rho) / (1 - rho)); ratio = z / x; }
    return a * ratio * (1 + (2 - 3 * rho * rho) / 24 * nu * nu * Tx);
  }
  function m2compute(p) {
    const { A, F: F0 } = fwdSwap(p.T, 10), F0b = F0 * 1e4, F = F0b + p.fs;
    const ks = lin(-200, 200, 81).map(x => F0b + x);
    const vol = k => sabrN(F, k, p.T, p.a, p.rho, p.nu);
    const sm = ks.map(k => vol(k));
    const dl = ks.map(k => {
      const s = vol(k), e = 0.5, V = (f, sg) => bachG(f * 1e-4, k * 1e-4, sg * 1e-4, p.T, A, 'pay').v;
      const sF = (sabrN(F + e, k, p.T, p.a, p.rho, p.nu) - sabrN(F - e, k, p.T, p.a, p.rho, p.nu)) / (2 * e);
      const sA = (sabrN(F, k, p.T, p.a + e, p.rho, p.nu) - sabrN(F, k, p.T, p.a - e, p.rho, p.nu)) / (2 * e);
      const VF = (V(F + e, s) - V(F - e, s)) / (2 * e), Vs = (V(F, s + e) - V(F, s - e)) / (2 * e);
      return { plain: VF / A * 1e4, sabr: (VF + Vs * sF) / A * 1e4, bart: (VF + Vs * (sF + sA * p.rho * p.nu)) / A * 1e4 };
    });
    const atm = vol(F), rr = vol(F + 100) - vol(F - 100), fly = (vol(F + 100) + vol(F - 100)) / 2 - atm;
    return { A, F, F0b, ks, sm, dl, atm, rr, fly, p: Object.assign({}, p), vol };
  }
  function m2render(r, ctx) {
    const p = r.p, b = ctx.baseRes;
    const kf = k => (k / 100).toFixed(2) + '%';
    C.line(ctx.figs.smile, {
      series: [...(b ? [{ pts: b.ks.map((k, i) => [k, b.sm[i]]), ghost: true, color: 'var(--ghost)', dash: '5 4', label: 'Baseline' }] : []),
        { pts: r.ks.map((k, i) => [k, r.sm[i]]), color: 'var(--c1)', label: 'Smile now' }],
      dots: [{ x: r.F, y: r.atm }], vlines: [{ x: r.F, label: 'forward' }], xfmt: kf, yfmt: v => v.toFixed(0), xlabel: 'Strike', ylabel: 'Normal vol, bp', h: 250
    });
    const mid = r.dl.map(d => d.plain), sab = r.dl.map(d => d.sabr), bar = r.dl.map(d => d.bart);
    C.line(ctx.figs.delta, {
      series: [{ pts: r.ks.map((k, i) => [k, mid[i] * 100]), color: 'var(--ghost-strong)', label: 'Vol held at the strike', dash: '5 4' },
        { pts: r.ks.map((k, i) => [k, sab[i] * 100]), color: 'var(--c2)', label: 'SABR, alpha fixed' },
        { pts: r.ks.map((k, i) => [k, bar[i] * 100]), color: 'var(--c1)', label: 'Bartlett delta' }],
      vlines: [{ x: r.F, label: 'forward' }], xfmt: kf, yfmt: v => v.toFixed(0) + '%', xlabel: 'Strike of the payer', ylabel: 'Delta, % of swap', h: 250
    });
    const i0 = 40, d0 = r.dl[i0];
    const kp = [kpi('ATM normal vol', bp(r.atm, 1), b ? was(r.atm, b.atm, x => bp(x, 1)) : ''),
      kpi(T('risk reversal', '100 bp risk reversal'), bp(r.rr, 2), 'payer vol minus receiver vol'),
      kpi(T('butterfly', '100 bp butterfly'), bp(r.fly, 2), 'average wing minus ATM'),
      kpi(T('bartlett delta', 'ATM Bartlett delta'), pct(d0.bart, 1), `plain delta ${pct(d0.sabr, 1)}`)].join('');
    const skewRule = 50 * p.rho * p.nu * 2, flyRule = (2 - 3 * p.rho * p.rho) * p.nu * p.nu * 1e4 / (12 * p.a);
    let tr = `<p><b>Reading the smile.</b> Alpha sets the level (${p.a.toFixed(1)} bp), rho the tilt (${p.rho.toFixed(2)}) and nu the curvature (${p.nu.toFixed(2)}). With rho ${p.rho < 0 ? 'negative, vol rises as rates fall, so low-strike receivers carry more vol than high-strike payers' : p.rho > 0 ? 'positive, vol rises with rates, so payers are bid in vol terms' : 'at zero, the smile is symmetric'}. The ${T('risk reversal')} of ${bp(r.rr, 2)} is how the market quotes that tilt.</p>`;
    tr += `<p><b>Delta is not one number.</b> If you hedge an ATM payer with the plain delta of ${pct(d0.sabr, 1)} you ignore that vol tends to move with rates. The ${T('bartlett delta')} of ${pct(d0.bart, 1)} adds vega × rho × nu: with negative rho a rate rise tends to come with lower vol, so the payer gains less and you need ${d0.bart < d0.sabr ? 'less' : 'more'} hedge. On $100m of 1y10y that is a difference of ${usd(Math.abs(d0.bart - d0.sabr) * r.A * 1e-4 * N)} per bp.</p>`;
    tr += `<p><b>Moving the forward.</b> Slide "Forward move": the whole smile travels with the forward because alpha is held fixed (a normal ${T('backbone')}). A desk that marks ${T('sticky strike')} instead would show different vega and delta for the same book, which is a classic source of P&L explain breaks.</p>`;
    const bo = `<table class="boe"><thead><tr><th>Quantity</th><th>Mental maths</th><th>Rule</th><th>Exact</th></tr></thead><tbody>
      <tr><td>Skew: payer minus receiver vol, 100 bp each side</td><td>rho × nu × 100 = ${p.rho.toFixed(2)} × ${p.nu.toFixed(2)} × 100</td><td>${bp(skewRule, 2)}</td><td>${bp(r.rr, 2)}</td></tr>
      <tr><td>Butterfly at ±100 bp</td><td>(2 − 3rho²) × nu² × 100² ÷ (12 × alpha)</td><td>${bp(flyRule, 2)}</td><td>${bp(r.fly, 2)}</td></tr>
      <tr><td>Vol at strike K</td><td>alpha + ½ rho nu (K − F)</td><td>${bp(p.a + 0.5 * p.rho * p.nu * 50, 1)} at +50</td><td>${bp(r.vol(r.F + 50), 1)}</td></tr>
      </tbody></table><p class="boe__n">These come from expanding the normal SABR formula in (K − F)/alpha. They are good to about ±1 standard deviation; further out the exact formula curves away.</p>`;
    return { kpis: kp, trader: tr, boe: bo };
  }

  /* ======================================================================
     Module 3: Bermudan
     ====================================================================== */
  const expName = t => `${t}y into ${10 - t}y`;
  function m3render(r, ctx) {
    const p = ctx.p, b = ctx.baseRes, cats = r.dates.map(t => t + 'y');
    C.bars(ctx.figs.vega, {
      cats, groups: [...(b && b.dates.join() === r.dates.join() ? [{ vals: b.vega, ghost: true, label: 'Baseline' }] : []), { vals: r.vega, color: 'var(--c1)', label: 'Bermudan vega by expiry' }],
      line: { vals: r.w.map(x => x * 100), color: 'var(--c2)', label: 'Hedge weight, % of notional (right)', fmt: v => v.toFixed(0) + '%', range: [0, Math.max(40, ...r.w.map(x => x * 100)) * 1.15] },
      yfmt: usdK, xlabel: 'Expiry of the co-terminal European', ylabel: '$ per bp of vol', h: 260
    });
    C.line(ctx.figs.euro, {
      series: [...(b ? [{ pts: b.eu.map(e => [e.t, e.val]), ghost: true, color: 'var(--ghost)', dash: '5 4', label: 'Baseline Europeans' }] : []),
        { pts: r.eu.map(e => [e.t, e.val]), color: 'var(--c2)', label: 'Each co-terminal European' },
        { pts: [[r.dates[0], r.V0], [9, r.V0]], color: 'var(--c1)', label: 'Bermudan', width: 2.6 }],
      dots: [{ x: r.eu[r.iMax].t, y: r.maxE, color: 'var(--c2)' }], xfmt: v => v.toFixed(0) + 'y', yfmt: usdK, xlabel: 'Exercise date', h: 240, xmin: r.dates[0] - 0.2, xmax: 9.2
    });
    C.bars(ctx.figs.ex, {
      cats, groups: [{ vals: r.probs.map(x => x * 100), color: 'var(--c3)', label: 'Chance of exercise on this date' }],
      line: { vals: r.bnd.map(x => x == null ? NaN : x * 100), vals2: r.eu.map(e => e.F * 100), color: 'var(--c1)', color2: 'var(--c2)', label: 'Exercise boundary, swap rate (right)', label2: 'Forward co-terminal rate (right)', fmt: v => v.toFixed(2) + '%' },
      yfmt: v => v.toFixed(0) + '%', xlabel: 'Exercise date', h: 250
    });
    const sh = [-10, 0, 10];
    C.line(ctx.figs.volga, {
      series: [{ pts: sh.map((s, i) => [p.vs + s, [r.vegaDn, r.vegaTot, r.vegaUp][i]]), color: 'var(--c1)', label: 'Bermudan vega' },
        { pts: sh.map(s => [p.vs + s, r.vegaTot + s * r.stripVolga]), color: 'var(--c2)', dash: '6 4', label: 'Vega of the European hedge' }],
      dots: [{ x: p.vs, y: r.vegaTot }], xfmt: v => (v > 0 ? '+' : '') + v.toFixed(0) + ' bp', yfmt: usdK, xlabel: 'Parallel vol shift', ylabel: '$ per bp of vol', h: 230
    });
    // hedge ticket
    const rows = r.eu.map((e, i) => `<tr><td>${expName(e.t)}</td><td>${usd(r.vega[i])}</td><td>${usd(e.vega)}</td><td>${(r.w[i] * 100).toFixed(1)}%</td><td>Sell $${(r.w[i] * 100).toFixed(1)}m</td></tr>`).join('');
    const swapTxt = `${r.h > 0 ? 'Pay' : 'Receive'} fixed on $${Math.abs(r.h * 100).toFixed(1)}m of 10-year swap`;
    ctx.figs.hedge.innerHTML = `<div class="tbl"><table><thead><tr><th>Co-terminal</th><th>Bermudan vega</th><th>European vega per $100m</th><th>Weight</th><th>Hedge trade</th></tr></thead><tbody>${rows}<tr class="tot"><td>Total</td><td>${usd(r.vega.reduce((a, b) => a + b, 0))}</td><td></td><td></td><td>${swapTxt}</td></tr></tbody></table></div><p class="boe__n">The bucket vegas add up to ${usd(r.vega.reduce((a, b) => a + b, 0))}, a little more than the ${usd(r.vegaTot)} from bumping every vol together. The model is not linear: each bucket bump recalibrates the whole mean-reversion structure, so the pieces never sum exactly to the parallel number. Desks hedge the buckets and report the difference as a residual.</p>`;
    ctx.figs.hedge_after.innerHTML = `<div class="scen"><button type="button" class="btn-solid scen__go">Run curve scenarios on the hedged book</button><span class="scen__s" aria-live="polite"></span><div class="scen__out"></div></div>`;
    ctx.figs.hedge_after.querySelector('.scen__go').addEventListener('click', async ev => {
      const s = ctx.figs.hedge_after.querySelector('.scen__s'); ev.target.disabled = true; s.textContent = 'Repricing the Bermudan under ten curve moves, each with full recalibration\u2026';
      const q = await wcall('berm', JSON.parse(JSON.stringify(p)), true);
      const rowsS = q.scen.map(x => `<tr><td>${x.dtw ? 'Twist ' + (x.dtw > 0 ? '+' : MINUS) + Math.abs(x.dtw) + ' bp' : 'Parallel ' + (x.dpar > 0 ? '+' : MINUS) + Math.abs(x.dpar) + ' bp'}</td><td>${usd(x.pB)}</td><td>${usd(-x.pE)}</td><td>${usd(x.one)}</td><td>${usd(x.two)}</td></tr>`).join('');
      ctx.figs.hedge_after.querySelector('.scen__out').innerHTML = `<div class="tbl"><table><thead><tr><th>Curve move</th><th>Bermudan</th><th>Short European strip</th><th>Net, 10y swap hedge</th><th>Net, 2y and 10y hedge</th></tr></thead><tbody>${rowsS}</tbody></table></div>
        <p class="scen__n">The two-swap hedge is ${q.H2 > 0 ? 'pay' : 'receive'} $${Math.abs(q.H2 * 100).toFixed(1)}m of 2-year and ${q.H10 > 0 ? 'pay' : 'receive'} $${Math.abs(q.H10 * 100).toFixed(1)}m of 10-year, chosen so both parallel and twist delta are zero. What is left after both hedges is the curve-shape convexity and the ${T('switch option')} that Europeans and swaps cannot replicate. The twist pivots at 5 years.</p>`;
      s.textContent = ''; ev.target.disabled = false;
    });
    const bv = (k, f) => b ? was(r[k], b[k], f) : '';
    const kp = [
      kpi('Bermudan value', usdK(r.V0), `${num(r.V0 / 1e4, 1)} bp of notional · ${bv('V0', usdK)}`),
      kpi('Most valuable European', usdK(r.maxE), expName(r.eu[r.iMax].t)),
      kpi(T('switch option', 'Switch value'), usdK(r.sw), `${pct(r.sw / r.V0, 0)} of the Bermudan · ${bv('sw', usdK)}`),
      kpi(T('vega', 'Total vega'), usd(r.vegaTot) + ' /bp', bv('vegaTot', usd)),
      kpi(T('dvega/dvol', 'dVega/dVol'), usd(r.dVdV) + ' /bp', `hedge strip ${usd(r.stripVolga)} /bp`),
      kpi(T('mean reversion', 'Mean-reversion risk'), usd(r.mrUp), 'per +1% mean reversion'),
      kpi(T('delta', 'Delta'), usd(r.delta) + ' /bp', `European strip ${usd(r.stripDelta)} /bp`),
      kpi(T('gamma', 'Gamma'), usd(r.gamma), 'change in delta per bp'),
      kpi('Never exercised', pct(r.never, 0), `first-date exercise ${pct(r.probs[0], 0)}`)
    ].join('');
    const big = r.vega.indexOf(Math.max(...r.vega)), pay = p.type === 'pay';
    const resid20 = 20 * (r.dVdV - r.stripVolga);
    let tr = `<p><b>The position.</b> You are long a 10nc${p.lock} Bermudan ${pay ? 'payer' : 'receiver'} on $100m struck at ${(r.K * 100).toFixed(3)}%. Desks usually get this by swapping a ${T('callable')} note: the issuer's right to call is a Bermudan the dealer buys. Its value of ${usdK(r.V0)} is the best single European (${expName(r.eu[r.iMax].t)}, ${usdK(r.maxE)}) plus ${usdK(r.sw)} of ${T('switch option')}: the right to wait and pick the best date later.</p>`;
    tr += `<p><b>Flatten the vega buckets.</b> Bump each ${T('co-terminal')} vol by 1 bp and recalibrate: total vega is ${usd(r.vegaTot)}, biggest at ${expName(r.dates[big])}. Selling the weights in the table (each Bermudan bucket divided by the European's own vega) flattens every bucket at today's levels. Weights sum to ${pct(r.w.reduce((a, b) => a + b, 0), 0)} of notional because each European only covers part of the Bermudan.</p>`;
    tr += `<p><b>Why the hedge drifts: ${T('dvega/dvol', 'dVega/dVol')}.</b> When vol rises 10 bp the Bermudan's vega changes by ${usd(r.vegaUp - r.vegaTot)} while the European strip's changes by ${usd(10 * r.stripVolga)}. After a 20 bp vol move you would be ${resid20 > 0 ? 'longer' : 'shorter'} vega by about ${usd(Math.abs(resid20))} and need to ${resid20 > 0 ? 'sell' : 'buy'} more Europeans. This is why Bermudan books are re-hedged after big vol moves even with no new trades.</p>`;
    tr += `<p><b>The risk you cannot hedge with Europeans.</b> ${T('mean reversion', 'Mean reversion')} is a model input, not a market price. The book makes ${usd(r.mrUp)} if it rises by 1% because higher mean reversion lowers the ${T('correlation')} between co-terminal rates and raises the switch value. Desks mark it from ${T('switch trade', 'switch trades')} (Bermudan against European) seen in the interdealer market, set limits on it, and offload it by selling Bermudans against Europeans when they are too long.</p>`;
    tr += `<p><b>Delta and exercise.</b> Bermudan delta is ${usd(r.delta)} per bp but the short European strip carries ${usd(r.stripDelta)}, so ${swapTxt.toLowerCase()} to be flat. The ${T('exercise boundary')} on the first date is ${r.bnd[0] ? (r.bnd[0] * 100).toFixed(2) + '%' : 'n/a'} against a forward of ${(r.eu[0].F * 100).toFixed(2)}%: the holder exercises only if the rate is ${r.bnd[0] ? bp(Math.abs(r.bnd[0] - r.eu[0].F) * 1e4, 0) : ''} ${pay ? 'above' : 'below'} the forward, because waiting is worth something. Near the boundary on an exercise date, delta jumps (${T('pin risk')}).</p>`;
    if (r.flags) tr += `<p class="warn">${T('calibration floor', 'Calibration floor')} hit on ${r.flags} date(s): the vol surface implies negative forward variance there, so bucket vega near the end is less reliable.</p>`;
    const annE = fwdSwap(r.eu[r.iMax].t, 10 - r.eu[r.iMax].t).A;
    const e2v = r.eu[r.iMax].vega;
    const bo = `<table class="boe"><thead><tr><th>Quantity</th><th>Mental maths</th><th>Rule</th><th>Exact</th></tr></thead><tbody>
      <tr><td>Most valuable European</td><td>0.4 × ${r.eu[r.iMax].sig.toFixed(0)} bp × √${r.eu[r.iMax].t} × annuity ${annE.toFixed(2)} (${expName(r.eu[r.iMax].t)}, ATM rule)</td><td>${usdK(0.4 * r.eu[r.iMax].sig * 1e-4 * Math.sqrt(r.eu[r.iMax].t) * annE * N)}</td><td>${usdK(r.maxE)}</td></tr>
      <tr><td>Bermudan</td><td>max European × 1.3 to 1.4 (ATM 10nc1, normal mean reversion)</td><td>${usdK(1.35 * r.maxE)}</td><td>${usdK(r.V0)}</td></tr>
      <tr><td>Total vega</td><td>vega of max European × (Bermudan ÷ max European)</td><td>${usd(e2v * r.V0 / r.maxE)}</td><td>${usd(r.vegaTot)}</td></tr>
      <tr><td>Hedge weight per European</td><td>roughly 1 ÷ (number of exercise dates ÷ 2)</td><td>${pct(2 / r.dates.length, 0)}</td><td>${pct(r.w.reduce((a, b) => a + b, 0) / r.w.length, 0)} average</td></tr>
      <tr><td>Mean-reversion risk</td><td>about 3 to 4% of the switch value per 1%</td><td>${usd(0.035 * r.sw)}</td><td>${usd(r.mrUp)}</td></tr>
      </tbody></table><p class="boe__n">Bermudan value is bounded below by the best European and above by the value with perfect foresight. The switch premium shrinks with a longer lockout, deeper moneyness or very high correlation. Use these rules to sanity-check a quote before you open the model.</p>`;
    return { kpis: kp, trader: tr, boe: bo };
  }

  /* ======================================================================
     Module 4: switch option between two co-terminals
     ====================================================================== */
  const GH = (() => { // Gauss-Hermite (probabilists') 40 nodes via Golub-Welsch would be heavy; use a fine trapezoid on [-6,6]
    const n = 61, xs = lin(-6, 6, n), w = xs.map(x => npdf(x) * 12 / (n - 1)); const s = w.reduce((a, b) => a + b, 0); return { xs, w: w.map(v => v / s) };
  })();
  function m4compute(p) {
    const t1 = 1, t2 = p.t2, a = fwdSwap(t1, 10 - t1), c = fwdSwap(t2, 10 - t2);
    const K = a.F + p.k * 1e-4, s1 = p.s1 * 1e-4, s2 = p.s2 * 1e-4;
    const E1 = E.bach(a.F, K, s1 * Math.sqrt(t1), a.A, 1), E2 = E.bach(c.F, K, s2 * Math.sqrt(t2), c.A, 1);
    const val = (rho) => {
      let v = 0, ub = 0; const r2 = Math.sqrt(Math.max(1 - rho * rho, 0));
      for (let i = 0; i < GH.xs.length; i++) for (let j = 0; j < GH.xs.length; j++) {
        const z1 = GH.xs[i], z2 = rho * z1 + r2 * GH.xs[j], w = GH.w[i] * GH.w[j];
        const S1 = a.F + s1 * Math.sqrt(t1) * z1, S2 = c.F + s2 * Math.sqrt(t1) * z2;
        const ex = a.A * (S1 - K), cont = E.bach(S2, K, s2 * Math.sqrt(t2 - t1), c.A, 1);
        v += w * Math.max(ex, cont);
        const aa = Math.max(ex, 0); ub += w * (aa + E.bach(S2, K + aa / c.A, s2 * Math.sqrt(t2 - t1), c.A, 1));
      }
      return { v, ub };
    };
    const base = val(p.rho), up = val(Math.min(p.rho + 0.01, 1)), dn = val(Math.max(p.rho - 0.01, -1));
    const rhos = lin(0.3, 1, 15), curve = rhos.map(r => val(r).v - Math.max(E1, E2));
    const vs = (ds1, ds2) => { const q = Object.assign({}, p, { s1: p.s1 + ds1, s2: p.s2 + ds2, _noCurve: true }); return m4value(q); };
    return { a, c, K, E1, E2, B: base.v, UB: base.ub, sw: base.v - Math.max(E1, E2), dRho: (up.v - dn.v) / 2, rhos, curve, p: Object.assign({}, p),
      v1: (vs(1, 0) - vs(-1, 0)) / 2, v2: (vs(0, 1) - vs(0, -1)) / 2, e1v: a.A * Math.sqrt(t1) * npdf((a.F - K) / (s1 * Math.sqrt(t1))) * 1e-4, e2v: c.A * Math.sqrt(t2) * npdf((c.F - K) / (s2 * Math.sqrt(t2))) * 1e-4 };
  }
  function m4value(p) {
    const t1 = 1, t2 = p.t2, a = fwdSwap(t1, 9), c = fwdSwap(t2, 10 - t2), K = a.F + p.k * 1e-4, s1 = p.s1 * 1e-4, s2 = p.s2 * 1e-4, r2 = Math.sqrt(Math.max(1 - p.rho * p.rho, 0));
    let v = 0;
    for (let i = 0; i < GH.xs.length; i++) for (let j = 0; j < GH.xs.length; j++) {
      const z1 = GH.xs[i], z2 = p.rho * z1 + r2 * GH.xs[j];
      v += GH.w[i] * GH.w[j] * Math.max(a.A * (a.F + s1 * z1 - K), E.bach(c.F + s2 * z2, K, s2 * Math.sqrt(t2 - t1), c.A, 1));
    }
    return v;
  }
  function m4render(r, ctx) {
    const p = r.p, b = ctx.baseRes;
    C.line(ctx.figs.rho, {
      series: [...(b ? [{ pts: b.rhos.map((x, i) => [x, b.curve[i] * N]), ghost: true, color: 'var(--ghost)', dash: '5 4', label: 'Baseline' }] : []),
        { pts: r.rhos.map((x, i) => [x, r.curve[i] * N]), color: 'var(--c1)', label: 'Switch value' }],
      dots: [{ x: p.rho, y: r.sw * N }], xfmt: v => v.toFixed(2), yfmt: usdK, xlabel: 'Correlation between the two co-terminal rates', h: 240, yzero: true
    });
    const t1 = 1, s1 = p.s1 * 1e-4, s2 = p.s2 * 1e-4;
    const sd1 = s1 * Math.sqrt(t1), sd2 = s2 * Math.sqrt(t1);
    C.map(ctx.figs.map, {
      nx: 46, ny: 32, xr: [r.a.F - 3 * sd1, r.a.F + 3 * sd1], yr: [r.c.F - 3 * sd2, r.c.F + 3 * sd2],
      cell: (x, y) => { const ex = r.a.A * (x - r.K), cont = E.bach(y, r.K, s2 * Math.sqrt(p.t2 - t1), r.c.A, 1); return ex > cont ? 'c-ex' : (cont < 1e-5 ? 'c-dead' : 'c-wait'); },
      xfmt: v => (v * 100).toFixed(2) + '%', yfmt: v => (v * 100).toFixed(2) + '%', xlabel: '1y9y swap rate in one year', ylabel: `${p.t2}y${10 - p.t2}y rate in one year`, dot: { x: r.a.F, y: r.c.F }, h: 290,
      legend: [{ label: 'Exercise the 1y9y now', color: 'var(--c1)' }, { label: `Keep the ${p.t2}y${10 - p.t2}y option`, color: 'var(--c2)' }, { label: 'Both worthless', color: 'var(--color-surface-2)' }]
    });
    const kp = [kpi('1y into 9y European', usdK(r.E1 * N)), kpi(`${p.t2}y into ${10 - p.t2}y European`, usdK(r.E2 * N)),
      kpi('Two-date Bermudan', usdK(r.B * N), `perfect foresight ${usdK(r.UB * N)}`), kpi(T('switch option', 'Switch value'), usdK(r.sw * N), b ? was(r.sw * N, b.sw * N, usdK) : ''),
      kpi(T('correlation', 'Correlation risk'), usd(r.dRho * N), 'per +0.01 correlation'), kpi('Vega to 1y9y vol', usd(r.v1 * N), `European alone ${usd(r.e1v * N)}`),
      kpi(`Vega to ${p.t2}y${10 - p.t2}y vol`, usd(r.v2 * N), `European alone ${usd(r.e2v * N)}`)].join('');
    let tr = `<p><b>What a switch is.</b> In one year you can either exercise the 1y9y payer or keep the ${p.t2}y${10 - p.t2}y payer alive. The option to choose later is worth ${usdK(r.sw * N)} on top of the better European. In the map, the orange region is where exercising now beats waiting: high 1y9y rates combined with a ${p.t2}y${10 - p.t2}y rate that has not kept up.</p>`;
    tr += `<p><b>It is a dispersion option.</b> The switch only pays when the two rates end up apart, so it falls as ${T('correlation')} rises: ${usd(r.dRho * N)} per +0.01. At correlation 1 the two rates move together and the choice is almost worthless. One-factor Bermudan models set this correlation through ${T('mean reversion')}, which is why mean reversion is the Bermudan's correlation knob.</p>`;
    tr += `<p><b>How the risk is managed.</b> A desk long Bermudans from callable issuance is long switch value and short correlation. It can (1) sell ${T('switch trade', 'switch trades')} to other dealers: sell a Bermudan, buy the matching European, so it gives away switch value and keeps plain vega it can hedge; (2) buy CMS spread options or curve options that are long correlation; (3) hold a model reserve against the mean-reversion mark. The vegas to each leg (${usd(r.v1 * N)} and ${usd(r.v2 * N)}) are hedged with Europeans as in the Bermudan module.</p>`;
    const sdisp = Math.sqrt(p.s1 * p.s1 + p.s2 * p.s2 - 2 * p.rho * p.s1 * p.s2);
    const bo = `<table class="boe"><thead><tr><th>Quantity</th><th>Mental maths</th><th>Rule</th><th>Exact</th></tr></thead><tbody>
      <tr><td>Dispersion vol of the two rates</td><td>√(σ₁² + σ₂² − 2ρσ₁σ₂)</td><td>${bp(sdisp, 1)}</td><td>drives the switch</td></tr>
      <tr><td>Switch value</td><td>between 0 and (perfect foresight − best European); typically 30 to 60% of that gap</td><td>${usdK(0.45 * (r.UB - Math.max(r.E1, r.E2)) * N)}</td><td>${usdK(r.sw * N)}</td></tr>
      <tr><td>Correlation risk</td><td>switch × (−1 to −3) per 0.01 near ρ = 0.9</td><td>${usd(-0.02 * r.sw * N)}</td><td>${usd(r.dRho * N)}</td></tr>
      </tbody></table><p class="boe__n">This module uses two rates that are jointly normal with constant annuities, so it is an approximation to the full model in the Bermudan module. It isolates the one thing the Bermudan adds over Europeans: the choice.</p>`;
    return { kpis: kp, trader: tr, boe: bo };
  }

  /* ======================================================================
     Module 5: callable structured notes
     ====================================================================== */
  const PRODS = { fixed: 'Callable fixed-rate note', cmsfl: 'Callable CMS floater', inv: 'Callable inverse floater', ra: 'Callable range accrual', spread: 'Callable CMS steepener (10s2s)' };
  function m5toWorker(p) {
    const q = { prod: p.prod, lock: p.lock, mr: p.mr, vs: p.vs, par: p.par };
    if (p.prod === 'fixed') q.cpn = p.fc;
    if (p.prod === 'cmsfl') { q.lev = p.cl; q.spr = p.cs; q.cap = p.cc; }
    if (p.prod === 'inv') { q.fix = p.ifx; q.lev = p.il; q.cap = p.ic; }
    if (p.prod === 'ra') { q.cpn = p.rc; q.lo = p.rl; q.hi = p.rh; }
    if (p.prod === 'spread') { q.lev = p.sl; q.spr = p.ss; q.cap = p.sc; }
    return q;
  }
  function payoff(p, x) {
    const cl = (v, cap) => Math.min(cap, Math.max(0, v));
    switch (p.prod) {
      case 'fixed': return p.fc / 100;
      case 'cmsfl': return cl(p.cl * x + p.cs / 1e4, p.cc / 100);
      case 'inv': return cl(p.ifx / 100 - p.il * x, p.ic / 100);
      case 'ra': return x > p.rl / 100 && x < p.rh / 100 ? p.rc / 100 : 0;
      case 'spread': return cl(p.sl * x + p.ss / 1e4, p.sc / 100);
    }
  }
  function m5render(r, ctx) {
    const p = ctx.p, b = ctx.baseRes, sameProd = b && ctx.base.prod === p.prod;
    const idx = { fixed: ['(no index)', 0, 0.1, r.fwd10], cmsfl: ['10-year CMS rate', 0, 0.1, r.fwd10], inv: ['1-year rate', 0, 0.1, r.fwd1], ra: ['3-month rate', 0, 0.08, r.fwd1], spread: ['10s2s spread', -0.01, 0.03, r.fwd10 - r.fwd2] }[p.prod];
    const xs = lin(idx[1], idx[2], 161);
    C.line(ctx.figs.pay, {
      series: [{ pts: xs.map(x => [x, payoff(p, x) * 100]), color: 'var(--c1)', label: 'Coupon', width: 2.6 }],
      vlines: [{ x: idx[3], label: 'forward' }], xfmt: v => (v * 100).toFixed(1) + '%', yfmt: v => v.toFixed(1) + '%', xlabel: idx[0], ylabel: 'Coupon, % a year', h: 230, yzero: true
    });
    C.bars(ctx.figs.call, {
      cats: r.probs.map((_, i) => (i + 1) + 'y'),
      groups: [...(sameProd ? [{ vals: b.probs.map(x => x * 100), ghost: true, label: 'Baseline' }] : []), { vals: r.probs.map(x => x * 100), color: 'var(--c3)', label: 'Chance the issuer calls on this date' }],
      line: { vals: [r.c0 * 100].concat(r.cpnPath.map(c => c.c * 100)).slice(0, r.probs.length), color: 'var(--c1)', label: 'Coupon on the forward path (right)', fmt: v => v.toFixed(1) + '%' },
      yfmt: v => v.toFixed(0) + '%', xlabel: 'Call date', h: 240
    });
    const per100 = v => (v / 1e6).toFixed(2);
    const annLife = (() => { let a = 0; for (let t = 1; t <= Math.round(r.life); t++) a += H.P[t]; return a + (r.life - Math.round(r.life)) * H.P[Math.ceil(r.life)]; })();
    const pick = r.opt / 1e8 / Math.max(annLife, 0.5) * 1e4;
    const bv = (k, f) => sameProd ? was(r[k], b[k], f) : '';
    const kp = [
      kpi('Callable note price', per100(r.CL), `per 100 face · ${bv('CL', v => per100(v))}`),
      kpi(T('non-call', 'Non-call price'), per100(r.NC), 'same coupons, no call'),
      kpi('Issuer\u2019s call option', usdK(r.opt), `${(r.opt / 1e6).toFixed(2)} points · the dealer is long this`),
      kpi(T('coupon pick-up', 'Coupon pick-up'), bp(pick, 0), 'extra yield for selling the call'),
      kpi(T('expected life', 'Expected life'), num(r.life, 1) + ' years', bv('life', v => num(v, 1) + 'y')),
      kpi('Investor vega', usd(r.vegaCL) + ' /bp', `non-call ${usd(r.vegaNC)}; dealer holds the mirror image`),
      kpi('Investor DV01', usd(r.dCL) + ' /bp', `non-call ${usd(r.dNC)}`),
      kpi(T('negative convexity', 'Gamma'), usd(r.gCL), `non-call ${usd(r.gNC)}`),
      kpi(T('mean reversion', 'Mean-reversion risk'), usd(r.mrCL), 'investor, per +1%')
    ].join('');
    const nm = PRODS[p.prod];
    let tr = `<p><b>The trade.</b> An investor buys a 10-year ${nm.toLowerCase()} callable annually after year ${p.lock}. The issuer swaps it with a dealer: the dealer pays the issuer the structured coupons, receives floating funding and takes the issuer's call right. So the dealer is long a ${T('bermudan')} option worth ${usdK(r.opt)} and short the coupon options embedded in the formula. Its risks are the mirror image of the investor's column above.</p>`;
    const pr = {
      fixed: `<p><b>Callable fixed-rate.</b> The call is a Bermudan receiver: the issuer calls when rates fall so it can refinance cheaper. The investor is short that receiver, so the note has ${T('negative convexity')} (gamma ${usd(r.gCL)} versus ${usd(r.gNC)} without the call) and shorter duration as rates fall. The dealer hedges its long Bermudan receiver exactly as in the Bermudan module: sell co-terminal receivers to flatten ${T('bucketed vega')}, then hedge delta with swaps. Callable issuance is the largest source of long-dated vol supply, which is why 5y10y and 10y10y vol is often offered.</p>`,
      cmsfl: `<p><b>Callable CMS floater.</b> The coupon is ${p.cl.toFixed(2)} × the 10-year swap rate ${p.cs >= 0 ? '+' : MINUS} ${Math.abs(p.cs)} bp, capped at ${p.cc}% and floored at 0. Because it resets every year, its rate risk is small (DV01 ${usd(r.dNC)} without the call). The risks are the ${T('convexity adjustment')} (the CMS rate paid at the wrong time), the caps the investor has sold, and the curve: the issuer calls when the 10-year rate is high relative to short rates, which in a one-factor model happens when rates fall and the curve steepens. The dealer hedges CMS with a strip of swaptions (static replication) and the call as a Bermudan.</p>`,
      inv: `<p><b>Callable inverse floater.</b> The coupon is ${p.ifx}% − ${p.il.toFixed(2)} × the 1-year rate, floored at 0 and capped at ${p.ic}%. When rates fall the coupon rises, so the note has very long duration: DV01 ${usd(r.dNC)} without the call, roughly (1 + leverage) times a fixed bond. The zero floor means the investor owns a cap on the 1-year rate struck at ${(p.ifx / p.il).toFixed(2)}%. The call takes away the upside when rates fall. Dealers hedge with receivers for the call, caps for the floor, and a large amount of swap DV01.</p>`,
      ra: `<p><b>Callable ${T('range accrual')}.</b> The coupon of ${p.rc}% accrues only on days the 3-month rate is between ${p.rl}% and ${p.rh}%. Each day is a pair of ${T('digital', 'digitals')}: long the rate above ${p.rl}% and short above ${p.rh}%. The investor is short volatility (more vol means more days outside the range), so investor vega is ${usd(r.vegaNC)} even without the call. The dealer is long that vol and long the call: it typically sells swaptions and caps against it. Near the range edges the digitals create large, unstable gamma, hedged with tight call spreads that need the ${T('skew')}.</p>`,
      spread: `<p><b>Callable ${T('steepener')}.</b> The coupon is ${p.sl} × (10-year minus 2-year CMS) ${p.ss >= 0 ? '+' : MINUS} ${Math.abs(p.ss)} bp, floored at 0 and capped at ${p.sc}%. It is a strip of ${T('cms spread option', 'CMS spread options')}, so the key risk is ${T('correlation')} between 10s and 2s. A one-factor model like this one has perfect correlation and only gets spread movement from mean reversion, so it understates the option value. Desks price these in two-factor models or with copulas; see the spread option module for the correlation risk.</p>`
    }[p.prod];
    tr += pr;
    const bo = {
      fixed: `<table class="boe"><tbody><tr><td>Call value</td><td>a Bermudan receiver on the remaining swap ≈ 1.35 × the best co-terminal European receiver</td></tr><tr><td>Coupon pick-up</td><td>option ÷ annuity of expected life = ${usdK(r.opt)} ÷ ${annLife.toFixed(2)} ≈ ${bp(pick, 0)}</td></tr><tr><td>Duration</td><td>between the first call (${p.lock}y) and maturity, near the expected life of ${num(r.life, 1)} years</td></tr></tbody></table>`,
      cmsfl: `<table class="boe"><tbody><tr><td>CMS convexity adjustment</td><td>≈ vol² × expiry × annuity duration: (0.0092)² × 1 × 5 ≈ 4 bp at 1 year; (0.0076)² × 10 × 5 ≈ 29 bp at 10 years</td></tr><tr><td>Cap value</td><td>cap strike ${p.cc}% vs CMS forward ${(r.fwd10 * 100).toFixed(2)}%: ${((p.cc / 100 - r.fwd10) * 1e4).toFixed(0)} bp out of the money, so use the 1 sd ≈ ⅕ ATM rule</td></tr><tr><td>DV01</td><td>small: about one year of duration because the coupon resets</td></tr></tbody></table>`,
      inv: `<table class="boe"><tbody><tr><td>DV01</td><td>(1 + leverage) × DV01 of a 10-year fixed bond (about $80,000 per $100m) ≈ ${usd((1 + p.il) * 80000)}, against ${usd(Math.abs(r.dNC))} in the model</td></tr><tr><td>Floor at zero</td><td>a cap on the 1-year rate at ${(p.ifx / p.il).toFixed(2)}%, times leverage ${p.il}</td></tr><tr><td>Coupon at forward</td><td>${p.ifx}% − ${p.il} × ${(r.fwd1 * 100).toFixed(2)}% = ${(p.ifx - p.il * r.fwd1 * 100).toFixed(2)}%</td></tr></tbody></table>`,
      ra: (() => { let pv = 0; for (let t = 0; t < 10; t++) { let acc = 0; for (let j = 0; j < 4; j++) { const s = t + (j + 0.5) / 4, f = (Pf(s) / Pf(s + 0.25) - 1) / 0.25, sd = Math.max(E.volSurf(Math.max(s, 0.1), 1) * 1e-4 * Math.sqrt(s), 1e-6); acc += cnd((p.rh / 100 - f) / sd) - cnd((p.rl / 100 - f) / sd); } pv += H.P[t + 1] * p.rc / 100 * acc / 4; } return `<table class="boe"><tbody><tr><td>Probability in range</td><td>Φ((upper − forward) ÷ sd) − Φ((lower − forward) ÷ sd), with sd = vol × √time</td></tr><tr><td>Non-call price</td><td>par discount + coupon × Σ DF × probability ≈ ${((H.P[10] + pv) * 100).toFixed(2)} (quarterly check) vs ${(r.NC / 1e6).toFixed(2)} in the model</td></tr><tr><td>Digital at an edge</td><td>≈ call spread of width 1 bp: value change of a 1 bp-wide spread ÷ 1 bp</td></tr></tbody></table>`; })(),
      spread: `<table class="boe"><tbody><tr><td>Spread vol</td><td>√(σ₁₀² + σ₂² − 2ρσ₁₀σ₂); with σ₁₀ ≈ 83 and σ₂ ≈ 88 at 5 years and ρ = 0.85, about 47 bp</td></tr><tr><td>Leverage</td><td>coupon vol = ${p.sl} × spread vol</td></tr><tr><td>Floor at 0</td><td>a floor on the spread struck at ${(-p.ss / p.sl).toFixed(0)} bp, times ${p.sl}</td></tr></tbody></table>`
    }[p.prod] + `<p class="boe__n">Callable price = non-call price − call option. Always price the coupons first without the call, then the call. If the call is worth more than a few points, the expected life will be much shorter than the final maturity.</p>`;
    return { kpis: kp, trader: tr, boe: bo };
  }

  /* ======================================================================
     Module 6: CMS spread options
     ====================================================================== */
  function m6compute(p) {
    const a = fwdSwap(p.T, 10), c = fwdSwap(p.T, 2), Fs = (a.F - c.F) * 1e4, DF = Pf(p.T);
    const s1 = p.s10, s2 = p.s2;
    const ssp = rho => Math.sqrt(Math.max(s1 * s1 + s2 * s2 - 2 * rho * s1 * s2, 1e-9));
    const price = (rho, kind, K, x1, x2) => {
      const S = Math.sqrt(Math.max((x1 || s1) ** 2 + (x2 || s2) ** 2 - 2 * rho * (x1 || s1) * (x2 || s2), 1e-9)), sd = S * Math.sqrt(p.T), d = (Fs - K) / sd;
      if (kind === 'dig') return DF * cnd(d);
      const cp = kind === 'cap' ? 1 : -1; return DF * (cp * (Fs - K) * cnd(cp * d) + sd * npdf(d)) * 1e-4;
    };
    const V = price(p.rho, p.kind, p.K), rhos = lin(0, 0.99, 34);
    const corr = (price(Math.min(p.rho + 0.01, 0.999), p.kind, p.K) - price(Math.max(p.rho - 0.01, 0), p.kind, p.K)) / 2;
    const v10 = (price(p.rho, p.kind, p.K, s1 + 1, s2) - price(p.rho, p.kind, p.K, s1 - 1, s2)) / 2;
    const v2 = (price(p.rho, p.kind, p.K, s1, s2 + 1) - price(p.rho, p.kind, p.K, s1, s2 - 1)) / 2;
    const Ks = lin(-100, 200, 61);
    return { Fs, DF, sp: ssp(p.rho), V, corr, v10, v2, rhos, vr: rhos.map(r => price(r, p.kind, p.K)), sr: rhos.map(ssp), Ks, vk: Ks.map(k => price(p.rho, p.kind, k)), p: Object.assign({}, p) };
  }
  function m6render(r, ctx) {
    const p = r.p, b = ctx.baseRes, unit = p.kind === 'dig' ? 'digital pays $1m' : '$100m notional';
    const sc = p.kind === 'dig' ? 1e6 : N;
    C.line(ctx.figs.corr, {
      series: [...(b && b.p.kind === p.kind ? [{ pts: b.rhos.map((x, i) => [x, b.vr[i] * sc]), ghost: true, color: 'var(--ghost)', dash: '5 4', label: 'Baseline' }] : []),
        { pts: r.rhos.map((x, i) => [x, r.vr[i] * sc]), color: 'var(--c1)', label: 'Option value' }],
      dots: [{ x: p.rho, y: r.V * sc }], xfmt: v => v.toFixed(2), yfmt: usdK, xlabel: 'Correlation between 10-year and 2-year rates', h: 230, yzero: true
    });
    C.line(ctx.figs.strike, {
      series: [{ pts: r.Ks.map((k, i) => [k, r.vk[i] * sc]), color: 'var(--c2)', label: 'Value by strike' }],
      dots: [{ x: p.K, y: r.V * sc, color: 'var(--c2)' }], vlines: [{ x: r.Fs, label: 'forward spread' }], xfmt: v => v.toFixed(0) + ' bp', yfmt: usdK, xlabel: 'Strike on 10s2s', h: 230, yzero: true
    });
    const name = { cap: 'call on 10s2s (steepener cap)', floor: 'put on 10s2s (flattener floor)', dig: 'digital on 10s2s above strike' }[p.kind];
    const kp = [kpi('Forward 10s2s', bp(r.Fs, 1), `at ${yrs(p.T)} expiry, before convexity`), kpi('Spread vol', bp(r.sp, 1), `from ${p.s10} and ${p.s2} bp at ρ ${p.rho.toFixed(2)}`),
      kpi('Option value', usdK(r.V * sc), unit), kpi(T('correlation', 'Correlation risk'), usd(r.corr * sc), 'per +0.01 correlation'),
      kpi('Vega to 10-year vol', usd(r.v10 * sc) + ' /bp'), kpi('Vega to 2-year vol', usd(r.v2 * sc) + ' /bp')].join('');
    let tr = `<p><b>The option.</b> A ${yrs(p.T)} ${name}, strike ${p.K} bp. Its value depends on how much the 10-year and 2-year rates move apart, measured by the spread vol of ${bp(r.sp, 1)}. Raising correlation from 0.85 to 0.95 cuts that vol sharply because the two rates move together more.</p>`;
    tr += `<p><b>Who is long what.</b> Steepener notes (coupon = leverage × 10s2s, floored at zero) make the investor long spread floors and the dealer short them. A dealer short spread options is long correlation: it loses ${usd(Math.abs(r.corr * sc))} per 0.01 if correlation ${r.corr < 0 ? 'falls' : 'rises'}. Correlation is not quoted directly in liquid size; desks mark it from broker quotes for spread options and from historical correlation, and hedge the individual vols with swaptions: ${usd(r.v10 * sc)} per bp of 10-year vol and ${usd(r.v2 * sc)} per bp of 2-year vol. The two vegas have opposite signs for spread options when correlation is high, which surprises many people.</p>`;
    tr += `<p><b>Digital risk.</b> Switch the type to digital: value jumps near the strike, and its delta becomes very large close to expiry. Desks replicate digitals with a tight call spread and charge for the overhedge.</p>`;
    const rule = r.sp * 0.4 * Math.sqrt(p.T) * r.DF * 1e-4 * sc;
    const bo = `<table class="boe"><thead><tr><th>Quantity</th><th>Mental maths</th><th>Rule</th><th>Exact</th></tr></thead><tbody>
      <tr><td>Spread vol</td><td>if the two vols are similar: σ × √(2(1 − ρ)) = ${((p.s10 + p.s2) / 2).toFixed(0)} × √(2 × ${(1 - p.rho).toFixed(2)})</td><td>${bp((p.s10 + p.s2) / 2 * Math.sqrt(2 * (1 - p.rho)), 1)}</td><td>${bp(r.sp, 1)}</td></tr>
      ${p.kind !== 'dig' ? `<tr><td>ATM spread option</td><td>0.4 × spread vol × √expiry × discount</td><td>${usdK(rule)}</td><td>${usdK(r.vk[Math.round((r.Fs + 100) / 5)] * sc)} at the forward</td></tr>` : `<tr><td>ATM digital</td><td>about half the payout, discounted</td><td>${usdK(0.5 * r.DF * sc)}</td><td>${usdK(r.DF * cnd(0) * sc)}</td></tr>`}
      <tr><td>Correlation risk</td><td>spread vega × dσ/dρ, where dσ/dρ = −σ₁₀σ₂ ÷ spread vol = ${num(-p.s10 * p.s2 / r.sp, 1)} bp per 1.0</td><td>&nbsp;</td><td>${usd(r.corr * sc)} per 0.01</td></tr>
      </tbody></table><p class="boe__n">The forward spread here ignores the difference in CMS convexity between 10-year and 2-year rates, which adds a few bp to the 10-year leg at long expiries.</p>`;
    return { kpis: kp, trader: tr, boe: bo };
  }

  /* ======================================================================
     Module 7: delta-hedging simulator and P&L explain
     ====================================================================== */
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function gauss(r) { let u = 0, v = 0; while (u === 0) u = r(); v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function m7compute(p) {
    const { A, F: F0 } = fwdSwap(1, 10), K = F0, days = p.days, dt = 1 / 252, every = { d: 1, w: 5, m: 21 }[p.freq], R = rng(p.seed * 7919 + 13);
    let F = F0, tau = 1, sigI = p.iv, d0 = bachG(F, K, sigI * 1e-4, tau, A, 'straddle'), hedge = -d0.d, cash = 0, V = d0.v;
    const path = [[0, F0]], cum = [[0, 0]], cg = [[0, 0]], ct = [[0, 0]], cv = [[0, 0]], cd = [[0, 0]];
    let tot = 0, sg = 0, st = 0, sv = 0, sd = 0;
    for (let i = 1; i <= days; i++) {
      const dF = p.rv * 1e-4 * Math.sqrt(dt) * gauss(R);
      const g0 = bachG(F, K, sigI * 1e-4, tau, A, 'straddle');
      const sigN = p.iv + p.ivm * i / days;
      F += dF; tau -= dt;
      const g1 = bachG(F, K, sigN * 1e-4, tau, A, 'straddle');
      const pnl = (g1.v - V) + hedge * dF; V = g1.v;
      const gam = 0.5 * g0.g * dF * dF, the = g0.th * dt, veg = g0.vega * (sigN - sigI) * 1e-4, del = (g0.d + hedge) * dF;
      tot += pnl; sg += gam; st += the; sv += veg; sd += del; sigI = sigN;
      if (i % every === 0) hedge = -g1.d;
      path.push([i, F]); cum.push([i, tot * N]); cg.push([i, sg * N]); ct.push([i, st * N]); cv.push([i, sv * N]); cd.push([i, sd * N]);
    }
    const expd = 0.5 * d0.g * ((p.rv * 1e-4) ** 2 - (p.iv * 1e-4) ** 2) * days * dt * N;
    return { path, cum, cg, ct, cv, cd, tot: tot * N, sg: sg * N, st: st * N, sv: sv * N, sd: sd * N, un: (tot - sg - st - sv - sd) * N, expd, d0, A, p: Object.assign({}, p) };
  }
  function m7render(r, ctx) {
    const p = r.p;
    C.line(ctx.figs.path, { series: [{ pts: r.path.map(x => [x[0], x[1] * 100]), color: 'var(--c2)', label: '1y10y forward' }], xfmt: v => v.toFixed(0), yfmt: v => v.toFixed(2) + '%', xlabel: 'Trading day', h: 200, legend: false });
    C.line(ctx.figs.pnl, {
      series: [{ pts: r.cg, color: 'var(--c3)', label: 'Gamma' }, { pts: r.ct, color: 'var(--c4)', label: 'Theta' }, { pts: r.cv, color: 'var(--c2)', label: 'Vega' }, { pts: r.cd, color: 'var(--ghost-strong)', dash: '3 3', label: 'Unhedged delta' }, { pts: r.cum, color: 'var(--c1)', label: 'Total', width: 2.8 }],
      xfmt: v => v.toFixed(0), yfmt: usdK, xlabel: 'Trading day', h: 260, yzero: true
    });
    const kp = [kpi('Total P&L', usdK(r.tot), `$100m 1y10y ATM straddle, ${p.days} days`), kpi(T('gamma', 'Gamma P&L'), usdK(r.sg)), kpi(T('theta', 'Theta'), usdK(r.st)), kpi(T('vega', 'Vega P&L'), usdK(r.sv), `implied moved ${bp(p.ivm, 0)}`),
      kpi('Delta between re-hedges', usdK(r.sd)), kpi(T('p&l explain', 'Unexplained'), usdK(r.un), 'higher-order terms'), kpi('Expected gamma minus theta', usdK(r.expd), 'from realised versus implied')].join('');
    let tr = `<p><b>The trade.</b> You buy a $100m 1y10y ATM straddle at ${p.iv} bp implied and delta-hedge it ${{ d: 'every day', w: 'every week', m: 'every month' }[p.freq]} with the forward swap. The forward then moves with ${T('realised vol')} of ${p.rv} bp. Each day the ${T('p&l explain')} splits the result into gamma (½ × gamma × move²), theta (time decay), vega (implied vol re-mark) and the delta left over between re-hedges.</p>`;
    tr += `<p><b>Why you make or lose money.</b> Gamma pays you for every move; theta charges you the implied variance. Over the period the two net to about ½ × gamma × (realised² − implied²) × time = ${usdK(r.expd)}. ${p.rv > p.iv ? 'Realised is above implied, so on average the long straddle wins.' : p.rv < p.iv ? 'Realised is below implied, so on average the long straddle bleeds.' : 'With realised equal to implied the expected result is zero; what you see is luck.'} Change the seed to see a different path with the same statistics: path luck is large over a short window.</p>`;
    tr += `<p><b>Hedge frequency.</b> Hedging less often does not change the expected result but adds noise through the delta line. Desks choose a frequency or a delta band that balances bid-offer cost against that noise.</p>`;
    const vg = r.d0.vega * 1e-4 * N, thd = r.d0.th / 252 * N;
    const bo = `<table class="boe"><thead><tr><th>Quantity</th><th>Mental maths</th><th>Rule</th><th>Exact on this path</th></tr></thead><tbody>
      <tr><td>Gamma minus theta, per day</td><td>|theta| × ((realised ÷ implied)² − 1)</td><td>${usd(-thd * ((p.rv / p.iv) ** 2 - 1))}</td><td>${usd((r.sg + r.st) / p.days)} average</td></tr>
      <tr><td>Over the period</td><td>vega × (realised − implied) × (days ÷ 252 ÷ expiry), ATM</td><td>${usdK(vg * (p.rv - p.iv) * (p.days / 252))}</td><td>${usdK(r.sg + r.st)}</td></tr>
      <tr><td>Vega re-mark</td><td>vega × change in implied</td><td>${usdK(vg * p.ivm)}</td><td>${usdK(r.sv)}</td></tr>
      </tbody></table><p class="boe__n">The vega rule works because for an ATM option theta = −½ × gamma × implied², so gamma minus theta is proportional to vega times the vol difference.</p>`;
    return { kpis: kp, trader: tr, boe: bo };
  }

  /* ======================================================================
     Module 8: mental maths for common payoffs
     ====================================================================== */
  const lin1 = (x, xs, ys) => { if (x <= xs[0]) return ys[0] * x / xs[0]; for (let i = 0; i < xs.length - 1; i++) if (x <= xs[i + 1]) return ys[i] + (x - xs[i]) / (xs[i + 1] - xs[i]) * (ys[i + 1] - ys[i]); return ys[ys.length - 1]; };
  function m8compute(p) { return { p: Object.assign({}, p) }; }
  function m8render(r, ctx) {
    const p = r.p, { A, F } = fwdSwap(p.T, p.n), sig = p.vol * 1e-4, sd = sig * Math.sqrt(p.T);
    const atm = A * sd * npdf(0), atmR = 0.4 * sd * A;
    const otm = q => A * sd * (npdf(q) - q * cnd(-q));
    const card = (t, steps, rule, exact, note) => `<article class="mm"><h4>${t}</h4><p class="mm__s">${steps}</p><div class="mm__r"><span>Rule <b>${rule}</b></span><span>Exact <b>${exact}</b></span></div>${note ? `<p class="mm__n">${note}</p>` : ''}</article>`;
    let capR = 0, capE = 0; for (let i = 1; i <= Math.round(p.capT * 4) - 1; i++) { const t = i / 4, f = (Pf(t) / Pf(t + 0.25) - 1) / 0.25, s = E.volSurf(t, 0.25) * 1e-4; capE += 0.25 * Pf(t + 0.25) * s * Math.sqrt(t) * npdf(0); capR += 0.25 * Pf(t + 0.25) * 0.4 * s * Math.sqrt(t); void f; }
    const cms = sig * sig * p.T * 5 * 1e4;
    const ssp = Math.sqrt(83 * 83 + 88 * 88 - 2 * 0.85 * 83 * 88);
    const cards = [
      card('ATM swaption premium', `0.4 × ${p.vol} bp × √${p.T} × annuity ${A.toFixed(2)} on $100m`, usdK(atmR * N), usdK(atm * N), '0.4 is 1 ÷ √(2π). Straddle is twice this.'),
      card('Out-of-the-money swaption', `Strike 1 standard deviation (${bp(sd * 1e4, 0)}) away: about one fifth of ATM. Two sd: about 1/50.`, `${usdK(atm * N / 5)} and ${usdK(atm * N / 50)}`, `${usdK(otm(1) * N)} and ${usdK(otm(2) * N)}`),
      card('Vega and theta of ATM', `Vega ≈ premium ÷ vol; daily theta ≈ premium ÷ (2 × expiry × 365)`, `${usd(atm * N / p.vol)} and ${usd(-atm * N / (2 * p.T * 365))}`, `${usd(A * Math.sqrt(p.T) * npdf(0) * 1e-4 * N)} and ${usd(-A * sig * npdf(0) / (2 * Math.sqrt(p.T)) / 365 * N)}`),
      card('Breakeven daily move', `Normal vol ÷ 16 (√252 ≈ 15.9)`, bp(p.vol / 16, 1), bp(p.vol / Math.sqrt(252), 2), 'Bigger daily moves than this make a long-gamma position profitable.'),
      card('Gamma P&L of a move', `½ × gamma × move²; ATM gamma ≈ annuity × 0.4 ÷ sd. A 10 bp move on $100m:`, usd(0.5 * A * 0.4 / sd * 1e-6 * N), usd(0.5 * A * npdf(0) / sd * 1e-6 * N)),
      card(`ATM cap, ${p.capT} years quarterly`, `Sum of caplets: 0.25 × discount × 0.4 × vol × √time for each fixing`, usdK(capR * N), usdK(capE * N), 'Shown on $100m with house short-rate vols.'),
      card('Rule 10: CMS convexity adjustment', `vol² × expiry × (annuity duration − payment duration), ≈ 4.1 for a 10-year swap: (${(sig).toFixed(4)})² × ${p.T} × 4.1`, bp(sig * sig * p.T * 4.1 * 1e4, 1), p.n === 10 ? bp(lin1(p.T, [1, 2, 3, 5, 7, 10], [3.44, 6.58, 9.18, 13.91, 17.87, 23.22]), 2) + ' (house replication)' : 'set tenor to 10y', 'Exact is the Chapter VI · 3 static replication with house smile; the rule ignores the wings.'),
      card('Callable bond coupon pick-up', 'Call option value ÷ annuity of expected life', '4.53 pts ÷ 5.07 ≈ 89 bp', 'see Module 5', 'Fixed 4.75% 10nc1 on the house curve: expected life 5.9 years, whose annuity is about 5.07.'),
      card('Range accrual coupon', 'coupon × probability in range, with probability = Φ((U − F)/sd) − Φ((L − F)/sd)', `${(5.5 * (cnd((0.05 - 0.04) / 0.0095) - cnd((0.02 - 0.04) / 0.0095))).toFixed(2)}% a year at 1 year`, 'see Module 5', 'For a range 2% to 5%, forward 4% and sd 95 bp.'),
      card('Rule 11: inverse floater DV01', '(1 + leverage) × DV01 of a fixed bond of the same maturity: 2.25 × $78,000', usd(2.25 * 78000), '$174,921 (Chapter VI · 6 model)', 'Leverage 1.25 on $100m 10-year; the gap is the cap struck at 12.86% ÷ 1.25.'),
      card('CMS spread vol', `√(σ₁² + σ₂² − 2ρσ₁σ₂) with 83 bp, 88 bp, ρ 0.85; or σ × √(2(1 − ρ))`, bp(85.5 * Math.sqrt(0.3), 1), bp(ssp, 1)),
      card('Hedged option P&L', 'vega × (realised − implied), for an ATM option held to expiry', usdK(A * Math.sqrt(p.T) * npdf(0) * 1e-4 * N * 2 * 10) + ' for +10 bp', 'see Module 7', 'Straddle, so twice the single-option vega.'),
      card('Swap DV01', 'annuity × 1 bp × notional', usd(A * 1e-4 * N), usd(A * 1e-4 * N), 'Forward-start swap on $100m.')
    ];
    // Rule 9: SABR skew slope at the money
    const nu9 = 0.30 / Math.sqrt(p.T), rho9 = -0.15, Fb = F * 1e4;
    const slope = (sabrN(Fb, Fb + 1, p.T, p.vol, rho9, nu9) - sabrN(Fb, Fb - 1, p.T, p.vol, rho9, nu9)) / 2;
    cards.push(card('Rule 9: SABR skew slope', `ρν/2 with ρ = −0.15 and ν = 0.30/√T = ${nu9.toFixed(3)}, in bp of vol per bp of strike; × 100 for a 100 bp strike move`, `${num(rho9 * nu9 / 2 * 100, 2)} bp per 100 bp`, `${num(slope * 100, 2)} bp per 100 bp`, 'Exact is the Hagan normal-SABR formula evaluated 1 bp either side of the money.'));
    // Rule 13: digital as a call spread, the overhedge
    const sdb = sd * 1e4, Cu = k => { const d = (Fb - k) / sdb; return (Fb - k) * cnd(d) + sdb * npdf(d); }, df = Pf(p.T);
    const dig = df * cnd(0) * 1e6, cs = df * (Cu(Fb - 10) - Cu(Fb)) / 10 * 1e6, ovr = df * npdf(0) / sdb * 5 * 1e6;
    cards.push(card('Rule 13: digital ≈ call spread ÷ width', `A $1m digital above the forward, hedged with a 10 bp call spread struck below it. Overhedge ≈ density × width ÷ 2 = φ(0)/sd × 5 bp × $1m`, usd(ovr), usd(cs - dig), `Digital ${usd(dig)}; call spread ${usd(cs)}. The overhedge shrinks with width and explodes as expiry approaches (sd → 0).`));
    // Rule 16: daily delta-hedged P&L
    const g16 = bachG(F, F, sig, p.T, A, 'straddle'), m1 = sig / Math.sqrt(252), dt = 1 / 252;
    const exact16 = m => { const g1 = bachG(F + m, F, sig, p.T - dt, A, 'straddle'); return (g1.v - g16.v - g16.d * m) * N; };
    cards.push(card('Rule 16: daily P&L = ½Γ(δS)² − |Θ|', `ATM straddle, moves of 1 and 2 daily standard deviations (${bp(m1 * 1e4, 1)} and ${bp(2 * m1 * 1e4, 1)})`, `${usd((0.5 * g16.g * m1 * m1 + g16.th * dt) * N)} and ${usd((0.5 * g16.g * 4 * m1 * m1 + g16.th * dt) * N)}`, `${usd(exact16(m1))} and ${usd(exact16(2 * m1))}`, 'A 1 sd day roughly breaks even; a 2 sd day earns three times the theta.'));
    // Rule 18: hedged book, small against large moves
    const ex18 = m => (bachG(F + m, F, sig, p.T, A, 'straddle').v - g16.v - g16.d * m) * N;
    cards.push(card('Rule 18: ½ × gamma × move², then use the grid', `Delta-hedged ATM straddle, instantaneous moves of 10, 50 and 100 bp`, [10, 50, 100].map(m => usdK(0.5 * g16.g * (m * 1e-4) ** 2 * N)).join(' · '), [10, 50, 100].map(m => usdK(ex18(m * 1e-4))).join(' · '), 'Close to 50 bp, then the Taylor rule overstates: gamma falls away from the strike. Module 9 runs the same test on a hedged Bermudan.'));
    ctx.figs.cards.innerHTML = `<div class="mmgrid">${cards.join('')}</div><h4 class="mm__h">Bermudan rules (5–8), checked live against the Linear Gauss–Markov engine</h4><div class="mmgrid mm-live"><p class="calc is-busy">Pricing the house 10nc1 payer with full recalibration\u2026</p></div>`;
    const live = ctx.figs.cards.querySelector('.mm-live');
    wcall('berm', { type: 'pay', lock: 1, kOff: 0, vs: 0, tilt: 0, mr: 2.25, par: 0, tw: 0 }).then(b => {
      const best = b.eu[b.iMax], ratio = b.V0 / b.maxE, sw = b.w.reduce((a, x) => a + x, 0);
      live.innerHTML = [
        card('Rule 5: Bermudan ≈ 1.3–1.4 × best European', `Best co-terminal European ${expName(best.t)} ${usdK(b.maxE)} × 1.35`, usdK(b.maxE * 1.35), `${usdK(b.V0)} (${ratio.toFixed(2)}×)`),
        card('Rule 6: total vega ≈ best European vega × the ratio', `${usd(best.vega)} × ${ratio.toFixed(2)}`, usd(best.vega * ratio), usd(b.vegaTot), 'Exact: all co-terminal vols ±5 bp, recalibrated.'),
        card('Rule 7: strip weights sum to about 2', 'Bucket vega ÷ European vega, expiry by expiry', '≈ 2', sw.toFixed(2), 'Weights ' + b.w.map(x => x.toFixed(2)).join(', ')),
        card('Rule 8: mean-reversion risk ≈ 3–4% of the switch per 1%', `Switch ${usdK(b.sw)} × 3.5%`, usdK(b.sw * 0.035), usdK(b.mrUp), 'Exact: mean reversion +1%, recalibrated to the same Europeans.')].join('');
    }).catch(e => { live.textContent = 'Calculation error: ' + e; });
    const kp = [kpi('Forward swap', (F * 100).toFixed(3) + '%', `${yrs(p.T)} into ${p.n}y`), kpi('Annuity', A.toFixed(3), `DV01 ${usd(A * 1e-4 * N)} per $100m`), kpi('1 sd move to expiry', bp(sd * 1e4, 0), `${p.vol} × √${p.T}`)].join('');
    const tr = `<p><b>How to use these.</b> Before trusting a model or a broker quote, get within 10 to 20% in your head. Every rule here comes from one fact: under the normal model an ATM option is worth the annuity times the standard deviation of the rate to expiry times 0.4. Everything else (vega, theta, gamma, cap prices, Bermudan ratios) is a rearrangement of that.</p><p><b>Order of operations.</b> 1. Annuity (roughly tenor × average discount). 2. Standard deviation = vol × √expiry. 3. ATM = 0.4 × annuity × sd. 4. Adjust for moneyness with the ⅕ and 1/50 rules. 5. For exotics, decompose into Europeans plus what the Europeans miss (switch, convexity, correlation).</p>`;
    const bo = `<p>Memorise three numbers: 0.4 (ATM factor), 16 (days to annualise: √252), and 1.35 (Bermudan over best European for an ATM 10nc1). Most desk sanity checks need nothing else.</p>`;
    return { kpis: kp, trader: tr, boe: bo };
  }

  /* ======================================================================
     Module 9: desk language
     ====================================================================== */
  function renderDesk() {
    const host = $('#m-desk');
    const link = s => s.replace(/\[\[([^\]]+)\]\]/g, (_, k) => T(k.toLowerCase(), k));
    host.innerHTML = `<header class="mod__head"><p class="eyebrow">Module 11</p><h2 class="mod__title">Reading desk commentary</h2><div class="mod__lede"><p>Morning notes, handovers and risk summaries are written in shorthand. Tap any underlined term for its meaning, or open the plain-English version under each note.</p></div></header>
      <div class="desk">${window.COMMENTARY.map(c => `<article class="note"><h3>${c.title}</h3><p class="note__t">${link(c.text)}</p><details><summary>Plain-English version</summary><p>${c.read}</p></details></article>`).join('')}</div>
      <section class="glossary"><div class="glossary__top"><h3>Glossary</h3><label class="gsearch"><span class="sr">Search the glossary</span><input type="search" placeholder="Search terms, for example vega" id="gq"></label></div><dl id="gl"></dl></section>`;
    const dl = $('#gl'), q = $('#gq');
    const keys = Object.keys(window.GLOSS).sort((a, b) => a.localeCompare(b));
    const draw = () => { const s = q.value.trim().toLowerCase(); dl.innerHTML = keys.filter(k => !s || k.includes(s) || window.GLOSS[k].toLowerCase().includes(s)).map(k => `<div><dt>${k}</dt><dd>${window.GLOSS[k]}</dd></div>`).join('') || '<p>No matching term.</p>'; };
    q.addEventListener('input', draw); draw();
  }

  /* ======================================================================
     Module definitions
     ====================================================================== */
  /* ======================================================================
     Module 9: the hedged Bermudan, delivered position under rate and vol moves
     ====================================================================== */
  const sgnBp = v => (v > 0 ? '+' : v < 0 ? MINUS : '') + Math.abs(v).toFixed(0) + ' bp';
  function heatTable(r) {
    const mx = Math.max(1, ...r.heat.flat().map(Math.abs));
    const cell = (v, on) => { const a = Math.min(1, Math.abs(v) / mx) * 0.55; const c = v >= 0 ? `rgb(60 140 80 / ${a})` : `rgb(190 60 40 / ${a})`; return `<td style="background:${c}"${on ? ' class="is-here"' : ''}>${usdK(v)}</td>`; };
    const rows = r.hv.slice().reverse().map((v, jj) => { const j = r.hv.length - 1 - jj; return `<tr><th>Vols ${sgnBp(v)}</th>${r.hr.map((x, i) => cell(r.heat[j][i], x === r.p.sr && v === r.p.sv)).join('')}</tr>`; }).join('');
    return `<div class="tbl"><table class="heat"><thead><tr><th>Net P&amp;L</th>${r.hr.map(x => `<th>Rates ${sgnBp(x)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div><p class="boe__n">Full revaluation of the Bermudan (recalibrated in every cell), the European hedge and the delta swap, all with tilt ${r.p.st} bp a year. The outlined cell is the scenario on the sliders when it sits on the grid.</p>`;
  }
  function m9render(r, ctx) {
    const p = r.p, b = ctx.baseRes;
    const hedgeName = p.hedge === 'strip' ? 'the strip of nine co-terminal Europeans' : `${r.hOne.toFixed(3)} × the ${expName(r.dates[r.iOne])} European`;
    const pr = r.prof;
    C.line(ctx.figs.dprof, {
      series: [{ pts: pr.map(x => [x.r, x.bVega]), color: 'var(--c1)', label: 'Bermudan vega (long)', width: 2.6 },
        { pts: pr.map(x => [x.r, -x.hVega]), color: 'var(--c2)', dash: '6 4', label: 'Vega of the European hedge (sold)' },
        { pts: pr.map(x => [x.r, x.bVega + x.hVega]), color: 'var(--c4)', label: 'Net vega', width: 2.2 }],
      dots: [{ x: p.sr, y: r.at.bVega + r.at.hVega }], xmin: -100, xmax: 100, xfmt: sgnBp, yfmt: usdK, xlabel: 'Parallel rate shift', ylabel: '$ per bp of vol', h: 260, yzero: true
    });
    C.line(ctx.figs.dlt, {
      series: [{ pts: pr.map(x => [x.r, x.bDelta + x.hDelta + x.sDelta]), color: 'var(--c1)', label: 'Net delta, $ per bp', width: 2.6 },
        { pts: pr.map(x => [x.r, x.bVega + x.hVega]), color: 'var(--c4)', dash: '6 4', label: 'Net vega, $ per bp of vol' }],
      dots: [{ x: p.sr, y: r.at.bDelta + r.at.hDelta + r.at.sDelta }], xmin: -100, xmax: 100, xfmt: sgnBp, yfmt: usdK, xlabel: 'Parallel rate shift', h: 260, yzero: true
    });
    const vp = r.vprof;
    C.line(ctx.figs.vprof, {
      series: [{ pts: vp.map(x => [x.v, x.bVega + x.hVega]), color: 'var(--c4)', label: 'Net vega (dVega/dVol is the slope)', width: 2.4 },
        { pts: vp.map(x => [x.v, x.bDelta + x.hDelta + x.sDelta]), color: 'var(--c1)', dash: '6 4', label: 'Net delta (dDelta/dVol is the slope)' }],
      dots: [{ x: p.sv, y: r.at.bVega + r.at.hVega }], xmin: -30, xmax: 30, xfmt: sgnBp, yfmt: usdK, xlabel: `Parallel vol shift (rates held at ${sgnBp(p.sr)})`, h: 240, yzero: true
    });
    ctx.figs.heat.innerHTML = heatTable(r);
    const ex = r.ex, row = (k, lab, f) => `<tr><td>${lab}</td><td>${f}</td><td>${usd(ex[k])}</td></tr>`;
    ctx.figs.expl.innerHTML = `<div class="tbl"><table><thead><tr><th>Term</th><th>Today's net Greek × move</th><th>P&amp;L</th></tr></thead><tbody>
      ${row('delta', 'Delta', `${num(r.nG.delta, 1)} $/bp × ${sgnBp(p.sr)}`)}${row('gamma', 'Gamma', `½ × ${num(r.nG.gamma, 2)} $/bp² × (${p.sr})²`)}
      ${row('vega', 'Vega', `${num(r.nG.vega, 0)} $/bp × ${sgnBp(p.sv)}`)}${row('volga', 'Volga (dVega/dVol)', `½ × ${num(r.nG.volga, 1)} × (${p.sv})²`)}
      ${row('vanna', 'Vanna (dVega/dRates)', `${num(r.nG.vanna, 2)} × ${p.sr} × ${p.sv}`)}${row('tilt', 'Vol-curve tilt', `${usd(r.nG.tilt)} per bp a year × ${p.st}`)}
      <tr class="tot"><td>Sum of the explain</td><td></td><td>${usd(ex.sum)}</td></tr><tr class="tot"><td>Actual (full revaluation)</td><td>Bermudan ${usdK(r.pB)} · hedge ${usdK(r.pH)} · swap ${usdK(r.pS)}</td><td>${usd(r.actual)}</td></tr>
      <tr><td>Unexplained</td><td>third and higher order: the change in gamma and vanna along the way</td><td>${usd(ex.un)}</td></tr></tbody></table></div>`;
    const nvL = pr[0].bVega + pr[0].hVega, nvH = pr[pr.length - 1].bVega + pr[pr.length - 1].hVega, nv0 = r.g0.bVega + r.g0.hVega;
    const kp = [kpi('Bermudan value', usdK(r.V0), `${p.type === 'rec' ? 'receiver' : 'payer'} 10nc${p.lock}, $100m`), kpi('Hedge', p.hedge === 'strip' ? 'Strip of 9' : r.hOne.toFixed(3) + ' × ' + expName(r.dates[r.iOne]), `plus ${r.hSw > 0 ? 'pay' : 'receive'} $${Math.abs(r.hSw * 100).toFixed(1)}m 10-year swap`),
      kpi('Net P&L in this scenario', usdK(r.actual), `rates ${sgnBp(p.sr)}, vols ${sgnBp(p.sv)}, tilt ${p.st}`), kpi('Net delta here', usd(r.at.bDelta + r.at.hDelta + r.at.sDelta), 'per bp; zero at inception'),
      kpi('Net vega here', usd(r.at.bVega + r.at.hVega), `per bp of vol; ${usd(nv0)} at inception`), kpi(T('vanna', 'Net vanna'), num(r.nG.vanna, 2), '$ vega per bp of rates')].join('');
    let tr = `<p><b>The position.</b> Long a ${p.type === 'rec' ? 'receiver' : 'payer'} Bermudan, short ${hedgeName}, sized so that today the book has no vega, plus a 10-year swap that takes out today's delta. At inception every first-order risk is zero. Everything you see on the charts is what the hedge does not carry with it as the market moves.</p>`;
    tr += `<p><b>dVega/dRates.</b> As rates move ${sgnBp(-100)} the net vega goes to ${usd(nvL)}; at ${sgnBp(100)} it is ${usd(nvH)}. ${p.hedge === 'strip' ? 'The strip moves with the Bermudan expiry by expiry, so the residual stays small: what is left is the switch, which no static set of Europeans replicates.' : 'A single European is struck at one expiry only. When rates move, the Bermudan\u2019s vega migrates to other expiries (to the front when it goes in the money, to the back when it goes out of the money) while the hedge\u2019s vega stays where it is, so the book is no longer vega-flat and must be re-hedged.'}</p>`;
    tr += `<p><b>What the desk does.</b> Re-hedge the vega after large rate moves (the vanna term), watch the tilt line (a single European hedge leaves ${usd(r.nG.tilt)} per bp a year of term-structure risk), and run this grid every night: ${T('scenario grid')} limits are set on exactly this table because the Taylor explain stops working beyond about 50 bp.</p>`;
    const g2 = 0.5 * r.nG.gamma * p.sr * p.sr, vn = r.nG.vanna * p.sr * p.sv;
    const bo = `<table class="boe"><thead><tr><th>Quantity</th><th>Mental maths</th><th>Rule</th><th>Exact</th></tr></thead><tbody>
      <tr><td>One-European hedge ratio</td><td>Bermudan vega ÷ 3y7y vega; the book quotes 1.405 for the house 10nc1 payer</td><td>1.405×</td><td>${r.hOne.toFixed(3)}×</td></tr>
      <tr><td>Strip weights</td><td>sum to about 2 (Rule 7)</td><td>≈ 2</td><td>${r.w.reduce((a, x) => a + x, 0).toFixed(2)}</td></tr>
      <tr><td>Small-move P&L</td><td>½ × net gamma × move² + vanna × δr × δσ (Rule 18)</td><td>${usd(g2 + vn)}</td><td>${usd(r.actual - (r.ex.vega + r.ex.volga + r.ex.tilt))} after vega terms</td></tr>
      <tr><td>Vega after the move</td><td>today's net vega + vanna × δr</td><td>${usd(nv0 + r.nG.vanna * p.sr)}</td><td>${usd(r.at.bVega + r.at.hVega)}</td></tr></tbody></table>
      <p class="boe__n">Rule 18: for moves under about 50 bp the second-order terms explain the hedged book; beyond that use the full-revaluation grid. Try rates ${sgnBp(-25)} against ${sgnBp(-100)} and watch the unexplained line grow.</p>`;
    return { kpis: kp, trader: tr, boe: bo };
  }

  /* ======================================================================
     Module 10: the exercise date, pin risk and theta
     ====================================================================== */
  const GQ = (() => { const n = 1201, xs = [], ws = []; for (let i = 0; i < n; i++) { const z = -6 + 12 * i / (n - 1); xs.push(z); ws.push(npdf(z) * 12 / (n - 1) * (i === 0 || i === n - 1 ? 0.5 : 1)); } return { xs, ws }; })();
  function m10compute(p) {
    const s9 = fwdSwap(1, 9), s8 = fwdSwap(2, 8), F0 = s9.F, K = F0 + p.kOff * 1e-4, sig = p.vol * 1e-4;
    const U = f => s9.A * (f - K), Cn = f => E.bach(f, K, sig, s8.A, 1);
    const pay = f => Math.max(U(f), Cn(f), 0);
    const V = (f, days) => { if (days <= 0) return pay(f); const sd = sig * Math.sqrt(days / 365); let v = 0; for (let i = 0; i < GQ.xs.length; i++) v += GQ.ws[i] * pay(f + sd * GQ.xs[i]); return v; };
    let lo = K - 0.03, hi = K + 0.05; for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2; U(m) > Cn(m) ? hi = m : lo = m; }
    const bnd = (lo + hi) / 2, xs = lin(F0 - 0.015, F0 + 0.015, 121), e = 1e-4;
    const curve = days => xs.map(f => { const vu = V(f + e, days), vd = V(f - e, days), vc = V(f, days); return { f, v: vc * N, d: (vu - vd) / (2 * e) * 1e-4 * N, g: (vu + vd - 2 * vc) / (e * e) * 1e-8 * N }; });
    const now = curve(p.days), m30 = curve(30), at0 = curve(0.25);
    const th = (f, days) => (V(f, Math.max(days - 1, 0)) - V(f, days)) * N;
    const thetas = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(t => { const s = fwdSwap(t, 10 - t), sv = E.volSurf(t, 10 - t) * 1e-4; return { t, th: -s.A * sv * npdf(0) / (2 * Math.sqrt(t)) / 365 * N, be: sv * 1e4 / Math.sqrt(252) }; });
    const pk = now.reduce((a, x) => x.g > a.g ? x : a, now[0]);
    return { p: Object.assign({}, p), F0, K, bnd, now, m30, at0, pk, thB: th(bnd, p.days), thetas, dU: s9.A * 1e-4 * N, dC: E.cnd((bnd - K) / (sig)) * s8.A * 1e-4 * N };
  }
  function m10render(r, ctx) {
    const p = r.p, X = v => v * 100, xf = v => v.toFixed(2) + '%';
    const bl = { x: X(r.bnd) };
    C.line(ctx.figs.del, { series: [{ pts: r.m30.map(q => [X(q.f), q.d]), color: 'var(--ghost)', dash: '5 4', label: '30 days before' }, { pts: r.at0.map(q => [X(q.f), q.d]), color: 'var(--c4)', dash: '2 3', label: 'Six hours before' }, { pts: r.now.map(q => [X(q.f), q.d]), color: 'var(--c1)', width: 2.6, label: `${p.days} days before` }],
      dots: [{ x: X(r.bnd), y: r.now[r.now.findIndex(q => q.f >= r.bnd)].d }], xfmt: xf, yfmt: usdK, xlabel: '1y9y swap rate on the exercise date', ylabel: '$ per bp', h: 250 });
    C.line(ctx.figs.gam, { series: [{ pts: r.m30.map(q => [X(q.f), q.g]), color: 'var(--ghost)', dash: '5 4', label: '30 days before' }, { pts: r.now.map(q => [X(q.f), q.g]), color: 'var(--c1)', width: 2.6, label: `${p.days} days before` }],
      dots: [{ x: X(r.pk.f), y: r.pk.g }], xfmt: xf, yfmt: usd, xlabel: '1y9y swap rate on the exercise date', ylabel: '$ per bp²', h: 250 });
    C.bars(ctx.figs.th, { cats: r.thetas.map(t => t.t + 'y'), groups: [{ vals: r.thetas.map(t => t.th), color: 'var(--c2)', label: 'Daily theta, ATM co-terminal European, $100m' }],
      line: { vals: r.thetas.map(t => t.be), color: 'var(--c4)', label: 'Breakeven daily move, bp (right)', fmt: v => v.toFixed(1) + ' bp' }, yfmt: usd, xlabel: 'Expiry', h: 250 });
    const kp = [kpi('Exercise boundary', xf(X(r.bnd)), `strike ${xf(X(r.K))}; exercise above, hold below`), kpi('Peak gamma', usd(r.pk.g), `at ${xf(X(r.pk.f))}, ${p.days} days out`), kpi('Delta if exercised', usd(r.dU), 'the 9-year swap'), kpi('Delta if held', usd(r.dC), 'the 1y8y European at the boundary'), kpi('Theta at the boundary', usd(r.thB), 'per day, state held')].join('');
    const tr = `<p><b>Why there is pin risk.</b> On the exercise date the holder takes the larger of two things: the 9-year swap (delta ${usdK(r.dU)} per bp) or the right to keep waiting (delta ${usdK(r.dC)}). Where they cross, at ${xf(X(r.bnd))}, delta jumps by ${usdK(r.dU - r.dC)}. Before the date the jump is smoothed over a band about vol × √(days ÷ 365) wide, so gamma concentrates there and grows as the date approaches. Move the days slider to 1 and watch the gamma spike.</p><p><b>What the desk does.</b> In the last week it hedges to the more likely side, reduces size near the boundary, and agrees with the counterparty well in advance how notice will be given. Exercise notices are usually due two business days before the date; the decision uses the rate at the notice time, not at the end of the day.</p>`;
    const bo = `<table class="boe"><thead><tr><th>Quantity</th><th>Mental maths</th><th>Rule</th><th>Exact</th></tr></thead><tbody>
      <tr><td>Width of the pin band</td><td>vol × √(days ÷ 365)</td><td>${bp(p.vol * Math.sqrt(p.days / 365), 1)}</td><td>half-height width of the gamma curve</td></tr>
      <tr><td>Peak gamma</td><td>delta jump × φ(0) ÷ band width</td><td>${usd((r.dU - r.dC) * 0.4 / (p.vol * Math.sqrt(p.days / 365)))}</td><td>${usd(r.pk.g)}</td></tr>
      <tr><td>Breakeven daily move</td><td>vol ÷ 16 (Rule 3)</td><td>${bp(p.vol / 16, 2)}</td><td>${bp(p.vol / Math.sqrt(252), 2)}</td></tr></tbody></table>`;
    return { kpis: kp, trader: tr, boe: bo };
  }

  const bpF = v => (v > 0 ? '+' : v < 0 ? MINUS : '') + Math.abs(v).toFixed(0) + ' bp';
  const DEFS = {
    'm-greeks': () => build({ id: 'm-greeks', num: 'Module 1', title: 'European swaption Greeks',
      lede: `<p>The building block for everything else. Value, ${T('delta')}, ${T('gamma')}, ${T('vega')}, ${T('theta')}, ${T('vanna')} and ${T('dvega/dvol', 'dVega/dVol')} of a swaption under the normal (Bachelier) model, on the house curve. Move the forward with the strike fixed to watch an option go in and out of the money.</p>`,
      params: [
        { k: 'kind', label: 'Option', v: 'pay', opts: [['pay', 'Payer'], ['rec', 'Receiver'], ['straddle', 'Straddle']] },
        { k: 'n', label: 'Swap tenor', v: '10', opts: [['2', '2 years'], ['5', '5 years'], ['10', '10 years'], ['30', '30 years']] },
        { k: 'gk', label: 'Greek to plot', v: 'g', opts: Object.entries(GREEKS).map(([k, v]) => [k, v[0]]) },
        { k: 'fs', label: 'Forward move', short: 'forward move', min: -150, max: 150, step: 5, v: 0, fmt: bpF, sweep: true, help: 'Rates move, strike stays put.' },
        { k: 'k', label: 'Strike vs today\u2019s forward', short: 'strike', min: -200, max: 200, step: 5, v: 0, fmt: bpF, sweep: true },
        { k: 'vol', label: 'Normal vol', short: 'vol', min: 40, max: 160, step: 1, v: 92, fmt: v => v.toFixed(0) + ' bp', sweep: true },
        { k: 'T', label: 'Expiry', short: 'expiry', min: 0.1, max: 10, step: 0.1, v: 1, fmt: v => v.toFixed(1) + 'y', sweep: true }],
      figs: [{ id: 'val', title: 'Value against the forward rate', note: 'Dot is where you are; dashed line is the baseline' }, { id: 'greek', title: 'Selected Greek against the forward rate', note: 'Pick the Greek in the inputs panel' }],
      compute: m1compute, render: m1render, sweepDefault: 'fs',
      trace: [{ label: 'Delta, $ per bp', get: r => r.g.d * 1e-4 * N, fmt: usdK }, { label: 'Gamma', get: r => r.g.g * 1e-8 * N, fmt: usd }, { label: 'Vega, $ per bp', get: r => r.g.vega * 1e-4 * N, fmt: usdK },
        { label: 'Theta, $ per day', get: r => r.g.th / 365 * N, fmt: usd }, { label: 'Vanna', get: r => r.g.vanna * 1e-8 * N, fmt: usd, zero: true }, { label: 'dVega/dVol', get: r => r.g.volga * 1e-8 * N, fmt: usd }, { label: 'Premium', get: r => r.g.v * N, fmt: usdK }] }),
    'm-smile': () => build({ id: 'm-smile', num: 'Module 2', title: 'Smile, skew and the right delta',
      lede: `<p>The ${T('sabr')} model on 1y10y. See how alpha, rho and nu shape the smile, what the ${T('risk reversal')} and ${T('butterfly')} measure, and why the hedge ratio changes once you allow vol to move with rates.</p>`,
      params: [
        { k: 'a', label: 'Alpha (vol level)', short: 'alpha', min: 40, max: 160, step: 0.5, v: 91.5, fmt: v => v.toFixed(1) + ' bp', sweep: true },
        { k: 'rho', label: 'Rho (skew)', short: 'rho', min: -0.9, max: 0.9, step: 0.01, v: -0.15, fmt: v => v.toFixed(2), sweep: true },
        { k: 'nu', label: 'Nu (vol of vol)', short: 'nu', min: 0, max: 1.2, step: 0.01, v: 0.3, fmt: v => v.toFixed(2), sweep: true },
        { k: 'T', label: 'Expiry', short: 'expiry', min: 0.25, max: 10, step: 0.25, v: 1, fmt: v => v.toFixed(2) + 'y', sweep: true },
        { k: 'fs', label: 'Forward move', short: 'forward move', min: -100, max: 100, step: 5, v: 0, fmt: bpF, sweep: true }],
      figs: [{ id: 'smile', title: 'Normal vol by strike', note: 'Dashed line is the baseline smile' }, { id: 'delta', title: 'Payer delta by strike: three definitions' }],
      compute: m2compute, render: m2render, sweepDefault: 'rho',
      trace: [{ label: 'Risk reversal, bp', get: r => r.rr, fmt: v => v.toFixed(1), zero: true }, { label: 'Butterfly, bp', get: r => r.fly, fmt: v => v.toFixed(2) }, { label: 'ATM vol, bp', get: r => r.atm, fmt: v => v.toFixed(1) }, { label: 'ATM Bartlett minus plain delta', get: r => (r.dl[40].bart - r.dl[40].sabr) * 100, fmt: v => v.toFixed(2) + '%', zero: true }] }),
    'm-berm': () => build({ id: 'm-berm', num: 'Module 3', title: 'Bermudan swaption: price, vega map and hedge',
      lede: `<p>A 10-year ${T('bermudan')} on $100m, exercisable annually, in the one-factor ${T('lgm', 'Linear Gauss-Markov (LGM)')} model calibrated to the ${T('co-terminal')} Europeans on the December 2026 house surface. Every bump is a full ${T('recalibration')}, exactly as a risk system does it. Calculations take about a second.</p>`,
      params: [
        { k: 'type', label: 'Bermudan', v: 'pay', opts: [['pay', 'Payer (right to pay fixed)'], ['rec', 'Receiver (right to receive fixed)']] },
        { k: 'lock', label: 'First exercise', short: 'lockout', min: 1, max: 5, step: 1, v: 1, fmt: v => 'year ' + v, sweep: true, frames: 5 },
        { k: 'kOff', label: 'Strike vs ATM', short: 'strike', min: -150, max: 150, step: 25, v: 0, fmt: bpF, sweep: true, frames: 13 },
        { k: 'vs', label: 'Vol level shift', short: 'vol shift', min: -40, max: 40, step: 5, v: 0, fmt: bpF, sweep: true, frames: 17, help: 'All co-terminal vols move together.' },
        { k: 'tilt', label: 'Vol term-structure tilt', short: 'tilt', min: -4, max: 4, step: 1, v: 0, fmt: v => (v > 0 ? '+' : v < 0 ? MINUS : '') + Math.abs(v) + ' bp a year', sweep: true, frames: 9, help: 'Short expiries move one way, long the other, pivot at 5 years.' },
        { k: 'mr', label: 'Mean reversion', short: 'mean reversion', min: -2, max: 8, step: 0.25, v: 2.25, fmt: v => v.toFixed(2) + '%', sweep: true, frames: 11 },
        { k: 'par', label: 'Parallel rate shift', short: 'rates', min: -100, max: 100, step: 10, v: 0, fmt: bpF, sweep: true, frames: 11 },
        { k: 'tw', label: 'Curve twist', short: 'twist', min: -50, max: 50, step: 5, v: 0, fmt: bpF, sweep: true, frames: 11, help: 'Long rates up, short rates down for positive values.' }],
      figs: [{ id: 'vega', title: 'Vega map: where the Bermudan\u2019s vol risk sits', note: 'Outline bars are the baseline' }, { id: 'euro', title: 'Bermudan against each European it could become' },
        { id: 'ex', title: 'When the holder exercises, and at what rate' }, { id: 'volga', title: 'dVega/dVol: vega as vol moves, Bermudan against its hedge' },
        { id: 'hedge', title: 'The hedge ticket', note: 'Sell these Europeans and trade this swap to be flat today', wide: true, after: true }],
      async: 'berm', render: m3render, sweepDefault: 'mr',
      trace: [{ label: 'Bermudan and best European', get: r => r.V0, get2: r => r.maxE, label2: 'Best European', fmt: usdK }, { label: 'Switch value', get: r => r.sw, fmt: usdK }, { label: 'Total vega', get: r => r.vegaTot, fmt: usdK },
        { label: 'dVega/dVol', get: r => r.dVdV, get2: r => r.stripVolga, label2: 'European hedge', fmt: usd, zero: true }, { label: 'Mean-reversion risk', get: r => r.mrUp, fmt: usdK, zero: true },
        { label: 'Delta, $ per bp', get: r => r.delta, get2: r => r.stripDelta, label2: 'European strip', fmt: usdK, zero: true }, { label: 'Gamma', get: r => r.gamma, fmt: usd }, { label: 'Probability never exercised', get: r => r.never * 100, fmt: v => v.toFixed(0) + '%' },
        { label: 'First-date exercise probability', get: r => r.probs[0] * 100, fmt: v => v.toFixed(0) + '%' }] }),
    'm-switch': () => build({ id: 'm-switch', num: 'Module 4', title: 'The switch option and correlation',
      lede: `<p>Strip a Bermudan down to two exercise dates: in one year, exercise the 1y9y payer or keep a later co-terminal. The extra value of that choice is the ${T('switch option')}. It lives on the ${T('correlation')} between the two rates.</p>`,
      params: [
        { k: 'rho', label: 'Correlation', short: 'correlation', min: 0.3, max: 1, step: 0.01, v: 0.9, fmt: v => v.toFixed(2), sweep: true },
        { k: 't2', label: 'Second exercise', short: 'second date', min: 2, max: 5, step: 1, v: 3, fmt: v => 'year ' + v, sweep: true, frames: 4 },
        { k: 's1', label: '1y9y normal vol', short: '1y9y vol', min: 50, max: 140, step: 1, v: Math.round(E.volSurf(1, 9)), fmt: v => v + ' bp', sweep: true },
        { k: 's2', label: 'Second co-terminal vol', short: 'second vol', min: 50, max: 140, step: 1, v: Math.round(E.volSurf(3, 7)), fmt: v => v + ' bp', sweep: true },
        { k: 'k', label: 'Strike vs 1y9y forward', short: 'strike', min: -100, max: 100, step: 5, v: 0, fmt: bpF, sweep: true }],
      figs: [{ id: 'rho', title: 'Switch value against correlation' }, { id: 'map', title: 'Decision in one year', note: 'Black dot is today\u2019s forwards' }],
      compute: m4compute, render: m4render, sweepDefault: 'rho',
      trace: [{ label: 'Switch value', get: r => r.sw * N, fmt: usdK }, { label: 'Two-date Bermudan', get: r => r.B * N, get2: r => Math.max(r.E1, r.E2) * N, label2: 'Best European', fmt: usdK }, { label: 'Correlation risk per 0.01', get: r => r.dRho * N, fmt: usd, zero: true }] }),
    'm-notes': () => build({ id: 'm-notes', num: 'Module 5', title: 'Callable structured notes',
      lede: `<p>Five common payoffs: ${T('callable')} fixed-rate, ${T('cms floater', 'CMS floater')}, ${T('inverse floater')}, ${T('range accrual')} and ${T('steepener')}. Each is priced by backward induction in the same calibrated model, with the issuer calling whenever the note is worth more than par. Notional $100m, 10-year final.</p>`,
      params: [
        { k: 'prod', label: 'Payoff', v: 'fixed', opts: Object.entries(PRODS) },
        { k: 'fc', label: 'Fixed coupon', short: 'coupon', min: 3, max: 7, step: 0.05, v: 4.75, fmt: v => v.toFixed(2) + '%', sweep: true, show: p => p.prod === 'fixed' },
        { k: 'cl', label: 'CMS leverage', short: 'leverage', min: 0.5, max: 2, step: 0.05, v: 1, fmt: v => v.toFixed(2) + '×', sweep: true, show: p => p.prod === 'cmsfl' },
        { k: 'cs', label: 'Spread over CMS', short: 'spread', min: -100, max: 100, step: 5, v: 0, fmt: bpF, sweep: true, show: p => p.prod === 'cmsfl' },
        { k: 'cc', label: 'Coupon cap', short: 'cap', min: 4, max: 12, step: 0.25, v: 7, fmt: v => v.toFixed(2) + '%', sweep: true, show: p => p.prod === 'cmsfl' },
        { k: 'ifx', label: 'Fixed part', short: 'fixed part', min: 6, max: 14, step: 0.25, v: 10, fmt: v => v.toFixed(2) + '%', sweep: true, show: p => p.prod === 'inv' },
        { k: 'il', label: 'Leverage on 1-year rate', short: 'leverage', min: 0.5, max: 2.5, step: 0.05, v: 1.25, fmt: v => v.toFixed(2) + '×', sweep: true, show: p => p.prod === 'inv' },
        { k: 'ic', label: 'Coupon cap', short: 'cap', min: 4, max: 14, step: 0.25, v: 8, fmt: v => v.toFixed(2) + '%', sweep: true, show: p => p.prod === 'inv' },
        { k: 'rc', label: 'Range coupon', short: 'coupon', min: 3, max: 9, step: 0.1, v: 5.5, fmt: v => v.toFixed(1) + '%', sweep: true, show: p => p.prod === 'ra' },
        { k: 'rl', label: 'Range lower edge', short: 'lower', min: 0, max: 4, step: 0.25, v: 2, fmt: v => v.toFixed(2) + '%', sweep: true, show: p => p.prod === 'ra' },
        { k: 'rh', label: 'Range upper edge', short: 'upper', min: 4, max: 8, step: 0.25, v: 5, fmt: v => v.toFixed(2) + '%', sweep: true, show: p => p.prod === 'ra' },
        { k: 'sl', label: 'Leverage on 10s2s', short: 'leverage', min: 1, max: 10, step: 0.5, v: 5, fmt: v => v.toFixed(1) + '×', sweep: true, show: p => p.prod === 'spread' },
        { k: 'ss', label: 'Spread added', short: 'spread', min: -100, max: 100, step: 5, v: 0, fmt: bpF, sweep: true, show: p => p.prod === 'spread' },
        { k: 'sc', label: 'Coupon cap', short: 'cap', min: 4, max: 12, step: 0.25, v: 8, fmt: v => v.toFixed(2) + '%', sweep: true, show: p => p.prod === 'spread' },
        { k: 'lock', label: 'First call', short: 'first call', min: 1, max: 5, step: 1, v: 1, fmt: v => 'year ' + v, sweep: true, frames: 5 },
        { k: 'vs', label: 'Vol level shift', short: 'vol shift', min: -40, max: 40, step: 5, v: 0, fmt: bpF, sweep: true, frames: 9 },
        { k: 'mr', label: 'Mean reversion', short: 'mean reversion', min: -2, max: 8, step: 0.25, v: 2.25, fmt: v => v.toFixed(2) + '%', sweep: true, frames: 11 },
        { k: 'par', label: 'Parallel rate shift', short: 'rates', min: -100, max: 100, step: 10, v: 0, fmt: bpF, sweep: true, frames: 11 }],
      figs: [{ id: 'pay', title: 'Coupon formula', note: 'Line marks the forward level of the index' }, { id: 'call', title: 'Call probabilities and the forward coupon path' }],
      async: 'note', toWorker: m5toWorker, render: m5render, sweepDefault: 'par',
      trace: [{ label: 'Callable and non-call price', get: r => r.CL / 1e6, get2: r => r.NC / 1e6, label2: 'Non-call', fmt: v => v.toFixed(2) }, { label: 'Issuer\u2019s call option', get: r => r.opt, fmt: usdK }, { label: 'Expected life, years', get: r => r.life, fmt: v => v.toFixed(1) },
        { label: 'Investor vega', get: r => r.vegaCL, get2: r => r.vegaNC, label2: 'Non-call', fmt: usdK, zero: true }, { label: 'Investor DV01', get: r => r.dCL, get2: r => r.dNC, label2: 'Non-call', fmt: usdK, zero: true }, { label: 'Gamma', get: r => r.gCL, get2: r => r.gNC, label2: 'Non-call', fmt: usd, zero: true }] }),
    'm-spread': () => build({ id: 'm-spread', num: 'Module 6', title: 'Yield-curve spread options',
      lede: `<p>Options on 10-year minus 2-year CMS (${T('cms spread option', '10s2s')}): the engine inside steepener notes and curve caps. Under the normal model the spread is normal with vol √(σ₁₀² + σ₂² − 2ρσ₁₀σ₂), so correlation is the main risk.</p>`,
      params: [
        { k: 'kind', label: 'Option', v: 'cap', opts: [['cap', 'Call on the spread (steepener)'], ['floor', 'Put on the spread (flattener)'], ['dig', 'Digital above strike']] },
        { k: 'rho', label: 'Correlation 10y and 2y', short: 'correlation', min: 0, max: 0.99, step: 0.01, v: 0.85, fmt: v => v.toFixed(2), sweep: true },
        { k: 'K', label: 'Strike on 10s2s', short: 'strike', min: -100, max: 200, step: 5, v: 0, fmt: v => v.toFixed(0) + ' bp', sweep: true },
        { k: 'T', label: 'Expiry', short: 'expiry', min: 0.5, max: 10, step: 0.5, v: 2, fmt: v => v.toFixed(1) + 'y', sweep: true },
        { k: 's10', label: '10-year normal vol', short: '10y vol', min: 40, max: 140, step: 1, v: Math.round(E.volSurf(2, 10)), fmt: v => v + ' bp', sweep: true },
        { k: 's2', label: '2-year normal vol', short: '2y vol', min: 40, max: 140, step: 1, v: Math.round(E.volSurf(2, 2)), fmt: v => v + ' bp', sweep: true }],
      figs: [{ id: 'corr', title: 'Value against correlation' }, { id: 'strike', title: 'Value against strike' }],
      compute: m6compute, render: m6render, sweepDefault: 'rho',
      trace: [{ label: 'Option value', get: r => r.V * (r.p.kind === 'dig' ? 1e6 : N), fmt: usdK }, { label: 'Spread vol, bp', get: r => r.sp, fmt: v => v.toFixed(1) }, { label: 'Correlation risk per 0.01', get: r => r.corr * (r.p.kind === 'dig' ? 1e6 : N), fmt: usd, zero: true },
        { label: 'Vega to 10-year vol', get: r => r.v10 * (r.p.kind === 'dig' ? 1e6 : N), get2: r => r.v2 * (r.p.kind === 'dig' ? 1e6 : N), label2: 'Vega to 2-year vol', fmt: usd, zero: true }] }),
    'm-hedge': () => build({ id: 'm-hedge', num: 'Module 7', title: 'Hedging a long straddle: P&L explain',
      lede: `<p>Buy a 1y10y straddle, delta-hedge it, and watch each day's ${T('p&l explain')}. Choose ${T('realised vol')} against ${T('implied vol')}, how often you re-hedge, and whether implied vol is re-marked.</p>`,
      params: [
        { k: 'freq', label: 'Re-hedge', v: 'd', opts: [['d', 'Every day'], ['w', 'Every week'], ['m', 'Every month']] },
        { k: 'rv', label: 'Realised vol', short: 'realised', min: 40, max: 160, step: 1, v: 100, fmt: v => v + ' bp', sweep: true },
        { k: 'iv', label: 'Implied vol paid', short: 'implied', min: 40, max: 160, step: 1, v: 92, fmt: v => v + ' bp', sweep: true },
        { k: 'ivm', label: 'Implied vol re-mark by the end', short: 're-mark', min: -20, max: 20, step: 1, v: 0, fmt: bpF, sweep: true },
        { k: 'days', label: 'Holding period', short: 'days', min: 21, max: 240, step: 1, v: 63, fmt: v => v + ' days', sweep: true },
        { k: 'seed', label: 'Path (random seed)', short: 'seed', min: 1, max: 60, step: 1, v: 7, fmt: v => '#' + v, sweep: true, frames: 30 }],
      figs: [{ id: 'path', title: 'The forward rate path' }, { id: 'pnl', title: 'Cumulative P&L and its explain' }],
      compute: m7compute, render: m7render, sweepDefault: 'rv',
      trace: [{ label: 'Total P&L', get: r => r.tot, get2: r => r.expd, label2: 'Expected from realised versus implied', fmt: usdK, zero: true }, { label: 'Gamma plus theta', get: r => r.sg + r.st, fmt: usdK, zero: true }, { label: 'Delta between re-hedges', get: r => r.sd, fmt: usdK, zero: true }] }),
    'm-hbm': () => build({ id: 'm-hbm', num: 'Module 9', title: 'The hedged Bermudan: what you actually hold after rates and vols move',
      lede: `<p>Buy the house 10-year ${T('bermudan')}, sell Europeans against it so that today it has no ${T('vega')}, and flatten delta with a 10-year swap. Then move rates, the vol level and the vol term structure one at a time and watch the delivered position: the ${T('vanna', 'dVega/dRates')} profile, the net delta, the full-revaluation P&amp;L grid and a P&amp;L explain against the exact number. The first calculation takes a few seconds; after that most moves reuse cached revaluations.</p>`,
      params: [
        { k: 'type', label: 'Bermudan', v: 'pay', opts: [['pay', 'Payer (right to pay fixed)'], ['rec', 'Receiver (right to receive fixed)']] },
        { k: 'hedge', label: 'Vega hedge', v: 'one', opts: [['one', 'One European (3y7y, vega-matched)'], ['strip', 'Strip of all nine co-terminals']] },
        { k: 'lock', label: 'First exercise', v: '1', opts: [['1', 'Year 1 (10nc1)'], ['2', 'Year 2 (10nc2)'], ['3', 'Year 3 (10nc3)']] },
        { k: 'mr', label: 'Mean reversion', v: '2.25', opts: [['0', '0%'], ['2.25', '2.25% (house)'], ['5', '5%']] },
        { k: 'sr', label: 'Rate shift', short: 'rates', min: -100, max: 100, step: 25, v: 0, fmt: sgnBp, sweep: true, frames: 9, help: 'Parallel; negative is a rally.' },
        { k: 'sv', label: 'Vol level shift', short: 'vols', min: -30, max: 30, step: 10, v: 0, fmt: sgnBp, sweep: true, frames: 7 },
        { k: 'st', label: 'Vol term-structure tilt', short: 'tilt', min: -3, max: 3, step: 1, v: 0, fmt: v => (v > 0 ? '+' : v < 0 ? MINUS : '') + Math.abs(v) + ' bp a year', sweep: true, frames: 7, help: 'Expiries after 5 years up, before 5 years down, for positive values.' }],
      figs: [{ id: 'dprof', title: 'dVega/dRates: vega of the Bermudan, the hedge and the book as rates move' }, { id: 'dlt', title: 'The delivered position: net delta and net vega as rates move' },
        { id: 'vprof', title: 'dVega/dVol and dDelta/dVol at the chosen rate level' }, { id: 'expl', title: 'P&L explain at the chosen scenario' },
        { id: 'heat', title: 'Scenario grid: net P&L of the hedged book', note: 'Rates across, vol level down', wide: true }],
      async: 'hbm', toWorker: p => Object.assign({}, p, { lock: +p.lock, mr: +p.mr }), render: m9render, sweepDefault: 'sr',
      trace: [{ label: 'Net P&L', get: r => r.actual, fmt: usdK, zero: true }, { label: 'Net vega', get: r => r.at.bVega + r.at.hVega, fmt: usd, zero: true },
        { label: 'Net delta', get: r => r.at.bDelta + r.at.hDelta + r.at.sDelta, fmt: usd, zero: true }, { label: 'Unexplained P&L', get: r => r.ex.un, fmt: usd, zero: true }] }),
    'm-pin': () => build({ id: 'm-pin', num: 'Module 10', title: 'The exercise date: pin risk, gamma and theta',
      lede: `<p>The first exercise date of the house 10nc1 payer. On the day the holder takes the larger of the 9-year swap and the right to wait; the delta jumps where they cross. Move the days to the date, the strike and the vol and watch delta steepen, gamma spike and theta build.</p>`,
      params: [
        { k: 'days', label: 'Days to the exercise date', short: 'days', min: 1, max: 90, step: 1, v: 20, fmt: v => v + (v === 1 ? ' day' : ' days'), sweep: true, frames: 30 },
        { k: 'kOff', label: 'Strike vs 1y9y forward', short: 'strike', min: -50, max: 50, step: 5, v: 0, fmt: bpF, sweep: true },
        { k: 'vol', label: 'Normal vol', short: 'vol', min: 50, max: 140, step: 1, v: 92, fmt: v => v + ' bp', sweep: true }],
      figs: [{ id: 'del', title: 'Delta through the exercise boundary' }, { id: 'gam', title: 'Gamma: where the pin risk sits' }, { id: 'th', title: 'Theta and breakeven of each co-terminal European', wide: true }],
      eqs: true, compute: m10compute, render: m10render, sweepDefault: 'days',
      trace: [{ label: 'Peak gamma', get: r => r.pk.g, fmt: usd }, { label: 'Exercise boundary, %', get: r => r.bnd * 100, fmt: v => v.toFixed(3) + '%' }, { label: 'Theta at the boundary', get: r => r.thB, fmt: usd, zero: true }] }),
    'm-boe': () => build({ id: 'm-boe', num: 'Module 8', title: 'Back-of-the-envelope maths for common payoffs',
      lede: `<p>Every back-of-the-envelope rule from Chapter VI · 10, each checked against the exact number, with the Bermudan rules priced live in the model. Change the inputs to see where the rules hold and where they start to break.</p>`,
      params: [
        { k: 'vol', label: 'Normal vol', short: 'vol', min: 40, max: 160, step: 1, v: 92, fmt: v => v + ' bp' },
        { k: 'T', label: 'Expiry', short: 'expiry', min: 0.25, max: 10, step: 0.25, v: 1, fmt: v => v.toFixed(2) + 'y' },
        { k: 'n', label: 'Swap tenor', short: 'tenor', min: 1, max: 30, step: 1, v: 10, fmt: v => v + 'y' },
        { k: 'capT', label: 'Cap maturity', short: 'cap', min: 1, max: 10, step: 1, v: 5, fmt: v => v + 'y' }],
      figs: [{ id: 'cards', title: 'Rule against exact', wide: true }],
      compute: m8compute, render: m8render, trace: [] })
  };

  /* ---------- tabs ---------- */
  const started = {};
  function show(id) {
    document.querySelectorAll('.mod').forEach(s => { s.hidden = s.id !== id; });
    document.querySelectorAll('.tabs__b').forEach(b => { const on = b.dataset.m === id; b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; });
    if (!started[id]) { started[id] = true; if (id === 'm-desk') renderDesk(); else DEFS[id](); }
    hideTip();
    const ab = document.querySelector(`.tabs__b[data-m="${id}"]`), bar = document.querySelector('.tabs');
    if (ab && bar) bar.scrollLeft = Math.max(0, ab.offsetLeft - (bar.clientWidth - ab.offsetWidth) / 2);
  }
  document.addEventListener('DOMContentLoaded', () => {
    const tabs = document.querySelectorAll('.tabs__b');
    tabs.forEach(b => b.addEventListener('click', () => { show(b.dataset.m); history.replaceState(null, '', '#' + b.dataset.m); }));
    document.querySelector('.tabs').addEventListener('keydown', e => {
      const list = [...tabs], i = list.findIndex(b => b.getAttribute('aria-selected') === 'true');
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const j = (i + (e.key === 'ArrowRight' ? 1 : -1) + list.length) % list.length; list[j].focus(); list[j].click(); }
    });
    const want = location.hash.slice(1);
    show(DEFS[want] || want === 'm-desk' ? want : 'm-berm');
    window.addEventListener('hashchange', () => { const w = location.hash.slice(1); if (DEFS[w] || w === 'm-desk') show(w); });
  });
})();
