'use strict';
/* ---------- maths ---------- */
const SQ2PI = Math.sqrt(2 * Math.PI);
function phi(x) { return Math.exp(-0.5 * x * x) / SQ2PI; }
function N(x) { // Cody-style erf approximation (abs error < 1e-7)
  const t = 1 / (1 + 0.2316419 * Math.abs(x));
  const y = t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  const p = 1 - phi(x) * y; return x >= 0 ? p : 1 - p;
}
function rng(seed) { let s = seed >>> 0 || 1; let spare = null;
  const u = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return (s + 0.5) / 4294967296; };
  return () => { if (spare !== null) { const v = spare; spare = null; return v; }
    const a = u(), b = u(), r = Math.sqrt(-2 * Math.log(a)); spare = r * Math.sin(2 * Math.PI * b); return r * Math.cos(2 * Math.PI * b); }; }
const LN = m => m !== 'bach';
function carry(P) { return P.model === 'b76' || P.model === 'bach' ? 0 : P.r - P.q; }
function fwd(P) { return P.S * Math.exp(carry(P) * P.T); }
function DF(P) { return Math.exp(-P.r * P.T); }
function gbs(cp, S, K, T, r, b, s) { // generalised Black–Scholes
  if (T <= 0) return Math.max(cp * (S - K), 0);
  const sq = s * Math.sqrt(T), d1 = (Math.log(S / K) + (b + 0.5 * s * s) * T) / sq, d2 = d1 - sq;
  return cp * (S * Math.exp((b - r) * T) * N(cp * d1) - K * Math.exp(-r * T) * N(cp * d2)); }
function vanilla(P, cp, K, sig) { const s = sig ?? P.s;
  if (P.model === 'bach') { const sq = s * Math.sqrt(P.T), F = P.S; if (sq <= 0) return P.A * DF(P) * Math.max(cp * (F - K), 0);
    const d = (F - K) / sq; return P.A * DF(P) * (cp * (F - K) * N(cp * d) + sq * phi(d)); }
  return P.A * gbs(cp, P.S, K, P.T, P.r, carry(P), s); }
function d2of(P, K) { const sq = P.s * Math.sqrt(P.T);
  if (P.model === 'bach') return (P.S - K) / sq; return (Math.log(fwd(P) / K) - 0.5 * sq * sq) / sq; }
function digital(P, cp, K) { return P.A * DF(P) * N(cp * d2of(P, K)); }
function touchProb(S, H, T, b, s) { // P(path touches H before T), continuous monitoring, drift b
  if ((H >= S && S >= H) ) return 1; const nu = b - 0.5 * s * s, sq = s * Math.sqrt(T), l = Math.log(H / S), p = Math.pow(H / S, 2 * nu / (s * s));
  if (H > S) return N((-l + nu * T) / sq) + p * N((-l - nu * T) / sq);
  return N((l - nu * T) / sq) + p * N((l + nu * T) / sq); }
function barrier(type, S, K, H, T, r, b, s) { // Reiner–Rubinstein, no rebate
  const down = type[0] === 'd', isIn = type[1] === 'i', cp = type[2] === 'c' ? 1 : -1;
  const van = gbs(cp, S, K, T, r, b, s);
  if ((down && S <= H) || (!down && S >= H)) return isIn ? van : 0;
  const sq = s * Math.sqrt(T), mu = (b - 0.5 * s * s) / (s * s), f = cp, eta = down ? 1 : -1, eb = Math.exp((b - r) * T), er = Math.exp(-r * T);
  const x1 = Math.log(S / K) / sq + (1 + mu) * sq, x2 = Math.log(S / H) / sq + (1 + mu) * sq;
  const y1 = Math.log(H * H / (S * K)) / sq + (1 + mu) * sq, y2 = Math.log(H / S) / sq + (1 + mu) * sq;
  const A = f * S * eb * N(f * x1) - f * K * er * N(f * x1 - f * sq);
  const B = f * S * eb * N(f * x2) - f * K * er * N(f * x2 - f * sq);
  const C = f * S * eb * Math.pow(H / S, 2 * (mu + 1)) * N(eta * y1) - f * K * er * Math.pow(H / S, 2 * mu) * N(eta * y1 - eta * sq);
  const D = f * S * eb * Math.pow(H / S, 2 * (mu + 1)) * N(eta * y2) - f * K * er * Math.pow(H / S, 2 * mu) * N(eta * y2 - eta * sq);
  let inV; const hi = K > H;
  if (down && cp === 1) inV = hi ? C : A - B + D;
  else if (!down && cp === 1) inV = hi ? A : B - C + D;
  else if (down && cp === -1) inV = hi ? B - C + D : A;
  else inV = hi ? A - B + D : C;
  inV = Math.max(0, Math.min(inV, van));
  return isIn ? inV : Math.max(0, van - inV); }
function chooser(S, K, T, t, r, b, s) {
  const d = (Math.log(S / K) + (b + 0.5 * s * s) * T) / (s * Math.sqrt(T)), y = (Math.log(S / K) + b * T + 0.5 * s * s * t) / (s * Math.sqrt(t));
  return S * Math.exp((b - r) * T) * N(d) - K * Math.exp(-r * T) * N(d - s * Math.sqrt(T)) - S * Math.exp((b - r) * T) * N(-y) + K * Math.exp(-r * T) * N(-y + s * Math.sqrt(t)); }
function normApprox(P, cp, K) { // rule: normal approximation with σN = Fσ (lognormal) or ATM Taylor (Bachelier)
  const F = fwd(P), df = P.A * DF(P);
  if (P.model === 'bach') return df * (0.4 * P.s * Math.sqrt(P.T) + 0.5 * cp * (F - K));
  const sq = P.s * Math.sqrt(P.T), z = Math.log(F / K) / sq, sn = F * sq;
  const otm = sn * (phi(z) - Math.abs(z) * N(-Math.abs(z)));
  const itm = (cp * (F - K) > 0) ? cp * (F - K) : 0; return df * (otm + itm); }
/* ---------- Monte Carlo ---------- */
const MCN = 12000;
function paths(P, steps, dt, fn, seed = 7, n = MCN, two = null) { // fn(pathArray[, path2]) -> payoff
  const g = rng(seed), b = carry(P), s = P.s, drift = (b - 0.5 * s * s) * dt, vol = s * Math.sqrt(dt);
  const X = new Float64Array(steps + 1), Y = two ? new Float64Array(steps + 1) : null; let sum = 0, sum2 = 0;
  const s2 = two ? two.s2 : 0, rho = two ? two.rho : 0, dr2 = (b - 0.5 * s2 * s2) * dt, v2 = s2 * Math.sqrt(dt), rc = Math.sqrt(1 - rho * rho);
  for (let i = 0; i < n; i++) { let x = P.S, y = two ? two.S2 : 0; X[0] = x; if (Y) Y[0] = y;
    for (let k = 1; k <= steps; k++) { const z = g(); x *= Math.exp(drift + vol * z); X[k] = x;
      if (Y) { const z2 = rho * z + rc * g(); y *= Math.exp(dr2 + v2 * z2); Y[k] = y; } }
    const v = fn(X, Y); sum += v; sum2 += v * v; }
  const m = sum / n; return { m, se: Math.sqrt(Math.max(sum2 / n - m * m, 0) / n) }; }
function mcAsian(P) { const n = Math.max(4, Math.round(252 * P.T)); return paths(P, n, P.T / n, X => { let a = 0; for (let k = 1; k <= n; k++) a += X[k]; a /= n; return Math.max(a - P.K, 0); }).m * DF(P); }
function mcLook(P) { const n = Math.max(4, Math.round(252 * P.T)); return paths(P, n, P.T / n, X => { let m = X[0]; for (let k = 1; k <= n; k++) if (X[k] > m) m = X[k]; return Math.max(m - P.K, 0); }).m * DF(P); }
function mcDNT(P) { const n = Math.max(4, Math.round(252 * P.T)); return paths(P, n, P.T / n, X => { for (let k = 1; k <= n; k++) if (X[k] <= P.H || X[k] >= P.H2) return 0; return 1; }).m * DF(P); }
function mcUOCdaily(P) { const n = Math.max(4, Math.round(252 * P.T)); return paths(P, n, P.T / n, X => { for (let k = 1; k <= n; k++) if (X[k] >= P.H) return 0; return Math.max(X[n] - P.K, 0); }).m * DF(P); }
function two(P) { return { S2: P.S2 ?? P.S, s2: P.s2, rho: P.rho }; }
function mcRain(P, kind) { return paths(P, 1, P.T, (X, Y) => { const a = X[1] / P.S, c = Y[1] / (P.S2 ?? P.S); const w = Math.min(a, c), bst = Math.max(a, c);
  if (kind === 'woc') return Math.max(w * P.S - P.K, 0); if (kind === 'wop') return Math.max(P.K - w * P.S, 0); return Math.max(bst * P.S - P.K, 0); }, 7, 40000, two(P)).m * DF(P); }
function mcSpread(P) { return paths(P, 1, P.T, (X, Y) => Math.max(X[1] - Y[1] - P.K, 0), 7, 60000, two(P)).m * DF(P); }
function autocallStats(P) { // annual obs at 100% of initial, memory coupon, European KI at maturity
  const yrs = Math.round(P.n), cnt = new Array(yrs + 1).fill(0); let loss = 0, val = 0; const g = rng(11), n = 20000, s = P.s, b = carry(P);
  for (let i = 0; i < n; i++) { let x = 1, called = 0;
    for (let k = 1; k <= yrs; k++) { x *= Math.exp(b - 0.5 * s * s + s * g());
      if (x >= 1) { called = k; break; } }
    if (called) { cnt[called]++; val += (1 + P.cpn * called) * Math.exp(-P.r * called); }
    else { cnt[0]++; const red = x < P.kib ? x : 1; if (x < P.kib) loss += (1 - x); val += red * Math.exp(-P.r * yrs); } }
  const pk = cnt.map(c => c / n); let life = 0, sk = 0; for (let k = 1; k <= yrs; k++) { life += k * pk[k]; sk += k * pk[k]; } life += yrs * pk[0];
  return { v: 100 * val / n, pk, life, sk, loss: 100 * loss / n }; }
function accumStats(P) { // daily, KO above, leverage below strike; value per daily unit in % of spot
  const n = Math.round(252 * P.T), g = rng(5), dt = P.T / n, s = P.s, b = carry(P), dr = (b - 0.5 * s * s) * dt, vol = s * Math.sqrt(dt), M = 6000;
  let days = 0, val = 0, surv = 0, touch = 0;
  for (let i = 0; i < M; i++) { let x = P.S, alive = true, v = 0;
    for (let k = 1; k <= n; k++) { x *= Math.exp(dr + vol * g()); if (x >= P.ko) { touch++; alive = false; break; }
      days++; v += (x >= P.K ? (x - P.K) : P.lev * (x - P.K)) * Math.exp(-P.r * k * dt); }
    if (alive) surv++; val += v; }
  return { days: days / M, v: val / M, surv: surv / M, touch: touch / M, n }; }
function accumZeroK(P) { let lo = P.S * 0.6, hi = P.S; for (let it = 0; it < 22; it++) { const m = (lo + hi) / 2; const v = accumStats({ ...P, K: m }).v; if (v > 0) lo = m; else hi = m; } return (lo + hi) / 2; }
function tarfStats(P) { // monthly fixings; client buys at K; gains capped by target; leverage below strike
  const n = Math.round(P.nfix), dt = P.T / n, g = rng(9), s = P.s, b = carry(P), M = 20000; let fix = 0, val = 0, full = 0, gsum = 0, gc = 0;
  for (let i = 0; i < M; i++) { let x = P.S, acc = 0, v = 0, k;
    for (k = 1; k <= n; k++) { x *= Math.exp((b - 0.5 * s * s) * dt + s * Math.sqrt(dt) * g()); const gain = x - P.K;
      if (gain > 0) { gsum += gain; gc++; const pay = Math.min(gain, P.tgt - acc); acc += pay; v += pay; if (acc >= P.tgt - 1e-9) { fix += k; break; } }
      else v += P.lev * gain; }
    if (k > n) { fix += n; full++; } val += v; }
  return { fix: fix / M, v: val / M, full: full / M, avgGain: gsum / Math.max(gc, 1) }; }
