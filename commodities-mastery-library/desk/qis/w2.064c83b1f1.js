/* QIS desk: widgets for modules that had none. Illustrative, computed live in the browser. No web storage. */
(function () {
  'use strict';
  const W = window.W = window.W || {}, L = window.QL, Q = window.QIS;
  const { lab, chart, rng, gauss, f, C, mean, sd, Phi } = L;
  const sg = (x, d = 1) => (x > 0 ? '+' : x < 0 ? '−' : '') + f(Math.abs(x), d);
  const pc = (x, d = 1) => sg(x, d) + '%';
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const usdm = (x, d = 1) => (x < 0 ? '−$' : '$') + f(Math.abs(x), d) + 'm';
  const corr = (a, b) => { const ma = mean(a), mb = mean(b); let s = 0, x = 0, y = 0; for (let i = 0; i < a.length; i++) { s += (a[i] - ma) * (b[i] - mb); x += (a[i] - ma) ** 2; y += (b[i] - mb) ** 2; } return s / Math.sqrt(x * y || 1); };
  const black = (F, K, s, T) => { if (T <= 0 || s <= 0) return Math.max(F - K, 0); const v = s * Math.sqrt(T), d1 = (Math.log(F / K) + v * v / 2) / v; return F * Phi(d1) - K * Phi(d1 - v); };

  /* F.2 Who pays the premium */
  W.q_premia = h => lab(h, [
    { id: 'H', l: 'Hedgers’ net short position (% of open interest)', min: -20, max: 60, s: 1, v: 30 },
    { id: 's', l: 'Volatility of the future (% a year)', min: 10, max: 60, s: 1, v: 25 },
    { id: 'g', l: 'Speculators’ risk aversion γ', min: .5, max: 5, s: .1, v: 2 },
    { id: 'N', l: 'Speculator capital (1 = normal)', min: .3, max: 3, s: .1, v: 1 },
    { id: 'I', l: 'Inventories (% of normal)', min: 30, max: 160, s: 1, v: 100 }], st => {
    const c = C(), pi = st.g * (st.s / 100) ** 2 * (st.H / 100) / st.N * 100, cost = 7, y = cost * Math.pow(100 / st.I, 2.2), carry = clamp(y - cost, -cost, 60), tot = pi + carry;
    const bars = [[1, pi, c.navy], [2, carry, carry >= 0 ? c.teal : c.bad], [3, tot, c.gold]];
    return { svg: chart([{ pts: bars, bars: 1, c: c.navy }], { h: 230, x0: .4, x1: 3.6, xf: x => ({ 1: 'Insurance (hedgers)', 2: 'Scarcity (carry)', 3: 'Total to a long' })[Math.round(x)] || '', yl: '% a year', alt: 'Premium by payer' }),
      kpi: [['Hedging premium π', pc(pi, 2)], ['Convenience yield y', f(y, 1) + '%'], ['Carry y − (r + u)', pc(carry, 1)], ['Expected return to a long', pc(tot, 1)]],
      say: `Hedgers who are net short ${f(st.H, 0)}% of open interest pay speculators an insurance premium of ${pc(pi, 2)} a year: π = γσ²H ÷ N. Double speculator capital and it halves. Separately, inventories at ${f(st.I, 0)}% of normal give a convenience yield of ${f(y, 1)}% against a ${cost}% cost of storage and financing, so the curve ${carry > 0 ? 'backwardates and longs earn the roll' : 'sits in contango and longs pay the roll'}. Two different payers, two different premia.` };
  }, 'Insurance premium from the hedging-pressure model of P.3; carry from a stylised storage curve with 7% storage plus financing.');

  /* F.4 Same commodity, better seat */
  W.q_rollseat = h => lab(h, [
    { id: 'c', l: 'Twelve-month curve slope (% contango; negative = backwardation)', min: -25, max: 30, s: 1, v: 12 },
    { id: 'tau', l: 'How front-loaded the slope is (months; small = steep front)', min: 1, max: 12, s: .5, v: 3 },
    { id: 'm', l: 'Contract month you hold (seat)', min: 1, max: 12, s: 1, v: 1 }], st => {
    const c = C(), S = 100, E = m => (1 - Math.exp(-m / st.tau)) / (1 - Math.exp(-12 / st.tau)), F = m => S * (1 + st.c / 100 * E(m)), ry = m => (F(m - 1) - F(m)) / F(m) * 1200;
    const bars = []; let best = 1; for (let m = 1; m <= 12; m++) { bars.push([m, ry(m), m === st.m ? c.gold : ry(m) >= 0 ? c.teal : c.navy]); if (ry(m) > ry(best)) best = m; }
    const beta = Math.exp(-(st.m - 1) / 14);
    return { svg: chart([{ pts: bars, bars: 1 }], { h: 220, xl: 'Seat: contract month held, rolled monthly', yl: 'Roll yield, % a year', alt: 'Roll yield by seat' }) + chart([{ pts: Array.from({ length: 13 }, (_, m) => [m, F(m)]), c: c.navy, mark: [[st.m, F(st.m)]] }], { h: 150, xl: 'Months to expiry', yl: 'Price', alt: 'Futures curve' }),
      kpi: [['Front-month roll yield', pc(ry(1), 1)], [`Seat ${st.m} roll yield`, pc(ry(st.m), 1)], ['Saving against the front', pc(ry(st.m) - ry(1), 1)], ['Best seat', 'month ' + best], ['Beta to a spot shock', f(beta, 2)]],
      say: `Holding month ${st.m} and rolling to keep that distance earns ${pc(ry(st.m), 1)} a year if the curve keeps its shape, against ${pc(ry(1), 1)} at the front. ${st.c > 0 ? 'In contango the steepest part of the slide is at the front, so a deferred seat loses less.' : st.c < 0 ? 'In backwardation the front rolls up fastest, so the front seat earns most.' : 'With a flat curve every seat is the same.'} The price is a lower beta (${f(beta, 2)}) to spot shocks, because deferred contracts move less (the Samuelson effect).` };
  }, 'Stylised curve; roll yield is the one-month roll-down at constant curve shape, annualised.');

  /* C.2 What drives carry: the warehouse */
  W.q_inventory = h => lab(h, [
    { id: 'I', l: 'Inventories (% of storage capacity)', min: 5, max: 100, s: 1, v: 45 },
    { id: 'u', l: 'Storage cost (% a year)', min: 0, max: 20, s: .5, v: 3 },
    { id: 'r', l: 'Interest rate (% a year)', min: 0, max: 8, s: .25, v: 4 },
    { id: 'a', l: 'Scarcity sensitivity', min: 1, max: 10, s: .5, v: 4 }], st => {
    const c = C(), y = st.a * (100 / st.I - 1), ceil = st.I > 90 ? (st.I - 90) * 4 : 0, ue = st.u + ceil, net = st.r + ue - y, carry = -net, S = 60;
    const pts = Array.from({ length: 13 }, (_, m) => [m, S * Math.exp(net / 100 * m / 12)]);
    const shape = carry > 0.25 ? 'Backwardation' : carry < -0.25 ? (ceil > 0 ? 'Super-contango' : 'Contango') : 'Flat';
    return { svg: chart([{ pts, c: carry >= 0 ? c.teal : c.bad, w: 2.8 }], { h: 230, xl: 'Months to expiry', yl: 'Futures price ($)', alt: 'Futures curve' }),
      kpi: [['Convenience yield y', f(y, 1) + '%'], ['Effective storage cost', f(ue, 1) + '%'], ['Carry to a long, a year', pc(carry, 1)], ['Curve shape', shape], ['Carry signal', carry > 0 ? 'Long' : 'Short']],
      say: `F = S·e<sup>(r + u − y)T</sup>. With tanks ${f(st.I, 0)}% full the convenience yield is ${f(y, 1)}%, against ${f(st.r + ue, 1)}% for financing plus storage, so carry is ${pc(carry, 1)} a year (${shape.toLowerCase()}). ${ceil > 0 ? 'Above 90% full, spare tank space becomes scarce and storage cost jumps: the curve is pushed into super-contango, as at Cushing in April 2020.' : st.I < 20 ? 'With almost empty tanks nobody can lend stock to the future, so backwardation has no ceiling.' : 'Move inventories and watch the curve tilt: contango is capped by full carry, backwardation is not.'}` };
  }, 'Stylised theory of storage: convenience yield falls as inventories rise, and storage cost rises near full capacity.');

  /* C.3 Designing a carry strategy */
  W.q_carrydesign = h => lab(h, [
    { id: 'rule', l: 'Design', v: 'xs', opts: [['xs', 'Cross-sectional: long top third, short bottom third'], ['ts', 'Time-series: long backwardation, short contango']] },
    { id: 'wt', l: 'Weighting', v: 'iv', opts: [['iv', 'Inverse volatility'], ['eq', 'Equal notional']] },
    { id: 'n', l: 'Markets', min: 6, max: 36, s: 3, v: 24 },
    { id: 'ic', l: 'Skill per bet (information coefficient)', min: 0, max: .15, s: .005, v: .05 },
    { id: 'reg', l: 'How much carry moves together (common carry regime)', min: 0, max: 1, s: .05, v: .5 }], st => {
    const c = C(), r = rng(17), T = 240, n = st.n, vol = Array.from({ length: n }, (_, i) => .03 + .06 * ((i * 37) % n) / n);
    let reg = 0; const port = [], mkt = [], nets = [], cum = [[0, 0]]; let cc = 0;
    for (let t = 0; t < T; t++) {
      reg = .9 * reg + Math.sqrt(1 - .81) * gauss(r) * st.reg; const fm = .045 * gauss(r) + .006 * reg;
      const cs = vol.map(() => reg + gauss(r)), ret = cs.map((x, i) => fm * (vol[i] / .06) + st.ic * x * vol[i] + vol[i] * .9 * gauss(r));
      let w = Array(n).fill(0);
      if (st.rule === 'xs') { const o = cs.map((x, i) => [x, i]).sort((a, b) => b[0] - a[0]), k = Math.floor(n / 3); o.slice(0, k).forEach(e => w[e[1]] = 1); o.slice(-k).forEach(e => w[e[1]] = -1); }
      else w = cs.map(x => Math.sign(x));
      w = w.map((x, i) => x * (st.wt === 'iv' ? .06 / vol[i] : 1)); const g = w.reduce((a, b) => a + Math.abs(b), 0) || 1; w = w.map(x => x / g);
      const p = w.reduce((a, x, i) => a + x * ret[i], 0); port.push(p); mkt.push(fm); nets.push(w.reduce((a, b) => a + b, 0)); cc += p; cum.push([(t + 1) / 12, cc * 100]);
    }
    const sr = mean(port) / sd(port) * Math.sqrt(12), rho = corr(port, mkt), ne = mean(nets.map(Math.abs)) * 100;
    return { svg: chart([{ pts: cum, c: sr > 0 ? c.teal : c.bad, w: 2.6 }], { h: 230, xl: 'Years (simulated)', yl: 'Cumulative return, %', alt: 'Carry strategy cumulative return' }),
      kpi: [['Sharpe ratio', f(sr, 2)], ['Average net exposure', f(ne, 0) + '%'], ['Correlation with commodities', f(rho, 2)], ['Fundamental-law guide IC × √(12N)', f(st.ic * Math.sqrt(12 * n), 2)]],
      say: st.rule === 'xs' ? `The cross-sectional design is long and short in equal size, so net exposure averages ${f(ne, 0)}% and correlation with the commodity market is ${f(rho, 2)}: it earns relative scarcity, not the cycle. Its Sharpe of ${f(sr, 2)} sits below the fundamental-law guide because bets are not independent.` : `The time-series design goes long every backwardated market, so when carry moves together it carries market beta: net exposure averages ${f(ne, 0)}% and correlation with commodities is ${f(rho, 2)}. Turn the common carry regime up and watch the exposure grow.` };
  }, 'Simulated 20 years of monthly returns; markets differ in volatility; carry predicts returns with the chosen information coefficient.');

  /* C.4 Basis-momentum */
  W.q_basismom = h => lab(h, [
    { id: 'r1', l: 'Front contract return over 12 months (%)', min: -40, max: 60, s: 1, v: 25 },
    { id: 'r2', l: 'Second contract return over 12 months (%)', min: -40, max: 60, s: 1, v: 12 },
    { id: 's0', l: 'Second-over-front slope 12 months ago (%)', min: -10, max: 10, s: .5, v: 2 }], st => {
    const c = C(), F1a = 100, F2a = 100 * (1 + st.s0 / 100), F1b = F1a * (1 + st.r1 / 100), F2b = F2a * (1 + st.r2 / 100), bm = st.r1 - st.r2;
    const crv = (a, b) => Array.from({ length: 6 }, (_, i) => [i + 1, a + (b - a) * (i === 0 ? 0 : 1 + (i - 1) * .35)]);
    const slopeNow = (F2b / F1b - 1) * 100;
    return { svg: chart([{ pts: crv(F1a, F2a), c: c.muted, dash: '6 4', l: '12 months ago' }, { pts: crv(F1b, F2b), c: bm > 0 ? c.teal : c.bad, l: 'Today', mark: [[1, F1b], [2, F2b]] }], { h: 240, xl: 'Contract (1 = front)', yl: 'Price', alt: 'Curve then and now' }),
      kpi: [['Basis-momentum r₁ − r₂', sg(bm, 1) + ' pts'], ['Signal', bm > 2 ? 'Long' : bm < -2 ? 'Short' : 'Neutral'], ['Slope then', pc(st.s0, 1)], ['Slope now', pc(slopeNow, 1)]],
      say: `The front returned ${pc(st.r1, 0)} and the second contract ${pc(st.r2, 0)}, so basis-momentum is ${sg(bm, 1)} points: the front has been ${bm > 0 ? 'strengthening against the back, a sign of inventory stress that the market absorbs slowly' : bm < 0 ? 'weakening against the back, a sign that stocks are building' : 'moving with the back, so there is no signal'}. Boons and Porras Prado show this predicts both spot and term premia better than carry or momentum alone.` };
  }, 'Two stylised curves; the signal is the 12-month front return minus the second-contract return.');

  /* M.2 Slow information diffusion */
  W.q_diffusion = h => lab(h, [
    { id: 'lam', l: 'Speed at which news is absorbed each week (λ)', min: .05, max: 1, s: .01, v: .15 },
    { id: 'phi', l: 'Feedback trading (chasing last week’s move, φ)', min: 0, max: .7, s: .02, v: .2 },
    { id: 'J', l: 'Size of the news (% change in fair value)', min: 5, max: 40, s: 1, v: 20 },
    { id: 'lb', l: 'Momentum look-back (weeks)', min: 1, max: 12, s: 1, v: 4 }], st => {
    const c = C(), n = 70, V = [], P = [100, 100]; for (let t = 0; t < n; t++) V.push(t < 8 ? 100 : 100 + st.J);
    for (let t = 2; t < n; t++) P.push(P[t - 1] + st.lam * (V[t] - P[t - 1]) + st.phi * (P[t - 1] - P[t - 2]));
    let pnl = 0, t90 = null, peak = 0; const cum = [];
    for (let t = 1; t < n; t++) { const pos = t - 1 - st.lb >= 0 ? Math.sign(P[t - 1] - P[t - 1 - st.lb]) : 0; pnl += pos * (P[t] - P[t - 1]); cum.push([t, pnl]); if (t90 == null && t >= 8 && Math.abs(P[t] - 100) >= .9 * st.J) t90 = t - 8; peak = Math.max(peak, P[t]); }
    const over = (peak - (100 + st.J)) / st.J * 100;
    return { svg: chart([{ pts: V.map((v, i) => [i, v]), c: c.gold, dash: '6 4', l: 'Fair value' }, { pts: P.map((v, i) => [i, v]), c: c.navy, l: 'Price' }], { h: 210, xl: 'Weeks', yl: 'Price', alt: 'Price adjusting to news' }) + chart([{ pts: cum, c: pnl > 0 ? c.teal : c.bad, l: 'Momentum P&L' }], { h: 150, xl: 'Weeks', yl: 'P&L, price points', alt: 'Momentum P&L' }),
      kpi: [['Weeks to absorb 90% of the news', t90 == null ? 'not reached' : f(t90, 0)], ['Overshoot beyond fair value', f(Math.max(0, over), 0) + '%'], ['Momentum P&L', sg(pnl, 1) + ' pts'], ['Share of the move captured', f(pnl / st.J * 100, 0) + '%']],
      say: `Fair value jumps ${f(st.J, 0)}% in week 8. ${st.lam > .8 && st.phi < .1 ? 'Prices absorb it at once, so there is nothing left for momentum to catch.' : `Prices take ${t90 == null ? 'longer than the window' : f(t90, 0) + ' weeks'} to absorb 90% of it, and a ${st.lb}-week momentum rule captures ${f(pnl / st.J * 100, 0)}% of the move.`} ${over > 3 ? `Feedback traders push the price ${f(over, 0)}% past fair value, which is why momentum partly reverses later.` : ''}` };
  }, 'Partial-adjustment model: price moves a fraction λ of the gap to fair value each week, plus φ times last week’s change.');

  /* O.1 The volatility risk premium as insurance */
  W.q_vrp = h => lab(h, [
    { id: 'mk', l: 'Market (typical illustrative levels)', v: 'cl', opts: [['cl', 'Crude oil'], ['ng', 'Natural gas'], ['gc', 'Gold'], ['cn', 'Corn']] },
    { id: 'iv', l: 'Implied volatility sold (% a year)', min: 10, max: 90, s: 1, v: 34 },
    { id: 'rv', l: 'Typical realised volatility (% a year)', min: 8, max: 80, s: 1, v: 29 },
    { id: 'jp', l: 'Chance of a spike month (%)', min: 0, max: 20, s: 1, v: 5 },
    { id: 'js', l: 'Spike size (times normal volatility)', min: 1.5, max: 5, s: .1, v: 2.4 }], st => {
    const c = C(), r = rng({ cl: 3, ng: 5, gc: 7, cn: 9 }[st.mk] || 3), N = 600, rvs = []; let prem = 0, claims = 0, wins = 0;
    for (let i = 0; i < N; i++) { let v = st.rv * Math.exp(.22 * gauss(r) - .024); if (r() < st.jp / 100) v *= st.js; rvs.push(v); const p = (st.iv * st.iv - v * v) / (2 * st.iv); if (p > 0) { prem += p; wins++; } else claims -= p; }
    const bins = Array(16).fill(0), top = Math.max(st.iv * 2.2, ...rvs.slice(0, 1)), bw = top / 16; rvs.forEach(v => bins[Math.min(15, Math.floor(v / bw))]++);
    const vrp = st.iv * st.iv - mean(rvs.map(v => v * v)), ev = mean(rvs.map(v => (st.iv * st.iv - v * v) / (2 * st.iv)));
    return { svg: chart([{ pts: bins.map((b, i) => [(i + .5) * bw, b / N * 100, (i + .5) * bw > st.iv ? c.bad : c.teal]), bars: 1 }], { h: 230, vl: [st.iv], xl: 'Realised volatility in a month (% a year); gold line = implied sold', yl: '% of months', alt: 'Distribution of realised volatility' }),
      kpi: [['Variance premium σ²ᵢ − E[σ²ᵣ]', f(vrp, 0) + ' var pts'], ['Expected P&L per $1 of vega', sg(ev, 2) + ' $'], ['Months the seller wins', f(wins / N * 100, 0) + '%'], ['Loss ratio (claims ÷ premiums)', f(claims / Math.max(prem, 1e-9) * 100, 0) + '%']],
      say: `The insurer sells cover at ${f(st.iv, 0)}% implied. Most months realised volatility lands to the left of the gold line (teal bars) and the seller keeps the premium; the red bars are the claims. The loss ratio is ${f(claims / Math.max(prem, 1e-9) * 100, 0)}%: ${claims < prem ? 'below 100%, so the book is profitable on average, which is the variance risk premium' : 'above 100%, so at this price insurance is sold at a loss'}. Raise the spike chance and watch the right tail fatten.` };
  }, '600 simulated months; monthly delta-hedged P&L per unit of vega ≈ (σᵢ² − σᵣ²) ÷ (2σᵢ).');

  /* O.3 Forced flows */
  W.q_flow = h => lab(h, [
    { id: 'q', l: 'Forced flow (% of daily volume)', min: 5, max: 100, s: 5, v: 40 },
    { id: 'd', l: 'Days of public notice', min: 0, max: 10, s: 1, v: 5 },
    { id: 'n', l: 'Competing front-runners', min: 1, max: 20, s: 1, v: 3 },
    { id: 'Y', l: 'Impact constant Y', min: .3, max: 1.5, s: .05, v: .8 },
    { id: 'sig', l: 'Daily volatility (%)', min: .5, max: 4, s: .1, v: 1.8 }], st => {
    const c = C(), imp = st.Y * st.sig * Math.sqrt(st.q / 100) * 100, pre = st.d > 0 ? Math.min(.8, .25 * Math.sqrt(st.d) * (1 - Math.exp(-st.n / 3))) : 0;
    const pool = imp * pre, each = pool / st.n - st.Y * st.sig * Math.sqrt(st.q / 100 * pre / st.n) * 100 * .5, path = [];
    for (let t = -10; t <= 6; t++) { let p = 0; if (t < 0 && st.d > 0 && t >= -st.d) p = imp * pre * (1 + t / st.d) ** 1.5; if (t >= 0) p = imp * Math.exp(-t / 1.5) * (t === 0 ? 1 : .8); path.push([t, p]); }
    return { svg: chart([{ pts: path, c: c.navy, w: 2.6 }], { h: 230, vl: [0], xl: 'Days relative to the forced trade (gold line)', yl: 'Price pressure, bp', alt: 'Price pressure around a forced flow' }),
      kpi: [['Impact paid by the forced trader', f(imp, 0) + ' bp'], ['Captured by front-runners', f(pool, 0) + ' bp'], ['Net edge per front-runner', sg(each, 1) + ' bp'], ['Forced trader’s cost if unannounced', f(imp * (1 - pre * .2), 0) + ' bp']],
      say: `Square-root impact: a flow of ${f(st.q, 0)}% of daily volume moves the price about ${f(imp, 0)} bp. ${st.d === 0 ? 'With no notice nobody can position early, so the liquidity provider who takes the other side on the day earns the reversal.' : `With ${st.d} days of notice, front-runners position early and take ${f(pool, 0)} bp of it; split ${st.n} ways and after their own impact each keeps ${sg(each, 1)} bp.`} Add competitors and the edge disappears: forced flows pay whoever is first and uncrowded.` };
  }, 'Square-root impact Y·σ·√(Q/V); the share captured early rises with notice and competition.');

  /* O.4 Multi-factor index */
  W.q_mfi = h => lab(h, [
    { id: 'wc', l: 'Risk weight: carry (%)', min: 0, max: 100, s: 5, v: 35 },
    { id: 'wm', l: 'Risk weight: momentum (%)', min: 0, max: 100, s: 5, v: 30 },
    { id: 'wv', l: 'Risk weight: value (%)', min: 0, max: 100, s: 5, v: 15 },
    { id: 'wo', l: 'Risk weight: volatility carry (%)', min: 0, max: 100, s: 5, v: 20 },
    { id: 'vt', l: 'Volatility target (%)', min: 4, max: 15, s: .5, v: 8 },
    { id: 'tc', l: 'Trading cost, % a year at 10% risk per sleeve', min: 0, max: 2, s: .05, v: .4 }], st => {
    const c = C(), nm = ['Carry', 'Momentum', 'Value', 'Vol carry'], SR = [.5, .45, .3, .6], R = [[1, .2, 0, .3], [.2, 1, -.5, .1], [0, -.5, 1, 0], [.3, .1, 0, 1]];
    let w = [st.wc, st.wm, st.wv, st.wo]; const tot = w.reduce((a, b) => a + b, 0) || 1; w = w.map(x => x / tot);
    let v2 = 0; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) v2 += w[i] * w[j] * R[i][j];
    const pv = Math.sqrt(Math.max(v2, 1e-9)), lev = st.vt / (pv * 10), gross = w.reduce((a, x, i) => a + x * SR[i], 0) / pv, net = gross - st.tc / (pv * 10);
    const rc = w.map((x, i) => x * R[i].reduce((a, r, j) => a + r * w[j], 0) / v2 * 100);
    return { svg: chart([{ pts: rc.map((x, i) => [i + 1, x, [c.teal, c.navy, c.gold, c.bad][i]]), bars: 1 }], { h: 220, x0: .4, x1: 4.6, xf: x => nm[Math.round(x) - 1] || '', yl: 'Share of portfolio risk, %', alt: 'Risk contributions' }),
      kpi: [['Gross Sharpe of the blend', f(gross, 2)], ['Best single sleeve', f(Math.max(...SR), 2)], ['Net Sharpe after costs', f(net, 2)], ['Expected return at target', pc(net * st.vt, 1)], ['Leverage on the sleeves to hit target', f(lev, 2) + '×']],
      say: `Sleeves are scaled to the same 10% risk, combined with your risk weights, then levered ${f(lev, 2)}× to hit the ${f(st.vt, 1)}% target. Because value is negatively correlated with momentum, the blend Sharpe (${f(gross, 2)}) beats every sleeve. Bars show each sleeve’s share of total risk: a sleeve with negative correlation to the rest contributes less risk than its weight.` };
  }, 'Illustrative sleeve Sharpe ratios (0.50, 0.45, 0.30, 0.60) and correlations; costs scale with leverage.');

  /* T.1 Why a CTA trades many markets */
  W.q_cta = h => lab(h, [
    { id: 'n', l: 'Markets traded', min: 1, max: 150, s: 1, v: 60 },
    { id: 's1', l: 'Trend Sharpe ratio in one market', min: .05, max: .6, s: .01, v: .25 },
    { id: 'rho', l: 'Average correlation between market trends', min: 0, max: .6, s: .01, v: .1 },
    { id: 'vt', l: 'Volatility target (%)', min: 5, max: 20, s: .5, v: 10 }], st => {
    const c = C(), SR = n => st.s1 * Math.sqrt(n / (1 + (n - 1) * st.rho)), s = SR(st.n), pts = []; for (let n = 1; n <= 150; n += n < 20 ? 1 : 5) pts.push([n, SR(n)]);
    return { svg: chart([{ pts, c: c.navy, w: 2.6, mark: [[st.n, s]] }], { h: 230, hl: st.rho > .02 && st.s1 / Math.sqrt(st.rho) < 4 ? [st.s1 / Math.sqrt(st.rho)] : [], y0: 0, xl: 'Markets traded', yl: 'Portfolio Sharpe ratio', alt: 'Sharpe against number of markets' }),
      kpi: [['Portfolio Sharpe', f(s, 2)], ['Ceiling as markets → ∞', st.rho > 0 ? f(st.s1 / Math.sqrt(st.rho), 2) : 'none'], ['Expected return a year', pc(s * st.vt, 1)], ['Chance of a losing year', f(Phi(-s) * 100, 0) + '%']],
      say: `One market with a trend Sharpe of ${f(st.s1, 2)} loses money in ${f(Phi(-st.s1) * 100, 0)}% of years. Spread the same rule over ${st.n} markets with average correlation ${f(st.rho, 2)} and the Sharpe rises to ${f(s, 2)}, so a losing year falls to ${f(Phi(-s) * 100, 0)}%. Correlation sets a ceiling (gold line): that is why CTAs keep adding new, unrelated markets.` };
  }, 'Equal-risk diversification: Sharpe = S₁·√(N ÷ (1 + (N − 1)ρ)).');

  /* T.2 History explorer */
  W.q_history = h => {
    const s = (window.DESK.sections.find(x => x.id === 't2') || {}).v || {}, tl = s.tl || [];
    const yr = x => parseInt(String(x).slice(0, 4), 10) || 2000;
    lab(h, [{ id: 'k', l: 'Step through the history', min: 1, max: tl.length, s: 1, v: 4 }], st => {
      const c = C(), k = clamp(Math.round(st.k), 1, tl.length), e = tl[k - 1] || ['', ''];
      const gen = y => y < 1983 ? 'Generation 1: breakouts by hand' : y < 1995 ? 'Generation 1 to 2: tested breakouts and moving averages' : y < 2012 ? 'Generation 2 to 3: moving averages, multi-speed signals' : y < 2019 ? 'Generation 3: continuous multi-speed signals' : 'Generation 4: adaptive signals and machine learning';
      const pts = tl.map((x, i) => [yr(x[0]), i % 2 ? 1 : 2, i + 1 === k ? c.gold : c.navy]);
      return { svg: chart([{ pts: pts.map(p => [p[0], p[1]]), c: 'transparent', mark: [[yr(e[0]), (k - 1) % 2 ? 1 : 2]] }, { pts: pts.map(p => [p[0], 1.5]), c: c.rule }], { h: 150, y0: .5, y1: 2.5, yf: () => '', xl: 'Year', alt: 'Trend-following timeline' }),
        kpi: [['Date', Q.esc(e[0])], ['Years after Donchian’s first fund', f(yr(e[0]) - 1949, 0)], ['Era', gen(yr(e[0]))]],
        say: `<b>${Q.esc(e[0])}.</b> ${Q.esc(e[1])}` };
    }, 'Events  timeline; the gold dot marks the step you are on.');
  };

  /* T.4 Moving-average crossover */
  W.q_macross = h => lab(h, [
    { id: 'fa', l: 'Fast moving average (days)', min: 5, max: 100, s: 5, v: 50 },
    { id: 'sl', l: 'Slow moving average (days)', min: 20, max: 300, s: 10, v: 200 },
    { id: 'tr', l: 'Trend strength', min: 0, max: 1, s: .05, v: .5 },
    { id: 'seed', l: 'Market path', min: 1, max: 30, s: 1, v: 4 }], st => {
    const c = C(), r = rng(st.seed * 7907), n = 1000, p = [100]; let dir = 1, left = 150;
    for (let i = 1; i < n; i++) { if (left-- <= 0) { dir = -dir; left = 80 + r() * 220; } p.push(p[i - 1] * (1 + dir * st.tr * .0012 + .012 * gauss(r))); }
    const fa = Math.min(st.fa, st.sl - 5), ma = k => { const o = []; let s = 0; for (let i = 0; i < n; i++) { s += p[i]; if (i >= k) s -= p[i - k]; o.push(i >= k - 1 ? s / k : NaN); } return o; };
    const F = ma(fa), S = ma(st.sl); let pnl = 0, flips = 0, prev = 0; const cum = [];
    for (let i = st.sl; i < n; i++) { const pos = F[i - 1] > S[i - 1] ? 1 : -1; if (prev && pos !== prev) flips++; prev = pos; pnl += pos * Math.log(p[i] / p[i - 1]); cum.push([i, pnl * 100]); }
    const kern = []; let num = 0, den = 0; for (let k = 0; k < st.sl; k++) { const w = Math.max(st.sl - 1 - k, 0) / st.sl - Math.max(fa - 1 - k, 0) / fa; kern.push(w); num += k * w; den += w; }
    const com = num / den, step = 4, sub = a => a.map((v, i) => [i, v]).filter((q, i) => i % step === 0 && isFinite(q[1]));
    return { svg: chart([{ pts: sub(p), c: c.muted, w: 1.4, l: 'Price' }, { pts: sub(F), c: c.gold, l: `${fa}-day average` }, { pts: sub(S), c: c.navy, l: `${st.sl}-day average` }], { h: 220, xl: 'Trading days', yl: 'Price', alt: 'Price and moving averages' }) + chart([{ pts: cum.filter((_, i) => i % step === 0), c: pnl > 0 ? c.teal : c.bad, w: 2.4, l: 'Crossover P&L' }], { h: 150, xl: 'Trading days', yl: 'Cumulative log return, %', alt: 'Crossover P&L' }),
      kpi: [['Signal flips a year', f(flips / ((n - st.sl) / 256), 1)], ['Average lag of the rule (kernel centre)', f(com, 0) + ' days'], ['Cumulative return', pc(pnl * 100, 0)], ['Today’s position', F[n - 1] > S[n - 1] ? 'Long' : 'Short']],
      say: `Long when the ${fa}-day average is above the ${st.sl}-day average. Written as weights on past returns, the rule puts most weight about ${f(com, 0)} days back: that is its lag. Faster averages flip ${f(flips / ((n - st.sl) / 256), 1)} times a year and react sooner but whipsaw more; slower ones ride long trends and give back more at turns.` };
  }, 'Simulated market with trends of random length; moving averages of price.');

  /* T.7 Overfitting and machine learning */
  W.q_overfit = h => lab(h, [
    { id: 'k', l: 'Model complexity (effective parameters)', min: 1, max: 60, s: 1, v: 8 },
    { id: 'T', l: 'Years of data', min: 3, max: 50, s: 1, v: 15 },
    { id: 'm', l: 'Markets in the training set', min: 1, max: 300, s: 1, v: 50 },
    { id: 'smax', l: 'Best Sharpe the true pattern allows', min: .2, max: 1.5, s: .05, v: .8 }], st => {
    const c = C(), eff = st.T * Math.sqrt(st.m), cap = k => st.smax * (1 - Math.exp(-k / 6)), ins = k => cap(k) + Math.sqrt(k / eff) * 3, oos = k => cap(k) - k / eff * 3;
    const a = [], b = []; let best = 1; for (let k = 1; k <= 60; k++) { a.push([k, ins(k)]); b.push([k, oos(k)]); if (oos(k) > oos(best)) best = k; }
    return { svg: chart([{ pts: a, c: c.bad, l: 'In-sample Sharpe' }, { pts: b, c: c.teal, l: 'Out-of-sample Sharpe', mark: [[st.k, oos(st.k)]] }], { h: 240, vl: [best], xl: 'Model complexity (gold line = best out of sample)', yl: 'Sharpe ratio', alt: 'In-sample and out-of-sample Sharpe' }),
      kpi: [['In-sample Sharpe', f(ins(st.k), 2)], ['Out-of-sample Sharpe', f(oos(st.k), 2)], ['Gap (overfitting)', f(ins(st.k) - oos(st.k), 2)], ['Best complexity for this data', f(best, 0) + ' parameters']],
      say: `More parameters always look better in-sample (red) but out of sample (teal) the gain stops at about ${best} parameters for ${st.T} years on ${st.m} markets. ${st.k > best * 1.5 ? 'You are past the peak: the model is learning noise.' : st.k < best / 2 ? 'You are below the peak: a richer model would capture more of the pattern.' : 'You are near the sweet spot.'} This is why machine-learning trend models need many markets and long histories, and why they are judged on out-of-sample Sharpe.` };
  }, 'Stylised learning curve: in-sample gain grows like √(k ÷ data), out-of-sample loss like k ÷ data.');

  /* T.8 Capacity */
  W.q_capacity = h => lab(h, [
    { id: 'aum', l: 'Assets under management ($bn)', min: .1, max: 100, s: .1, v: 10 },
    { id: 'sr', l: 'Gross Sharpe ratio', min: .2, max: 1.5, s: .05, v: .8 },
    { id: 'turn', l: 'Turnover (× capital a year)', min: 2, max: 60, s: 1, v: 12 },
    { id: 'adv', l: 'Daily volume per market ($m), least liquid third', min: 50, max: 5000, s: 50, v: 600 },
    { id: 'n', l: 'Markets', min: 10, max: 300, s: 10, v: 80 }], st => {
    const c = C(), vt = .1, sd = .015, Y = .7, net = a => { const Qd = a * 1e3 * st.turn / 256 / st.n, part = Qd / st.adv, cost = st.turn * Y * sd * Math.sqrt(part) * .5; return { s: st.sr - cost / vt, cost, part }; };
    const pts = []; for (let a = .1; a <= 100; a *= 1.15) pts.push([Math.log10(a), net(a).s]);
    let cap = null; for (let a = .1; a <= 300; a *= 1.02) if (net(a).s <= st.sr / 2) { cap = a; break; }
    const x = net(st.aum);
    return { svg: chart([{ pts, c: c.navy, w: 2.6, mark: [[Math.log10(st.aum), x.s]] }], { h: 230, hl: [st.sr / 2], xf: v => '$' + f(Math.pow(10, v), v < 0 ? 1 : 0) + 'bn', xl: 'Assets under management (log scale)', yl: 'Net Sharpe ratio', alt: 'Net Sharpe against size' }),
      kpi: [['Trading per market per day', '$' + f(st.aum * 1e3 * st.turn / 256 / st.n, 1) + 'm'], ['Participation in daily volume', f(x.part * 100, 1) + '%'], ['Cost drag a year', f(x.cost * 100, 2) + '%'], ['Net Sharpe', f(x.s, 2)], ['Size at which Sharpe halves', cap ? '$' + f(cap, 0) + 'bn' : 'above $300bn']],
      say: `At $${f(st.aum, 1)}bn the fund trades about ${f(x.part * 100, 1)}% of daily volume in its least liquid markets, so square-root impact costs ${f(x.cost * 100, 2)}% a year and the Sharpe falls from ${f(st.sr, 2)} to ${f(x.s, 2)}. Capacity (gold line: Sharpe halved) is about ${cap ? '$' + f(cap, 0) + 'bn' : 'more than $300bn'}. Slower signals (lower turnover) and more markets raise it: signal is free, execution is the business.` };
  }, 'Square-root impact with Y = 0.7 and 1.5% daily volatility, paid on half of turnover; 10% volatility target.');

  /* S.2 Skewness and hedging-pressure factors */
  W.q_skewfac = h => lab(h, [
    { id: 'fac', l: 'Factor', v: 'sk', opts: [['sk', 'Skewness: long most negative, short most positive'], ['hp', 'Hedging pressure: long where hedgers are most net short']] },
    { id: 'disp', l: 'Dispersion of the factor across markets', min: .2, max: 2, s: .05, v: 1 },
    { id: 'b', l: 'Premium per unit of factor (% a year)', min: 0, max: 8, s: .25, v: 3 },
    { id: 'seed', l: 'Cross-section', min: 1, max: 20, s: 1, v: 3 }], st => {
    const c = C(), nm = ['Brent', 'WTI', 'Nat gas', 'Gold', 'Silver', 'Copper', 'Corn', 'Wheat', 'Soybeans', 'Sugar', 'Coffee', 'Cocoa'], r = rng(st.seed * 131 + (st.fac === 'hp' ? 7 : 0));
    const x = nm.map(() => st.disp * gauss(r)), o = x.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]), k = 4;
    const longIdx = st.fac === 'sk' ? o.slice(0, k) : o.slice(-k), shortIdx = st.fac === 'sk' ? o.slice(-k) : o.slice(0, k);
    const spread = Math.abs(mean(longIdx.map(e => e[0])) - mean(shortIdx.map(e => e[0]))), er = st.b * spread;
    const lab2 = st.fac === 'sk' ? 'past skewness' : 'hedgers’ net short (standardised)';
    const L2 = new Set(longIdx.map(e => e[1])), S2 = new Set(shortIdx.map(e => e[1]));
    const sorted = o.map(e => e[1]);
    return { svg: chart([{ pts: sorted.map((i, j) => [j + 1, x[i], L2.has(i) ? c.teal : S2.has(i) ? c.bad : c.muted]), bars: 1 }], { h: 240, x0: .4, x1: 12.6, xf: v => (nm[sorted[Math.round(v) - 1]] || '').slice(0, 5), xl: 'Teal = long, red = short (sorted by ' + lab2 + ')', yl: lab2, alt: 'Factor scores' }),
      kpi: [['Long', longIdx.map(e => nm[e[1]]).join(', ')], ['Short', shortIdx.map(e => nm[e[1]]).join(', ')], ['Factor spread long − short', f(spread, 2)], ['Expected long–short return', pc(er, 1)]],
      say: st.fac === 'sk' ? `Investors overpay for lottery-like commodities with positive skew. The portfolio sells them (red) and buys the most negatively skewed (teal), earning about ${pc(er, 1)} a year here. It is market-neutral: four longs against four shorts.` : `Where commercial hedgers are most net short, they pay speculators to take the other side (P.3). The portfolio goes long those markets (teal) and short where hedgers are net long (red), earning about ${pc(er, 1)} a year here.` };
  }, 'Random cross-section of twelve markets; expected return = premium × factor spread.');

  /* S.3 Seasonality */
  W.q_season = h => lab(h, [
    { id: 'A', l: 'Seasonal amplitude (winter premium, %)', min: 0, max: 40, s: 1, v: 20 },
    { id: 'tr', l: 'Underlying (deseasonalised) slope (% a year)', min: -20, max: 20, s: 1, v: 0 },
    { id: 'mo', l: 'Current month (1 = January)', min: 1, max: 12, s: 1, v: 9 }], st => {
    const c = C(), base = 3, F = m => { const cal = ((st.mo - 1 + m) % 12); return base * (1 + st.A / 100 * Math.cos(2 * Math.PI * (cal - 0.5) / 12)) * (1 + st.tr / 100 * m / 12); };
    const pts = Array.from({ length: 25 }, (_, m) => [m + 1, F(m + 1)]), raw = (F(1) / F(2) - 1) * 1200, adj = (F(1) / F(13) - 1) * 100;
    const MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return { svg: chart([{ pts, c: c.navy, w: 2.6, mark: [[1, F(1)], [2, F(2)], [13, F(13)]] }], { h: 240, xf: v => MN[(st.mo - 1 + Math.round(v)) % 12] || '', xl: 'Delivery month', yl: 'Natural gas future ($/MMBtu)', alt: 'Seasonal futures curve' }),
      kpi: [['Raw carry, front two contracts', pc(raw, 1)], ['Seasonally adjusted carry (front vs 12 months on)', pc(adj, 1)], ['Raw signal', raw > 0 ? 'Long' : 'Short'], ['Adjusted signal', Math.abs(adj) < .5 ? 'Neutral' : adj > 0 ? 'Long' : 'Short']],
      say: `In ${MN[st.mo - 1]} the front two contracts imply raw carry of ${pc(raw, 1)} a year, but most of that is the calendar: winter gas is always dear. Comparing the front with the same month a year later removes the season and gives ${pc(adj, 1)}. ${Math.sign(raw) !== Math.sign(adj) && Math.abs(adj) > .5 ? 'Here the two signals disagree: trading raw carry would bet on the weather calendar, not on scarcity.' : 'Set the underlying slope to zero and the adjusted carry vanishes while raw carry swings with the month.'}` };
  }, 'Stylised gas curve: cosine seasonal shape around a deseasonalised slope.');

  /* B.1 Bank economics of a QIS */
  W.q_bankpnl = h => lab(h, [
    { id: 'N', l: 'Notional on swap ($m)', min: 50, max: 2000, s: 50, v: 500 },
    { id: 'fee', l: 'Index fee (% a year)', min: 0, max: 1.5, s: .05, v: .5 },
    { id: 'ex', l: 'Execution versus the index assumption (bp a year, + = better)', min: -30, max: 30, s: 1, v: 5 },
    { id: 'ops', l: 'Running costs: data, calculation agent, people ($m a year)', min: 0, max: 5, s: .1, v: 1 },
    { id: 'cap', l: 'Capital held (% of notional)', min: .5, max: 10, s: .1, v: 2.5 },
    { id: 'hr', l: 'Cost of capital (% a year)', min: 6, max: 16, s: .5, v: 12 }], st => {
    const c = C(), fee = st.N * st.fee / 100, ex = st.N * st.ex / 1e4, cap = st.N * st.cap / 100, cc = cap * st.hr / 100, pnl = fee + ex - st.ops, roc = pnl / cap * 100, eva = pnl - cc;
    return { svg: Q.G.bars([['Fee income', fee, c.teal, usdm(fee, 2)], ['Execution P&L', ex, ex >= 0 ? c.teal : c.bad, usdm(ex, 2)], ['Running costs', -st.ops, c.bad, usdm(-st.ops, 2)], ['Profit before capital', pnl, c.navy, usdm(pnl, 2)], ['Capital charge', -cc, c.bad, usdm(-cc, 2)], ['Economic profit', eva, eva >= 0 ? c.gold : c.bad, usdm(eva, 2)]], { lw: 132, alt: 'Bank P&L waterfall' }),
      kpi: [['Revenue a year', usdm(fee + ex, 2)], ['Capital held', usdm(cap, 1)], ['Return on capital', f(roc, 1) + '%'], ['Hurdle', f(st.hr, 1) + '%'], ['Verdict', roc >= st.hr ? 'Clears the hurdle' : 'Below the hurdle']],
      say: `The bank earns the ${f(st.fee, 2)}% fee on $${f(st.N, 0)}m and ${st.ex >= 0 ? 'a little extra' : 'loses a little'} by executing ${st.ex >= 0 ? 'better' : 'worse'} than the rulebook assumes, because it hedges by trading exactly what the index trades. Return on capital is ${f(roc, 1)}% against a ${f(st.hr, 1)}% hurdle. Scale is everything: the costs of the platform are fixed, the fees grow with notional.` };
  }, 'Simplified desk economics; capital stands for market-risk and counterparty capital combined.');

  /* B.2 Dossier Q1: pension risk premia swap */
  W.q_dossier1 = h => lab(h, [
    { id: 'sr', l: 'Gross Sharpe ratio of the index', min: 0, max: 1, s: .05, v: .5 },
    { id: 'vt', l: 'Volatility target (%)', min: 4, max: 12, s: .5, v: 8 },
    { id: 'fee', l: 'Index fee (% a year)', min: 0, max: 1, s: .05, v: .5 },
    { id: 'ec', l: 'Embedded rebalance and roll costs (% a year)', min: 0, max: .8, s: .05, v: .3 },
    { id: 'seed', l: 'Scenario', min: 1, max: 30, s: 1, v: 6 }], st => {
    const c = C(), N = 300, r = rng(st.seed * 977), mu = (st.sr * st.vt - st.ec - st.fee) / 12 / 100, s = st.vt / 100 / Math.sqrt(12), paths = [];
    let bad6 = 0, endv = [];
    for (let p = 0; p < 5; p++) { let v = 0, run = 0, hit = false; const pts = [[0, 0]]; for (let m = 1; m <= 24; m++) { const x = mu + s * gauss(r); v += x * N; run = x < 0 ? run + 1 : 0; if (run >= 6) hit = true; pts.push([m, v]); } paths.push(pts); if (hit) bad6++; endv.push(v); }
    const er = mu * 12 * 100, pl = er / 100 * N, bank = N * st.fee / 100, pLoss2 = Phi(-(mu * 24) / (s * Math.sqrt(24))) * 100;
    const cols = [c.navy, c.teal, c.gold, c.muted, c.blue];
    return { svg: chart(paths.map((p, i) => ({ pts: p, c: cols[i], w: 1.8 })), { h: 240, xl: 'Months of the two-year swap', yl: 'Pension cumulative P&L, $m', alt: 'Five simulated swap paths' }),
      kpi: [['Expected net return to the pension', pc(er, 2) + ' a year'], ['Expected P&L', usdm(pl, 1) + ' a year'], ['Bank fee income', usdm(bank, 2) + ' a year'], ['Chance of a loss over two years', f(pLoss2, 0) + '%'], ['Paths with six losing months in a row', bad6 + ' of 5']],
      say: `Nordvik receives index performance on $300m and pays a ${f(st.fee, 2)}% fee. At a gross Sharpe of ${f(st.sr, 2)} and ${f(st.vt, 1)}% volatility, the expected net return is ${pc(er, 2)} a year, about ${usdm(pl, 1)}, but the chance of losing over the two years is ${f(pLoss2, 0)}%. The five lines are possible paths: the dossier’s main risk is that a run of bad months (a carry crash) triggers early termination.` };
  }, 'Fictional client : $300m, two-year excess-return swap, 8% volatility target, fee 0.50%, embedded costs about 0.30%.');

  /* B.3 Dossier Q2: capital-protected note */
  W.q_dossier2 = h => lab(h, [
    { id: 'r', l: 'Five-year zero-coupon rate (%)', min: 0, max: 6, s: .1, v: 2.5 },
    { id: 'P', l: 'Capital protection (% of par)', min: 80, max: 100, s: 1, v: 90 },
    { id: 'T', l: 'Term (years)', min: 3, max: 8, s: 1, v: 5 },
    { id: 'v', l: 'Index volatility target (%)', min: 5, max: 20, s: .5, v: 10 },
    { id: 'mg', l: 'Distribution and issuer margin (% of par)', min: 0, max: 10, s: .25, v: 6.25 },
    { id: 'R', l: 'Index return at maturity, for the pay-off (%)', min: -40, max: 80, s: 1, v: 20 }], st => {
    const c = C(), zc = st.P / Math.pow(1 + st.r / 100, st.T), bud = 100 - zc - st.mg, cu = black(1, 1, st.v / 100, st.T) * 100, call = cu / Math.pow(1 + st.r / 100, st.T), part = Math.max(0, bud / call), pay = R => st.P + part * Math.max(0, R);
    const pts = []; for (let R = -40; R <= 80; R += 2) pts.push([R, pay(R)]);
    return { svg: chart([{ pts, c: c.navy, w: 2.6, l: 'Note pay-off', mark: [[st.R, pay(st.R)]] }, { pts: pts.map(p => [p[0], 100 + p[0]]), c: c.muted, dash: '5 4', l: 'Index itself' }], { h: 240, hl: [100], xl: 'Index return over the term, %', yl: 'Paid at maturity, % of par', alt: 'Note pay-off' }),
      kpi: [['Zero-coupon bond cost', f(zc, 1) + '%'], ['Option budget', f(bud, 1) + '%'], ['At-the-money call, paid today', f(call, 1) + '%'], ['Participation', f(part * 100, 0) + '%'], ['Paid at maturity', f(pay(st.R), 1) + '%']],
      say: `${f(st.P, 0)}% protection costs ${f(st.P, 0)} ÷ ${f(1 + st.r / 100, 3)}<sup>${st.T}</sup> = ${f(zc, 1)}% today. After a ${f(st.mg, 2)}% margin, ${f(bud, 1)}% is left to buy calls on the excess-return index. One at-the-money call is worth ${f(cu, 1)}% undiscounted (Black’s formula, ${f(st.v, 1)}% volatility, ${st.T} years) and costs ${f(call, 1)}% today after discounting at ${f(st.r, 1)}%, so investors get ${f(part * 100, 0)}% participation. Lower rates or a higher volatility target cut participation: volatility control exists to make that call cheaper.` };
  }, 'Fictional client  (€50m five-year 90% note). Call priced with Black’s formula at zero drift, then discounted: about 8.9% undiscounted and 7.9% today at 10% volatility over five years, giving about 180% participation.');

  /* B.4 Dossier Q3: volatility premium swap */
  W.q_dossier3 = h => lab(h, [
    { id: 'iv', l: 'Average implied volatility sold (%)', min: 15, max: 60, s: 1, v: 30 },
    { id: 'rv', l: 'Normal realised volatility (%)', min: 10, max: 55, s: 1, v: 27 },
    { id: 'sh', l: 'Spike: realised ÷ implied in the shock month', min: 1, max: 3, s: .05, v: 2 },
    { id: 'tc', l: 'Tail control', v: 'on', opts: [['on', 'On: halve exposure after the first leg'], ['off', 'Off']] }], st => {
    const c = C(), N = 100, vega = .25, mon = vega * (st.iv * st.iv - st.rv * st.rv) / (2 * st.iv), shock1 = vega * (st.iv * st.iv - (st.iv * st.sh) ** 2) / (2 * st.iv), shock = shock1 * (st.tc === 'on' ? .75 : 1), fee = 1 / 12, IA = 15;
    const net = mon - fee, pts = [[0, 0]]; let v = 0; for (let m = 1; m <= 36; m++) { v += m === 26 ? shock : net; pts.push([m, v]); }
    return { svg: chart([{ pts, c: c.navy, w: 2.6 }], { h: 230, hl: [-IA], xl: 'Months (shock in month 26; gold line = independent amount)', yl: 'Fund cumulative P&L, % of notional', alt: 'Swap P&L path' }),
      kpi: [['Premium earned a month', pc(net, 2)], ['A year, net of 1% fee', pc(net * 12, 1)], ['Shock-month loss', pc(shock, 1)], ['Months of premium lost', net > 0 ? f(-shock / net, 0) : 'n/a'], ['Shock loss ÷ 15% independent amount', f(-shock / IA * 100, 0) + '%']],
      say: `Harbourline’s index is scaled so one volatility point across all legs is 0.25% of $100m, $250,000. Selling at ${f(st.iv, 0)}% against ${f(st.rv, 0)}% realised earns ${pc(net, 2)} a month after fee. In a shock month where realised is ${f(st.sh, 2)}× implied the fund loses ${pc(shock, 1)} of notional${st.tc === 'on' ? ' even with the tail control, which only bites after the first leg' : ''}: ${net > 0 ? f(-shock / net, 0) : 'many'} months of premium. The bank sized the 15% independent amount to cover that.` };
  }, 'Fictional client : $100m, three years, fee 1%, independent amount 15%. Monthly P&L ≈ vega × (σᵢ² − σᵣ²) ÷ (2σᵢ).');

  /* B.5 Counterparty capital, simplified SA-CCR */
  W.q_capital = h => lab(h, [
    { id: 'N', l: 'Swap notional ($m)', min: 50, max: 2000, s: 50, v: 300 },
    { id: 'sf', l: 'Commodity type', v: '18', opts: [['18', 'Oil, gas, metals, agriculture: 18%'], ['40', 'Electricity: 40%']] },
    { id: 'mg', l: 'Margining', v: 'vm', opts: [['vm', 'Daily variation margin (10-day risk period)'], ['un', 'Unmargined, one year or longer']] },
    { id: 'rw', l: 'Counterparty risk weight (%)', min: 20, max: 150, s: 5, v: 20 },
    { id: 'cr', l: 'Capital ratio (%)', min: 8, max: 15, s: .5, v: 10.5 },
    { id: 'fee', l: 'Fee (% a year)', min: .1, max: 1.5, s: .05, v: .5 }], st => {
    const c = C(), mf = st.mg === 'vm' ? 1.5 * Math.sqrt(10 / 250) : 1, add = +st.sf / 100 * st.N * mf, ead = 1.4 * add, rwa = ead * st.rw / 100, cap = rwa * st.cr / 100, fee = st.N * st.fee / 100;
    return { svg: Q.G.bars([['Notional', st.N, c.muted, usdm(st.N, 0)], ['Add-on (PFE)', add, c.navy, usdm(add, 1)], ['Exposure at default', ead, c.navy, usdm(ead, 1)], ['Risk-weighted assets', rwa, c.teal, usdm(rwa, 1)], ['Capital', cap, c.gold, usdm(cap, 2)], ['Fee a year', fee, c.good, usdm(fee, 2)]], { lw: 132, alt: 'Capital chain' }),
      kpi: [['Maturity factor', f(mf, 2)], ['Exposure at default', usdm(ead, 1)], ['Counterparty capital', usdm(cap, 2)], ['Fee ÷ capital', f(fee / Math.max(cap, 1e-9) * 100, 0) + '%']],
      say: `SA-CCR in one line: EAD = 1.4 × (replacement cost + add-on), with add-on = supervisory factor × notional × maturity factor. Replacement cost is near zero for a fully collateralised swap. Daily margin cuts the maturity factor to ${f(1.5 * Math.sqrt(10 / 250), 2)}, so capital falls by about two thirds. This is only the counterparty piece: FRTB market-risk capital on residual delta and CVA capital come on top.` };
  }, 'Simplified Basel SA-CCR for one commodity swap; replacement cost assumed zero; no netting or CVA.');

  /* ----- crises ----- */
  const interp = (keys, n) => { const out = []; for (let i = 0; i < n; i++) { let k = 0; while (k < keys.length - 2 && keys[k + 1][0] <= i) k++; const a = keys[k], b = keys[k + 1], t = (i - a[0]) / Math.max(1e-9, b[0] - a[0]); out.push(a[1] + (b[1] - a[1]) * clamp(t, 0, 1)); } return out; };

  /* X.1 2008 */
  W.q_x2008 = h => lab(h, [
    { id: 'lb', l: 'Trend look-back (months)', min: 1, max: 12, s: 1, v: 3 },
    { id: 'm', l: 'Replay up to month (1 = Jan 2007)', min: 2, max: 30, s: 1, v: 30 },
    { id: 'cv', l: 'Contango after the crash (% a month of roll cost)', min: 0, max: 5, s: .25, v: 2 }], st => {
    const c = C(), P = interp([[0, 55], [6, 75], [12, 92], [16, 115], [18, 134], [19, 133], [20, 115], [21, 100], [22, 68], [23, 55], [24, 42], [26, 45], [29, 70]], 30);
    let lo = 100, tr = 100; const a = [[0, 100]], b = [[0, 100]]; let short = 0;
    for (let t = 1; t < st.m; t++) { const ret = P[t] / P[t - 1] - 1, roll = t >= 21 ? st.cv / 100 : 0, past = t - 1 - st.lb >= 0 ? P[t - 1] / P[t - 1 - st.lb] - 1 : 0, pos = past > 0 ? 1 : past < 0 ? -1 : 0; if (pos < 0) short++; lo *= 1 + ret - roll; tr *= 1 + pos * (ret - roll); a.push([t, lo]); b.push([t, tr]); }
    const MN = ['Jan 07', 'Jul 07', 'Jan 08', 'Jul 08', 'Jan 09', 'Jul 09'];
    return { svg: chart([{ pts: P.slice(0, st.m).map((v, i) => [i, v]), c: c.muted, w: 1.6, l: 'Oil price ($)' }, { pts: a, c: c.bad, l: 'Long-only index (start 100)' }, { pts: b, c: c.teal, l: 'Trend follower (start 100)' }], { h: 250, x0: 0, x1: 29, xf: v => MN[Math.round(v / 6)] || '', vl: [18], xl: 'Gold line: July 2008 peak near $147 intraday', alt: '2008 replay' }),
      kpi: [['Long-only index', pc(lo - 100, 0)], ['Trend follower', pc(tr - 100, 0)], ['Months trend was short', f(short, 0)], ['Oil at this point', '$' + f(P[st.m - 1], 0)]],
      say: `A long-only index rode oil up to the July 2008 peak and gave it all back in the crash, then paid contango on top as inventories built. A ${st.lb}-month trend rule ${st.lb <= 4 ? 'turned short within weeks of the peak and earned the collapse' : 'turned short late and gave back more'}: that is crisis alpha. Lengthen the look-back to see how speed decides whether a trend follower catches a crash.` };
  }, 'Stylised monthly oil path anchored on the 2008 peak and crash; not actual index data.');

  /* X.2 2018 OptionSellers */
  W.q_x2018 = h => lab(h, [
    { id: 'st', l: 'Structure', v: 'naked', opts: [['naked', 'Sold naked out-of-the-money calls'], ['spread', 'Sold call spreads (bought a further call)']] },
    { id: 'k', l: 'Strike above the gas price (%)', min: 10, max: 80, s: 5, v: 40 },
    { id: 'n', l: 'Calls sold per $1m of account', min: 5, max: 80, s: 5, v: 40 },
    { id: 'sp', l: 'Gas price spike (%)', min: 0, max: 100, s: 5, v: 50 }], st => {
    const c = C(), S0 = 3.2, K = S0 * (1 + st.k / 100), K2 = K * 1.3, mult = 10000, T0 = 3 / 12, iv0 = .35, iv1 = .9, eq = 1e6;
    const val = (S, iv, T) => black(S, K, iv, T) - (st.st === 'spread' ? black(S, K2, iv, T) : 0);
    const prem = val(S0, iv0, T0) * mult * st.n, S1 = S0 * (1 + st.sp / 100), loss = (val(S1, iv1, T0 - 1 / 52) * mult * st.n) - prem, eqA = eq - loss;
    const pts = []; for (let x = 0; x <= 100; x += 5) { const S = S0 * (1 + x / 100); pts.push([x, (eq - (val(S, iv0 + (iv1 - iv0) * x / 100, T0 - 1 / 52) * mult * st.n - prem)) / 1e3]); }
    return { svg: chart([{ pts, c: c.navy, w: 2.6, mark: [[st.sp, eqA / 1e3]] }], { h: 240, hl: [0], xl: 'Gas price rise (%); implied volatility rises with it', yl: 'Account equity, $ thousand', alt: 'Account equity against gas spike' }),
      kpi: [['Premium collected', '$' + f(prem / 1e3, 0) + 'k'], ['Loss on the calls after the spike', '$' + f(loss / 1e3, 0) + 'k'], ['Account equity left', (eqA < 0 ? '−$' : '$') + f(Math.abs(eqA) / 1e3, 0) + 'k'], ['Owed beyond the balance', eqA < 0 ? '$' + f(-eqA / 1e3, 0) + 'k' : 'nothing']],
      say: `Selling ${st.n} calls ${f(st.k, 0)}% above the price collects $${f(prem / 1e3, 0)}k per $1m. A ${f(st.sp, 0)}% spike with implied volatility jumping to 90% ${eqA < 0 ? `wipes out the account and leaves the client owing $${f(-eqA / 1e3, 0)}k, as happened to OptionSellers clients in November 2018` : `costs $${f(loss / 1e3, 0)}k`}. ${st.st === 'spread' ? 'The bought call caps the loss: owning the tail is the rule.' : 'Switch to call spreads and the loss is capped.'}` };
  }, 'Stylised: gas at $3.20, three-month options, 10,000 MMBtu per contract, Black’s formula; implied volatility rises from 35% to 90% with the spike.');

  /* X.3 April 2020 */
  W.q_x2020 = h => lab(h, [
    { id: 'd', l: 'Roll this many trading days before expiry', min: 0, max: 10, s: 1, v: 1 },
    { id: 'fill', l: 'Cushing storage fill (%)', min: 50, max: 100, s: 1, v: 100 },
    { id: 'aum', l: 'Money rolling on that day ($bn)', min: .5, max: 10, s: .5, v: 2 }], st => {
    const c = C(), jun = d => 18 + d * .4, spr = d => 3 + Math.max(0, st.fill - 90) * 1.65 / (d + .3), front = d => jun(d) - spr(d);
    const pts = [], pj = []; for (let d = 10; d >= 0; d--) { pts.push([-d, front(d)]); pj.push([-d, jun(d)]); }
    const cost = jun(st.d) - front(st.d), early = jun(10) - front(10), extra = (cost - early) / jun(st.d) * 100, usd = st.aum * 1e3 * extra / 100;
    return { svg: chart([{ pts, c: c.bad, w: 2.6, l: 'May contract (front)', mark: [[-st.d, front(st.d)]] }, { pts: pj, c: c.navy, l: 'June contract' }], { h: 240, hl: [0], xl: 'Trading days before May expiry', yl: 'WTI, $ a barrel', alt: 'Front and next contract into expiry' }),
      kpi: [['Front price on your roll day', '$' + f(front(st.d), 2)], ['Spread paid to roll', '$' + f(cost, 2)], ['Extra cost against rolling 10 days early', pc(extra, 1)], ['On the money rolling', usdm(-usd, 0)]],
      say: `${st.fill > 95 ? 'With storage full, nobody can take delivery, so as expiry nears the front contract must fall until someone will pay to hold it.' : 'With spare storage, holders can take delivery, so the front stays close to the next contract.'} Rolling ${st.d} day${st.d === 1 ? '' : 's'} before expiry ${st.d <= 1 && st.fill > 95 ? 'meets the collapse: on 20 April 2020 the May contract settled near −$37.63' : 'avoids most of it'}. The lesson every rulebook took: roll early when storage is tight, and allow for negative prices.` };
  }, 'Stylised: spread between front and next contract widens as expiry nears when storage is above 90% full.');

  /* X.4 March 2022 nickel */
  W.q_x2022 = h => lab(h, [
    { id: 't', l: 'Short position (thousand tonnes)', min: 5, max: 150, s: 5, v: 50 },
    { id: 'pk', l: 'Peak price on 8 March ($ thousand a tonne)', min: 50, max: 110, s: 1, v: 100 },
    { id: 'cx', l: 'What the exchange does', v: 'cancel', opts: [['cancel', 'Halts and cancels trades back to the 7 March close'], ['stand', 'Lets trades stand at the peak']] },
    { id: 'im', l: 'Initial margin (% of value)', min: 5, max: 30, s: 1, v: 12 }], st => {
    const c = C(), p0 = 29, p1 = 48, pk = st.pk, mtm = (p => (p - p0) * st.t / 1e3), lossPk = mtm(pk), lossStand = lossPk, lossCx = mtm(p1), margin = st.t * pk * st.im / 100 / 1e3;
    const path = [[0, 29], [1, 30], [2, 48], [2.5, pk], [3, st.cx === 'cancel' ? 48 : pk], [4, st.cx === 'cancel' ? 48 : pk * .9]];
    return { svg: chart([{ pts: path, c: c.navy, w: 2.6 }], { h: 220, xf: v => ['4 Mar', '', '7 Mar', '8 Mar', 'halt', 'reopen'][Math.round(v)] || '', xl: 'Days, March 2022 (stylised)', yl: 'LME nickel, $ thousand a tonne', alt: 'Nickel squeeze path' }),
      kpi: [['Loss marked at the peak', '$' + f(lossPk, 2) + 'bn'], ['Loss if trades stand', '$' + f(lossStand, 2) + 'bn'], ['Loss after cancellation', '$' + f(lossCx, 2) + 'bn'], ['Margin call at the peak', '$' + f(margin, 2) + 'bn']],
      say: `A ${f(st.t, 0)} thousand tonne short marked at $${f(pk, 0)}k loses $${f(lossPk, 2)}bn against the 4 March price. ${st.cx === 'cancel' ? `The LME halted trading and cancelled trades from the morning of 8 March, so the loss is marked at the 7 March close instead: $${f(lossCx, 2)}bn.` : 'If trades stand, the short and its brokers must find the full margin at once.'} For a QIS, the rulebook decides: which price counts, whether to suspend rebalancing, and how a delta hedge copes with a gap that no daily hedge can follow.` };
  }, 'Stylised path: about $29k on 4 March, $48k at the 7 March close, a spike above $100k on 8 March, then a halt.');

  /* X.5 2023 and 2025 reversals */
  W.q_x2325 = h => lab(h, [
    { id: 'lb', l: 'Trend look-back (days)', min: 10, max: 250, s: 10, v: 120 },
    { id: 'R', l: 'Size of the reversal (% move against the trend)', min: 2, max: 20, s: .5, v: 8 },
    { id: 'D', l: 'Days the reversal takes', min: 1, max: 30, s: 1, v: 3 }], st => {
    const c = C(), n = 360, p = [100]; for (let i = 1; i < n; i++) { const inRev = i > 250 && i <= 250 + st.D; p.push(p[i - 1] * (1 + (i <= 250 ? -.0012 : inRev ? Math.pow(1 + st.R / 100, 1 / st.D) - 1 : .0003))); }
    let pnl = 0, flip = null, peak = 0, revLoss = 0; const cum = [];
    for (let i = st.lb + 1; i < n; i++) { const pos = p[i - 1] > p[i - 1 - st.lb] ? 1 : -1, d = pos * (p[i] / p[i - 1] - 1) * 100; pnl += d; if (i > 250) { if (i <= 250 + st.D) revLoss += d; if (flip == null && pos > 0) flip = i - 250; } peak = i <= 250 ? pnl : peak; cum.push([i, pnl]); }
    return { svg: chart([{ pts: p.map((v, i) => [i, v]), c: c.muted, w: 1.6, l: 'Price (bond future, stylised)' }], { h: 160, vl: [250], xl: '', alt: 'Price path' }) + chart([{ pts: cum, c: c.navy, w: 2.4, l: 'Trend P&L, %' }], { h: 170, vl: [250], xl: 'Trading days (gold line: reversal starts)', alt: 'Trend P&L' }),
      kpi: [['Trend profit before the turn', pc(peak, 1)], ['Loss during the reversal', pc(revLoss, 1)], ['Share of profit given back', f(-revLoss / Math.max(peak, 1e-9) * 100, 0) + '%'], ['Days until the signal flips', flip == null ? 'not within the window' : f(flip, 0)]],
      say: `A long downtrend builds a large short. The reversal of ${f(st.R, 1)}% in ${st.D} day${st.D > 1 ? 's' : ''} hits the full position, because no trend signal can turn that fast: it gives back ${f(-revLoss / Math.max(peak, 1e-9) * 100, 0)}% of the profit. A ${st.lb}-day look-back then takes ${flip == null ? 'more than the window' : f(flip, 0) + ' days'} to flip. This is March 2023: CTAs were short bonds when SVB failed, and 10 and 13 March were the two worst days in managed-futures history.` };
  }, 'Stylised path: a 250-day downtrend, then a sharp reversal; position = sign of the look-back return.');

  /* X.6 2024 cocoa */
  W.q_x2024 = h => lab(h, [
    { id: 'vt', l: 'Risk budget for cocoa (% volatility of the book)', min: .5, max: 3, s: .1, v: 1 },
    { id: 'vc', l: 'Sizing rule', v: 'vt', opts: [['vt', 'Volatility targeting: contracts = budget ÷ volatility'], ['fx', 'Fixed number of contracts']] },
    { id: 'mm', l: 'Margin as a multiple of daily volatility', min: 2, max: 8, s: .5, v: 4 }], st => {
    const c = C(), n = 12, P = interp([[0, 4.2], [2, 6.5], [3, 11], [4, 8.5], [5, 7.5], [6, 7.2], [8, 6.5], [10, 9], [11, 12]], n), V = interp([[0, 30], [2, 55], [3, 90], [5, 75], [8, 55], [10, 60], [11, 70]], n);
    const ct = P.map((p, i) => st.vc === 'vt' ? st.vt / 100 * 1e9 / (V[i] / 100 * p * 1000 * 10) : st.vt / 100 * 1e9 / (V[0] / 100 * P[0] * 1000 * 10));
    let pnl = 0; const cum = [[0, 0]]; for (let i = 1; i < n; i++) { pnl += ct[i - 1] * (P[i] - P[i - 1]) * 1000 * 10 / 1e6; cum.push([i, pnl]); }
    const mg = P.map((p, i) => st.mm * V[i] / 100 / 16 * p * 1000 * 10 * ct[i] / 1e6), MN = ['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov'];
    return { svg: chart([{ pts: P.map((v, i) => [i, v]), c: c.navy, l: 'Cocoa, $ thousand a tonne' }, { pts: ct.map((v, i) => [i, v / ct[0] * P[0]]), c: c.gold, dash: '5 4', l: 'Contracts held (scaled)' }], { h: 230, xf: v => MN[Math.round(v / 2)] || '', xl: '2024 (stylised monthly path)', alt: 'Cocoa price and position' }),
      kpi: [['Profit on $1bn book', usdm(pnl, 1)], ['Contracts: January → December', f(ct[0], 0) + ' → ' + f(ct[n - 1], 0)], ['Margin: January → peak', usdm(mg[0], 1) + ' → ' + usdm(Math.max(...mg), 1)], ['Volatility: start → peak', f(V[0], 0) + '% → ' + f(Math.max(...V), 0) + '%']],
      say: st.vc === 'vt' ? `Cocoa nearly tripled, but volatility tripled too, so a volatility-targeted CTA cut its contracts from ${f(ct[0], 0)} to ${f(ct[n - 1], 0)} and caught only part of the move. Margin per contract soared, which squeezed hedgers and thinned the market: a great trend in a thin market is a liquidity event.` : `Holding a fixed number of contracts earns more on the way up, but margin rises from ${usdm(mg[0], 1)} to ${usdm(Math.max(...mg), 1)} and the risk taken grows far beyond the budget. Switch back to volatility targeting to see why CTAs shrink into a spike.` };
  }, 'Stylised 2024 path from about $4,200 to $12,000 a tonne; 10 tonnes a contract; $1bn book.');

  /* R.6 Regimes: tilt, do not time */
  W.q_regime = h => lab(h, [
    { id: 'tilt', l: 'How hard you tilt size by regime (0 = ignore, 1 = switch off in bad regimes)', min: 0, max: 1, s: .05, v: .3 },
    { id: 'acc', l: 'Accuracy of your regime call (%)', min: 50, max: 95, s: 1, v: 60 },
    { id: 'p', l: 'Share of months that are good for the strategy (%)', min: 30, max: 80, s: 1, v: 55 },
    { id: 'seed', l: 'History', min: 1, max: 20, s: 1, v: 3 }], st => {
    const c = C(), r = rng(st.seed * 17 + 3), T = 360; let g = r() < st.p / 100; const base = [], cond = [];
    for (let t = 0; t < T; t++) { if (r() < .12) g = r() < st.p / 100; const ret = (g ? 1.1 : -.7) + 3 * gauss(r), call = r() < st.acc / 100 ? g : !g, sz = call ? 1 + st.tilt : 1 - st.tilt; base.push(ret); cond.push(sz * ret); }
    const k = sd(base) / Math.max(sd(cond), 1e-9), cc = cond.map(x => x * k), curve = a => { let v = 100; const o = [[0, 100]]; a.forEach((x, i) => { v *= 1 + x / 100; o.push([i + 1, v]); }); return o; }, sh = a => mean(a) / sd(a) * Math.sqrt(12), dd = a => { let v = 1, pk = 1, m = 0; a.forEach(x => { v *= 1 + x / 100; pk = Math.max(pk, v); m = Math.min(m, v / pk - 1); }); return m * 100; };
    const s0 = sh(base), s1 = sh(cc);
    return { svg: chart([{ pts: curve(base), c: c.navy, l: 'Always on' }, { pts: curve(cc), c: c.gold, l: 'Regime-tilted (same volatility)' }], { h: 240, xl: 'Months', yl: 'Growth of 100', alt: 'Always-on against regime-tilted' }),
      kpi: [['Sharpe, always on', f(s0, 2)], ['Sharpe, tilted', f(s1, 2)], ['Worst drawdown, always on', f(dd(base), 0) + '%'], ['Worst drawdown, tilted', f(dd(cc), 0) + '%']],
      say: `With a regime call that is right ${f(st.acc, 0)}% of the time and a tilt of ${f(st.tilt, 2)}, the Sharpe ratio moves from ${f(s0, 2)} to ${f(s1, 2)} at the same volatility. ${st.acc < 62 && st.tilt > .6 ? 'A weak call used to switch the strategy off mostly removes good months as well as bad: that is timing, and it rarely pays.' : st.tilt <= .4 ? 'A modest tilt keeps the strategy running in every regime and leans a little towards the good ones: tilt, do not time.' : 'A strong tilt only pays if the call is genuinely accurate; drop the accuracy towards 55% and watch the advantage go.'}` };
  }, 'Illustrative Markov regimes: good months average +1.1%, bad months −0.7%, monthly volatility 3%; tilted book rescaled to the same volatility.');
})();