/* ---------- payoff catalogue ---------- */
const f2 = (x, d = 2) => (x == null || !isFinite(x)) ? '–' : x.toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
const pct = (x, d = 1) => f2(100 * x, d) + '%';
function ruleObj(v, txt, checks) { return { v, txt, checks: checks || [] }; }
const LNONLY = ['bs', 'gk', 'b76'];
const PAY = [
 { id: 'call', g: 'Vanillas', name: 'Call', f: ['K'], px: P => vanilla(P, 1, P.K),
   rule: P => ruleObj(normApprox(P, 1, P.K), P.model === 'bach' ? 'Bachelier ATM rule 0.4σ√T plus half the moneyness: C ≈ DF·A·[0.4σN√T + ½(F − K)].' : 'Normal approximation with σN = Fσ: at the money 0.4·F·σ√T·DF; away from the money Fσ√T[φ(z) − |z|N(−|z|)] plus forward intrinsic, z = ln(F/K)/(σ√T).'),
   intu: 'A call is a bet on the share in the up states minus a bet on paying the strike. Value is driven by σ√T, the width of the cloud of outcomes.' },
 { id: 'put', g: 'Vanillas', name: 'Put', f: ['K'], px: P => vanilla(P, -1, P.K), rule: P => ruleObj(normApprox(P, -1, P.K), 'Same rule as the call through put–call parity: P = C − DF·(F − K).'), intu: 'Put–call parity means a put never needs its own formula: a call minus a put is a forward.' },
 { id: 'straddle', g: 'Combinations', name: 'Straddle', f: ['K'], px: P => vanilla(P, 1, P.K) + vanilla(P, -1, P.K),
   rule: P => ruleObj(normApprox(P, 1, P.K) + normApprox(P, -1, P.K), 'At the money 0.8·F·σ√T·DF: the expected absolute move. Breakeven daily move ≈ σS/16.'), intu: 'A straddle buys the size of the move, not its direction: long gamma and long vega, paying theta every day.' },
 { id: 'strangle', g: 'Combinations', name: 'Strangle', f: ['K', 'K2'], px: P => vanilla(P, -1, P.K) + vanilla(P, 1, P.K2),
   rule: P => ruleObj(normApprox(P, -1, P.K) + normApprox(P, 1, P.K2), 'Sum of the two out-of-the-money legs, each by the normal approximation.'), intu: 'Cheaper than a straddle because it pays only for large moves; vega peaks away from spot, near each strike.' },
 { id: 'cspread', g: 'Combinations', name: 'Call spread', f: ['K', 'K2'], px: P => vanilla(P, 1, P.K) - vanilla(P, 1, P.K2),
   rule: P => ruleObj((P.K2 - P.K) * digital(P, 1, (P.K + P.K2) / 2), 'Width × digital at the midpoint: (K₂ − K₁)·DF·N(d₂(mid)). A tight call spread is a digital.'), intu: 'A call spread is a direction bet with a capped payout; its price is close to the probability of finishing above the middle strike times the width.' },
 { id: 'pspread', g: 'Combinations', name: 'Put spread', f: ['K', 'K2'], px: P => vanilla(P, -1, P.K2) - vanilla(P, -1, P.K),
   rule: P => ruleObj((P.K2 - P.K) * digital(P, -1, (P.K + P.K2) / 2), 'Width × put digital at the midpoint.'), intu: 'Long the higher put, short the lower: protection between the strikes only.' },
 { id: 'fly', g: 'Combinations', name: 'Butterfly', f: ['K', 'w'], px: P => vanilla(P, 1, P.K - P.w) - 2 * vanilla(P, 1, P.K) + vanilla(P, 1, P.K + P.w),
   rule: P => { const sq = P.s * Math.sqrt(P.T), dens = P.model === 'bach' ? phi(d2of(P, P.K)) / sq : phi(d2of(P, P.K)) / (P.K * sq); return ruleObj(P.A * DF(P) * dens * P.w * P.w, 'Density × width²: a fly is the second difference of calls, so it prices the probability density at the body (Breeden–Litzenberger).'); },
   intu: 'A butterfly is a bet that the price lands near the body: short gamma and short vega at the body, long in the wings.' },
 { id: 'rr', g: 'Combinations', name: 'Risk reversal (long call K₂, short put K)', f: ['K', 'K2'], px: P => vanilla(P, 1, P.K2) - vanilla(P, -1, P.K),
   rule: P => ruleObj(normApprox(P, 1, P.K2) - normApprox(P, -1, P.K), 'Call leg minus put leg; with a smile add vega₂₅ × (σ_call − σ_put).'), intu: 'A synthetic forward with a gap in the middle: long delta, long vanna. Its market price is the skew.' },
 { id: 'collar', g: 'Combinations', name: 'Collar (long put K, short call K₂)', f: ['K', 'K2'], px: P => vanilla(P, -1, P.K) - vanilla(P, 1, P.K2),
   rule: P => ruleObj(normApprox(P, -1, P.K) - normApprox(P, 1, P.K2), 'Put rule minus call rule; zero cost when the two legs match.'), intu: 'Protection financed by selling the upside: on a long holding it locks the outcome between the strikes.' },
 { id: 'seagull', g: 'Combinations', name: 'Seagull (put spread K/K₂, short call K₃)', f: ['K', 'K2', 'K3'], px: P => vanilla(P, -1, P.K) - vanilla(P, -1, P.K2) - vanilla(P, 1, P.K3),
   rule: P => ruleObj(normApprox(P, -1, P.K) - normApprox(P, -1, P.K2) - normApprox(P, 1, P.K3), 'Three legs, each by the normal approximation.'), intu: 'Cheaper protection than a collar because the deep tail is given back: protection only between the two put strikes.' },
 { id: 'digc', g: 'Digitals and touches', name: 'Digital call (pays 1)', f: ['K'], px: P => digital(P, 1, P.K),
   rule: P => ruleObj(P.A * DF(P) * Math.min(1, Math.max(0, 0.5 + 0.4 * d2of(P, P.K))), 'Linear around the money: N(d₂) ≈ ½ + 0.4·d₂. With skew, subtract vega × skew slope (the digital is a tight call spread).'), intu: 'A digital pays the probability of finishing above the strike. Its delta is a spike and its gamma flips sign at the strike: pin risk.' },
 { id: 'digp', g: 'Digitals and touches', name: 'Digital put (pays 1)', f: ['K'], px: P => digital(P, -1, P.K), rule: P => ruleObj(P.A * DF(P) * Math.min(1, Math.max(0, 0.5 - 0.4 * d2of(P, P.K))), 'Digital put = DF − digital call.'), intu: 'Digital call plus digital put is a zero-coupon bond.' },
 { id: 'ot', g: 'Digitals and touches', name: 'One-touch (pays 1 at expiry)', f: ['H'], mods: LNONLY, px: P => P.A * DF(P) * touchProb(P.S, P.H, P.T, carry(P), P.s),
   rule: P => ruleObj(2 * digital(P, P.H > P.S ? 1 : -1, P.H), 'Reflection: a one-touch is worth about twice the digital struck at the barrier (exact with zero drift).'), intu: 'Every path that ends beyond the barrier touched it, and for each of those there is a mirror path that touched and came back.' },
 { id: 'nt', g: 'Digitals and touches', name: 'No-touch (pays 1)', f: ['H'], mods: LNONLY, px: P => P.A * DF(P) * (1 - touchProb(P.S, P.H, P.T, carry(P), P.s)),
   rule: P => ruleObj(P.A * DF(P) - 2 * digital(P, P.H > P.S ? 1 : -1, P.H), 'Bond minus one-touch: DF − 2 × digital at the barrier.'), intu: 'A no-touch is short volatility: every extra vol point makes the barrier more likely to be hit.' },
 { id: 'dnt', g: 'Digitals and touches', name: 'Double no-touch (daily)', f: ['H', 'H2'], mods: LNONLY, mc: true, px: P => P.A * mcDNT(P),
   rule: P => ruleObj(P.A * DF(P) * Math.max(0, 1 - touchProb(P.S, P.H, P.T, carry(P), P.s) - touchProb(P.S, P.H2, P.T, carry(P), P.s)), 'One minus the two single touch probabilities (ignores paths that touch both, so slightly low; daily monitoring makes the exact value a little higher).'), intu: 'A bet that the market stays in a range: value collapses as vol rises or as the range narrows relative to σ√T.' },
 ...['uoc', 'uic', 'doc', 'dic', 'uop', 'uip', 'dop', 'dip'].map(t => ({ id: t, g: 'Barriers', mods: LNONLY,
   name: { uoc: 'Up-and-out call', uic: 'Up-and-in call', doc: 'Down-and-out call', dic: 'Down-and-in call', uop: 'Up-and-out put', uip: 'Up-and-in put', dop: 'Down-and-out put', dip: 'Down-and-in put' }[t] + ' (continuous)', f: ['K', 'H'],
   px: P => P.A * barrier(t[0] + t[1] + t[2], P.S, P.K, P.H, P.T, P.r, carry(P), P.s),
   rule: P => { const cp = t[2] === 'c' ? 1 : -1, inT = t[0] + 'i' + t[2], van = vanilla(P, cp, P.K);
     const inZ = P.A * DF(P) * barrier(inT, P.S, P.K, P.H, P.T, 0, 0, P.s); const v = t[1] === 'i' ? inZ : Math.max(0, van - inZ);
     return ruleObj(v, 'Drift-free reflection (image) price, then in + out = vanilla. With zero drift the knock-in is the option on the mirrored spot H²/S scaled by S/H; for daily monitoring shift the barrier by e^{±0.5826σ√Δt} (BGK).'); },
   intu: t[1] === 'o' ? 'A knock-out is a vanilla that dies at the barrier: cheaper, and its vega and gamma change sign near the barrier.' : 'A knock-in is a vanilla that is born at the barrier: knock-in plus knock-out always equals the vanilla.' })),
 { id: 'uocd', g: 'Barriers', name: 'Up-and-out call, daily monitoring', f: ['K', 'H'], mods: LNONLY, mc: true, px: P => P.A * mcUOCdaily(P),
   rule: P => ruleObj(P.A * barrier('uoc', P.S, P.K, P.H * Math.exp(0.5826 * P.s * Math.sqrt(1 / 252)), P.T, P.r, carry(P), P.s), 'Broadie–Glasserman–Kou: continuous formula with the barrier moved away by e^{0.5826σ√Δt}.'), intu: 'Daily monitoring misses touches between fixings, so it behaves like a continuous barrier set slightly further away.' },
 { id: 'chooser', g: 'Path-dependent', name: 'Chooser (choose at t)', f: ['K', 't0'], mods: LNONLY, px: P => P.A * chooser(P.S, P.K, P.T, P.t0, P.r, carry(P), P.s),
   rule: P => ruleObj(P.A * (gbs(1, P.S, P.K, P.T, 0, 0, P.s) + gbs(-1, P.S, P.K, P.t0, 0, 0, P.s)), 'Parity at zero rates: chooser = call to T + put to the choice date.'), intu: 'Between one option and a straddle: you get the straddle\'s optionality only until the choice date.' },
 { id: 'asian', g: 'Path-dependent', name: 'Arithmetic Asian call (daily)', f: ['K'], mods: LNONLY, mc: true, px: P => P.A * mcAsian(P),
   rule: P => ruleObj(P.A * gbs(1, P.S, P.K, P.T, P.r, carry(P) / 2, P.s / Math.sqrt(3)), 'Vol ÷ √3 and half the carry: averaging cuts the variance to a third.'), intu: 'The average sees a narrower cloud than the final price: cheaper, lower vega, and gamma that fades as fixings accumulate.' },
 { id: 'look', g: 'Path-dependent', name: 'Fixed-strike lookback call (daily max)', f: ['K'], mods: LNONLY, mc: true, px: P => P.A * mcLook(P),
   rule: P => ruleObj(P.A * (P.K >= P.S ? 2 * gbs(1, P.S, P.K, P.T, P.r, carry(P), P.s) : 2 * gbs(1, P.S, P.S, P.T, P.r, carry(P), P.s) + DF(P) * (P.S - P.K)), 'Reflection: the maximum of a driftless walk behaves like |W|, so a lookback ≈ 2 × the vanilla at the same strike (plus intrinsic when in the money).'), intu: 'You get the best price over the life, roughly doubling the upside of a call.' },
 { id: 'woc', g: 'Multi-asset', name: 'Worst-of call (two assets)', f: ['K', 's2', 'rho'], mods: LNONLY, mc: true, px: P => P.A * mcRain(P, 'woc'),
   rule: P => { const sx = Math.sqrt(P.s * P.s + P.s2 * P.s2 - 2 * P.rho * P.s * P.s2), Fm = P.S - gbs(1, P.S, P.S, P.T, 0, 0, sx); return ruleObj(P.A * gbs(1, Fm, P.K, P.T, P.r, 0, Math.min(P.s, P.s2)), 'Rough: treat the minimum as one asset with forward S − Margrabe(S₁, S₂) and the lower vol. Identity: worst-of + best-of = call₁ + call₂.'); },
   intu: 'You need both assets to do well, so lower correlation makes it cheaper. Sellers of worst-of risk are long correlation.' },
 { id: 'boc', g: 'Multi-asset', name: 'Best-of call (two assets)', f: ['K', 's2', 'rho'], mods: LNONLY, mc: true, px: P => P.A * mcRain(P, 'boc'),
   rule: P => { const sx = Math.sqrt(P.s * P.s + P.s2 * P.s2 - 2 * P.rho * P.s * P.s2), Fm = P.S + gbs(1, P.S, P.S, P.T, 0, 0, sx); return ruleObj(P.A * gbs(1, Fm, P.K, P.T, P.r, 0, Math.max(P.s, P.s2)), 'Rough: the maximum as one asset with forward S + Margrabe value and the higher vol.'); },
   intu: 'You get the better of two assets: diversification works for you, so lower correlation makes it dearer.' },
 { id: 'wop', g: 'Multi-asset', name: 'Worst-of put (two assets)', f: ['K', 's2', 'rho'], mods: LNONLY, mc: true, px: P => P.A * mcRain(P, 'wop'),
   rule: P => { const sx = Math.sqrt(P.s * P.s + P.s2 * P.s2 - 2 * P.rho * P.s * P.s2), Fm = P.S - gbs(1, P.S, P.S, P.T, 0, 0, sx); return ruleObj(P.A * gbs(-1, Fm, P.K, P.T, P.r, 0, Math.max(P.s, P.s2)), 'Rough: put on the minimum, forward S − Margrabe value.'); },
   intu: 'The put inside most autocallables: it pays on the worse of the two, so the note seller is long correlation.' },
 { id: 'kirk', g: 'Multi-asset', name: 'Spread option S₁ − S₂ − K', f: ['S2', 'K', 's2', 'rho'], mods: LNONLY, mc: true, px: P => P.A * mcSpread(P),
   rule: P => { const F1 = fwd(P), F2 = (P.S2) * Math.exp(carry(P) * P.T), w = F2 / (F2 + P.K), sk = Math.sqrt(P.s * P.s - 2 * P.rho * P.s * P.s2 * w + P.s2 * P.s2 * w * w); return ruleObj(P.A * DF(P) * gbs(1, F1, F2 + P.K, P.T, 0, 0, sk), 'Kirk: Black on F₁ against F₂ + K with σ² = σ₁² − 2ρσ₁σ₂w + σ₂²w², w = F₂/(F₂ + K). Kirk vol ' + pct(sk) + '.'); },
   intu: 'Crack, spark and calendar spreads: higher correlation means the legs cancel and the spread is calmer, so the option is cheaper.' },
 { id: 'exch', g: 'Multi-asset', name: 'Exchange option (Margrabe)', f: ['S2', 's2', 'rho'], mods: LNONLY, px: P => { const sx = Math.sqrt(P.s * P.s + P.s2 * P.s2 - 2 * P.rho * P.s * P.s2); return P.A * gbs(1, P.S, P.S2, P.T, 0, 0, sx); },
   rule: P => { const sx = Math.sqrt(P.s * P.s + P.s2 * P.s2 - 2 * P.rho * P.s * P.s2); return ruleObj(P.A * (0.4 * Math.sqrt(P.S * P.S2) * sx * Math.sqrt(P.T) + 0.5 * (P.S - P.S2)), '0.4 rule with the exchange vol √(σ₁² + σ₂² − 2ρσ₁σ₂) = ' + pct(sx) + '.'); },
   intu: 'Measure asset 1 in units of asset 2 and it becomes a plain call struck at 1: no interest rate appears.' },
 { id: 'autocall', g: 'Structured notes', name: 'Autocallable note (annual, memory, European KI)', f: ['n', 'cpn', 'kib'], mods: LNONLY, mc: true, px: P => autocallStats(P).v,
   rule: P => { const st = autocallStats(P), p1 = N(d2of({ ...P, T: 1 }, P.S)); return ruleObj(100 + 100 * P.cpn * st.sk - st.loss, 'Value ≈ 100 + coupon × Σk·P(call at k) − expected knock-in loss (no discounting). First-call probability ≈ N(−σ√t/2).',
     [['P(call at year 1)', f2(p1, 3), f2(st.pk[1], 3)], ['Expected life (years)', '–', f2(st.life, 2)], ['Coupons Σk·P(k)', '–', f2(st.sk, 3)], ['Expected KI loss', '–', f2(st.loss, 2)], ['Fair coupon ≈ loss ÷ Σk·P(k)', pct(st.loss / 100 / st.sk), '–']]); },
   intu: 'Half the time the note calls at the first date. The knock-in put lives only on the paths that keep falling, which is why a higher vol cuts the value fast.' },
 { id: 'accum', g: 'Structured notes', name: 'Accumulator (daily, KO above, leverage below)', f: ['K', 'ko', 'lev'], mods: LNONLY, mc: true, px: P => accumStats(P).v,
   rule: P => { const st = accumStats(P); let surv = 0; const n = st.n; for (let k = 1; k <= n; k++) surv += 1 - touchProb(P.S, P.ko, P.T * k / n, carry(P), P.s);
     return ruleObj(null, 'Expected days = Σ P(no touch by day t) from the reflection rule; P(touch) ≈ 2N(−ln(H/S)/σ√T). Value is the total gain per daily unit, in price points.',
       [['P(touch KO within T)', f2(touchProb(P.S, P.ko, P.T, carry(P), P.s), 3), f2(st.touch, 3)], ['Expected days alive', f2(surv, 0), f2(st.days, 0)], ['P(survive to T)', '–', f2(st.surv, 3)]]); },
   intu: 'It buys at a discount only on the days that suit the bank: the knock-out removes the good days and the leverage doubles the bad ones.' },
 { id: 'tarf', g: 'Structured notes', name: 'Target redemption forward (TARF)', f: ['K', 'tgt', 'nfix', 'lev'], mods: LNONLY, mc: true, px: P => tarfStats(P).v,
   rule: P => { const st = tarfStats(P); return ruleObj(null, 'Naive rule: fixings ≈ target ÷ average gain on winning fixings. It ignores the losing months, so it badly underestimates the life.',
     [['Expected fixings', f2(P.tgt / st.avgGain, 1), f2(st.fix, 1)], ['P(runs to final fixing)', '–', f2(st.full, 3)]]); },
   intu: 'Capped wins, uncapped losses: the trade ends early when the client wins and runs to maturity when the client loses.' },
];
const PAYMAP = Object.fromEntries(PAY.map(p => [p.id, p]));
const FIELDS = { S: ['Spot', 100, 'any'], K: ['Strike K', 100], K2: ['Strike K₂', 110], K3: ['Strike K₃', 110], w: ['Wing width', 10], H: ['Barrier H', 120], H2: ['Upper barrier', 110], t0: ['Choice date (yrs)', 0.5],
  s: ['Vol σ (%)', 20], T: ['Expiry T (yrs)', 1], r: ['Rate r (%)', 0], q: ['Dividend q (%)', 0], A: ['Multiplier / annuity', 1], S2: ['Second asset / leg', 100], s2: ['Second vol (%)', 20], rho: ['Correlation ρ', 0.5],
  n: ['Years (annual obs)', 5], cpn: ['Coupon per year (%)', 8], kib: ['Knock-in (% initial)', 60], ko: ['Knock-out level', 105], lev: ['Leverage', 2], tgt: ['Target (points)', 10], nfix: ['Fixings', 12] };
const PCT = new Set(['s', 'r', 'q', 's2', 'cpn', 'kib']);
/* ---------- memo for Monte Carlo ---------- */
const MEMO = new Map();
function memo(name, fn) { return P => { const k = name + JSON.stringify(P); if (MEMO.has(k)) return MEMO.get(k); const v = fn(P); if (MEMO.size > 400) MEMO.clear(); MEMO.set(k, v); return v; }; }
for (const [n, f] of Object.entries({ mcAsian, mcLook, mcDNT, mcUOCdaily, mcSpread, autocallStats, accumStats, tarfStats })) globalThis[n] = memo(n, f);
const _rain = mcRain; globalThis.mcRain = memo('rain', P => ({ woc: _rain(P, 'woc'), boc: _rain(P, 'boc'), wop: _rain(P, 'wop') }));
function mcRainK(P, k) { return globalThis.mcRain(P)[k]; }
PAYMAP.woc.px = P => P.A * mcRainK(P, 'woc'); PAYMAP.boc.px = P => P.A * mcRainK(P, 'boc'); PAYMAP.wop.px = P => P.A * mcRainK(P, 'wop');
['asian', 'look', 'dnt', 'uocd', 'kirk'].forEach(id => { const f = { asian: () => mcAsian, look: () => mcLook, dnt: () => mcDNT, uocd: () => mcUOCdaily, kirk: () => mcSpread }[id];
  PAYMAP[id].px = P => P.A * f()(P) * 1; });
PAYMAP.autocall.px = P => autocallStats(P).v; PAYMAP.accum.px = P => accumStats(P).v; PAYMAP.tarf.px = P => tarfStats(P).v;
/* ---------- defaults, presets ---------- */
const BASE = { model: 'bs', S: 100, K: 100, K2: 110, K3: 110, w: 10, H: 120, H2: 110, t0: 0.5, s: 0.2, T: 1, r: 0, q: 0, A: 1, S2: 100, s2: 0.2, rho: 0.5, n: 5, cpn: 0.08, kib: 0.6, ko: 105, lev: 2, tgt: 10, nfix: 12 };
const PDEF = { strangle: { K: 90, K2: 110 }, cspread: { K: 100, K2: 110 }, pspread: { K: 90, K2: 100 }, fly: { K: 100, w: 10 }, rr: { K: 89.15, K2: 116.75 }, collar: { K: 90, K2: 112.68 }, seagull: { K: 95, K2: 80, K3: 109.85 },
  ot: { H: 110 }, nt: { H: 110 }, dnt: { H: 90, H2: 110, T: 0.25 }, uoc: { H: 120 }, uic: { H: 120 }, uop: { H: 120 }, uip: { H: 120 }, doc: { H: 80 }, dic: { H: 80 }, dop: { H: 80 }, dip: { H: 80 }, uocd: { H: 120 },
  chooser: { t0: 0.5 }, autocall: { T: 5, n: 5, cpn: 0.08, kib: 0.6, r: 0, q: 0 }, accum: { K: 88.3, ko: 105, lev: 2, T: 1 }, tarf: { K: 95, tgt: 10, nfix: 12, lev: 2, s: 0.1, T: 1 },
  kirk: { S: 100, S2: 95, K: 5, s: 0.3, s2: 0.25, rho: 0.8 }, exch: { S2: 100, s2: 0.2, rho: 0.5 }, woc: { s2: 0.2, rho: 0.5 }, boc: { s2: 0.2, rho: 0.5 }, wop: { s2: 0.2, rho: 0.5 } };
/* ---------- volatility payoffs, skew, memory and certificates (added) ---------- */
function hestonRun(P, steps, dt, n, seed, onStep) { // Heston full truncation, v0 = theta = s^2; onStep(i, k, S, vPrev, ret) ; returns nothing
  const g = rng(seed), th = P.s * P.s, kap = P.kap, xi = P.xi, rho = P.hr, sr = Math.sqrt(1 - rho * rho), sq = Math.sqrt(dt), b = carry(P);
  for (let i = 0; i < n; i++) { let S = P.S, v = th;
    for (let k = 1; k <= steps; k++) { const z1 = g(), z2 = rho * z1 + sr * g(), vp = Math.max(v, 0);
      const ret = (b - 0.5 * vp) * dt + Math.sqrt(vp) * sq * z1; S *= Math.exp(ret); v = v + kap * (th - vp) * dt + xi * Math.sqrt(vp) * sq * z2;
      if (onStep(i, k, S, vp, ret) === false) break; } } }
function volSwapStats(P) { const n = 2500, m = Math.max(20, Math.round(252 * P.T)), dt = P.T / m; let s1 = 0, s2 = 0, sv = 0, acc = 0;
  hestonRun(P, m, dt, n, 21, (i, k, S, v, ret) => { acc += ret * ret; if (k === m) { const rv = acc / P.T; s1 += rv; s2 += rv * rv; sv += Math.sqrt(rv); acc = 0; } });
  const Kv = s1 / n, VarRV = s2 / n - Kv * Kv; return { Kvar: Kv, Kvol: sv / n, VarRV }; }
function cirVarAvg(P) { const k = P.kap, T = P.T, th = P.s * P.s; return P.xi * P.xi * th / (2 * k) * 2 / (k * T) * (1 - (1 - Math.exp(-k * T)) / (k * T)); }
function corrFrac(P, lo, hi, t) { const b = carry(P), sq = P.s * Math.sqrt(t), m = Math.log(P.S) + (b - 0.5 * P.s * P.s) * t;
  const cdf = x => x <= 0 ? 0 : N((Math.log(x) - m) / sq); return cdf(hi) - cdf(lo); }
function corrExact(P, lo, hi) { const n = Math.max(20, Math.round(252 * P.T)); let f = 0; for (let k = 1; k <= n; k++) f += corrFrac(P, lo, hi, P.T * k / n); return f / n; }
function parisStats(P) { const n = Math.max(20, Math.round(252 * P.T)), dt = P.T / n, D = Math.round(P.D);
  return paths(P, n, dt, X => { let run = 0; for (let k = 1; k <= n; k++) { if (X[k] < P.H) { run++; if (run >= D) return 0; } else run = 0; } return Math.max(X[n] - P.K, 0); }, 7, 8000).m * DF(P); }
function timerStats(P) { const n = 3000, cap = 3, dt = 1 / 252, m = Math.round(cap * 252); let val = 0, tau = 0, miss = 0, acc = 0, done = false;
  hestonRun(P, m, dt, n, 31, (i, k, S, v, ret) => { acc += ret * ret; if (acc >= P.V || k === m) { const t = k * dt; if (acc < P.V) miss++; val += Math.max(S - P.K, 0) * Math.exp(-P.r * t); tau += t; acc = 0; return false; } });
  return { v: val / n, tau: tau / n, miss: miss / n }; }
function vtStats(P) { const n = 8000, m = Math.max(20, Math.round(252 * P.T)), dt = P.T / m, lam = 0.94; let I = 100, ew = P.s * P.s, vals = 0, rvs = 0, acc = 0;
  hestonRun(P, m, dt, n, 41, (i, k, S, v, ret) => { const w = Math.min(P.tv / Math.sqrt(ew), 2); const R = Math.exp(ret) - 1; I *= 1 + w * R; acc += Math.log(1 + w * R) ** 2; ew = lam * ew + (1 - lam) * ret * ret / dt;
    if (k === m) { vals += P.cp > 0 ? Math.max(I - P.K, 0) : Math.max(P.K - I, 0); rvs += Math.sqrt(acc / P.T); I = 100; ew = P.s * P.s; acc = 0; } });
  return { v: vals / n * DF(P), rv: rvs / n }; }
function phoenixStats(P) { const yrs = Math.round(P.n), g = rng(13), M = 20000, s = P.s, b = carry(P); let v0 = 0, A = 0, pc1 = 0, nev = 0; const pk = new Array(yrs + 1).fill(0);
  for (let i = 0; i < M; i++) { let x = 1, owed = 0, alive = true;
    for (let k = 1; k <= yrs; k++) { x *= Math.exp(b - 0.5 * s * s + s * g()); const df = Math.exp(-P.r * k);
      if (x >= P.cb) { A += (P.mem ? owed + 1 : 1) * df; owed = 0; if (k === 1) pc1++; } else owed += 1;
      const bar = Math.max(1 - P.sd * (k - 1), 0); if (k < yrs && x >= bar) { v0 += df; pk[k]++; alive = false; break; } }
    if (alive) { nev++; v0 += (x < P.kib ? x : 1) * Math.exp(-P.r * yrs); } }
  v0 /= M; A /= M; return { v: 100 * (v0 + P.cpn * A), fair: (1 - v0) / A, pc1: pc1 / M, pk: pk.map(c => c / M), never: nev / M }; }
function snowStats(P) { const days = Math.round(252 * P.T), g = rng(17), M = 6000, s = P.s, b = carry(P), dt = 1 / 252, dr = (b - 0.5 * s * s) * dt, vol = s * Math.sqrt(dt);
  let v0 = 0, A = 0, ko = 0, kil = 0, life = 0;
  for (let i = 0; i < M; i++) { let x = 1, ki = false, out = false;
    for (let d = 1; d <= days; d++) { x *= Math.exp(dr + vol * g()); if (x < P.kib) ki = true;
      if (d % 21 === 0 && d / 21 >= 3 && x >= P.ko / 100) { const t = d / 252, df = Math.exp(-P.r * t); v0 += df; A += t * df; ko++; life += t; out = true; break; } }
    if (!out) { const df = DF(P); life += P.T; if (ki) { v0 += Math.min(x, 1) * df; if (x < 1) kil++; } else { v0 += df; A += P.T * df; } } }
  v0 /= M; A /= M; return { v: 100 * (v0 + P.cpn * A), fair: (1 - v0) / A, ko: ko / M, kil: kil / M, life: life / M }; }
function skewVol(P, K) { return P.s + P.bk * Math.log(K / fwd(P)); }
function vegaBS(P, K, s) { const sq = s * Math.sqrt(P.T), d1 = (Math.log(fwd(P) / K) + 0.5 * s * s * P.T) / sq; return DF(P) * fwd(P) * phi(d1) * Math.sqrt(P.T); }
for (const [n, f] of Object.entries({ volSwapStats, parisStats, timerStats, vtStats, phoenixStats, snowStats })) globalThis[n] = memo(n, f);
const HF = ['xi', 'kap', 'hr'];
PAY.push(
 { id: 'digskew', g: 'Skew', name: 'Digital call on a skewed smile', f: ['K', 'bk'], mods: ['bs', 'gk', 'b76'],
   px: P => { const h = 0.01 * P.K, c = K => vanilla(P, 1, K, skewVol(P, K)); return P.A * (c(P.K - h) - c(P.K + h)) / (2 * h); },
   rule: P => { const s = skewVol(P, P.K), d2 = (Math.log(fwd(P) / P.K) - 0.5 * s * s * P.T) / (s * Math.sqrt(P.T)); return ruleObj(P.A * (DF(P) * N(d2) - vegaBS(P, P.K, s) * P.bk / P.K), 'Digital = N(d₂) at the strike\'s vol − vega × ∂σ/∂K, with σ(K) = σ_ATM + b·ln(K/F). Equity skew (b < 0) lifts call digitals: base case 0.460 → 0.520 at b = −0.15.',
     [['Flat-vol digital N(d₂)', f2(DF(P) * N(d2), 3), '–'], ['Skew term vega·b/K', f2(-vegaBS(P, P.K, s) * P.bk / P.K, 3), '–']]); },
   intu: 'A digital is a tight call spread, so it pays the slope of the smile. Skew is the market\'s view of how likely the strike is: price it on a flat vol and you misprice every digital, barrier and autocall coupon.' },
 { id: 'skewput', g: 'Skew', name: 'Put on a skewed smile', f: ['K', 'bk'], mods: ['bs', 'gk', 'b76'], px: P => P.A * vanilla(P, -1, P.K, skewVol(P, P.K)),
   rule: P => ruleObj(P.A * (vanilla(P, -1, P.K) + vegaBS(P, P.K, P.s) * P.bk * Math.log(P.K / fwd(P))), 'Flat-vol price + vega × (vol at the strike − ATM vol). With b = −0.15 the 90 put moves from 3.59 to 4.11.'),
   intu: 'Skew charges a premium for crash protection: every point of skew is a vega-weighted surcharge on out-of-the-money puts.' },
 { id: 'volswap', g: 'Volatility payoffs', name: 'Volatility swap strike (Heston, vol points)', f: [...HF], mods: LNONLY, mc: true, px: P => 100 * volSwapStats(P).Kvol,
   rule: P => { const st = volSwapStats(P), Kv = st.Kvar, V = cirVarAvg(P); return ruleObj(100 * (Math.sqrt(Kv) - st.VarRV / (8 * Kv ** 1.5)), 'Brockhaus–Long: K_vol ≈ √K_var − Var(σ_R²)/(8 K_var^1.5), using the simulated variance of realised variance. Over-charges when vol of vol is high.',
     [['Variance strike (vol points)', '–', f2(100 * Math.sqrt(Kv), 2)], ['Rule with closed-form Heston Var', f2(100 * (Math.sqrt(Kv) - V / (8 * Kv ** 1.5)), 2), '–'], ['Convexity gap (points)', '–', f2(100 * (Math.sqrt(Kv) - st.Kvol), 2)]]); },
   intu: 'Variance rewards big outcomes more than linearly; a vol payer does not get that bonus, so the vol strike sits below the square root of the variance strike by an amount set by vol of vol.' },
 { id: 'corr', g: 'Volatility payoffs', name: 'Corridor variance strike (flat vol, vol points)', f: ['H', 'H2'], mods: LNONLY, px: P => 100 * P.s * Math.sqrt(corrExact(P, P.H, P.H2)),
   rule: P => { const fr = 0.5 * (corrFrac(P, P.H, P.H2, P.T / 3) + corrFrac(P, P.H, P.H2, P.T / 2)); return ruleObj(100 * P.s * Math.sqrt(fr), 'Strike ≈ σ² × fraction of time inside; the fraction lies between P(inside at T/2) (low) and P(inside at T/3) (high): average the two. Set the lower bound to 0 for an up-corridor or the upper very high for a down-corridor (mono-corridor).',
     [['Fraction of time inside (average rule)', f2(fr, 3), f2(corrExact(P, P.H, P.H2), 3)], ['P(inside at T/3)', f2(corrFrac(P, P.H, P.H2, P.T / 3), 3), '–'], ['P(inside at T/2)', f2(corrFrac(P, P.H, P.H2, P.T / 2), 3), '–']]); },
   intu: 'A taxi meter that runs only inside a district: the bill is the fare rate times the time spent inside. With skew the fare is higher in the lower district, so down-corridors cost more than time alone suggests.' },
 { id: 'paris', g: 'Barriers', name: 'Parisian down-and-out call (window in days)', f: ['K', 'H', 'D'], mods: LNONLY, mc: true, px: P => P.A * parisStats(P),
   rule: P => ruleObj(P.A * barrier('doc', P.S, P.K, P.H * Math.exp(-0.9 * P.s * Math.sqrt(P.D / 252)), P.T, P.r, carry(P), P.s), 'Continuous down-and-out with the barrier moved away by e^{−0.9σ√D} (D in years). Base: 6.47 continuous, 7.00 for a 5-day window, vanilla 7.97.',
     [['Continuous DOC', f2(P.A * barrier('doc', P.S, P.K, P.H, P.T, P.r, carry(P), P.s), 3), '–'], ['Vanilla', f2(P.A * vanilla(P, 1, P.K), 3), '–']]),
   intu: 'A tripwire becomes a security guard who only removes loiterers: the longer the window, the closer to a vanilla.' },
 { id: 'timer', g: 'Volatility payoffs', name: 'Timer call (variance budget, Heston)', f: ['K', 'V', ...HF], mods: ['bs'], mc: true, px: P => P.A * timerStats(P).v,
   rule: P => { const st = timerStats(P); return ruleObj(P.A * gbs(1, P.S, P.K * Math.exp(-P.r * st.tau), 1, 0, 0, Math.sqrt(P.V)), 'Black–Scholes with total vol √V (exact at zero rates by time change); with rates discount the strike over E[τ].',
     [['E[expiry τ] (years)', '–', f2(st.tau, 2)], ['P(budget not used in 3y)', '–', f2(st.miss, 3)], ['BS with √V, no rates', f2(P.A * gbs(1, P.S, P.K, 1, 0, 0, Math.sqrt(P.V)), 3), '–']]); },
   intu: 'Buy a fixed amount of randomness, not a fixed amount of time: the price is Black–Scholes with that randomness, whatever the vol path.' },
 { id: 'vt', g: 'Volatility payoffs', name: 'Option on a vol-target index (Heston underlying)', f: ['K', 'tv', 'cp', ...HF], mods: ['bs'], mc: true, px: P => P.A * vtStats(P).v,
   rule: P => { const st = vtStats(P); return ruleObj(P.A * gbs(P.cp > 0 ? 1 : -1, 100, P.K, P.T, P.r, P.r, P.tv), 'Black–Scholes at the target vol (index starts at 100; EWMA λ = 0.94, leverage cap 2). OTM puts keep 5–15% extra for estimation lag and gaps.',
     [['Realised index vol', pct(P.tv), pct(st.rv)], ['Same option on the raw asset', '–', f2(P.A * gbs(P.cp > 0 ? 1 : -1, 100, P.K, P.T, P.r, carry(P), P.s), 3)]]); },
   intu: 'A thermostat index: exposure is cut when the room heats up, so most vol uncertainty is removed, but a heatwave arrives before the thermostat reacts.' },
 { id: 'phoenix', g: 'Structured notes', name: 'Phoenix autocall (coupon barrier, memory, step-down)', f: ['n', 'cpn', 'cb', 'kib', 'mem', 'sd'], mods: LNONLY, mc: true, px: P => phoenixStats(P).v,
   rule: P => { const st = phoenixStats(P), p1 = N((Math.log(1 / P.cb) + (carry(P) - 0.5 * P.s * P.s)) / P.s); return ruleObj(null, 'Coupons are digitals above the coupon barrier: P(coupon in year 1) = N(d₂) at the barrier. Memory multiplies each digital by the coupons owed; step-down lowers the call level each year.',
     [['P(coupon year 1)', f2(p1, 3), f2(st.pc1, 3)], ['P(call year 1)', f2(N(-0.5 * P.s), 3), f2(st.pk[1], 3)], ['P(never called)', '–', f2(st.never, 3)], ['Fair coupon per year', '–', pct(st.fair, 2)]]); },
   intu: 'A patient creditor: missed coupons are tallied and paid the next time the market is back above the barrier. Worth little when the barrier is far below the call level.' },
 { id: 'snow', g: 'Structured notes', name: 'Snowball (monthly KO, daily KI, accrued coupon)', f: ['cpn', 'ko', 'kib'], mods: LNONLY, mc: true, px: P => snowStats(P).v,
   rule: P => { const st = snowStats(P); return ruleObj(null, 'Coupon accrues until knock-out (monthly from month 3); daily knock-in turns the note into the stock. Fair coupon solves value = 100.',
     [['P(knock-out)', '–', f2(st.ko, 3)], ['P(knock-in loss)', '–', f2(st.kil, 3)], ['Expected life (years)', '–', f2(st.life, 2)], ['Fair coupon per year', '–', pct(st.fair, 1)]]); },
   intu: 'Renting out a crash put month by month: generous rent because the tenant leaves early when things go well and stays exactly when the market falls.' },
 { id: 'bonus', g: 'Structured notes', name: 'Bonus certificate (bonus K, barrier H)', f: ['K', 'H'], mods: LNONLY, px: P => P.A * ((P.model === 'b76' ? P.S * DF(P) : P.S * Math.exp(-P.q * P.T)) + barrier('dop', P.S, P.K, P.H, P.T, P.r, carry(P), P.s)),
   rule: P => ruleObj(P.A * (P.S + vanilla(P, -1, P.K) - touchProb(P.S, P.H, P.T, carry(P), P.s) * gbs(-1, P.H, P.K, P.T / 2, P.r, carry(P), P.s)), 'Stock + put(bonus) − knock-in put, with the knock-in put ≈ P(touch H) × put at spot H with half the time left. Base 115 / 75: about 111.'),
   intu: 'The stock with a safety net that disappears if the barrier is ever touched.' },
 { id: 'disc', g: 'Structured notes', name: 'Discount certificate (cap K)', f: ['K'], mods: LNONLY, px: P => P.A * (P.S - vanilla(P, 1, P.K)), rule: P => ruleObj(P.A * (P.S - normApprox(P, 1, P.K)), 'Stock − call at the cap (normal approximation for the call). Cap 110: 95.7.'),
   intu: 'Buy the stock at a discount by giving away the gains above the cap: a covered call.' },
 { id: 'rc', g: 'Structured notes', name: 'Reverse convertible: knock-in put value (coupon)', f: ['K', 'H'], mods: LNONLY, px: P => P.A * barrier('dip', P.S, P.K, P.H, P.T, P.r, carry(P), P.s),
   rule: P => ruleObj(P.A * touchProb(P.S, P.H, P.T, carry(P), P.s) * gbs(-1, P.H, P.K, P.T / 2, P.r, carry(P), P.s), 'P(touch H) × put struck at K valued at spot H with half the time left. The coupon above funding equals this value per year.'),
   intu: 'The coupon is the premium for a put that only exists if the market falls through the barrier.' });
PAY.forEach(p => { PAYMAP[p.id] = p; });
Object.assign(FIELDS, { bk: ['Skew b (vol per ln-strike)', -0.15], xi: ['Vol of vol ξ', 0.5], kap: ['Mean reversion κ', 2], hr: ['Spot–vol correlation', -0.7], D: ['Window (days)', 5], V: ['Variance budget', 0.04],
  tv: ['Target vol (%)', 10], cp: ['Call +1 / put −1', 1], cb: ['Coupon barrier (% initial)', 70], mem: ['Memory (1 yes, 0 no)', 1], sd: ['Step-down per year (%)', 0] });
['tv', 'cb', 'sd'].forEach(x => PCT.add(x));
Object.assign(BASE, { bk: -0.15, xi: 0.5, kap: 2, hr: -0.7, D: 5, V: 0.04, tv: 0.1, cp: 1, cb: 0.7, mem: 1, sd: 0 });
Object.assign(PDEF, { digskew: { s: 0.2, T: 1, K: 100, bk: -0.15 }, skewput: { s: 0.2, T: 1, K: 90, bk: -0.15 }, corr: { s: 0.2, T: 1, H: 90, H2: 110 }, paris: { s: 0.2, T: 1, K: 100, H: 90, D: 5 }, timer: { s: 0.2, r: 0, K: 100, V: 0.04, xi: 0.3 },
  vt: { s: 0.2, T: 1, K: 100, tv: 0.1, cp: 1 }, phoenix: { s: 0.2, T: 5, n: 5, cpn: 0.0364, cb: 0.7, kib: 0.6, mem: 1, sd: 0 }, snow: { T: 2, s: 0.25, cpn: 0.195, ko: 103, kib: 0.75 }, bonus: { s: 0.2, T: 1, K: 115, H: 75 }, disc: { s: 0.2, T: 1, K: 110 }, rc: { s: 0.2, T: 1, K: 100, H: 70 } });

const PRESETS = [
  ['Base case (100, 20%, 1y, no rates)', { ...BASE }],
  ['Equity index (illustrative): 3m ATM, 16% vol, r 4%, q 1.3%', { model: 'bs', S: 6000, K: 6000, s: 0.16, T: 0.25, r: 0.04, q: 0.013, A: 1 }],
  ['Single stock: 6m ATM, 35% vol, r 4%', { model: 'bs', S: 100, K: 100, s: 0.35, T: 0.5, r: 0.04, q: 0, A: 1 }],
  ['EURUSD 1.10: 3m ATMF, 8% vol, USD 5%, EUR 3%', { model: 'gk', S: 1.10, K: 1.10 * Math.exp(0.02 * 0.25), s: 0.08, T: 0.25, r: 0.05, q: 0.03, A: 1 }],
  ['USDJPY 150: 3m ATMF, 10% vol, JPY 0.5%, USD 4.5%', { model: 'gk', S: 150, K: 150 * Math.exp(-0.04 * 0.25), s: 0.10, T: 0.25, r: 0.005, q: 0.045, A: 1 }],
  ['Crude oil futures 80: 6m ATM, 35% vol, r 5%', { model: 'b76', S: 80, K: 80, s: 0.35, T: 0.5, r: 0.05, q: 0, A: 1 }],
  ['5y10y payer swaption: F 4%, normal vol 100bp, annuity 7.8', { model: 'bach', S: 4, K: 4, s: 1.0, T: 5, r: 0, q: 0, A: 7.8 }],
  ['Caplet: 3m rate 1y out, F 4%, normal vol 90bp', { model: 'bach', S: 4, K: 4, s: 0.9, T: 1, r: 0.04, q: 0, A: 0.25 }],
  ['CDS option: 6m payer on 100bp, 50% vol, annuity 4.3', { model: 'b76', S: 100, K: 100, s: 0.5, T: 0.5, r: 0, q: 0, A: 4.3 }],
];
let P = { ...BASE }, PAYID = 'call';
const $ = s => document.querySelector(s);
function payList(model) { return PAY.filter(p => !p.mods || p.mods.includes(model)); }
function fieldsFor(p) { const core = ['S', 's', 'T', 'r']; if (P.model === 'bs' || P.model === 'gk') core.push('q'); core.push('A');
  const extra = p.f.filter(f => !core.includes(f)); if (['autocall', 'phoenix'].includes(p.id)) return ['s', 'r', 'q', ...extra].filter(f => f !== 'S');
  if (p.id === 'snow') return ['s', 'T', 'r', 'q', ...extra];
  return [...core.slice(0, 1), ...extra, ...core.slice(1)]; }
function labelFor(f) { const m = P.model;
  if (f === 'S') return m === 'b76' || m === 'bach' ? 'Forward F' : (m === 'gk' ? 'Spot (domestic per foreign)' : 'Spot S');
  if (f === 'q' && m === 'gk') return 'Foreign rate (%)';
  if (f === 'r' && m === 'gk') return 'Domestic rate (%)';
  if (f === 's' && m === 'bach') return 'Normal vol (units of F)';
  return FIELDS[f][0]; }
const isPct = f => PCT.has(f) && !(f === 's' && P.model === 'bach');
function renderInputs() { const p = PAYMAP[PAYID]; const box = $('#inputs'); box.innerHTML = '';
  for (const f of fieldsFor(p)) { const v = isPct(f) ? +(P[f] * 100).toFixed(4) : +(+P[f]).toFixed(6);
    const l = document.createElement('label'); l.innerHTML = `${labelFor(f)}<input type="number" step="any" data-f="${f}" value="${v}">`; box.appendChild(l); }
  box.querySelectorAll('input').forEach(i => i.addEventListener('input', () => { const f = i.dataset.f, x = parseFloat(i.value); if (!isFinite(x)) return; P[f] = isPct(f) ? x / 100 : x; if (f === 'n') P.T = x; schedule(); }));
  $('#unitnote').textContent = P.model === 'bach' ? 'Bachelier: price = multiplier × DF × normal-model option. For rates in %, a normal vol of 1.00 is 100bp; the result is in % of notional when the multiplier is an annuity.'
    : (['volswap', 'corr'].includes(p.id) ? 'Strikes are quoted in vol points: variance strike = strike² / 10,000. Heston payoffs start variance at the input vol (v₀ = θ = σ²).' : ['phoenix', 'snow'].includes(p.id) ? 'Note value in % of notional; the fair coupon in the checks is the coupon that makes the note worth 100 before fees and funding.' : ['timer', 'vt'].includes(p.id) ? 'Heston underlying with v₀ = θ = σ²; the timer runs until realised variance reaches the budget (capped at 3 years); the vol-target index starts at 100.' : p.id === 'autocall' ? 'Autocall: value in % of notional; observation at 100% of the initial level each year; coupon paid with memory on call; capital loss at maturity only if below the knock-in.' : 'Prices are in the units of the spot or forward, times the multiplier (use the annuity for swaptions and CDS options).'); }
function fillPayoffs() { const sel = $('#payoff'), list = payList(P.model); if (!list.find(p => p.id === PAYID)) PAYID = 'call';
  let html = '', g = ''; for (const p of list) { if (p.g !== g) { if (g) html += '</optgroup>'; html += `<optgroup label="${p.g}">`; g = p.g; } html += `<option value="${p.id}"${p.id === PAYID ? ' selected' : ''}>${p.name}</option>`; }
  sel.innerHTML = html + '</optgroup>'; }
/* ---------- Greeks ---------- */
function greeks(pf, Q, mc) { const f = x => pf({ ...Q, ...x }), p0 = f({});
  const h = mc ? Q.S * 0.01 : (Q.model === 'bach' ? Math.max(Q.s * Math.sqrt(Q.T) * 0.01, 1e-5) : Q.S * 0.002), dv = mc ? 0.01 : 0.002;
  const up = f({ S: Q.S + h }), dn = f({ S: Q.S - h });
  const d = (up - dn) / (2 * h), v = (f({ s: Q.s + dv }) - f({ s: Q.s - dv })) / (2 * dv) * 0.01;
  if (mc) return { p: p0, d, v };
  const g = (up - 2 * p0 + dn) / (h * h), dt = 1 / 365;
  const t = Q.T > dt ? f({ T: Q.T - dt }) - p0 : NaN, rho = (f({ r: Q.r + 0.0005 }) - f({ r: Q.r - 0.0005 })) / 0.001 * 0.01;
  const dS = x => (f({ ...x, S: Q.S + h }) - f({ ...x, S: Q.S - h })) / (2 * h);
  const vega = x => (f({ ...x, s: Q.s + dv }) - f({ ...x, s: Q.s - dv })) / (2 * dv) * 0.01;
  const vanna = (dS({ s: Q.s + 0.005 }) - dS({ s: Q.s - 0.005 })) / 0.01 * 0.01, volga = (vega({ s: Q.s + 0.005 }) - vega({ s: Q.s - 0.005 })) / 0.01 * 0.01;
  const charm = Q.T > dt ? dS({ T: Q.T - dt }) - d : NaN; return { p: p0, d, g, v, t, rho, vanna, volga, charm }; }
const GL = [['p', 'Price'], ['d', 'Delta'], ['g', 'Gamma'], ['v', 'Vega (per vol pt)'], ['t', 'Theta (per day)'], ['rho', 'Rho (per 1%)'], ['vanna', 'Vanna'], ['volga', 'Volga'], ['charm', 'Charm (per day)']];
function dp(x) { const a = Math.abs(x); return a === 0 ? 2 : a >= 100 ? 2 : a >= 1 ? 3 : a >= 0.01 ? 4 : 6; }
const fg = x => (x == null || !isFinite(x)) ? '–' : f2(x, dp(x));
/* ---------- charts ---------- */
const COLS = ['#2f6db5', '#0f6f73', '#a86b00', '#b42318', '#6b3fa0'];
function chart(cv, series, o = {}) { const dpr = window.devicePixelRatio || 1, W = cv.clientWidth || 600, H = +cv.getAttribute('height');
  cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px'; const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
  const L = 56, R = 12, T = 14, B = 30; let xs = [], ys = []; series.forEach(s => { xs = xs.concat(s.x); ys = ys.concat(s.y.filter(isFinite)); });
  if (!ys.length) return; let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); if (o.zero) { y0 = Math.min(y0, 0); y1 = Math.max(y1, 0); }
  if (y1 - y0 < 1e-12) { y1 += 1; y0 -= 1; } const pad = (y1 - y0) * 0.08; y0 -= pad; y1 += pad;
  const X = x => L + (x - x0) / (x1 - x0) * (W - L - R), Y = y => T + (y1 - y) / (y1 - y0) * (H - T - B);
  c.font = '12px Satoshi, Inter, system-ui, sans-serif'; c.fillStyle = '#5a6273'; c.strokeStyle = '#e4e0d6'; c.lineWidth = 1;
  for (let i = 0; i <= 4; i++) { const y = y0 + (y1 - y0) * i / 4; c.beginPath(); c.moveTo(L, Y(y)); c.lineTo(W - R, Y(y)); c.stroke(); c.textAlign = 'right'; c.fillText(fg(y), L - 6, Y(y) + 4); }
  for (let i = 0; i <= 5; i++) { const x = x0 + (x1 - x0) * i / 5; c.textAlign = 'center'; c.fillText(f2(x, Math.abs(x1 - x0) < 2 ? 3 : (Math.abs(x1 - x0) < 20 ? 2 : 0)), X(x), H - 10); }
  if (y0 < 0 && y1 > 0) { c.strokeStyle = '#9aa3b2'; c.beginPath(); c.moveTo(L, Y(0)); c.lineTo(W - R, Y(0)); c.stroke(); }
  (o.vlines || []).forEach(v => { if (v < x0 || v > x1) return; c.strokeStyle = '#cfc9bb'; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(X(v), T); c.lineTo(X(v), H - B); c.stroke(); c.setLineDash([]); });
  series.forEach(s => { c.strokeStyle = s.c; c.lineWidth = s.w || 2; c.setLineDash(s.dash || []); c.beginPath(); let st = false;
    s.x.forEach((x, i) => { const y = s.y[i]; if (!isFinite(y)) { st = false; return; } if (!st) { c.moveTo(X(x), Y(y)); st = true; } else c.lineTo(X(x), Y(y)); }); c.stroke(); c.setLineDash([]);
    if (s.pt) { c.fillStyle = s.c; s.x.forEach((x, i) => { if (isFinite(s.y[i])) { c.beginPath(); c.arc(X(x), Y(s.y[i]), 3, 0, 7); c.fill(); } }); } });
  if (o.mark) { c.fillStyle = '#14395c'; c.beginPath(); c.arc(X(o.mark[0]), Y(o.mark[1]), 4.5, 0, 7); c.fill(); }
  if (o.xlab) { c.fillStyle = '#5a6273'; c.textAlign = 'right'; c.fillText(o.xlab, W - R, H - B - 6); } }
function spotGrid(Q, n = 81) { let lo, hi; if (Q.model === 'bach') { const w = 4 * Q.s * Math.sqrt(Q.T); lo = Q.K - w; hi = Q.K + w; } else { lo = Q.K * 0.6; hi = Q.K * 1.4;
  if (Q.H && ['ot', 'nt', 'uoc', 'uic', 'uop', 'uip', 'doc', 'dic', 'dop', 'dip'].includes(PAYID)) { lo = Math.min(lo, Q.H * 0.9); hi = Math.max(hi, Q.H * 1.1); } }
  return Array.from({ length: n }, (_, i) => lo + (hi - lo) * i / (n - 1)); }
/* ---------- pricer ---------- */
let timer = null; function schedule() { clearTimeout(timer); timer = setTimeout(computePricer, 120); }
function errClass(e) { const a = Math.abs(e); return a < 0.03 ? 'err-ok' : a < 0.1 ? 'err-mid' : 'err-bad'; }
function computePricer() { const p = PAYMAP[PAYID], Q = { ...P }; $('#ptitle').textContent = p.name;
  $('#pmethod').textContent = p.mc ? 'Monte Carlo, fixed seed' : 'closed form';
  const G = greeks(p.px, Q, p.mc); $('#pexact').textContent = fg(G.p);
  const R = p.rule(Q); $('#prule').textContent = R.v == null ? 'see checks' : fg(R.v);
  if (R.v != null && Math.abs(G.p) > 1e-9) { const e = R.v / G.p - 1; $('#perr').innerHTML = `<span class="${errClass(e)}">${e >= 0 ? '+' : ''}${pct(e)} vs exact</span>`; } else $('#perr').textContent = '';
  let rt = R.txt; if (R.checks.length) rt += '<table class="greeks"><tr><th>Check</th><th>Rule</th><th>Exact</th></tr>' + R.checks.map(c => `<tr><td>${c[0]}</td><td>${c[1]}</td><td>${c[2]}</td></tr>`).join('') + '</table>';
  $('#ruletext').innerHTML = rt; $('#intu').textContent = p.intu;
  $('#greeks').innerHTML = GL.filter(g => g[0] !== 'p').map(g => `<tr><td>${g[1]}</td><td>${fg(G[g[0]])}</td></tr>`).join('') + (p.mc ? '<tr><td colspan="2" class="tiny muted" style="text-align:left">Monte Carlo payoffs show delta and vega only (common random numbers); gamma and theta from simulation are too noisy to be useful.</td></tr>' : '');
  drawPay(p, Q); }
function drawPay(p, Q) { const cv = $('#cpay'), xs = spotGrid(Q, p.mc ? 11 : 81);
  if (p.id === 'autocall') { const v = [0.15, 0.2, 0.25, 0.3, 0.35]; chart(cv, [{ x: v.map(x => x * 100), y: v.map(s => autocallStats({ ...Q, s }).v), c: COLS[0], pt: 1 }], { xlab: 'vol (%) → note value', mark: [Q.s * 100, autocallStats(Q).v] }); return; }
  const run = () => { const y = xs.map(S => p.px({ ...Q, S })), ser = [{ x: xs, y, c: COLS[0], w: 2.5 }];
    if (!p.mc) ser.push({ x: xs, y: xs.map(S => p.px({ ...Q, S, T: 1e-6 })), c: '#9aa3b2', dash: [5, 4], w: 1.5 });
    chart(cv, ser, { vlines: [Q.K, Q.H && /^(ot|nt|u|d)/.test(p.id) ? Q.H : null, p.id === 'dnt' ? Q.H2 : null].filter(Boolean), mark: [Q.S, p.px(Q)], xlab: Q.model === 'bach' || Q.model === 'b76' ? 'forward' : 'spot' }); };
  if (p.mc) setTimeout(run, 30); else run(); }
/* ---------- profiles ---------- */
function famVals(fam, Q) { if (fam === 's') return Q.model === 'bach' ? [0.5, 1, 1.5, 2].map(m => m * Q.s) : [0.1, 0.2, 0.3, 0.4];
  if (fam === 'T') return [1, 0.25, 1 / 12, 1 / 52]; if (fam === 'r') return [0, 0.02, 0.05, 0.08];
  return Q.model === 'bach' ? [-1, 0, 1].map(m => Q.K + m * Q.s * Math.sqrt(Q.T)) : [0.9, 1, 1.1].map(m => m * Q.K); }
function famLab(fam, v) { if (fam === 's') return P.model === 'bach' ? 'σN ' + f2(v, 2) : 'vol ' + pct(v, 0); if (fam === 'T') return v >= 1 ? f2(v, 1) + 'y' : v > 0.2 ? Math.round(v * 12) + 'm' : v > 0.05 ? '1m' : Math.round(v * 52) + 'w'; if (fam === 'r') return 'r ' + pct(v, 0); return 'K ' + f2(v, 1); }
const PEXP = {
  d: { s: 'Higher vol flattens delta: out-of-the-money options gain delta, in-the-money ones lose it, and the slope (gamma) spreads over a wider range of spots.', T: 'Shorter expiry turns delta into a step at the strike: near expiry the option is either in or out.', r: 'Higher rates push the forward up, so call deltas rise and the whole curve shifts left (for puts, right).', K: 'Moving the strike simply slides the delta curve along the spot axis.' },
  g: { s: 'Gamma at the money ∝ 1/σ: double the vol and the hump halves in height and doubles in width. Far from the strike, more vol means more gamma.', T: 'Gamma at the money ∝ 1/√T: a one-week option has √52 ≈ 7 times the gamma of a one-year option, concentrated in a narrow spike.', r: 'Rates barely move gamma; they shift the peak towards the forward.', K: 'The gamma hump sits at the strike (slightly below it for long-dated options).' },
  v: { s: 'Vega at the money is almost independent of vol, but out-of-the-money vega rises with vol: the wings come alive.', T: 'Vega ∝ √T: long-dated options carry the vega, short-dated ones the gamma.', r: 'Rates shift the vega hump with the forward.', K: 'Vega peaks near the strike.' },
  t: { s: 'Theta at the money ∝ σ: higher vol means a bigger daily rent for the same gamma.', T: 'Theta per day ∝ 1/√T: the last weeks cost the most. A one-week ATM option loses about 7 times as much per day as a one-year option.', r: 'With rates, deep in-the-money European puts can have positive theta.', K: 'Theta is most negative near the strike, mirroring gamma (theta = −½Γσ²S² at zero rates).' },
  vanna: { s: 'Vanna (∂Δ/∂σ) is positive for strikes above spot and negative below; higher vol spreads it out.', T: 'Short-dated vanna is large and concentrated near the strike.', r: 'Rates shift vanna with the forward.', K: 'Vanna changes sign at the strike: it is what a risk reversal trades.' },
  volga: { s: 'Volga (∂vega/∂σ) is near zero at the money and positive in the wings: it is what a butterfly trades.', T: 'Volga grows with expiry because vega does.', r: 'Rates shift volga with the forward.', K: 'Volga peaks in the wings, roughly at the 10–25 delta points.' },
  charm: { s: 'Charm (delta decay) is the overnight drift of the hedge; higher vol spreads it.', T: 'Charm explodes into expiry: deltas race to 0 or 1.', r: 'Rates add a carry term to delta decay.', K: 'Out-of-the-money delta decays towards 0, in-the-money towards 1.' },
  p: { s: 'More vol lifts the value everywhere, most at the strike.', T: 'Time value ∝ √T: it decays slowly at first and fast at the end.', r: 'Rates raise calls and lower puts through the forward and discounting.', K: 'Higher strikes make calls cheaper and puts dearer.' } };
let pAnim = null;
function drawProfiles() { const g = $('#pg').value, fam = $('#pf').value, id = $('#ppay').value, p = PAYMAP[id], Q = { ...P, ...(PDEF[id] || {}) };
  if (P.model === 'bach') Object.assign(Q, { K: P.K }); const vals = famVals(fam, Q), xs = spotGrid({ ...Q, T: Math.max(Q.T, 0.25) }, 81);
  const mk = v => xs.map(S => { const R = { ...Q, S, [fam]: v }; return g === 'p' ? p.px(R) : greeks(p.px, R, false)[g]; });
  const ser = vals.map((v, i) => ({ x: xs, y: mk(v), c: COLS[i], w: 1.6 }));
  const sl = +$('#pslide').value / 100, lo = Math.min(...vals), hi = Math.max(...vals), hv = fam === 'T' ? Math.exp(Math.log(lo) + (Math.log(hi) - Math.log(lo)) * sl) : lo + (hi - lo) * sl;
  ser.push({ x: xs, y: mk(hv), c: '#14395c', w: 3.2 }); $('#pslv').textContent = famLab(fam, hv);
  chart($('#cprof'), ser, { vlines: [Q.K], xlab: 'spot' });
  $('#plegend').innerHTML = vals.map((v, i) => `<span><i style="background:${COLS[i]}"></i>${famLab(fam, v)}</span>`).join('') + `<span><i style="background:#14395c;height:5px"></i>slider: ${famLab(fam, hv)}</span>`;
  $('#pexpl').textContent = (PEXP[g] || {})[fam] || ''; }
/* ---------- one input at a time ---------- */
const OI = { S: [0.7, 1.3], s: [0.02, 0.8], T: [1 / 365, 3], r: [-0.01, 0.1], q: [0, 0.08] };
let OIV = {};
function oiSetup() { const box = $('#oisl'); const p = PAYMAP[PAYID]; OIV = {};
  const keys = ['S', 's', 'T', 'r'].concat(P.model === 'bs' || P.model === 'gk' ? ['q'] : []);
  box.innerHTML = keys.map(k => { let lo, hi, v = P[k]; if (k === 'S') { lo = P.S * 0.7; hi = P.S * 1.3; } else if (k === 's' && P.model === 'bach') { lo = P.s * 0.2; hi = P.s * 3; } else [lo, hi] = OI[k];
    if (k === 'T') hi = Math.max(3, P.T * 1.5);
    return `<label>${labelFor(k).replace(' (%)', '')} <output id="oo-${k}"></output><input type="range" data-k="${k}" min="${lo}" max="${hi}" step="${(hi - lo) / 400}" value="${v}"></label>`; }).join('') +
    `<label>Greek on chart<select id="oig">${GL.map(g => `<option value="${g[0]}"${g[0] === 'p' ? ' selected' : ''}>${g[1]}</option>`).join('')}</select></label><button class="btn ghost" id="oireset" type="button">Reset to base</button>`;
  box.querySelectorAll('input[type=range]').forEach(i => i.addEventListener('input', () => { OIV[i.dataset.k] = +i.value; oiDraw(); }));
  $('#oig').addEventListener('change', oiDraw); $('#oireset').addEventListener('click', oiSetup); oiDraw(); }
function fmtIn(k, v) { if (k === 'T') return v < 1 / 12 ? Math.round(v * 365) + ' days' : f2(v, 2) + ' y'; if (isPct(k)) return pct(v, 1); return f2(v, P.S < 10 ? 4 : 2); }
function oiDraw() { const p = PAYMAP[PAYID]; if (p.mc) { $('#oitab').innerHTML = '<tr><td>This view uses closed-form payoffs. Choose a vanilla, combination, digital, touch or barrier in the Pricer.</td></tr>'; $('#oiexpl').textContent = ''; chart($('#coi'), []); return; }
  const B = { ...P }, Nw = { ...P, ...OIV }; Object.keys(OI).forEach(k => { const o = $('#oo-' + k); if (o) o.textContent = fmtIn(k, Nw[k]); });
  const g0 = greeks(p.px, B, false), g1 = greeks(p.px, Nw, false);
  $('#oitab').innerHTML = '<tr><th></th><th>Base</th><th>Now</th><th>Change</th></tr>' + GL.map(([k, l]) => { const ch = g1[k] - g0[k]; return `<tr><td>${l}</td><td>${fg(g0[k])}</td><td>${fg(g1[k])}</td><td class="${ch > 1e-12 ? 'up' : ch < -1e-12 ? 'dn' : ''}">${ch > 0 ? '+' : ''}${fg(ch)}</td></tr>`; }).join('');
  const gk = $('#oig').value, xs = spotGrid({ ...B, T: Math.max(B.T, 0.25) }, 61), ys = Q => xs.map(S => gk === 'p' ? p.px({ ...Q, S }) : greeks(p.px, { ...Q, S }, false)[gk]);
  chart($('#coi'), [{ x: xs, y: ys(B), c: '#9aa3b2', w: 2, dash: [5, 4] }, { x: xs, y: ys(Nw), c: '#0f6f73', w: 3 }], { vlines: [B.K], mark: [Nw.S, gk === 'p' ? g1.p : g1[gk]], xlab: 'spot' });
  const dS = Nw.S - B.S, ds = (Nw.s - B.s) * 100, dT = (B.T - Nw.T) * 365, dr = (Nw.r - B.r) * 100, dq = (Nw.q - B.q) * 100, msg = [];
  const tay = g0.d * dS + 0.5 * g0.g * dS * dS + g0.v * ds + g0.t * dT + g0.rho * dr + g0.vanna * dS * ds + 0.5 * g0.volga * ds * ds;
  if (Math.abs(dS) > 1e-9) msg.push(`Spot ${dS > 0 ? 'up' : 'down'} ${f2(Math.abs(dS), 2)}: delta × move = ${fg(g0.d * dS)} and the gamma term ½Γ·dS² = ${fg(0.5 * g0.g * dS * dS)} (always a gain for a long-gamma position). Delta moves by about Γ × dS = ${fg(g0.g * dS)}.`);
  if (Math.abs(ds) > 1e-9) msg.push(`Vol ${ds > 0 ? 'up' : 'down'} ${f2(Math.abs(ds), 1)} points: vega × change = ${fg(g0.v * ds)}; volga adds ${fg(0.5 * g0.volga * ds * ds)}. Delta shifts by vanna × change = ${fg(g0.vanna * ds)}. Higher vol widens every Greek profile: gamma lower and broader, theta larger.`);
  if (Math.abs(dT) > 1e-9) msg.push(`${dT > 0 ? 'Time passes' : 'Expiry extended'} by ${f2(Math.abs(dT), 0)} days: theta × days = ${fg(g0.t * dT)} (theta per day itself ${dT > 0 ? 'grows' : 'shrinks'} roughly as 1/√T). Profiles ${dT > 0 ? 'sharpen as if vol had fallen' : 'flatten as if vol had risen'}, because only σ√T matters.`);
  if (Math.abs(dr) > 1e-9) msg.push(`Rate ${dr > 0 ? 'up' : 'down'} ${f2(Math.abs(dr), 2)}%: rho × change = ${fg(g0.rho * dr)}. Rates act through the forward and discounting${P.model === 'b76' || P.model === 'bach' ? ' (on a forward only the discounting moves)' : ''}.`);
  if (Math.abs(dq) > 1e-9) msg.push(`${P.model === 'gk' ? 'Foreign rate' : 'Dividend yield'} ${dq > 0 ? 'up' : 'down'} ${f2(Math.abs(dq), 2)}%: the forward falls by about S × change × T, so calls lose and puts gain.`);
  $('#oiexpl').innerHTML = msg.length ? msg.map(m => `<p style="margin:0 0 6px">${m}</p>`).join('') + `<p style="margin:0"><b>Taylor check</b>: sum of the Greek terms ${fg(tay)} against the true change ${fg(g1.p - g0.p)}${Math.abs(g1.p - g0.p) > 1e-9 ? ' (' + pct(tay / (g1.p - g0.p) - 1) + ' gap: higher-order terms)' : ''}.</p>` : 'Drag a slider: the table shows how every Greek responds and the chart overlays the profile before and after.'; }
/* ---------- rules sheet ---------- */
const BQ = { ...BASE };
const vb = (Q, cp, K, s) => vanilla({ ...BASE, ...Q }, cp, K, s);
function varStrike(skew) { // vol(K) = 20% + skew·ln(K/F), 1y, F = 100; K_var = (2/T)∫ Q(K)/K² dK
  const vol = K => Math.max(0.05, 0.2 + skew * Math.log(K / 100)); let s = 0; const n = 4000, lo = 20, hi = 500;
  for (let i = 0; i < n; i++) { const K = lo + (hi - lo) * (i + 0.5) / n, Qv = K < 100 ? gbs(-1, 100, K, 1, 0, 0, vol(K)) : gbs(1, 100, K, 1, 0, 0, vol(K)); s += Qv / (K * K) * (hi - lo) / n; }
  return Math.sqrt(2 * s); }
function put30(skew) { let K = 90; for (let i = 0; i < 40; i++) { const s = 0.2 + skew * Math.log(K / 100), d1 = (Math.log(100 / K) + 0.5 * s * s) / s; K += (N(d1) - 1 + 0.3) * 20; } return 0.2 + skew * Math.log(K / 100); }
const RULES = [
 ['Vanillas and Greeks'],
 ['ATM call', '0.4 × S × σ√T', () => 0.4 * 100 * 0.2, () => vb({}, 1, 100), 'call', {}],
 ['ATM straddle', '0.8 × S × σ√T', () => 16, () => 2 * vb({}, 1, 100), 'straddle', {}],
 ['110 call (OTM)', 'Normal approximation, z = ln(F/K)/σ√T', () => normApprox(BQ, 1, 110), () => vb({}, 1, 110), 'call', { K: 110 }],
 ['90 put (OTM)', 'Normal approximation', () => normApprox(BQ, -1, 90), () => vb({}, -1, 90), 'put', { K: 90 }],
 ['ATM call with r = 5%', '0.4·F·σ√T·DF + ½(S − K·DF)', () => { const F = 100 * Math.exp(0.05); return 0.4 * F * 0.2 * Math.exp(-0.05) + 0.5 * (100 - 100 * Math.exp(-0.05)); }, () => vb({ r: 0.05 }, 1, 100), 'call', { r: 0.05 }],
 ['Implied vol from a 7.97 ATM price', 'σ ≈ √(2π) × C / (F√T)', () => Math.sqrt(2 * Math.PI) * vb({}, 1, 100) / 100 * 100, () => 20, 'call', {}, '%'],
 ['ATM delta', '0.5 + 0.2 σ√T', () => 0.54, () => greeks(PAYMAP.call.px, BQ).d, 'call', {}],
 ['ATM gamma', '0.4 / (S σ√T)', () => 0.02, () => greeks(PAYMAP.call.px, BQ).g, 'call', {}],
 ['ATM vega per vol point', '0.4 × S√T / 100', () => 0.4, () => greeks(PAYMAP.call.px, BQ).v, 'call', {}],
 ['ATM theta per day', '−½ Γ σ² S² / 365', () => -0.5 * 0.02 * 0.04 * 1e4 / 365, () => greeks(PAYMAP.call.px, BQ).t, 'call', {}],
 ['1-week ATM gamma', 'Γ(1y) × √52', () => 0.02 * Math.sqrt(52), () => greeks(PAYMAP.call.px, { ...BQ, T: 1 / 52 }).g, 'call', { T: 1 / 52 }],
 ['ATM gamma at 40% vol', 'Γ(20%) ÷ 2', () => 0.01, () => greeks(PAYMAP.call.px, { ...BQ, s: 0.4 }).g, 'call', { s: 0.4 }],
 ['Combinations'],
 ['Call spread 100/110', 'Width × digital at 105', () => 10 * N(d2of(BQ, 105)), () => vb({}, 1, 100) - vb({}, 1, 110), 'cspread', PDEF.cspread],
 ['Butterfly 90/100/110', 'Density × width²', () => PAYMAP.fly.rule(BQ).v, () => PAYMAP.fly.px({ ...BQ, w: 10 }), 'fly', PDEF.fly],
 ['Strangle 90/110', 'Sum of OTM legs by the normal rule', () => normApprox(BQ, -1, 90) + normApprox(BQ, 1, 110), () => vb({}, -1, 90) + vb({}, 1, 110), 'strangle', PDEF.strangle],
 ['25-delta risk reversal, call 19% / put 22%', 'Flat RR + vega₂₅ × (σc − σp)', () => (vb({}, 1, 116.75) - vb({}, -1, 89.15)) + 0.318 * (19 - 22), () => vb({}, 1, 116.75, 0.19) - vb({}, -1, 89.15, 0.22), 'rr', PDEF.rr],
 ['Zero-cost collar 90 put / 112.68 call', 'Put = call when strikes are symmetric in d', () => 0, () => vb({}, -1, 90) - vb({}, 1, 112.68), 'collar', PDEF.collar],
 ['Digitals, touches and barriers'],
 ['ATM digital call', '½ + 0.4·d₂', () => 0.5 + 0.4 * d2of(BQ, 100), () => N(d2of(BQ, 100)), 'digc', {}],
 ['110 digital call', '½ + 0.4·d₂', () => 0.5 + 0.4 * d2of(BQ, 110), () => N(d2of(BQ, 110)), 'digc', { K: 110 }],
 ['One-touch 110, r = 5%', '2 × digital at the barrier (drift ignored: shows the drift effect)', () => 2 * digital({ ...BQ, r: 0.05 }, 1, 110), () => DF({ ...BQ, r: 0.05 }) * touchProb(100, 110, 1, 0.05, 0.2), 'ot', { H: 110, r: 0.05 }],
 ['Double no-touch 90/110, 3 months (daily)', '1 − OT(90) − OT(110)', () => PAYMAP.dnt.rule({ ...BQ, ...PDEF.dnt }).v, () => mcDNT({ ...BQ, ...PDEF.dnt }), 'dnt', PDEF.dnt, '', 1],
 ['Down-and-in put 100/80 (zero rates)', 'P(touch 80) × the 100 put valued at spot 80 with half the time left', () => touchProb(100, 80, 1, 0, 0.2) * gbs(-1, 80, 100, 0.5, 0, 0, 0.2), () => PAYMAP.dip.px({ ...BQ, H: 80 }), 'dip', { H: 80 }],
 ['Down-and-out + down-and-in put (100/80)', 'In + out = vanilla (exact identity)', () => vb({}, -1, 100), () => PAYMAP.dip.px({ ...BQ, H: 80 }) + PAYMAP.dop.px({ ...BQ, H: 80 }), 'dop', { H: 80 }],
 ['Up-and-out call 100/120, daily', 'BGK barrier shift e^{0.5826σ√Δt}', () => PAYMAP.uocd.rule({ ...BQ, H: 120 }).v, () => mcUOCdaily({ ...BQ, H: 120 }), 'uocd', PDEF.uocd, '', 1],
 ['Path-dependent'],
 ['Arithmetic Asian call (daily, ATM)', 'BS with σ/√3', () => gbs(1, 100, 100, 1, 0, 0, 0.2 / Math.sqrt(3)), () => mcAsian(BQ), 'asian', {}, '', 1],
 ['Fixed-strike lookback call, K 100', '2 × ATM call', () => 2 * vb({}, 1, 100), () => mcLook(BQ), 'look', {}, '', 1],
 ['Cliquet: 12 monthly ATM resets', '√12 × 1y ATM', () => Math.sqrt(12) * vb({}, 1, 100), () => 12 * vb({ T: 1 / 12 }, 1, 100), 'call', {}],
 ['Chooser (choose at 6m)', 'C(T) + P(t) at zero rates', () => vb({}, 1, 100) + vb({ T: 0.5 }, -1, 100), () => chooser(100, 100, 1, 0.5, 0, 0, 0.2), 'chooser', PDEF.chooser],
 ['Variance swap strike, skew −0.15 per ln K', 'Vol at the 30-delta put', () => 100 * put30(-0.15), () => 100 * varStrike(-0.15), 'call', {}, '%'],
 ['Variance swap strike, skew −0.30 per ln K', 'Vol at the 30-delta put (breaks down: the 1/K² weights load on the expensive low strikes; strikes 20–500, vol floor 5%)', () => 100 * put30(-0.30), () => 100 * varStrike(-0.30), 'call', {}, '%'],
 ['Multi-asset'],
 ['Basket vol, 20% and 30%, ρ 0.5', 'Average vol × √((1 + ρ)/2)', () => 25 * Math.sqrt(0.75), () => 100 * Math.sqrt(0.25 * 0.04 + 0.25 * 0.09 + 2 * 0.25 * 0.5 * 0.2 * 0.3), 'call', {}, '%'],
 ['Worst-of call, ρ 0.5', 'Minimum as one asset (rough)', () => PAYMAP.woc.rule(BQ).v, () => mcRainK(BQ, 'woc'), 'woc', PDEF.woc, '', 1],
 ['Best-of call, ρ 0.5', 'Maximum as one asset', () => PAYMAP.boc.rule(BQ).v, () => mcRainK(BQ, 'boc'), 'boc', PDEF.boc, '', 1],
 ['Worst-of put, ρ 0.5', 'Put on the minimum', () => PAYMAP.wop.rule(BQ).v, () => mcRainK(BQ, 'wop'), 'wop', PDEF.wop, '', 1],
 ['Spread option 100 − 95 − 5 (30/25%, ρ 0.8)', 'Kirk', () => PAYMAP.kirk.rule({ ...BQ, ...PDEF.kirk }).v, () => mcSpread({ ...BQ, ...PDEF.kirk }), 'kirk', PDEF.kirk, '', 1],
 ['Quanto forward factor (ρ 0.3, 20%, 10%)', '1 − ρσSσX T', () => 1 - 0.3 * 0.2 * 0.1, () => Math.exp(-0.3 * 0.2 * 0.1), 'call', {}],
 ['Rates, credit, FX and commodities'],
 ['5y10y swaption, σN 100bp, A 7.8 (%)', '0.4 × σN√T × A', () => 0.4 * 1 * Math.sqrt(5) * 7.8, () => vanilla({ ...BQ, model: 'bach', S: 4, K: 4, s: 1, T: 5, A: 7.8 }, 1, 4), 'call', { model: 'bach', S: 4, K: 4, s: 1, T: 5, A: 7.8 }],
 ['Caplet, 1y, σN 90bp, 3m accrual (bp)', '0.4 × σN√T × 0.25 × DF', () => 100 * 0.4 * 0.9 * 0.25 * Math.exp(-0.04), () => 100 * vanilla({ ...BQ, model: 'bach', S: 4, K: 4, s: 0.9, T: 1, A: 0.25, r: 0.04 }, 1, 4), 'call', { model: 'bach', S: 4, K: 4, s: 0.9, T: 1, A: 0.25, r: 0.04 }],
 ['CDS option 6m, 100bp, 50%, annuity 4.3 (bp)', '0.4 × F σ√T × A', () => 0.4 * 100 * 0.5 * Math.sqrt(0.5) * 4.3, () => vanilla({ ...BQ, model: 'b76', S: 100, K: 100, s: 0.5, T: 0.5, A: 4.3 }, 1, 100), 'call', { model: 'b76', S: 100, K: 100, s: 0.5, T: 0.5, A: 4.3 }],
 ['EURUSD 3m ATMF call, 8% (pips)', '0.4 × F σ√T × DF', () => 1e4 * 0.4 * 1.10 * Math.exp(0.005) * 0.08 * 0.5 * Math.exp(-0.0125), () => 1e4 * vanilla({ ...BQ, model: 'gk', S: 1.1, K: 1.1 * Math.exp(0.005), s: 0.08, T: 0.25, r: 0.05, q: 0.03 }, 1, 1.1 * Math.exp(0.005)), 'call', PRESETS[3][1]],
 ['Crude 80, 6m ATM, 35%', '0.4 × F σ√T × DF', () => 0.4 * 80 * 0.35 * Math.sqrt(0.5) * Math.exp(-0.025), () => vanilla({ ...BQ, model: 'b76', S: 80, K: 80, s: 0.35, T: 0.5, r: 0.05 }, 1, 80), 'call', PRESETS[5][1]],
 ['Structured notes'],
 ['Autocall: P(call at year 1)', 'N(−σ√t/2)', () => N(-0.1), () => autocallStats({ ...BQ, ...PDEF.autocall }).pk[1], 'autocall', PDEF.autocall, '', 1],
 ['Autocall: value change from 20% to 30% vol', '≈ −0.8 per vol point × 10', () => -8, () => autocallStats({ ...BQ, ...PDEF.autocall, s: 0.3 }).v - autocallStats({ ...BQ, ...PDEF.autocall }).v, 'autocall', PDEF.autocall, '', 1],
 ['Accumulator: P(touch 105 in 1y)', '2N(−ln(H/S)/σ√T)', () => touchProb(100, 105, 1, 0, 0.2), () => accumStats({ ...BQ, ...PDEF.accum }).touch, 'accum', PDEF.accum, '', 1],
 ['Accumulator: expected days alive', 'Σ P(no touch by day t), continuous touch (daily fixings miss some touches)', () => { let s = 0; for (let k = 1; k <= 252; k++) s += 1 - touchProb(100, 105, k / 252, 0, 0.2); return s; }, () => accumStats({ ...BQ, ...PDEF.accum }).days, 'accum', PDEF.accum, '', 1],
 ['TARF: expected fixings', 'Naive: target ÷ average winning gain (fails: ignores losing months)', () => { const st = tarfStats({ ...BQ, ...PDEF.tarf }); return 10 / st.avgGain; }, () => tarfStats({ ...BQ, ...PDEF.tarf }).fix, 'tarf', PDEF.tarf, '', 1],
 ['Reverse convertible coupon, 1y ATM', 'Coupon ≈ sold put ÷ annuity', () => 0.4 * 100 * 0.2, () => vb({}, -1, 100), 'put', {}],
 ['Skew, volatility payoffs and memory notes'],
 ['Digital call with skew b = −0.15', 'N(d₂) − vega × b / K', () => PAYMAP.digskew.rule({ ...BQ, ...PDEF.digskew }).v, () => PAYMAP.digskew.px({ ...BQ, ...PDEF.digskew }), 'digskew', PDEF.digskew],
 ['90 put with skew b = −0.15', 'Flat price + vega × (σ_K − σ_ATM)', () => PAYMAP.skewput.rule({ ...BQ, ...PDEF.skewput }).v, () => PAYMAP.skewput.px({ ...BQ, ...PDEF.skewput }), 'skewput', PDEF.skewput],
 ['Vol swap strike, Heston ξ 0.5 (vol pts)', '√K_var − Var(σ²)/(8K_var^1.5)', () => PAYMAP.volswap.rule({ ...BQ }).v, () => PAYMAP.volswap.px({ ...BQ }), 'volswap', {}, '', 1],
 ['Corridor 90–110 strike (vol pts)', 'σ × √(average of P(inside) at T/3 and T/2)', () => PAYMAP.corr.rule({ ...BQ, ...PDEF.corr }).v, () => PAYMAP.corr.px({ ...BQ, ...PDEF.corr }), 'corr', PDEF.corr],
 ['Down-corridor below 100 (vol pts)', 'σ × √P(S < 100) at T/3 and T/2', () => PAYMAP.corr.rule({ ...BQ, H: 0, H2: 100 }).v, () => PAYMAP.corr.px({ ...BQ, H: 0, H2: 100 }), 'corr', { H: 0, H2: 100 }],
 ['Parisian DOC 100/90, 5-day window', 'DOC with H·e^{−0.9σ√D}', () => PAYMAP.paris.rule({ ...BQ, ...PDEF.paris }).v, () => PAYMAP.paris.px({ ...BQ, ...PDEF.paris }), 'paris', PDEF.paris, '', 1],
 ['Timer call, budget 0.04, r = 0', 'BS with total vol √V', () => PAYMAP.timer.rule({ ...BQ, ...PDEF.timer }).v, () => PAYMAP.timer.px({ ...BQ, ...PDEF.timer }), 'timer', PDEF.timer, '', 1],
 ['Call on 10% vol-target index', 'BS at the target vol', () => PAYMAP.vt.rule({ ...BQ, ...PDEF.vt }).v, () => PAYMAP.vt.px({ ...BQ, ...PDEF.vt }), 'vt', PDEF.vt, '', 1],
 ['Phoenix: P(coupon year 1), barrier 70', 'N(d₂) at the coupon barrier', () => N((Math.log(1 / 0.7) - 0.02) / 0.2), () => phoenixStats({ ...BQ, ...PDEF.phoenix }).pc1, 'phoenix', PDEF.phoenix, '', 1],
 ['Bonus certificate 115 / 75', 'S + put(115) − P(touch 75) × put at spot 75, T/2', () => PAYMAP.bonus.rule({ ...BQ, ...PDEF.bonus }).v, () => PAYMAP.bonus.px({ ...BQ, ...PDEF.bonus }), 'bonus', PDEF.bonus],
 ['Discount certificate, cap 110', 'S − call(110)', () => PAYMAP.disc.rule({ ...BQ, ...PDEF.disc }).v, () => PAYMAP.disc.px({ ...BQ, ...PDEF.disc }), 'disc', PDEF.disc],
 ['Reverse convertible KI 70: put value', 'P(touch 70) × put at spot 70, T/2', () => PAYMAP.rc.rule({ ...BQ, ...PDEF.rc }).v, () => PAYMAP.rc.px({ ...BQ, ...PDEF.rc }), 'rc', PDEF.rc],
 ['Exotic Greeks and structured notes (exact or Monte Carlo, precomputed)'],
 ['ATM digital, 1y, 20%', '½ − σ√T/5', () => 0.5 - 0.2 / 5, () => 0.46017, 'call', {}],
 ['Double no-touch 80/120 vega per vol point', '−(π²σT/w²) × DNT / 100', () => -(Math.PI ** 2 * 0.2 / Math.log(1.5) ** 2) * 0.38063 / 100, () => -0.04582, 'call', {}],
 ['Down-and-in call 100/90', '(S/H) × C(H²/S)', () => 100 / 90 * vb({ S: 81 }, 1, 100), () => 1.4982, 'call', {}],
 ['Arithmetic Asian ATM, daily, 1y', 'BS at σ/√3', () => vb({ s: 0.2 / Math.sqrt(3) }, 1, 100), () => 4.575, 'call', {}, '', 1],
 ['Fixed-strike lookback ATM, continuous', 'Sσ√(2T/π)(1 + σ√T/4)', () => 100 * 0.2 * Math.sqrt(2 / Math.PI) * 1.05, () => 16.984, 'call', {}],
 ['Cliquet 12 × monthly (0, 2%)', '12 one-month call spreads', () => 12 * (vb({ T: 1 / 12 }, 1, 100) - vb({ T: 1 / 12 }, 1, 102)), () => 10.09, 'call', {}, '', 1],
 ['Autocall fair coupon, 5y, KI 60', 'E[KI loss] ÷ E[coupon-years] = 7.10 ÷ 1.136', () => 7.10 / 113.6 * 100, () => 6.25, 'call', {}, '%', 1],
 ['Autocall: P(call at year 1)', 'N(−σ/2)', () => N(-0.1), () => 0.462, 'call', {}, '', 1],
 ['Snowball fair coupon, 2y, KO 103, KI 75, 25%', 'E[KI loss] ÷ E[coupon-years] = 7.60 ÷ 0.388', () => 7.60 / 38.8 * 100, () => 19.5, 'call', {}, '%', 1],
 ['Worst-of discount S − E[min], ρ 0.5', '0.4 · S · σ_x √T', () => 0.4 * 100 * Math.sqrt(0.08 - 0.04), () => 7.98, 'call', {}, '', 1],
 ['Quanto forward factor, ρ −0.3', 'e^{−ρσ_Sσ_X T}', () => Math.exp(0.3 * 0.2 * 0.1), () => 1.006, 'call', {}],
 ['Range accrual 95–105 daily, fraction in range', 'P(in range at T/3)', () => N((Math.log(100 / 95) - 0.02 / 3) / (0.2 * Math.sqrt(1 / 3))) - N((Math.log(100 / 105) - 0.02 / 3) / (0.2 * Math.sqrt(1 / 3))), () => 0.3388, 'call', {}, '', 1],
];
let rulesDone = false;
function buildRules() { if (rulesDone) return; rulesDone = true; const tb = $('#rtab');
  tb.innerHTML = '<tr><th>Contract</th><th>Rule</th><th class="num">Rule value</th><th class="num">Exact</th><th class="num">Error</th></tr>' + RULES.map((r, i) => r.length === 1 ? `<tr class="grp"><td colspan="5">${r[0]}</td></tr>` :
    `<tr data-i="${i}"><td>${r[0]}${r[7] ? ' <span class="tiny muted">(MC)</span>' : ''}</td><td>${r[1]}</td><td class="num" id="rv${i}">…</td><td class="num" id="re${i}">…</td><td class="num" id="rr${i}">…</td></tr>`).join('');
  let i = 0; const step = () => { const t0 = performance.now(); while (i < RULES.length && performance.now() - t0 < 60) { const r = RULES[i]; if (r.length > 1) { try { const a = r[2](), b = r[3](), u = r[6] || '';
      document.getElementById('rv' + i).textContent = fg(a) + u; document.getElementById('re' + i).textContent = fg(b) + u;
      const rel = Math.abs(b) > 0.01, e = rel ? a / b - 1 : a - b; document.getElementById('rr' + i).innerHTML = rel ? `<span class="${errClass(e)}">${e >= 0 ? '+' : ''}${pct(e)}</span>` : fg(e); } catch (err) { document.getElementById('rr' + i).textContent = '–'; } } i++; }
    if (i < RULES.length) setTimeout(step, 0); }; step();
  tb.addEventListener('click', e => { const tr = e.target.closest('tr[data-i]'); if (!tr) return; const r = RULES[+tr.dataset.i]; P = { ...BASE, ...r[5] }; PAYID = r[4]; syncAll(); selectTab('pricer'); window.scrollTo(0, 0); });
  $('#rfilt').addEventListener('input', () => { const q = $('#rfilt').value.toLowerCase(); tb.querySelectorAll('tr[data-i]').forEach(tr => tr.hidden = q && !tr.textContent.toLowerCase().includes(q)); }); }
/* ---------- drill ---------- */
const rnd = (a, b, st) => Math.round((a + Math.random() * (b - a)) / st) * st;
const DRILL = [
 () => { const S = rnd(20, 500, 10), s = rnd(0.1, 0.6, 0.05), T = [1 / 52, 1 / 12, 0.25, 0.5, 1, 2][Math.floor(Math.random() * 6)]; const Q = { ...BASE, S, K: S, s, T };
   return { q: `At-the-money call: spot ${S}, vol ${pct(s, 0)}, expiry ${famLab('T', T)}, no rates.`, ex: vanilla(Q, 1, S), rule: `0.4 × ${S} × ${f2(s, 2)} × √${f2(T, 3)} = ${fg(0.4 * S * s * Math.sqrt(T))}`, Q, id: 'call' }; },
 () => { const S = rnd(50, 200, 10), s = rnd(0.1, 0.5, 0.05), T = [0.25, 0.5, 1][Math.floor(Math.random() * 3)]; const Q = { ...BASE, S, K: S, s, T };
   return { q: `At-the-money straddle: spot ${S}, vol ${pct(s, 0)}, ${famLab('T', T)}.`, ex: 2 * vanilla(Q, 1, S), rule: `0.8 × S σ√T = ${fg(0.8 * S * s * Math.sqrt(T))}`, Q, id: 'straddle' }; },
 () => { const s = rnd(0.15, 0.4, 0.05), T = [0.25, 0.5, 1][Math.floor(Math.random() * 3)], Q = { ...BASE, s, T };
   return { q: `Gamma of an ATM option on 100, vol ${pct(s, 0)}, ${famLab('T', T)}.`, ex: greeks(PAYMAP.call.px, Q).g, rule: `0.4 / (S σ√T) = ${fg(0.4 / (100 * s * Math.sqrt(T)))}`, Q, id: 'call' }; },
 () => { const K = rnd(105, 125, 5), s = 0.2, Q = { ...BASE, K };
   return { q: `Digital call (pays 1) struck at ${K}, spot 100, 20% vol, 1 year.`, ex: N(d2of(Q, K)), rule: `½ + 0.4·d₂ with d₂ = ${f2(d2of(Q, K), 3)}: ${fg(0.5 + 0.4 * d2of(Q, K))}`, Q, id: 'digc' }; },
 () => { const H = rnd(105, 125, 5), Q = { ...BASE, H };
   return { q: `One-touch at ${H} (pays 1), spot 100, 20% vol, 1 year, no rates.`, ex: touchProb(100, H, 1, 0, 0.2), rule: `2 × N(d₂ at ${H}) = ${fg(2 * N(d2of(Q, H)))}`, Q, id: 'ot' }; },
 () => { const sN = rnd(0.6, 1.4, 0.1), T = [1, 2, 5, 10][Math.floor(Math.random() * 4)], A = rnd(4, 9, 0.1), Q = { ...BASE, model: 'bach', S: 4, K: 4, s: sN, T, A };
   return { q: `ATM payer swaption: normal vol ${Math.round(sN * 100)}bp, expiry ${T}y, annuity ${f2(A, 1)}. Price in % of notional.`, ex: vanilla(Q, 1, 4), rule: `0.4 × ${f2(sN, 2)} × √${T} × ${f2(A, 1)} = ${fg(0.4 * sN * Math.sqrt(T) * A)}`, Q, id: 'call' }; },
 () => { const w = 10, Q = { ...BASE, K: 100, K2: 110 };
   return { q: 'Call spread 100/110, spot 100, 20% vol, 1 year.', ex: vb({}, 1, 100) - vb({}, 1, 110), rule: `10 × N(d₂ at 105) = ${fg(10 * N(d2of(BQ, 105)))}`, Q, id: 'cspread' }; },
];
let DQ = null, streak = +(localStorage.getItem('lab-streak') || 0), best = +(localStorage.getItem('lab-best') || 0);
function nextDrill() { DQ = DRILL[Math.floor(Math.random() * DRILL.length)](); $('#dq').textContent = DQ.q; $('#dres').innerHTML = ''; $('#dans').value = ''; $('#dstat').textContent = `Streak ${streak} · best ${best}`; }
function checkDrill() { const a = parseFloat($('#dans').value); if (!isFinite(a)) { $('#dres').textContent = 'Type a number first.'; return; }
  const e = a / DQ.ex - 1, ok = Math.abs(e) < 0.1; streak = ok ? streak + 1 : 0; best = Math.max(best, streak); try { localStorage.setItem('lab-streak', streak); localStorage.setItem('lab-best', best); } catch (x) {}
  $('#dres').innerHTML = `<p><b class="${ok ? 'err-ok' : 'err-bad'}">${ok ? 'Within 10%' : 'Off by more than 10%'}</b>: you said ${fg(a)}, exact ${fg(DQ.ex)} (${e >= 0 ? '+' : ''}${pct(e)}).</p><p class="rulebox">Rule: ${DQ.rule}</p><button class="btn ghost" id="dload" type="button">Open in the Pricer</button>`;
  $('#dload').addEventListener('click', () => { P = { ...DQ.Q }; PAYID = DQ.id; syncAll(); selectTab('pricer'); }); $('#dstat').textContent = `Streak ${streak} · best ${best}`; }
/* ---------- tabs and init ---------- */
function selectTab(t) { document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === t)); document.querySelectorAll('.panel').forEach(p => p.hidden = p.id !== 'tab-' + t);
  if (t === 'profiles') { fillProfPay(); drawProfiles(); } if (t === 'oneinput') oiSetup(); if (t === 'rules') buildRules(); if (t === 'drill' && !DQ) nextDrill(); if (t === 'pricer') computePricer();
  try { history.replaceState(null, '', '#' + t); } catch (e) {} }
function fillProfPay() { const sel = $('#ppay'), cur = sel.value || (PAYMAP[PAYID].mc ? 'call' : PAYID); const list = payList(P.model).filter(p => !p.mc);
  sel.innerHTML = list.map(p => `<option value="${p.id}"${p.id === cur ? ' selected' : ''}>${p.name}</option>`).join(''); if (!list.find(p => p.id === cur)) sel.value = 'call'; }
function syncAll() { $('#model').value = P.model; fillPayoffs(); renderInputs(); $('#ppay').innerHTML = ''; computePricer(); }
function init() { $('#preset').innerHTML = '<option value="">Choose a market…</option>' + PRESETS.map((p, i) => `<option value="${i}">${p[0]}</option>`).join('');
  $('#preset').addEventListener('change', e => { const i = e.target.value; if (i === '') return; P = { ...BASE, ...PRESETS[i][1] }; const p = PAYMAP[PAYID]; if (p.mods && !p.mods.includes(P.model)) PAYID = 'call'; syncAll(); });
  $('#model').addEventListener('change', e => { P.model = e.target.value; if (P.model === 'bach' && P.S > 20) Object.assign(P, { S: 4, K: 4, s: 1, T: 5, A: 1, r: 0 }); else if (P.model !== 'bach' && P.s > 0.9) Object.assign(P, { ...BASE, model: P.model }); syncAll(); });
  $('#payoff').addEventListener('change', e => { PAYID = e.target.value; Object.assign(P, PDEF[PAYID] || {}); if (PAYID === 'autocall' || PAYID === 'phoenix') P.T = P.n; renderInputs(); computePricer(); });
  document.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => selectTab(b.dataset.tab)));
  ['pg', 'pf', 'ppay'].forEach(id => $('#' + id).addEventListener('change', drawProfiles)); $('#pslide').addEventListener('input', drawProfiles);
  $('#panim').addEventListener('change', e => { clearInterval(pAnim); if (e.target.checked) { let v = +$('#pslide').value, d = 2; pAnim = setInterval(() => { v += d; if (v >= 100 || v <= 0) d = -d; $('#pslide').value = v; drawProfiles(); }, 90); } });
  $('#dgo').addEventListener('click', checkDrill); $('#dnext').addEventListener('click', nextDrill); $('#dans').addEventListener('keydown', e => { if (e.key === 'Enter') checkDrill(); });
  window.addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(() => { const t = document.querySelector('.tabs [aria-selected=true]').dataset.tab; if (t === 'pricer') computePricer(); if (t === 'profiles') drawProfiles(); if (t === 'oneinput') oiDraw(); }, 200); });
  syncAll(); const h = location.hash.slice(1); if (['pricer', 'profiles', 'oneinput', 'rules', 'drill'].includes(h)) selectTab(h); }
init();
