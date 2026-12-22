const DV = '7b5e41ec1a';
(() => {
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = u => /^https?:\/\//i.test(String(u ?? '').trim()) ? String(u).trim() : '';

// Metric catalogue: label, unit, group, plain-English meaning
const M = {
  total_assets_usd_bn: ['Total assets', 'US$bn', 'Size', 'How big the balance sheet is.'],
  mcap_usd_bn: ['Market value', 'US$bn', 'Valuation', 'What shareholders value the bank at.'],
  nim_pct: ['Net interest margin (NIM)', '%', 'Profitability', 'Interest earned minus interest paid, as a share of earning assets.'],
  nii_growth_pct: ['Net interest income growth', '%', 'Profitability', 'Year-on-year change in net interest income (NII).'],
  roe_pct: ['Return on equity (ROE)', '%', 'Profitability', 'Profit as a share of shareholders\u2019 equity.'],
  cost_income_pct: ['Cost-income ratio', '%', 'Profitability', 'Operating costs per unit of income: lower is leaner.'],
  cet1_pct: ['Common Equity Tier 1 (CET1) ratio', '%', 'Capital', 'Core capital as a share of risk-weighted assets.'],
  cet1_range_pp: ['CET1 volatility (range over 4 quarters)', 'pp', 'Capital', 'High-to-low swing in the CET1 ratio over the last four quarters.'],
  leverage_ratio_pct: ['Leverage ratio', '%', 'Capital', 'Tier 1 capital against total exposure, unweighted.'],
  rwa_density_pct: ['Risk-weight density', '%', 'Capital', 'Risk-weighted assets as a share of total assets.'],
  lcr_pct: ['Liquidity coverage ratio (LCR)', '%', 'Liquidity', 'Liquid assets against 30 days of stressed outflows; 100% is the minimum.'],
  nsfr_pct: ['Net stable funding ratio (NSFR)', '%', 'Liquidity', 'Stable funding against long-term funding needs; 100% is the minimum.'],
  ldr_pct: ['Loan-to-deposit ratio', '%', 'Funding', 'Loans divided by customer deposits: above 100% means wholesale funding fills the gap.'],
  casa_or_nib_pct: ['Current and savings accounts (CASA) or non-interest-bearing share', '%', 'Funding', 'Share of cheap, sticky deposits.'],
  deposit_beta_pct: ['Deposit beta', '%', 'Funding', 'Share of a policy-rate move passed on to depositors.'],
  securities_pct_assets: ['Securities book', '% assets', 'Balance sheet', 'Bonds and other securities as a share of assets.'],
  fvoci_pct_assets: ['Available-for-sale / FVOCI book', '% assets', 'Balance sheet', 'Bonds marked to market through other comprehensive income (OCI): their losses hit capital.'],
  htm_pct_assets: ['Held-to-maturity / amortised-cost book', '% assets', 'Balance sheet', 'Bonds held at cost: losses are hidden until sold.'],
  hedge_pct_assets: ['Structural hedge', '% assets', 'Rate risk', 'Swaps or bonds that lock in the yield on stable deposits and equity.'],
  structural_hedge_notional_usd_bn: ['Structural hedge notional', 'US$bn', 'Rate risk', 'Size of the structural hedge.'],
  structural_hedge_duration_yrs: ['Structural hedge duration', 'years', 'Rate risk', 'Average life of the hedge.'],
  nii_sens_up100_pct: ['NII sensitivity to +100bp', '% of NII', 'Rate risk', 'Change in a year\u2019s NII if rates rise 1 percentage point.'],
  nii_sens_down100_pct: ['NII sensitivity to \u2212100bp', '% of NII', 'Rate risk', 'Change in a year\u2019s NII if rates fall 1 percentage point.'],
  eve_sens_pct_tier1: ['Economic value of equity (EVE) sensitivity', '% Tier 1', 'Rate risk', 'Worst-case change in the value of the banking book under rate shocks.'],
  repo_pct_assets: ['Repo funding', '% assets', 'Balance sheet', 'Money borrowed against securities, as a share of assets.'],
  revrepo_pct_assets: ['Reverse repo lending', '% assets', 'Balance sheet', 'Money lent against securities.'],
  trading_pct_assets: ['Trading assets', '% assets', 'Balance sheet', 'Securities and derivatives held for market-making.'],
  cash_pct_assets: ['Cash and central-bank balances', '% assets', 'Liquidity', 'The most liquid buffer.'],
  npl_pct: ['Non-performing loans', '%', 'Credit', 'Loans in default or close to it.'],
  cost_of_risk_bp: ['Cost of risk', 'bp', 'Credit', 'Loan-loss charges as a share of loans.'],
  pb_implied: ['Price to book', 'x', 'Valuation', 'Market value over book equity: above 1 means the market expects returns above the cost of equity.'],
  pe: ['Price to earnings', 'x', 'Valuation', 'Market value over annual profit.'],
  dy: ['Dividend yield', '%', 'Valuation', 'Dividends over the share price.'],
  liq_score: ['Banking-sector liquidity score', '', 'Liquidity', 'Total of the four parts of the liquidity framework (Chapter 7): +2 or more reads Ample, \u22122 or less Tight.'],
};
const MAPM = ['regime', 'liq_score', 'pe', 'nim_pct', 'roe_pct', 'cet1_pct', 'ldr_pct', 'lcr_pct', 'nii_growth_pct', 'pb_implied', 'cost_income_pct', 'securities_pct_assets', 'fvoci_pct_assets', 'hedge_pct_assets', 'cet1_range_pp', 'npl_pct', 'pressure'];
const GAUGE = { nii_pressure: 'NII pressure', deposit_constraint: 'Deposit constraint', liquidity_constraint: 'Liquidity constraint', capital_volatility: 'Capital volatility' };
const REGC = { 'North America': '#3a6ea5', 'Europe': '#b23a1f', 'Asia-Pacific': '#3c7a4a', 'Latin America': '#b7862a', 'Middle East & Africa': '#7a4f9a' };
const QUADC = { 'Comfortable': '#3c7a4a', 'Earnings or capital stretched': '#b7862a', 'Funding stretched': '#3a6ea5', 'Stretched on both': '#b23a1f' };
const ARCHC = d3.schemeTableau10.concat(['#888']);

let S, byCC = {}, cache = {}, world, stack = [];
const fmt = (v, u) => v == null || Number.isNaN(v) ? '\u2013' : (u === 'US$bn' ? (v >= 1000 ? (v / 1000).toFixed(2) + 'tn' : Math.round(v).toLocaleString()) : u === 'x' ? (+v).toFixed(2) + 'x' : u === 'bp' ? Math.round(v) : (+v).toFixed(Math.abs(v) >= 100 ? 0 : 1));
const unitS = u => u === '%' || u.startsWith('%') ? '%' : u === 'x' ? '' : u === 'pp' ? 'pp' : u === 'bp' ? 'bp' : u === 'years' ? 'y' : '';

function quad(b) {
  const g = b.gs || {};
  const e = (g.nii_pressure || 0) + (g.capital_volatility || 0) >= 4;
  const f = (g.deposit_constraint || 0) + (g.liquidity_constraint || 0) >= 4;
  return e && f ? 'Stretched on both' : e ? 'Earnings or capital stretched' : f ? 'Funding stretched' : 'Comfortable';
}
function press(b) { const g = b.gs || {}; return (g.nii_pressure || 0) + (g.deposit_constraint || 0) + (g.liquidity_constraint || 0) + (g.capital_volatility || 0); }

fetch('../data/summary.json?v=' + DV).then(r => r.json()).then(d => { S = d; init(); });

function init() {
  S.banks.forEach(b => { b.quad = quad(b); b.press = press(b); });
  S.countries.forEach(c => { byCC[c.cc] = c; const bs = S.banks.filter(b => b.cc === c.cc); c.press = d3.mean(bs, b => b.press); });
  const tot = d3.sum(S.banks, b => b.m.total_assets_usd_bn || 0), mc = d3.sum(S.banks, b => b.m.mcap_usd_bn || 0), g = S.med.glob;
  $('#kpis').innerHTML = [['Banks', S.banks.length], ['Banking systems', S.countries.length], ['Total assets', 'US$' + (tot / 1000).toFixed(1) + 'tn'], ['Market value', 'US$' + (mc / 1000).toFixed(1) + 'tn'], ['Median CET1', g.cet1_pct.toFixed(1) + '%'], ['Median ROE', g.roe_pct.toFixed(1) + '%']]
    .map(([k, v]) => `<div class="kpi"><span>${k}</span><b>${v}</b></div>`).join('');
  document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => showView(b.dataset.view));
  $('#mapMetric').innerHTML = MAPM.map(k => `<option value="${k}">${k === 'regime' ? 'Region' : k === 'pressure' ? 'Average pressure score' : M[k][0]}</option>`).join('');
  $('#mapMetric').onchange = colourMap;
  $('#countryChips').innerHTML = S.countries.map(c => `<button data-cc="${esc(c.cc)}">${esc(c.name)} <span class="mnote">${c.n}</span></button>`).join('');
  $('#countryChips').onclick = e => { const b = e.target.closest('button'); if (b) openCountry(b.dataset.cc); };
  $('#drawerClose').onclick = closeDrawer; $('#scrim').onclick = closeDrawer;
  $('#drawerBack').onclick = () => { stack.pop(); const p = stack.pop(); p && openCountry(p); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });
  fetch('../vendor/countries-50m.json?v=04342cdc1e').then(r => r.json()).then(t => { world = t; drawMap(); });
  initPatterns(); initTable(); guide(); initAsk();
  const route = () => { const h = location.hash.slice(1); if (h) { const [cc, id] = h.split('/'); if (Object.prototype.hasOwnProperty.call(byCC, cc)) id ? openBank(cc, id) : openCountry(cc); } };
  route(); window.addEventListener('hashchange', route);
}
function showView(v) {
  document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.view === v));
  document.querySelectorAll('.view').forEach(s => s.hidden = s.id !== 'v-' + v);
  if (v === 'patterns') drawScatter();
  if (v === 'global') initGlobal();
}

/* ---------------- map ---------------- */
let mapSel, nameToCC = {};
function drawMap() {
  S.countries.forEach(c => c.mapnames.forEach(n => nameToCC[n] = c.cc));
  const feats = topojson.feature(world, world.objects.countries).features.filter(f => f.properties.name !== 'Antarctica');
  const W = 1000, H = 520, svg = d3.select('#map').attr('viewBox', `0 0 ${W} ${H}`);
  const proj = d3.geoNaturalEarth1().fitExtent([[8, 8], [W - 8, H - 8]], { type: 'FeatureCollection', features: feats });
  const path = d3.geoPath(proj);
  svg.append('g').selectAll('path').data(feats.filter(f => !nameToCC[f.properties.name])).join('path').attr('class', 'land').attr('d', path);
  mapSel = svg.append('g').selectAll('path').data(feats.filter(f => nameToCC[f.properties.name])).join('path')
    .attr('class', 'sys').attr('d', path).attr('tabindex', 0).attr('role', 'button')
    .attr('aria-label', f => byCC[nameToCC[f.properties.name]].name);
  const dots = S.countries.filter(c => c.marker);
  const dsel = svg.append('g').selectAll('circle').data(dots).join('circle').attr('class', 'dot sysdot')
    .attr('cx', c => proj(c.marker)[0]).attr('cy', c => proj(c.marker)[1]).attr('r', 5.5).attr('tabindex', 0).attr('role', 'button').attr('aria-label', c => c.name);
  const tip = $('#tip'), wrap = $('.mapwrap');
  const ccOf = d => d.cc || nameToCC[d.properties.name];
  [mapSel, dsel].forEach(sel => sel
    .on('mousemove', (e, d) => { const c = byCC[ccOf(d)], k = $('#mapMetric').value; const r = wrap.getBoundingClientRect();
      tip.hidden = false; tip.innerHTML = `<b>${esc(c.name)}</b> \u00b7 ${c.n} banks<br>${mapLabel(c, k)}<br><span style="opacity:.8">${esc(c.regime || '')}</span>`;
      tip.style.left = Math.min(e.clientX - r.left + 12, r.width - 260) + 'px'; tip.style.top = (e.clientY - r.top + 12) + 'px'; })
    .on('mouseleave', () => tip.hidden = true)
    .on('click', (e, d) => openCountry(ccOf(d)))
    .on('keydown', (e, d) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCountry(ccOf(d)); } }));
  colourMap();
}
function mapVal(c, k) { return k === 'pressure' ? c.press : c.med[k]; }
function mapLabel(c, k) {
  if (k === 'regime') return esc(c.region);
  if (k === 'pressure') return `Average pressure score ${c.press.toFixed(1)} of 12`;
  const v = c.med[k]; return `${M[k][0]}: <b>${fmt(v, M[k][1])}${v == null ? '' : unitS(M[k][1])}</b> (median; global ${fmt(S.med.glob[k], M[k][1])}${unitS(M[k][1])})`;
}
function colourMap() {
  const k = $('#mapMetric').value; let col, leg;
  if (k === 'regime') { col = c => REGC[c.region]; leg = Object.entries(REGC).map(([n, c]) => `<span><i style="background:${c}"></i>${n}</span>`).join('');
    $('#mapHint').textContent = 'Click any coloured country, or a dot for the smaller systems, to open its story.'; }
  else {
    const vals = S.countries.map(c => mapVal(c, k)).filter(v => v != null);
    const lo = d3.min(vals), hi = d3.max(vals);
    const sc = d3.scaleSequential(d3.interpolateRgb('#efe2c4', '#8f2a14')).domain([lo, hi]);
    col = c => { const v = mapVal(c, k); return v == null ? '#9c9488' : sc(v); };
    leg = `<span><i style="background:${sc(lo)}"></i>${fmt(lo, M[k]?.[1] || '')}</span><span><i style="background:${sc((lo + hi) / 2)}"></i>${fmt((lo + hi) / 2, M[k]?.[1] || '')}</span><span><i style="background:${sc(hi)}"></i>${fmt(hi, M[k]?.[1] || '')}</span><span><i style="background:#9c9488"></i>Not published</span>`;
    $('#mapHint').textContent = k === 'pressure' ? 'Sum of the four gauges (NII, deposits, liquidity, capital volatility), each 1 to 3, averaged across the country\u2019s banks.' : `Country median. ${M[k][3]}`;
  }
  mapSel.attr('fill', f => col(byCC[nameToCC[f.properties.name]]));
  d3.selectAll('#map .sysdot').attr('fill', c => col(c));
  $('#legend').innerHTML = leg;
}

/* ---------------- drawer ---------------- */
function openDrawer(html) { $('#drawerBody').innerHTML = html; $('#drawer').classList.add('open'); $('#drawer').setAttribute('aria-hidden', 'false'); $('#scrim').hidden = false; $('#drawerBody').scrollTop = 0; document.body.style.overflow = 'hidden'; $('#drawerClose').focus(); }
function closeDrawer() { $('#drawer').classList.remove('open'); $('#drawer').setAttribute('aria-hidden', 'true'); $('#scrim').hidden = true; document.body.style.overflow = ''; stack = []; history.replaceState(null, '', location.pathname); }
async function loadC(cc) { if (!cache[cc]) cache[cc] = await fetch(`https://sankhaghosh82.github.io/aol-media/bank-balance-sheet-module/bbsdata/c/${cc}.json?v=${DV}`).then(r => r.json()); return cache[cc]; }
function tabs(id, list) {
  return `<div class="dtabs" role="tablist" data-g="${id}">${list.map((t, i) => `<button role="tab" aria-selected="${i === 0}" data-t="${t[0]}">${t[1]}</button>`).join('')}</div>` +
    list.map((t, i) => `<div class="dpane" data-g="${id}" data-p="${t[0]}" ${i ? 'hidden' : ''}>${t[2]}</div>`).join('');
}
function wireTabs() {
  document.querySelectorAll('#drawerBody .dtabs').forEach(tb => tb.onclick = e => { const b = e.target.closest('button'); if (!b) return;
    tb.querySelectorAll('button').forEach(x => x.setAttribute('aria-selected', x === b));
    document.querySelectorAll(`#drawerBody .dpane[data-g="${tb.dataset.g}"]`).forEach(p => p.hidden = p.dataset.p !== b.dataset.t); });
}
const paras = t => (Array.isArray(t) ? t : String(t || '').split(/\n\n+/)).filter(Boolean).map(p => `<p>${esc(p)}</p>`).join('');
const list = (a, tag = 'ul') => a && a.length ? `<${tag}>${a.map(x => `<li>${esc(typeof x === 'string' ? x : x.text || JSON.stringify(x))}</li>`).join('')}</${tag}>` : '';

const CMPK = ['nim_pct', 'nii_growth_pct', 'roe_pct', 'cost_income_pct', 'cet1_pct', 'cet1_range_pp', 'leverage_ratio_pct', 'lcr_pct', 'nsfr_pct', 'ldr_pct', 'casa_or_nib_pct', 'deposit_beta_pct', 'securities_pct_assets', 'fvoci_pct_assets', 'htm_pct_assets', 'hedge_pct_assets', 'structural_hedge_duration_yrs', 'nii_sens_up100_pct', 'nii_sens_down100_pct', 'eve_sens_pct_tier1', 'repo_pct_assets', 'trading_pct_assets', 'cash_pct_assets', 'npl_pct', 'cost_of_risk_bp', 'rwa_density_pct', 'pb_implied', 'pe', 'dy', 'total_assets_usd_bn', 'mcap_usd_bn'];

function cmpTable(rows, cols) {
  // rows: metric keys; cols: [{name, src(k)}], first col is the subject
  const body = rows.map(k => {
    const vals = cols.map(c => c.src(k));
    if (vals.every(v => v == null)) return '';
    const all = S.banks.map(b => b.m[k]).filter(v => v != null).sort(d3.ascending);
    const lo = d3.quantile(all, .05), hi = d3.quantile(all, .95);
    const pos = v => v == null ? null : Math.max(0, Math.min(100, (v - lo) / ((hi - lo) || 1) * 100));
    const pm = pos(vals[0]), pg = pos(S.med.glob[k]);
    const bar = `<span class="bar" title="Position between the 5th and 95th percentile of all banks">${pg != null ? `<i class="g" style="left:${pg}%"></i>` : ''}${pm != null ? `<i class="m" style="left:calc(${pm}% - 2px)"></i>` : ''}</span>`;
    return `<tr><td title="${esc(M[k][3])}">${esc(M[k][0])} <span class="mnote">${esc(M[k][1])}</span></td>${vals.map((v, i) => `<td class="${i ? '' : 'me'}">${fmt(v, M[k][1])}</td>`).join('')}<td>${bar}</td></tr>`;
  }).join('');
  return `<div class="cmpwrap"><table class="cmp"><thead><tr><th>Metric</th>${cols.map(c => `<th>${esc(c.name)}</th>`).join('')}<th>Where it sits</th></tr></thead><tbody>${body}</tbody></table></div>
  <p class="mnote">Medians across banks. The bar spans all 145 banks from the 5th to the 95th percentile: the red mark is ${esc(cols[0].name)}, the grey mark the global median. A dash means the figure is not published in the sources used.</p>`;
}

// ---------- Country deep dive (history, crises, liquidity, priorities, research) ----------
let SRC = {};
const cite = t => esc(t).replace(/\s?\[(\d+(?:\s*[,;–-]\s*\d+)*)\]/g, (m, g) => {
  const ns = []; g.split(/[,;]/).forEach(p => { const r = p.split(/[–-]/).map(x => +x.trim()); if (r.length > 1) { for (let i = r[0]; i <= Math.min(r[1], r[0] + 4); i++) ns.push(i); } else ns.push(r[0]); });
  const a = ns.filter(n => SRC[n]).map(n => `<a href="${esc(safeUrl(SRC[n].url))}" target="_blank" rel="noopener" title="${esc(SRC[n].t || SRC[n].url)}">${n}</a>`);
  return a.length ? `<sup class="cite">${a.join(',')}</sup>` : ''; }).replace(/<\/sup>\s*<sup class="cite">/g, ',');
const P = t => (Array.isArray(t) ? t : String(t || '').split(/\n\s*\n/)).filter(x => String(x).trim()).map(p => `<p>${cite(p)}</p>`).join('');
const strip = t => String(t || '').replace(/\s?\[\d+(?:\s*[,;–-]\s*\d+)*\]/g, '');
const tbl = (head, rows, cls = '') => rows && rows.length ? `<div class="cmpwrap"><table class="dt ${cls}"><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i ? '' : ' class="k"'}>${cite(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '';
const det = (sum, body, open = false) => `<details class="dd"${open ? ' open' : ''}><summary>${sum}</summary><div>${body}</div></details>`;
const yr = s => { const m = String(s || '').match(/(19|20)\d\d/g); return m ? m.map(Number) : []; };

function crisisChart(cr) {
  const items = cr.map((c, i) => { const y = yr(c.years); return { i, n: strip(c.name), a: y[0] || 2000, b: Math.max(y[y.length - 1] || y[0] || 2000, (y[0] || 2000)), s: c.severity || 2 }; }).filter(x => x.a >= 1985).sort((p, q) => p.a - q.a);
  if (!items.length) return '';
  const W = Math.min(760, Math.max(340, innerWidth - 48)), LW = W < 500 ? 130 : 190, rowH = 26, H = items.length * rowH + 34, x = d3.scaleLinear([1994, 2027], [LW, W - 12]);
  const col = s => s >= 4 ? 'var(--bad)' : s >= 3 ? 'var(--mid)' : 'var(--good)';
  const ticks = d3.range(1995, 2027, W < 500 ? 10 : 5);
  return `<figure class="ch"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Timeline of banking crises">${ticks.map(t => `<line x1="${x(t)}" x2="${x(t)}" y1="0" y2="${H - 20}" class="grid"/><text x="${x(t)}" y="${H - 6}" text-anchor="middle" class="ax">${t}</text>`).join('')}
  ${items.map((c, k) => `<g class="cr" data-i="${c.i}" tabindex="0"><text x="${LW - 6}" y="${k * rowH + 18}" text-anchor="end" class="lb">${esc(c.n.length > (LW < 190 ? 20 : 30) ? c.n.slice(0, LW < 190 ? 19 : 29) + '…' : c.n)}</text><rect x="${x(Math.max(c.a, 1994))}" y="${k * rowH + 6}" width="${Math.max(8, x(c.b + 1) - x(Math.max(c.a, 1994)))}" height="16" rx="3" fill="${col(c.s)}"><title>${esc(c.n)}: severity ${c.s} of 5</title></rect></g>`).join('')}</svg>
  <figcaption>Each bar spans the crisis years; colour shows severity (green mild, amber serious, red systemic). Click a bar to open its card.</figcaption></figure>`;
}
function nplChart(ser, nat) {
  const s = (ser || []).map(p => ({ y: +String(p.year).slice(0, 4), v: +p.gross_npl_pct })).filter(p => p.y && !isNaN(p.v)).sort((a, b) => a.y - b.y);
  if (s.length < 3) return '';
  const W = Math.min(760, Math.max(340, innerWidth - 48)), H = 230, x = d3.scaleLinear(d3.extent(s, p => p.y), [44, W - 14]), y = d3.scaleLinear([0, d3.max(s, p => p.v) * 1.12], [H - 26, 12]);
  const ln = d3.line(p => x(p.y), p => y(p.v)), ar = d3.area(p => x(p.y), H - 26, p => y(p.v));
  const pk = s.reduce((a, b) => b.v > a.v ? b : a);
  return `<figure class="ch"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gross non-performing loan ratio for ${esc(nat)}">${y.ticks(5).map(t => `<line x1="44" x2="${W - 14}" y1="${y(t)}" y2="${y(t)}" class="grid"/><text x="38" y="${y(t) + 4}" text-anchor="end" class="ax">${t}%</text>`).join('')}
  ${x.ticks(W < 500 ? 5 : 8).map(t => `<text x="${x(t)}" y="${H - 8}" text-anchor="middle" class="ax">${t}</text>`).join('')}<path d="${ar(s)}" class="area"/><path d="${ln(s)}" class="line"/>
  ${s.map(p => `<circle cx="${x(p.y)}" cy="${y(p.v)}" r="3" class="dot"><title>${p.y}: ${p.v}%</title></circle>`).join('')}<text x="${Math.min(Math.max(x(pk.y), 80), W - 80)}" y="${Math.max(y(pk.v) - 8, 24)}" text-anchor="middle" class="pk">Peak ${pk.v}% (${pk.y})</text></svg>
  <figcaption>Gross non-performing loan ratio, approximate, by year. Hover a point for its value.</figcaption></figure>`;
}
function eraStrip(eras) {
  return `<div class="eras">${(eras || []).map((e, i) => `<button class="era" data-e="${i}"><b>${esc(e.period)}</b><span>${esc(strip(e.title))}</span></button>`).join('')}</div><div class="erabody"></div>`;
}
function stepsTable(we, title) {
  if (!we) return '';
  return `<div class="wex"><h4>${esc(title)}</h4>${P(we.setup)}<ol class="steps">${(we.steps || []).map(s => `<li><b>${cite(s.step)}</b><div class="calc">${cite(s.calc)} <span class="res">= ${cite(s.result)}</span></div><p>${cite(s.meaning)}</p></li>`).join('')}</ol>${P(we.conclusion)}</div>`;
}
function flip(cards) {
  return `<p class="sub">Tap a card to reveal the answer. Use the buttons to shuffle or reveal all.</p><div class="fbar"><button class="fb" data-a="shuffle">Shuffle</button><button class="fb" data-a="all">Reveal all</button><button class="fb" data-a="none">Hide all</button></div>
  <div class="flips">${(cards || []).map(c => `<button class="flip" aria-pressed="false"><span class="q">${esc(strip(c.q))}</span><span class="a">${cite(c.a)}</span></button>`).join('')}</div>`;
}
/* ---------- Balance-sheet mix, valuation and liquidity visuals ---------- */
const PAL = { cash: '#1f3a5f', interbank: '#4f6d8f', revrepo: '#8fa7c2', govt: '#2a7f7a', securities: '#2a7f7a', sec: '#7fb8b2', trading: '#7a5c2e', corp: '#b5532d', hh_house: '#d98b5f', hh_cons: '#efc2a3', hh_all: '#d98b5f', ofi: '#8c6d9e', priv: '#c97a56', public: '#a3a3a3', loans_other: '#e2b48f', foreign: '#9e9ac8', other_named: '#bdb5a1', other: '#d9d4c7', dep_hh: '#1f3a5f', dep_corp: '#4f6d8f', dep_all: '#3a5a80', dep_gov: '#8fa7c2', dep_ofi: '#8c6d9e', dep_other: '#a9bcd3', repo: '#c9a227', cb: '#b5532d', debt: '#2a7f7a', capital: '#6b8e23', insurance: '#9e7f5a' };
const SHORT = { cash: 'Cash and reserves', interbank: 'Interbank', revrepo: 'Reverse repo', govt: 'Government', securities: 'Securities', sec: 'Other securities', trading: 'Trading and derivatives', corp: 'Corporate loans', hh_house: 'Mortgages', hh_cons: 'Consumer loans', hh_all: 'Household loans', ofi: 'Non-bank financials', priv: 'Private sector (unsplit)', public: 'Public-sector loans', loans_other: 'Other loans', foreign: 'Non-residents', other_named: 'Other named lines', other: 'Other', dep_hh: 'Household deposits', dep_corp: 'Corporate deposits', dep_all: 'Deposits (unsplit)', dep_gov: 'Government deposits', dep_ofi: 'Non-bank financial deposits', dep_other: 'Other deposits', repo: 'Repo and wholesale', cb: 'Central-bank funding', debt: 'Debt securities', capital: 'Equity', insurance: 'Insurance liabilities' };
const ORDER_A = ['cash', 'interbank', 'revrepo', 'govt', 'securities', 'sec', 'trading', 'corp', 'hh_house', 'hh_cons', 'hh_all', 'ofi', 'priv', 'public', 'loans_other', 'foreign', 'other_named', 'other'];
const ORDER_L = ['dep_hh', 'dep_corp', 'dep_all', 'dep_gov', 'dep_ofi', 'dep_other', 'interbank', 'repo', 'cb', 'debt', 'trading', 'insurance', 'foreign', 'capital', 'other_named', 'other'];
const VW = () => Math.min(760, Math.max(320, innerWidth - 56));
const aggB = (items, side) => { const a = {}; (items || []).forEach(x => { a[x.bucket] = (a[x.bucket] || 0) + (+x.share || 0); }); const ord = side === 'assets' ? ORDER_A : ORDER_L; return ord.filter(k => a[k] > 0.05).map(k => ({ k, v: a[k] })).concat(Object.keys(a).filter(k => !ord.includes(k) && a[k] > 0.05).map(k => ({ k, v: a[k] }))); };

function donut(parts, centre, sub, label) {
  const R = 78, r = 48, W = 180, tot = d3.sum(parts, p => p.v) || 1;
  const arcs = d3.pie().value(p => p.v).sort(null)(parts), arc = d3.arc().innerRadius(r).outerRadius(R);
  return `<figure class="donut"><svg viewBox="0 0 ${W} ${W}" role="img" aria-label="${esc(label)}"><g transform="translate(${W / 2},${W / 2})">${arcs.map(a => `<path d="${arc(a)}" fill="${PAL[a.data.k] || '#bbb'}" stroke="var(--surface)" stroke-width="1"><title>${esc(SHORT[a.data.k] || a.data.k)}: ${a.data.v.toFixed(1)}%</title></path>`).join('')}
  <text text-anchor="middle" y="-2" class="dc">${esc(centre)}</text><text text-anchor="middle" y="14" class="ds">${esc(sub)}</text></g></svg>
  <ul class="dleg">${parts.slice().sort((a, b) => b.v - a.v).map(p => `<li><i style="background:${PAL[p.k] || '#bbb'}"></i>${esc(SHORT[p.k] || p.k)} <b>${(p.v / tot * 100).toFixed(1)}%</b></li>`).join('')}</ul><figcaption>${esc(label)}</figcaption></figure>`;
}
function stackBars(rows, side) {
  // rows: [{name, items}] -> horizontal 100% bars
  const W = VW(), LW = W < 480 ? 96 : 150, bh = 20, H = rows.length * (bh + 8) + 8, x = d3.scaleLinear([0, 100], [LW, W - 8]);
  const keys = new Set(); const data = rows.map(r => { const p = aggB(r.items, side); p.forEach(q => keys.add(q.k)); return { name: r.name, p }; });
  const body = data.map((r, i) => { let acc = 0; return `<text x="${LW - 6}" y="${i * (bh + 8) + 8 + bh * .7}" text-anchor="end" class="lb">${esc(r.name.length > (LW < 150 ? 13 : 22) ? r.name.slice(0, LW < 150 ? 12 : 21) + '…' : r.name)}</text>` + r.p.map(q => { const x0 = x(Math.min(acc, 100)), w = Math.max(0, x(Math.min(acc + q.v, 100)) - x0); acc += q.v; return `<rect x="${x0}" y="${i * (bh + 8) + 8}" width="${w}" height="${bh}" fill="${PAL[q.k] || '#bbb'}"><title>${esc(r.name)} · ${esc(SHORT[q.k] || q.k)}: ${q.v.toFixed(1)}%</title></rect>`; }).join(''); }).join('');
  const ord = side === 'assets' ? ORDER_A : ORDER_L;
  return `<figure class="ch"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${side === 'assets' ? 'Asset' : 'Liability'} mix by bank">${body}</svg><ul class="dleg row">${ord.filter(k => keys.has(k)).map(k => `<li><i style="background:${PAL[k]}"></i>${esc(SHORT[k])}</li>`).join('')}</ul><figcaption>Each bar is one bank's ${side === 'assets' ? 'assets' : 'liabilities and equity'} as a share of its total assets, from its latest filing. Hover a segment for its share.</figcaption></figure>`;
}
function mixSide(mix, side) {
  if (!mix || !mix.systems) return '';
  const pr = mix[side] || {}, nm = side === 'assets' ? 'assets' : 'liabilities and equity';
  const sys = mix.systems.map(s => { const parts = aggB(s[side], side); const tot = s.total >= 1000 ? (s.total / 1000).toFixed(2) + 'tn' : Math.round(s.total) + 'bn';
    return `<div class="sysbox">${donut(parts, s.currency + ' ' + tot, s.date ? 'as of ' + s.date : '', `${s.system}: ${nm} by category`)}
    ${det('The detailed lines', tbl(['Line', 'Category', 'Share %'], s[side].slice().sort((a, b) => b.share - a.share).map(x => [x.label, SHORT[x.bucket] || x.bucket_label || x.bucket, (+x.share).toFixed(1)])) + `<p class="mnote">${esc(s.source || '')}${s.url ? ` · <a href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener">source</a>` : ''}. ${esc((s.notes || []).join(' '))}</p>`)}</div>`; }).join('');
  const banks = Object.entries(mix.banks || {}).map(([id, b]) => ({ name: b.name || id, items: b[side] }));
  return `${side === 'assets' ? P(pr.intro) : P(pr.intro)}<h4>The system</h4>${P(pr.system)}<div class="sysgrid">${sys}</div>${pr.chart_note ? `<p class="mnote">${esc(pr.chart_note)}</p>` : ''}
  <h4>The banks compared</h4>${P(pr.banks)}${banks.length ? stackBars(banks, side) : ''}`;
}
function histo(vals, marks, unit, label, bins = 14) {
  const xs = vals.filter(v => v != null && isFinite(v)); if (xs.length < 5) return '';
  const lo = d3.quantile(xs.slice().sort(d3.ascending), .01), hi = d3.quantile(xs.slice().sort(d3.ascending), .97);
  const W = VW(), H = 200, x = d3.scaleLinear([lo, hi], [36, W - 12]).nice(), bn = d3.bin().domain(x.domain()).thresholds(x.ticks(bins))(xs.map(v => Math.max(x.domain()[0], Math.min(x.domain()[1] - 1e-9, v))));
  const y = d3.scaleLinear([0, d3.max(bn, b => b.length)], [H - 40, 10]);
  return `<figure class="ch"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">${bn.map(b => `<rect x="${x(b.x0) + 1}" y="${y(b.length)}" width="${Math.max(0, x(b.x1) - x(b.x0) - 2)}" height="${H - 40 - y(b.length)}" class="hb"><title>${b.x0}–${b.x1}${unit}: ${b.length} banks</title></rect>`).join('')}
  ${x.ticks(8).map(t => `<text x="${x(t)}" y="${H - 26}" text-anchor="middle" class="ax">${t}${unit}</text>`).join('')}
  ${marks.filter(m => m.v != null).map((m, i) => { const xv = x(Math.max(x.domain()[0], Math.min(x.domain()[1], m.v))); return `<line x1="${xv}" x2="${xv}" y1="8" y2="${H - 40}" class="hm"/><text x="${xv}" y="${H - 6 - (i % 2) * 0}" text-anchor="middle" class="hml" transform="rotate(0)">${esc(m.n.length > 10 ? m.n.slice(0, 9) + '…' : m.n)}</text>`; }).join('')}</svg><figcaption>${esc(label)}</figcaption></figure>`;
}
function valScatter(rows) {
  const pts = rows.filter(r => r.pb && r.roe != null); if (pts.length < 2) return '';
  const W = VW(), H = 300, m = { l: 44, r: 16, t: 14, b: 36 };
  const x = d3.scaleLinear([Math.min(0, d3.min(pts, p => p.roe)), Math.max(20, d3.max(pts, p => p.roe) * 1.1)], [m.l, W - m.r]).nice();
  const y = d3.scaleLinear([0, Math.max(2.5, d3.max(pts, p => p.pb) * 1.12)], [H - m.b, m.t]).nice();
  const lines = [8, 10, 12].map(k => { const x1 = x.domain()[1], y1 = Math.min(y.domain()[1], x1 / k); return `<line x1="${x(0)}" y1="${y(0)}" x2="${x(y1 * k)}" y2="${y(y1)}" class="coe"/><text x="${x(y1 * k) - 4}" y="${y(y1) + 12}" text-anchor="end" class="ax">${k}% cost of equity</text>`; }).join('');
  return `<figure class="ch"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Price to book against return on equity">${y.ticks(5).map(t => `<line x1="${m.l}" x2="${W - m.r}" y1="${y(t)}" y2="${y(t)}" class="grid"/><text x="${m.l - 6}" y="${y(t) + 4}" text-anchor="end" class="ax">${t}x</text>`).join('')}${x.ticks(6).map(t => `<text x="${x(t)}" y="${H - m.b + 16}" text-anchor="middle" class="ax">${t}%</text>`).join('')}
  ${lines}${pts.map(p => `<circle cx="${x(p.roe)}" cy="${y(p.pb)}" r="6" class="vp"><title>${esc(p.name)}: P/B ${p.pb.toFixed(2)}x, ROE ${p.roe}%</title></circle><text x="${x(p.roe) + 8}" y="${y(p.pb) + 4}" class="vl">${esc(p.short)}</text>`).join('')}
  <text x="${(W) / 2}" y="${H - 4}" text-anchor="middle" class="ax">Return on equity</text></svg><figcaption>Price to book (vertical) against return on equity (horizontal). A bank on a dashed line is priced as if investors want that return: P/B = ROE ÷ cost of equity. Banks above a line are priced for a lower cost of equity, or for returns that rise.</figcaption></figure>`;
}
const f2 = (v, d = 2) => v == null || !isFinite(v) ? '–' : (+v).toFixed(d);
function valRows(d) { return d.banks.map(b => ({ id: b.id, name: b.name, short: (b.val && b.val.ticker ? b.val.ticker.split('.')[0] : b.id), ...(b.val || {}) })); }
function valTab(v, d) {
  if (!v || !d) return '';
  const rows = valRows(d), sv = (S && S.banks) || [];
  const t = tbl(['Bank', 'Ticker', 'P/B', 'P/TBV', 'P/E', 'Dividend yield %', 'Market value US$bn', 'ROE %', 'Implied cost of equity %'], rows.map(r => [r.name, r.ticker || (r.listed === false ? 'unlisted' : '–'), f2(r.pb), r.ptbv ? f2(r.ptbv) + (r.ptbv_est ? ' (est.)' : '') : '–', r.pe ? f2(r.pe, 1) + (r.pe_est ? ' (est.)' : '') : '–', f2(r.dy, 1), r.mcap_usd_bn ? f2(r.mcap_usd_bn, 1) : '–', r.roe != null ? f2(r.roe, 1) : '–', r.coe && r.coe > 0 ? f2(r.coe, 1) : '–']).concat([['Median', '', f2(v.median_pb), '', f2(v.median_pe, 1), '', '', '', '']]));
  const marks = rows.filter(r => r.pb).map(r => ({ n: r.short, v: r.pb })), marksE = rows.filter(r => r.pe).map(r => ({ n: r.short, v: r.pe }));
  return `<div class="kpis mini"><div class="kpi"><span>Median price to book</span><b>${f2(v.median_pb)}x</b></div><div class="kpi"><span>Median price to earnings</span><b>${f2(v.median_pe, 1)}x</b></div><div class="kpi"><span>Global median P/B</span><b>${f2(S.med.glob.pb_implied)}x</b></div><div class="kpi"><span>Global median P/E</span><b>${f2(S.med.glob.pe, 1)}x</b></div></div>
  ${P(v.prose && v.prose.market)}${t}<p class="mnote">Prices from 11–13 December 2026 against the latest reported book equity and earnings. Implied cost of equity = return on equity ÷ price to book. P/TBV is price to tangible book; (est.) marks an estimate.</p>
  <h4>Price against return</h4>${valScatter(rows)}${v.prose && v.prose.chart_note ? `<p class="explain">${esc(v.prose.chart_note)}</p>` : ''}
  <h4>Where these banks sit among all 145</h4>${histo(sv.map(b => b.m.pb_implied), marks, 'x', 'Distribution of price to book across all banks with a market price; vertical lines mark this country\u2019s banks.')}
  ${histo(sv.map(b => b.m.pe), marksE, 'x', 'Distribution of price to earnings across all banks; vertical lines mark this country\u2019s banks.')}
  <h4>Premiums and discounts</h4>${P(v.prose && v.prose.dispersion)}`;
}
const SER = { cb: ['Central-bank balance sheet', '#b5532d'], m0: ['Monetary base (M0)', '#c9a227'], m1: ['Narrow money (M1)', '#2a7f7a'], broad: ['Broad money', '#1f3a5f'], loans: ['Bank loans to the private sector', '#8c6d9e'] };
function lineChart(hist, title) {
  const ks = Object.keys(SER).filter(k => (hist[k] || []).length > 2); if (!ks.length) return '';
  const all = ks.flatMap(k => hist[k].map(p => ({ d: new Date(p[0] + '-01'), v: +p[1] })));
  const W = VW(), H = 260, m = { l: 40, r: 12, t: 12, b: 28 };
  const lo = Math.max(-40, d3.min(all, p => p.v)), hi = Math.min(60, d3.max(all, p => p.v));
  const x = d3.scaleTime(d3.extent(all, p => p.d), [m.l, W - m.r]), y = d3.scaleLinear([Math.min(0, lo), hi], [H - m.b, m.t]).nice();
  const cl = v => Math.max(y.domain()[0], Math.min(y.domain()[1], v));
  const ln = d3.line(p => x(p.d), p => y(cl(p.v)));
  return `<figure class="ch"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}">${y.ticks(6).map(t => `<line x1="${m.l}" x2="${W - m.r}" y1="${y(t)}" y2="${y(t)}" class="grid${t === 0 ? ' zero' : ''}"/><text x="${m.l - 5}" y="${y(t) + 4}" text-anchor="end" class="ax">${t}%</text>`).join('')}
  ${x.ticks(W < 500 ? 4 : 7).map(t => `<text x="${x(t)}" y="${H - 8}" text-anchor="middle" class="ax">${d3.timeFormat('%b %Y')(t)}</text>`).join('')}
  ${ks.map(k => { const s = hist[k].map(p => ({ d: new Date(p[0] + '-01'), v: +p[1] })); const l = s[s.length - 1]; return `<path d="${ln(s)}" fill="none" stroke="${SER[k][1]}" stroke-width="2"/>${s.map(p => `<circle cx="${x(p.d)}" cy="${y(cl(p.v))}" r="5" fill="transparent"><title>${SER[k][0]} ${d3.timeFormat('%b %Y')(p.d)}: ${p.v.toFixed(1)}%</title></circle>`).join('')}<circle cx="${x(l.d)}" cy="${y(cl(l.v))}" r="3" fill="${SER[k][1]}"/>`; }).join('')}</svg>
  <ul class="dleg row">${ks.map(k => `<li><i style="background:${SER[k][1]}"></i>${SER[k][0]}</li>`).join('')}</ul><figcaption>${esc(title)}. Year-on-year growth; hover the lines for values.</figcaption></figure>`;
}
const RC = r => /ample/i.test(r) ? 'Low' : /tight/i.test(r) ? 'High' : 'Medium';
function liqTab(L) {
  if (!L || !L.systems) return '';
  const p = L.prose || {};
  const sys = L.systems.map(s => {
    const sc = s.score || {}, c = s.cbs;
    const score = `<div class="score"><div class="sc-h"><b>${esc(s.country)}</b><span class="lvl ${RC(sc.reading)}">${esc(sc.reading || '')}</span><span class="mnote">score ${sc.total > 0 ? '+' : ''}${sc.total ?? '–'}</span></div>
      <div class="sc-parts">${(sc.parts || []).map(([n, v]) => `<div class="sc-p ${v > 0 ? 'pos' : v < 0 ? 'neg' : ''}"><span>${esc(n)}</span><b>${v > 0 ? '+' : ''}${v}</b></div>`).join('')}</div></div>`;
    const money = tbl(['Measure', 'Growth, year on year', 'Date'], [['Central-bank balance sheet', f2(s.cb_yoy, 1) + '%', s.cb_date || ''], ['Monetary base (M0)', f2(s.m0_yoy, 1) + '%', s.m0_date || ''], ['Narrow money (M1)', f2(s.m1_yoy, 1) + '%', s.m1_date || ''], [`Broad money (${s.broad_measure || ''})`, f2(s.broad_yoy, 1) + '%', s.broad_date || ''], [s.loans_label || 'Bank loans', f2(s.loans_yoy, 1) + '%', s.loans_date || ''], ['Broad money, three-year average', f2(s.broad_yoy_3y_avg, 1) + '%', ''], ['M1 minus broad money', f2(s.m1_minus_broad, 1) + ' pp', '']].filter(r => !/^–/.test(r[1])));
    const cbs = c ? tbl(['Central-bank balance sheet item', `Level, ${c.period} (${s.currency} bn)`, `Change since ${c.prev}`], [['Net foreign assets', 'nfa'], ['Net claims on government', 'ncg'], ['Currency in circulation', 'currency'], ['Autonomous factors', 'autonomous'], ['Bank reserves', 'reserves'], ['Other liabilities to banks', 'other_to_banks'], ['Central-bank securities', 'cb_securities'], ['Claims on banks (central-bank lending)', 'claims_banks'], ['Net position against banks', 'net_position']].map(([n, k]) => [n, f2(c.now[k], 1), (c.change[k] > 0 ? '+' : '') + f2(c.change[k], 1)])) + `<p class="mnote">Net position = reserves, other liabilities to banks and central-bank securities, minus lending to banks: ${s.net_position_pct_assets != null ? f2(s.net_position_pct_assets, 1) + '% of bank assets' : 'not computed'}. ${esc(s.reserves_note || '')} Source: <a href="${esc(safeUrl(c.url))}" target="_blank" rel="noopener">${esc(c.source)}</a>.</p>` : `<p class="mnote">The central-bank survey for this system does not reconcile, so the structural table is not shown. ${esc(s.reserves_note || '')}</p>`;
    return `<div class="liqsys">${score}${lineChart(s.history || {}, `${s.country}: money, credit and the central-bank balance sheet`)}${money}${det('The central-bank balance sheet', cbs, L.systems.length === 1)}</div>`;
  }).join('');
  return `<p class="sub">The framework, built from first principles in Chapter 7 of Volume 11, scores four things: the structural position of the central bank against the banks, the trend in reserves, broad-money momentum and the gap between narrow and broad money. Each scores −1, 0 or +1; a total of +2 or more reads Ample, −2 or less Tight.</p>
  <h4>The reading</h4>${P(p.reading)}${sys}<h4>What the chart shows</h4><div class="explain">${P(p.history_explanation)}</div>
  <h4>The central bank and the banks</h4>${P(p.structure)}<h4>Money and credit</h4>${P(p.money_credit)}<h4>What drives liquidity here</h4>${P(p.drivers)}<h4>What it means for the banks</h4>${P(p.implications)}`;
}
function bankMixHTML(b, m) {
  if (!m) return b.mixp ? P(b.mixp) : '';
  const tot = m.total >= 1000 ? (m.total / 1000).toFixed(2) + 'tn' : Math.round(m.total) + 'bn';
  return `${P(b.mixp)}<div class="sysgrid">${donut(aggB(m.assets, 'assets'), (m.currency || '') + ' ' + tot, 'assets', `${b.name}: assets by category, ${m.period || ''}`)}${donut(aggB(m.liabilities, 'liabilities'), (m.currency || '') + ' ' + tot, 'funding', `${b.name}: liabilities and equity by category`)}</div>
  ${det('The lines in the filing', tbl(['Asset line', 'Share %'], m.assets.slice().sort((a, b) => b.share - a.share).map(x => [x.label, f2(x.share, 1)])) + tbl(['Liability or equity line', 'Share %'], m.liabilities.slice().sort((a, b) => b.share - a.share).map(x => [x.label, f2(x.share, 1)])) + (m.url ? `<p class="mnote"><a href="${esc(safeUrl(m.url))}" target="_blank" rel="noopener">Balance-sheet source</a>. ${esc((m.notes || []).join(' '))}</p>` : ''))}`;
}
function bankValHTML(b, c) {
  const v = b.val || {}; if (!v.pb && !b.valp) return '';
  const k = (n, x) => `<div class="kpi"><span>${n}</span><b>${x}</b></div>`;
  return `<div class="kpis mini">${k('Price to book', v.pb ? f2(v.pb) + 'x' : '–')}${k('Price to tangible book', v.ptbv ? f2(v.ptbv) + 'x' + (v.ptbv_est ? ' (est.)' : '') : '–')}${k('Price to earnings', v.pe ? f2(v.pe, 1) + 'x' + (v.pe_est ? ' (est.)' : '') : '–')}${k('Dividend yield', v.dy ? f2(v.dy, 1) + '%' : '–')}${k('Market value', v.mcap_usd_bn ? 'US$' + f2(v.mcap_usd_bn, 1) + 'bn' : '–')}${k('Implied cost of equity', v.coe > 0 ? f2(v.coe, 1) + '%' : '–')}</div>
  ${P(b.valp)}${tbl(['Measure', b.name, c.name + ' median', 'Global median'], [['Price to book', f2(v.pb), f2(c.med.pb_implied), f2(S.med.glob.pb_implied)], ['Price to earnings', f2(v.pe, 1), f2(c.med.pe, 1), f2(S.med.glob.pe, 1)], ['Dividend yield %', f2(v.dy, 1), f2(c.med.dy, 1), f2(S.med.glob.dy, 1)]])}
  ${histo(S.banks.map(x => x.m.pb_implied), v.pb ? [{ n: b.name, v: v.pb }] : [], 'x', `Where ${b.name}'s price to book sits among all banks with a market price.`)}
  <p class="mnote">${v.ticker ? esc(v.ticker) + ' · ' : ''}${v.price ? 'price ' + esc(v.qcur || '') + ' ' + v.price + ' · ' : ''}${v.ts ? 'quoted ' + esc(String(v.ts).slice(0, 10)) : ''}${v.bdate ? ' · book equity at ' + esc(v.bdate) : ''}. Implied cost of equity = return on equity ÷ price to book.</p>`;
}

function deep(d) {
  const h = d.h2; if (!h) return [];
  SRC = {}; (h.sources || []).forEach(s => SRC[s.n] = s);
  const b = h.big || {}, e = h.eras || {}, cr = (h.crises || {}).crises || [], sc = h.scars || {}, n = h.npa || {}, ex = h.excess || {}, nx = h.nexus || {}, g = h.gov || {}, l = h.liq || {}, m = h.meas || {}, pr = h.priorities || {}, mo = h.money || {}, r = h.research || {}, me = h.mem || {};
  const big = `<p class="headline">${cite(b.headline)}</p>${P(b.big_picture)}
    <h4>Five facts that explain the system</h4><div class="facts">${(b.five_facts || []).map((f, i) => `<div class="fact"><i>${i + 1}</i><b>${cite(f.fact)}</b><p>${cite(f.why_it_matters)}</p></div>`).join('')}</div>
    <h4>Compared with peers</h4>${P(b.compared_with_peers)}
    ${me.analogy || me.mnemonic ? `<div class="mem"><p><b>Analogy.</b> ${cite(me.analogy)}</p><p><b>Mnemonic.</b> ${cite(me.mnemonic)}</p></div>` : ''}`;
  const hist = `<div class="mem"><p>${cite(e.one_line_story)}</p></div><h4>The eras</h4>${eraStrip(e.eras)}
    <h4>The forces that shaped it</h4>${(e.shaping_forces || []).map(f => det(esc(strip(f.force)), P(f.explanation))).join('')}
    <h4>Thirty years of crises</h4>${crisisChart(cr)}<div class="crcards">${cr.map((c, i) => det(`<b>${esc(strip(c.name))}</b> <span class="mnote">${esc(strip(c.years))} · ${esc(strip(c.type))}</span><span class="sev s${c.severity || 2}">${'●'.repeat(c.severity || 2)}${'○'.repeat(5 - (c.severity || 2))}</span>`,
      `<p class="rem">${cite(c.remember)}</p><h5>Background</h5>${P(c.background)}<h5>Trigger</h5>${P(c.trigger)}<h5>How it spread</h5>${P(c.mechanism)}${tbl(['Measure', 'Value'], (c.numbers || []).map(x => [x.metric, x.value]))}<h5>The response</h5>${P(c.response)}<h5>Liquidity tools used</h5>${P(c.liquidity_tools_used)}<h5>How it was resolved</h5>${P(c.resolution)}${tbl(['Scar', 'Where it is visible today'], (c.scars || []).map(x => [x.scar, x.where_visible_today]))}`).replace('<details', `<details data-ci="${i}"`)).join('')}</div>
    <h4>The scar map</h4><p class="sub">Each scar, the crisis that caused it and where it still shows in bank balance sheets.</p>${tbl(['Scar', 'Origin', 'Visible in 2026', 'Effect on balance sheets'], (sc.scar_map || []).map(x => [x.scar, x.origin, x.visible_in, x.balance_sheet_effect]))}
    <h4>Then and now</h4>${tbl(['Measure', 'Then', 'Now', 'Why it changed'], (sc.then_vs_now || []).map(x => [x.metric, x.then, x.now, x.why_it_changed]))}
    <h4>Milestones</h4><ul class="tl">${(sc.timeline || []).map(t => `<li><b>${esc(t.year)}</b> <span class="kind">${esc(t.kind)}</span> ${cite(t.event)}</li>`).join('')}</ul>`;
  const bad = `<h4>The bad-loan story</h4>${nplChart(n.series, d.name)}${P(n.definitions)}
    <h4>The cycles</h4>${tbl(['Period', 'Peak', 'Drivers', 'Sectors', 'How resolved'], (n.cycles || []).map(x => [x.period, x.peak_ratio, x.drivers, x.sectors, x.how_resolved]))}
    <h4>The resolution toolkit</h4>${tbl(['Tool', 'How it works', 'Track record'], (n.resolution_toolkit || []).map(x => [x.tool, x.how_it_works, x.track_record]))}
    <h4>Asset quality today</h4>${P(n.today)}${stepsTable(n.worked_example, 'Worked example: bad loans, provisions and capital')}
    <h4>Exuberance and government-led excess</h4>${P(ex.overview)}${(ex.episodes || []).map(x => det(`<b>${esc(strip(x.period))}</b> ${esc(strip(x.title))}`, `<h5>What drove it</h5>${P(x.what_drove_it)}<h5>Who pushed it</h5>${P(x.who_pushed)}<h5>How it ended</h5>${P(x.how_it_ended)}<h5>The cost</h5>${P(x.cost)}<p class="rem"><b>Lesson:</b> ${cite(x.lesson)}</p>`)).join('')}
    <h4>Warning signs to watch</h4><ul>${(ex.warning_signs || []).map(w => `<li>${cite(w)}</li>`).join('')}</ul>`;
  const struct = `${(nx.items || []).map(x => det(`<b>${esc(strip(x.theme))}</b>`, `${P(x.explanation)}${tbl(['Measure', 'Value'], (x.key_numbers || []).map(k => [k.metric, k.value]))}<p><b>Risk today.</b> ${cite(x.risk_today)}</p><p><b>What to watch.</b> ${cite(x.what_to_watch)}</p>`, false)).join('')}
    <h4>Ownership</h4>${P(g.ownership)}<h4>Consolidation</h4>${P(g.consolidation)}<h4>The rulebook</h4>${P(g.regulation)}<h4>Resolution and deposit insurance</h4>${P(g.resolution_and_deposit_insurance)}<h4>Governance lessons</h4>${P(g.governance_lessons)}`;
  const liq = `<h4>How the central bank runs liquidity</h4>${P(l.framework)}
    <h4>The toolkit</h4><div class="tools">${(l.tools || []).map(t => det(`<b>${esc(strip(t.tool))}</b> <span class="mnote">${esc(strip(t.injects_or_absorbs)).slice(0, 80)}</span>`, `<h5>What it is</h5>${P(t.what_it_is)}<h5>Mechanics</h5>${P(t.mechanics)}<h5>Injects or absorbs</h5>${P(t.injects_or_absorbs)}<h5>How it is used</h5>${P(t.how_used)}<h5>Notable episodes</h5>${P(t.notable_episodes)}`)).join('')}</div>
    <h4>Liquidity infusions and absorptions</h4>${tbl(['When', 'Situation', 'What was done', 'Size', 'Effect'], (l.episodes || []).map(x => [x.when, x.situation, x.what_was_done, x.size, x.effect]))}
    <h4>Measuring banking-sector liquidity</h4>${P(m.measuring)}
    <h4>What adds and drains liquidity</h4>${tbl(['Driver', 'Direction', 'Explanation'], (m.drivers || []).map(x => [x.driver, x.direction, x.explanation]))}
    <h4>Indicators to track</h4>${tbl(['Indicator', 'What it tells you', 'How to read it'], (m.indicators || []).map(x => [x.indicator, x.what_it_tells_you, x.how_to_read]))}
    ${stepsTable(m.worked_example, 'Worked example: estimating system liquidity')}
    <h4>The latest reading</h4>${P(m.latest_reading)}
    <h4>Independent views</h4>${(m.independent_views || []).map(v => `<div class="idea"><h4>${esc(v.who)}</h4><p>${cite(v.view)} ${v.url ? `<a href="${esc(safeUrl(v.url))}" target="_blank" rel="noopener">Read</a>` : ''}</p></div>`).join('')}`;
  const fut = `<h4>Priorities for the banking sector</h4>${P(pr.overview)}${(pr.items || []).map(x => det(`<b>${esc(strip(x.priority))}</b>`, `<p><b>Why.</b> ${cite(x.why)}</p><p><b>Status in 2026.</b> ${cite(x.status_2026)}</p><p><b>Key numbers.</b> ${cite(x.key_numbers)}</p><p><b>What it means for banks.</b> ${cite(x.implications_for_banks)}</p>`)).join('')}
    <h4>Payment systems</h4>${P(pr.payments)}
    <h4>Stablecoins, tokenised money and bank deposits</h4>${P(mo.overview)}<h5>Stablecoins</h5>${P(mo.stablecoins)}<h5>Tokenised deposits and tokenised money</h5>${P(mo.tokenised_deposits_and_money)}<h5>Central bank digital currency and cross-border payments</h5>${P(mo.cbdc_and_cross_border)}<h5>What it means for deposits and funding</h5>${P(mo.impact_on_bank_deposits_and_funding)}
    <h4>The debates</h4>${tbl(['Question', 'For', 'Against', 'Where it stands'], (mo.debates || []).map(x => [x.question, x.for_view, x.against_view, x.where_it_stands]))}`;
  const res = `<h4>What bank research is saying</h4>${(r.themes || []).map(x => det(`<b>${esc(strip(x.theme))}</b>`, `<p><b>Consensus.</b> ${cite(x.consensus)}</p><div class="bb"><div class="bull"><b>Bull case</b><p>${cite(x.bull_case)}</p></div><div class="bear"><b>Bear case</b><p>${cite(x.bear_case)}</p></div></div><p class="mnote">${cite(x.who_says_it)}</p>`)).join('')}
    <h4>Independent writers</h4>${(r.independent_views || []).map(v => `<div class="idea"><h4>${esc(v.who)}</h4><p>${cite(v.view)} ${v.url ? `<a href="${esc(safeUrl(v.url))}" target="_blank" rel="noopener">Read</a>` : ''}</p></div>`).join('')}
    <h4>How valuations moved</h4>${P(r.valuation_history)}<h4>The data calendar</h4>${tbl(['Release', 'Frequency', 'Why watch it'], (r.data_calendar || []).map(x => [x.release, x.frequency, x.why_watch]))}`;
  const df = h.diff || {};
  const diff = df.features ? `${P(df.overview)}${(df.features || []).map((x, i) => det(`<b>${esc(strip(x.feature))}</b>`, `<p><b>What it is.</b> ${cite(x.what_it_is)}</p><h5>How it works</h5>${P(x.how_it_works)}<h5>Why it exists</h5>${P(x.why_it_exists)}${tbl(['Measure', 'Value'], (x.key_numbers || []).map(k => [k.metric, k.value]))}<p><b>Effect on the banks.</b> ${cite(x.effect_on_banks)}</p><p class="mnote"><b>Compared with elsewhere.</b> ${cite(x.compared_with_elsewhere)}</p>`, i === 0)).join('')}
    <h4>Local rules that differ from international norms</h4>${tbl(['Rule', 'What it does', 'Why it matters'], (df.regulatory_quirks || []).map(x => [x.rule, x.what_it_does, x.why_it_matters]))}
    <h4>How investors price these features</h4>${P(df.investor_lens)}` : '';
  const H4 = t => `<h4>${esc(t)}</h4>`;
  const RM = t => t ? `<p class="remline"><b>Remember.</b> ${cite(t)}</p>` : '';
  const st = h.stories || {};
  const stories = (st.stories || []).length ? `${P(st.intro)}${st.stories.map((x, i) => det(`<b>${esc(strip(x.title))}</b> <span class="mnote">${esc(strip(x.years))}</span><br><span class="hook">${esc(strip(x.hook))}</span>`, `${P(x.narrative)}<p class="mnote"><b>Cast.</b> ${cite(x.cast)}</p>${(x.turning_points || []).length ? `<h5>Turning points</h5><ul>${x.turning_points.map(t => `<li>${cite(t)}</li>`).join('')}</ul>` : ''}<h5>What it explains today</h5>${P(x.what_it_explains_today)}<p class="remline"><b>Lesson.</b> ${cite(x.lesson)}</p>`, i === 0)).join('')}` : '';
  const mc = h.macro || {};
  const macro = mc.overview ? `${P(mc.overview)}${H4('The economy in numbers')}${tbl(['Indicator', 'Value', 'Why it matters for banks'], (mc.economy_snapshot || []).map(x => [x.indicator, x.value, x.why_it_matters_for_banks]))}${H4('National imperatives')}${(mc.imperatives || []).map(x => det(`<b>${esc(strip(x.imperative))}</b>`, `${P(x.what_it_is)}<h5>Policy response</h5>${P(x.policy_response)}<h5>How it reaches the banks</h5>${P(x.how_it_reaches_banks)}<p class="mnote"><b>Winners and losers.</b> ${cite(x.winners_and_losers)}</p>`)).join('')}${H4('Forces acting on banks now')}${tbl(['Force', 'What is happening', 'Channel', 'Direction'], (mc.forces_now || []).map(x => [x.force, x.explanation, x.channel, x.direction]))}${H4('The policy agenda')}${P(mc.policy_agenda)}${H4('Scenarios')}${tbl(['Scenario', 'Probability', 'What happens to banks'], (mc.scenarios || []).map(x => [x.scenario, x.probability, x.what_happens_to_banks]))}${(mc.what_to_watch || []).length ? H4('What to watch') + `<ul>${mc.what_to_watch.map(t => `<li>${cite(t)}</li>`).join('')}</ul>` : ''}${RM(mc.remember)}` : '';
  const pf = h.profit || {};
  const profit = pf.overview ? `${P(pf.overview)}${H4('Returns through time')}${tbl(['Period', 'Return on equity', 'Return on assets', 'Net interest margin', 'What drove it'], (pf.history || []).map(x => [x.period, x.roe, x.roa, x.nim, x.what_drove_it]))}${H4('From revenue to return: the decomposition')}${tbl(['Component', 'Level', 'Trend', 'Explanation'], (pf.decomposition || []).map(x => [x.component, x.level, x.trend, x.explanation]))}${H4('What drives profitability')}${(pf.drivers || []).map(x => det(`<b>${esc(strip(x.driver))}</b> <span class="mnote">${esc(strip(x.direction))}</span>`, `${P(x.explanation)}<p class="mnote">${cite(x.numbers)}</p>`)).join('')}${H4('Bank by bank')}${tbl(['Bank', 'Return on equity', 'Net interest margin', 'Cost-to-income', 'Notes'], (pf.bank_returns || []).map(x => [x.bank, x.roe, x.nim, x.cost_income, x.notes]))}${H4('Revenue mix')}${P(pf.revenue_mix)}${H4('Costs and efficiency')}${P(pf.costs_and_efficiency)}${H4('Credit costs')}${P(pf.credit_costs)}${H4('Cost of equity and valuation')}${P(pf.cost_of_equity_and_valuation)}${H4('Outlook')}${P(pf.outlook)}<p class="mnote"><b>Compared with elsewhere.</b> ${cite(pf.compared_with_elsewhere)}</p>${RM(pf.remember)}` : '';
  const cp = h.capital || {};
  const capital = cp.overview ? `${P(cp.overview)}${H4('The regime')}${P(cp.regime)}${H4('The capital stack')}${tbl(['Layer', 'Requirement', 'Notes'], (cp.stack || []).map(x => [x.layer, x.requirement, x.notes]))}${H4('Bank by bank')}${tbl(['Bank', 'CET1 ratio', 'Requirement or target', 'Leverage ratio', 'Notes'], (cp.bank_capital || []).map(x => [x.bank, x.cet1_ratio, x.requirement_or_target, x.leverage_ratio, x.notes]))}${H4('Risk weights')}${P(cp.risk_weights)}${H4('What moves capital')}${tbl(['Driver', 'Explanation', 'Direction'], (cp.drivers || []).map(x => [x.driver, x.explanation, x.direction]))}${H4('How capital evolved')}${tbl(['Period', 'What changed', 'Why'], (cp.history || []).map(x => [x.period, x.what_changed, x.why]))}${H4('Capital generation and payouts')}${P(cp.payouts_and_generation)}${H4('Stress tests')}${P(cp.stress_tests)}${H4('Binding constraints')}${tbl(['Constraint', 'How it binds here'], (cp.constraints || []).map(x => [x.constraint, x.how_it_binds_here]))}<p class="mnote"><b>Compared with elsewhere.</b> ${cite(cp.compared_with_elsewhere)}</p>${RM(cp.remember)}` : '';
  const fl = h.fundliq || {};
  const fundliq = fl.overview ? `${P(fl.overview)}${H4('Funding mix')}${P(fl.funding_mix)}${H4('Deposits')}${P(fl.deposits)}${H4('Wholesale and external funding')}${P(fl.wholesale_and_external)}${H4('Bank by bank')}${tbl(['Bank', 'Liquidity coverage', 'Net stable funding', 'Loan-to-deposit', 'Notes'], (fl.bank_liquidity || []).map(x => [x.bank, x.lcr, x.nsfr, x.loan_to_deposit, x.notes]))}${H4('High-quality liquid assets')}${P(fl.hqla)}${H4('Stress episodes')}${tbl(['Period', 'What happened', 'Lesson'], (fl.episodes || []).map(x => [x.period, x.what_happened, x.lesson]))}${H4('Central-bank backstops')}${P(fl.central_bank_backstops)}${H4('Drivers')}${tbl(['Driver', 'Explanation'], (fl.drivers || []).map(x => [x.driver, x.explanation]))}<p class="mnote"><b>Compared with elsewhere.</b> ${cite(fl.compared_with_elsewhere)}</p>${RM(fl.remember)}` : '';
  const sy = h.systemic || {};
  const systemic = sy.overview ? `${P(sy.overview)}${H4('Risk heatmap')}${tbl(['Risk', 'Level', 'Trend', 'Reason'], (sy.heatmap || []).map(x => [x.risk, x.level, x.trend, x.reason]), 'heat')}${H4('Systemically important banks')}${tbl(['Bank', 'Designation', 'Buffer', 'Why systemic'], (sy.dsibs || []).map(x => [x.bank, x.designation, x.buffer, x.why_systemic]))}${H4('Systemic drivers')}${(sy.drivers || []).map(x => det(`<b>${esc(strip(x.driver))}</b> <span class="mnote">${esc(strip(x.direction))}</span>`, `${P(x.what_it_is)}<p class="mnote">${cite(x.numbers)}</p><h5>Why it matters</h5>${P(x.why_it_matters)}`)).join('')}${H4('Macroprudential tools')}${tbl(['Tool', 'Setting', 'Purpose', 'History'], (sy.macroprudential || []).map(x => [x.tool, x.setting, x.purpose, x.history]))}${H4('Stress tests and the International Monetary Fund view')}${P(sy.stress_and_imf)}${H4('Non-banks and contagion')}${P(sy.nonbanks_and_contagion)}${H4('What could go wrong')}${P(sy.what_could_go_wrong)}<p class="mnote"><b>Compared with elsewhere.</b> ${cite(sy.compared_with_elsewhere)}</p>${RM(sy.remember)}` : '';
  const hg = h.hedge || {};
  const hedge = hg.overview ? `${P(hg.overview)}${H4('How it works here')}${P(hg.how_it_works_here)}${H4('The banks\u2019 structural hedges')}${tbl(['Bank', 'What is hedged', 'Size', 'Tenor', 'Yield or income', 'Notes'], (hg.bank_hedges || []).map(x => [x.bank, x.what_is_hedged, x.size, x.tenor, x.yield_or_income, x.notes]))}${H4('The rates cycle, period by period')}${tbl(['Period', 'Rates', 'Margins', 'Why'], (hg.cycle_story || []).map(x => [x.period, x.rates, x.what_happened_to_margins, x.why]))}${H4('Sensitivity')}${P(hg.sensitivity)}${H4('The tailwind ahead')}${P(hg.tailwind_outlook)}${H4('Accounting and capital')}${P(hg.accounting_and_capital)}${H4('Constraints: IRRBB, FRTB and more')}${(hg.constraints || []).map(x => det(`<b>${esc(strip(x.constraint))}</b>`, `<p><b>What it requires.</b> ${cite(x.what_it_requires)}</p><p><b>How it binds here.</b> ${cite(x.how_it_binds_here)}</p><p><b>Effect on hedging.</b> ${cite(x.effect_on_hedging)}</p>`)).join('')}<p class="mnote"><b>Compared with elsewhere.</b> ${cite(hg.compared_with_elsewhere)}</p>${RM(hg.remember)}` : '';
  const bf = h.brief || {};
  const RT = r => { const v = String(r || '').toLowerCase(); const c = /strong|low/.test(v) ? 'Low' : /weak|high/.test(v) ? 'High' : 'Medium'; return `<span class="lvl ${c}">${esc(r)}</span>`; };
  const brief = bf.big_picture ? `<p class="headline">${cite(bf.headline)}</p>${P(bf.big_picture)}${H4('Scorecard')}<div class="cmpwrap"><table class="dt"><thead><tr><th>Dimension</th><th>Rating</th><th>In one line</th></tr></thead><tbody>${(bf.scorecard || []).map(x => `<tr><td class="k">${esc(strip(x.dimension))}</td><td>${RT(strip(x.rating))}</td><td>${cite(x.one_line)}</td></tr>`).join('')}</tbody></table></div>${H4('Key themes')}${(bf.key_themes || []).map((x, i) => det(`<b>${esc(strip(x.theme))}</b>`, `${P(x.what_is_going_on)}<h5>Why it matters</h5>${P(x.why_it_matters)}<h5>The debate</h5>${P(x.the_debate)}`, i === 0)).join('')}${H4('Ten things to know')}<ol>${(bf.ten_things || []).map(t => `<li>${cite(t)}</li>`).join('')}</ol>${H4('How it compares')}${P(bf.how_it_compares)}${H4('Watchlist for 2027')}<ul>${(bf.watchlist || []).map(t => `<li>${cite(t)}</li>`).join('')}</ul>` : '';
  const fx = h.fxh || {};
  const fxh = fx.overview ? `${P(fx.overview)}${H4('The currency of capital')}${P(fx.currency_of_capital)}${H4('Bank by bank')}${tbl(['Bank', 'Foreign operations', 'Structural position', 'Hedging policy', 'CET1 sensitivity'], (fx.bank_positions || []).map(x => [x.bank, x.foreign_operations, x.structural_fx_position, x.hedging_policy, x.cet1_sensitivity]))}${H4('Foreign-currency funding')}${P(fx.fx_funding)}${H4('Currency episodes')}${tbl(['Period', 'Currency move', 'Effect on banks'], (fx.episodes || []).map(x => [x.period, x.currency_move, x.effect_on_banks]))}${H4('Accounting and capital')}${P(fx.accounting_and_capital)}<p class="mnote"><b>Compared with elsewhere.</b> ${cite(fx.compared_with_elsewhere)}</p>${RM(fx.remember)}` : '';
  const sg = h.segments || {};
  const segments = sg.overview ? `${P(sg.overview)}${(sg.lines || []).map((x, i) => det(`<b>${esc(strip(x.line))}</b>`, `${P(x.what_it_is)}<p><b>Size and profit pool.</b> ${cite(x.size_and_profit_pool)}</p><p><b>Leaders.</b> ${cite(x.leaders)}</p><h5>Economics</h5>${P(x.economics)}<p><b>Risks.</b> ${cite(x.risks)}</p><p><b>Trends.</b> ${cite(x.trends)}</p>`, i === 0)).join('')}${H4('Side by side')}${tbl(['Measure', 'Consumer', 'Commercial', 'Wholesale and transaction', 'Investment banking and markets', 'Wealth'], (sg.comparison || []).map(x => [x.measure, x.consumer, x.commercial, x.wholesale_and_transaction, x.investment_banking_and_markets, x.wealth]))}${H4('Foreign and non-bank competition')}${P(sg.foreign_and_nonbank_competition)}${RM(sg.remember)}` : '';
  const rk = h.risks || {};
  const risks = rk.overview ? `${P(rk.overview)}${tbl(['Risk', 'Likelihood', 'Impact'], (rk.items || []).map(x => [x.risk, x.likelihood, x.impact]), 'heat')}${(rk.items || []).map(x => det(`<b>${esc(strip(x.risk))}</b> <span class="mnote">likelihood ${esc(strip(x.likelihood))} · impact ${esc(strip(x.impact))}</span>`, `${P(x.what_it_is)}<h5>How it hits banks</h5>${P(x.how_it_hits_banks)}<p class="mnote">${cite(x.evidence_and_numbers)}</p><p><b>What banks and regulators do.</b> ${cite(x.what_banks_and_regulators_do)}</p>`)).join('')}${H4('Payment innovation')}${P(rk.payment_innovation)}${RM(rk.remember)}` : '';
  const db = h.debates || {};
  const debates = db.overview ? `${P(db.overview)}${(db.items || []).map((x, i) => det(`<b>${esc(strip(x.debate))}</b> <span class="mnote">${esc(strip(x.theme))}</span>`, `<p class="hook">${cite(x.the_question)}</p><div class="wbtwo2"><div><h5>The case for</h5>${P(x.case_for)}</div><div><h5>The case against</h5>${P(x.case_against)}</div></div><p><b>Who argues what.</b> ${cite(x.who_argues_what)}</p><p><b>Where the evidence points.</b> ${cite(x.where_evidence_points)}</p><p class="mnote"><b>What would settle it.</b> ${cite(x.what_would_settle_it)}</p>`, i === 0)).join('')}${RM(db.remember)}` : '';
  const rem = `<h4>The story you can retell</h4>${P(me.big_picture)}<div class="mem"><p><b>Analogy.</b> ${cite(me.analogy)}</p><p><b>Mnemonic.</b> ${cite(me.mnemonic)}</p></div>
    <h4>Recall cards</h4>${flip(me.cards)}<h4>What to watch in 2027</h4><ul>${(me.what_to_watch || []).map(w => `<li>${cite(w)}</li>`).join('')}</ul>
    <h4>Common errors</h4>${(me.common_errors || []).map(w => `<div class="err"><b>Common error.</b> ${cite(w)}</div>`).join('')}
    <h4>Sources</h4><ol class="src">${(h.sources || []).map(s => `<li value="${s.n}"><a href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener">${esc(s.t || s.url)}</a></li>`).join('')}</ol>`;
  const mixA = mixSide(h.mix, 'assets'), mixL = mixSide(h.mix, 'liabilities'), valT = valTab(h.val, d), liqS = liqTab(h.liq2);
  return [...(brief ? [['brief', 'Briefing', brief]] : []), ['big', 'Big picture', big], ...[['diff', 'What makes it different', diff], ['liq', 'Toolkit: policy and liquidity', liq], ['liqsys', 'Banking-sector liquidity', liqS], ['struct', 'How the system is built', struct], ['segments', 'Business mix', segments], ['assets', 'Asset side', mixA], ['liabs', 'Liability side', mixL], ['profit', 'Profitability', profit], ['capital', 'Capital', capital], ['fundliq', 'Funding and liquidity', fundliq], ['hedge', 'Rates cycle and hedges', hedge], ['fxh', 'FX structural hedges', fxh], ['val', 'Valuation', valT], ['macro', 'Country imperatives', macro], ['systemic', 'Systemic drivers', systemic], ['risks', 'Emerging risks', risks], ['debates', 'Key debates', debates], ['res', 'Research views', res], ['stories', 'Stories', stories], ['hist2', 'History and crises', hist], ['bad', 'Bad loans and excess', bad], ['fut', 'Priorities and future money', fut]].filter(x => x[2]), ['rem', 'Remember it', rem]];
}
function wireDeep(d) {
  const B = $('#drawerBody'), h = d.h2; if (!h) return;
  const eras = (h.eras || {}).eras || [];
  const showEra = i => { B.querySelectorAll('.era').forEach(x => x.setAttribute('aria-pressed', +x.dataset.e === i)); const e = eras[i]; const eb = B.querySelector('.erabody'); if (e && eb) eb.innerHTML = `<h5>${esc(e.period)}: ${esc(strip(e.title))}</h5>${P(e.narrative)}<p class="rem"><b>Legacy.</b> ${cite(e.legacy)}</p>`; };
  B.querySelectorAll('.era').forEach(x => x.onclick = () => showEra(+x.dataset.e)); if (eras.length) showEra(0);
  B.querySelectorAll('g.cr').forEach(gx => { const go = () => { const dd = B.querySelector(`details[data-ci="${gx.dataset.i}"]`); if (dd) { dd.open = true; dd.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }; gx.onclick = go; gx.onkeydown = ev => { if (ev.key === 'Enter') go(); }; });
  B.querySelectorAll('.flip').forEach(f => f.onclick = () => f.setAttribute('aria-pressed', f.getAttribute('aria-pressed') !== 'true'));
  B.querySelectorAll('.fbar').forEach(bar => bar.onclick = ev => { const a = ev.target.dataset.a; const box = bar.nextElementSibling; if (!a) return;
    if (a === 'shuffle') { [...box.children].sort(() => Math.random() - .5).forEach(c => { c.setAttribute('aria-pressed', 'false'); box.appendChild(c); }); }
    else box.querySelectorAll('.flip').forEach(c => c.setAttribute('aria-pressed', a === 'all')); });
}

async function openCountry(cc) {
  const d = await loadC(cc), c = byCC[cc], st = d.story, h = d.hist, reg = S.med.region[c.region] || {};
  stack = [cc]; $('#drawerBack').hidden = true; history.replaceState(null, '', '#' + cc);
  const bl = d.banks.slice().sort((a, b) => (b.m.total_assets_usd_bn || 0) - (a.m.total_assets_usd_bn || 0));
  const gl = b => Object.keys(GAUGE).map(k => { const l = b.gauges[k]?.level || ''; return `<span class="lvl ${l}" title="${GAUGE[k]}: ${l}">${l ? l[0] : '\u2013'}</span>`; }).join(' ');
  const bankRows = bl.map(b => `<tr data-id="${b.id}"><td><b>${esc(b.name)}</b><br><span class="mnote">${esc(b.archetype || '')}${b.gsib ? ' \u00b7 G-SIB bucket ' + b.gsib : ''}</span></td>
    <td>${fmt(b.m.total_assets_usd_bn, 'US$bn')}</td><td>${fmt(b.m.nim_pct, '%')}</td><td>${fmt(b.m.roe_pct, '%')}</td><td>${fmt(b.m.cet1_pct, '%')}</td><td>${fmt(b.m.ldr_pct, '%')}</td><td>${fmt(b.m.lcr_pct, '%')}</td><td>${fmt(b.m.pb_implied, 'x')}</td><td>${gl(b)}</td></tr>`).join('');
  const story = `<p class="headline">${esc(st.headline)}</p>
    <h4>The rates cycle</h4>${paras(st.rates_cycle)}${st.rates_source ? `<p class="mnote">Source: <a href="${esc(safeUrl(st.rates_source.url))}" target="_blank" rel="noopener">${esc(st.rates_source.label)}</a></p>` : ''}<h4>Balance-sheet position</h4>${paras(st.positioning)}<h4>Profitability</h4>${paras(st.profitability)}
    <h4>Liquidity and funding</h4>${paras(st.liquidity_funding)}<h4>Capital</h4>${paras(st.capital)}
    <h4>Takeaways</h4>${list(st.takeaways, 'ol')}<h4>What analysts are debating</h4>${list(st.analyst_debates)}
    <h4>Where a structurer can help</h4>${(st.structurer_opportunities || []).map(o => `<div class="idea"><h4>${esc(o.title)}</h4><p>${esc(o.detail)}</p></div>`).join('')}`;
  const hist = `${h.snapshot?.length ? `<dl class="snap">${h.snapshot.map(s => `<dt>${esc(s.label)}</dt><dd>${esc(s.value)}</dd>`).join('')}</dl>` : ''}
    <h4>How the system is built</h4>${paras(h.structure)}<h4>How banks make money</h4>${paras(h.how_banks_make_money)}<h4>Regulation</h4>${paras(h.regulation)}
    <h4>History</h4>${paras(h.history_narrative)}<h4>Timeline</h4><ul class="tl">${(h.timeline || []).map(t => `<li><b>${esc(t.year)}</b> ${esc(t.event)}</li>`).join('')}</ul>
    <h4>Crises and their lessons</h4>${(h.crises || []).map(x => `<div class="crisis"><b>${esc(x.name)}</b> <span class="mnote">${esc(x.years)}</span><p>${esc(x.what_happened)}</p><p><b>Lesson:</b> ${esc(x.lesson)}</p></div>`).join('')}
    <h4>What the past leaves today</h4>${list(h.legacy_today)}<h4>What it means for reading the banks</h4>${list(h.what_it_means)}
    <h4>Sources</h4><ul class="src">${(h.sources || []).map(s => `<li><a href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener">${esc(s.label)}</a></li>`).join('')}</ul>`;
  const dk = deep(d);
  const cmp = cmpTable(CMPK, [{ name: c.name, src: k => c.med[k] }, { name: c.region, src: k => reg[k] }, { name: 'Global', src: k => S.med.glob[k] }, { name: 'G-SIBs', src: k => S.med.gsib[k] }]);
  { const vi = dk.findIndex(t => t[0] === 'val' || t[0] === 'macro'); if (vi > 0) dk.splice(vi, 0, ['avg', 'Ratios against averages', cmp]); }
  openDrawer(`<p class="eyebrow">${esc(c.region)} \u00b7 ${c.n} banks</p><h2>${esc(c.name)}</h2><p class="sub"><span class="tag">${esc(c.regime || '')}</span></p>
    ${tabs('c', [...dk.slice(0, dk[0] && dk[0][0] === 'brief' ? 2 : 1), ['banks', 'Banks', `<p class="sub">Click a bank for its full profile. Gauges: NII pressure, deposit constraint, liquidity constraint, capital volatility (L low, M medium, H high).</p>
      <div class="cmpwrap"><table class="banks"><thead><tr><th>Bank</th><th>Assets US$bn</th><th>NIM %</th><th>ROE %</th><th>CET1 %</th><th>LDR %</th><th>LCR %</th><th>P/B</th><th>Gauges</th></tr></thead><tbody>${bankRows}</tbody></table></div>`],
      ...dk.slice(dk[0] && dk[0][0] === 'brief' ? 2 : 1), ['story', 'Rates and banks today', story], ['hist', 'System overview', hist]])}`);
  wireTabs(); wireDeep(d);
  $('#drawerBody .banks tbody').onclick = e => { const r = e.target.closest('tr'); if (r) openBank(cc, r.dataset.id); };
}

function spark(h) {
  if (!h || h.length < 2) return '';
  const W = 300, H = 70, x = d3.scalePoint(h.map(p => p.d), [24, W - 24]), y = d3.scaleLinear(d3.extent(h, p => p.v), [H - 18, 10]).nice();
  const line = d3.line(p => x(p.d), p => y(p.v));
  return `<svg class="spark" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="CET1 ratio over the last quarters"><path d="${line(h)}"/>${h.map(p => `<circle cx="${x(p.d)}" cy="${y(p.v)}" r="3"/><text x="${x(p.d)}" y="${y(p.v) - 6}" text-anchor="middle">${p.v}</text><text x="${x(p.d)}" y="${H - 3}" text-anchor="middle">${p.d.slice(0, 7)}</text>`).join('')}</svg>`;
}
async function openBank(cc, id) {
  const d = await loadC(cc), b = d.banks.find(x => x.id === id);
  if (!b) { openCountry(cc); return; }
  const c = byCC[cc], reg = S.med.region[c.region] || {}, ar = S.med.arch[b.archetype] || {};
  stack = [cc, id]; $('#drawerBack').hidden = false; $('#drawerBack').textContent = 'Back to ' + c.name; history.replaceState(null, '', `#${cc}/${id}`);
  const bm = b.bm || {};
  const gauges = `<div class="gauges">${Object.entries(GAUGE).map(([k, n]) => { const g = b.gauges[k] || {}; return `<div class="gauge"><b>${n}</b><span class="lvl ${g.level}">${esc(g.level || '\u2013')}</span><p>${esc(g.reason || '')}</p></div>`; }).join('')}</div>`;
  const model = `<p>${esc(bm.description)}</p>
    ${bm.segments?.length ? `<table class="seg"><thead><tr><th>Business</th><th>Share</th><th>What it does</th></tr></thead><tbody>${bm.segments.map(s => `<tr><td><b>${esc(s.name)}</b></td><td>${esc(s.share || '')}</td><td>${esc(s.what || '')}</td></tr>`).join('')}</tbody></table>` : ''}
    ${bm.revenue_mix ? `<h4>Revenue mix</h4><p>${esc(typeof bm.revenue_mix === 'string' ? bm.revenue_mix : JSON.stringify(bm.revenue_mix))}</p>` : ''}
    ${bm.geography ? `<h4>Geography</h4><p>${esc(typeof bm.geography === 'string' ? bm.geography : JSON.stringify(bm.geography))}</p>` : ''}
    <h4>Why the numbers look like this</h4>${list(bm.why_numbers)}${bm.url ? `<p class="mnote"><a href="${esc(safeUrl(bm.url))}" target="_blank" rel="noopener">Business-model source</a></p>` : ''}`;
  const story = `${paras(b.story)}<h4>Rate position</h4>${paras(b.rate_position)}<h4>Profitability</h4>${paras(b.profitability)}<h4>Funding and liquidity</h4>${paras(b.funding_liquidity)}<h4>Capital</h4>${paras(b.capital)}${spark(b.cet1_hist)}
    ${b.hedge_note ? `<h4>Hedging and treasury</h4><p>${esc(b.hedge_note)}</p>` : ''}${b.fx ? `<h4>FX sensitivity of capital</h4><p>${esc(b.fx)}</p>` : ''}${b.stakes ? `<h4>Strategic stakes</h4><p>${esc(b.stakes)}</p>` : ''}
    ${Object.keys(b.notes || {}).length ? `<h4>Data notes</h4>${list(Object.values(b.notes))}` : ''}`;
  const cols = [{ name: b.name, src: k => b.m[k] }, { name: c.name, src: k => c.med[k] }, { name: c.region, src: k => reg[k] }, { name: 'Global', src: k => S.med.glob[k] }];
  if (b.gsib) cols.push({ name: 'G-SIBs', src: k => S.med.gsib[k] }); else cols.push({ name: 'Same model', src: k => ar[k] });
  const ideas = `${(b.ideas || []).map(i => `<div class="idea"><h4>${esc(i.title)}</h4><p><b>Problem.</b> ${esc(i.problem)}</p><p><b>Solution.</b> ${esc(i.solution)}</p><p><b>Benefit.</b> ${esc(i.benefit)}</p></div>`).join('')}
    <h4>What analysts will ask</h4>${list(b.analyst_watch)}`;
  let wb = null; if (b.wbk) { try { wb = await fetch(`../world-banks/data/b/${b.wbk}.json?v=${DV}`).then(r => r.ok ? r.json() : null); } catch (e) { wb = null; } }
  const ws = (wb && wb.stories) || {};
  const life = wb ? `<p class="headline">${cite(wb.one_line)}</p>${P(wb.story)}${(wb.defining_moments || []).length ? `<h4>Defining moments</h4>${tbl(['Year', 'What happened', 'Why it matters'], wb.defining_moments.map(x => [x.year, x.event, x.why_it_matters]))}` : ''}${(ws.stories || []).length ? `<h4>The stories behind ${esc(b.name)}</h4>${P(ws.intro)}${ws.stories.map((x, i) => det(`<b>${esc(strip(x.title))}</b> <span class="mnote">${esc(strip(x.years))}</span><br><span class="hook">${esc(strip(x.hook))}</span>`, `${P(x.narrative)}<p class="mnote"><b>Cast.</b> ${cite(x.cast)}</p>${(x.turning_points || []).length ? `<h5>Turning points</h5><ul>${x.turning_points.map(t => `<li>${cite(t)}</li>`).join('')}</ul>` : ''}<h5>What it explains today</h5>${P(x.what_it_explains_today)}<p class="remline"><b>Lesson.</b> ${cite(x.lesson)}</p>`, i === 0)).join('')}` : ''}<h4>Crises it lived through</h4>${P(wb.crisis_history)}<h4>Strengths</h4>${list(wb.strengths)}<h4>Vulnerabilities</h4>${list(wb.vulnerabilities)}<h4>What to watch</h4>${list(wb.what_to_watch)}${wb.remember ? `<p class="remline"><b>Remember.</b> ${cite(wb.remember)}</p>` : ''}<p class="mnote"><a href="../world-banks/index.html#bank=${esc(b.wbk)}">Open in the World Banks Database</a></p>` : '';
  const src = `<ul class="src">${(b.sources || []).map(s => `<li><a href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener">${esc(s.label)}</a></li>`).join('')}</ul>`;
  openDrawer(`<p class="eyebrow">${esc(c.name)} \u00b7 ${esc(b.period)}</p><h2>${esc(b.name)}</h2>
    <p class="sub"><span class="tag">${esc(b.archetype || '')}</span>${b.gsib ? `<span class="tag">G-SIB bucket ${b.gsib}${b.us_surcharge ? ' \u00b7 US surcharge ' + b.us_surcharge + '%' : ''}${b.gsib_score ? ' \u00b7 score ' + b.gsib_score : ''}</span>` : '<span class="tag">Domestic systemically important</span>'}<span class="tag">${esc(b.quad || quad(b))}</span></p>
    <p class="headline">${esc(b.headline)}</p>${gauges}<h4>Takeaways</h4>${list(b.takeaways, 'ol')}
    ${tabs('b', [...(life ? [['life', 'Life story', life]] : []), ['model', 'Business model', (wb && wb.bmodel ? bmHTML(wb.bmodel, esc, P) + '<h4>Segments and why the numbers look like this</h4>' : '') + model], ['mix', 'Assets and liabilities', bankMixHTML(b, ((d.h2 || {}).mix || {}).banks ? d.h2.mix.banks[b.id] : null)], ['avg', 'Numbers against averages', cmpTable(CMPK, cols)], ['bval', 'Valuation', bankValHTML(b, c)], ['story', 'The story', story], ['ideas', 'Risk and structuring ideas', ideas], ['src', 'Sources', src]])}`);
  wireTabs();
}

/* ---------------- patterns ---------------- */
const PK = Object.keys(M).filter(k => k !== 'liq_score');
function initPatterns() {
  const opts = sel => PK.map(k => `<option value="${k}"${k === sel ? ' selected' : ''}>${M[k][0]}</option>`).join('');
  $('#px').innerHTML = opts('cet1_pct'); $('#py').innerHTML = opts('roe_pct');
  ['#px', '#py', '#pc'].forEach(s => $(s).onchange = drawScatter);
}
const INS = {
  'cet1_pct|roe_pct': 'More capital does not buy more return: the highest-ROE banks are often the emerging-market and Gulf lenders with wide margins, while the most capitalised (Hong Kong, the Nordics) earn middling returns because equity is the denominator.',
  'roe_pct|pb_implied': 'Price to book tracks return on equity: a bank earning above its cost of equity trades above book. Banks well below the line are cheap for their returns, usually because the market doubts the returns last (state ownership, credit risk or currency risk).',
  'ldr_pct|lcr_pct': 'High loan-to-deposit ratios come with thinner liquidity cushions: the Nordic and Australian lenders fund mortgages partly with covered bonds and wholesale debt, while the US custody and markets banks hold deposits far above their loans.',
  'nim_pct|cost_income_pct': 'Wide margins buy room for cost: Latin American and Indonesian lenders earn three to nine times the Japanese margin, so they can run branch-heavy models and still post high returns.',
};
function drawScatter() {
  const kx = $('#px').value, ky = $('#py').value, kc = $('#pc').value;
  const pts = S.banks.filter(b => b.m[kx] != null && b.m[ky] != null);
  const W = 1000, H = 560, m = { l: 60, r: 20, t: 20, b: 50 }, svg = d3.select('#scatter').attr('viewBox', `0 0 ${W} ${H}`); svg.selectAll('*').remove();
  const clip = (k, arr) => { const v = arr.map(b => b.m[k]).sort(d3.ascending); return [d3.quantile(v, .01), d3.quantile(v, .99)]; };
  const [x0, x1] = clip(kx, pts), [y0, y1] = clip(ky, pts);
  const x = d3.scaleLinear([x0, x1], [m.l, W - m.r]).nice(), y = d3.scaleLinear([y0, y1], [H - m.b, m.t]).nice();
  svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(8));
  svg.append('g').attr('class', 'axis').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(8));
  svg.append('text').attr('class', 'axlab').attr('x', W / 2).attr('y', H - 10).attr('text-anchor', 'middle').text(`${M[kx][0]} (${M[kx][1]})`);
  svg.append('text').attr('class', 'axlab').attr('transform', `translate(14,${H / 2}) rotate(-90)`).attr('text-anchor', 'middle').text(`${M[ky][0]} (${M[ky][1]})`);
  const gx = S.med.glob[kx], gy = S.med.glob[ky];
  if (gx != null) svg.append('line').attr('class', 'medline').attr('x1', x(gx)).attr('x2', x(gx)).attr('y1', m.t).attr('y2', H - m.b);
  if (gy != null) svg.append('line').attr('class', 'medline').attr('y1', y(gy)).attr('y2', y(gy)).attr('x1', m.l).attr('x2', W - m.r);
  const archs = Object.keys(S.med.arch); const colMap = kc === 'region' ? REGC : kc === 'quad' ? QUADC : Object.fromEntries(archs.map((a, i) => [a, ARCHC[i % ARCHC.length]]));
  const key = b => kc === 'region' ? b.region : kc === 'quad' ? b.quad : b.archetype;
  const cl = (v, a, z) => Math.max(Math.min(a, z), Math.min(Math.max(a, z), v));
  const tip = $('#tip2'), wrap = $('.scatterwrap');
  svg.append('g').selectAll('circle').data(pts).join('circle').attr('class', 'pt')
    .attr('cx', b => x(cl(b.m[kx], ...x.domain()))).attr('cy', b => y(cl(b.m[ky], ...y.domain())))
    .attr('r', b => 3 + Math.sqrt((b.m.total_assets_usd_bn || 50) / 120)).attr('fill', b => colMap[key(b)] || '#999').attr('fill-opacity', .82)
    .on('mousemove', (e, b) => { const r = wrap.getBoundingClientRect(); tip.hidden = false;
      tip.innerHTML = `<b>${esc(b.name)}</b> \u00b7 ${esc(b.country)}<br>${M[kx][0]}: ${fmt(b.m[kx], M[kx][1])}<br>${M[ky][0]}: ${fmt(b.m[ky], M[ky][1])}`;
      tip.style.left = Math.min(e.clientX - r.left + 12, r.width - 240) + 'px'; tip.style.top = (e.clientY - r.top + 12) + 'px'; })
    .on('mouseleave', () => tip.hidden = true).on('click', (e, b) => openBank(b.cc, b.id));
  $('#plegend').innerHTML = Object.entries(colMap).map(([n, c]) => `<span><i style="background:${c}"></i>${esc(n)}</span>`).join('') + `<span>Dashed lines: global medians. Bubble size: total assets. ${pts.length} banks with both figures; extreme values are pinned to the edge.</span>`;
  const r = d3.scaleLinear(); const xs = pts.map(b => b.m[kx]), ys = pts.map(b => b.m[ky]);
  const mx = d3.mean(xs), my = d3.mean(ys), cov = d3.sum(pts, b => (b.m[kx] - mx) * (b.m[ky] - my)), corr = cov / Math.sqrt(d3.sum(xs, v => (v - mx) ** 2) * d3.sum(ys, v => (v - my) ** 2));
  const ins = INS[`${kx}|${ky}`] || INS[`${ky}|${kx}`] || '';
  $('#pinsight').innerHTML = `<h3>What this shows</h3><p>Correlation across the ${pts.length} banks: <b>${corr.toFixed(2)}</b> (${Math.abs(corr) < .2 ? 'little linear relationship' : corr > 0 ? 'the two tend to rise together' : 'one tends to fall as the other rises'}).</p>${ins ? `<p>${esc(ins)}</p>` : ''}<p class="mnote">Click any bubble to open the bank.</p>`;
}

/* ---------------- table ---------------- */
const TK = ['total_assets_usd_bn', 'nim_pct', 'nii_growth_pct', 'roe_pct', 'cost_income_pct', 'cet1_pct', 'cet1_range_pp', 'lcr_pct', 'ldr_pct', 'securities_pct_assets', 'fvoci_pct_assets', 'hedge_pct_assets', 'repo_pct_assets', 'pb_implied'];
let tsort = ['total_assets_usd_bn', -1];
function initTable() { $('#q').oninput = renderTable; renderTable(); }
function renderTable() {
  const q = $('#q').value.toLowerCase();
  const rows = S.banks.filter(b => !q || `${b.name} ${b.country} ${b.archetype} ${b.region}`.toLowerCase().includes(q))
    .sort((a, b) => { const [k, s] = tsort; const va = k === 'name' ? a.name : a.m[k], vb = k === 'name' ? b.name : b.m[k]; if (va == null) return 1; if (vb == null) return -1; return (va > vb ? 1 : va < vb ? -1 : 0) * s; });
  const short = { total_assets_usd_bn: 'Assets US$bn', nim_pct: 'NIM %', nii_growth_pct: 'NII growth %', roe_pct: 'ROE %', cost_income_pct: 'Cost-income %', cet1_pct: 'CET1 %', cet1_range_pp: 'CET1 range pp', lcr_pct: 'LCR %', ldr_pct: 'LDR %', securities_pct_assets: 'Securities % assets', fvoci_pct_assets: 'FVOCI % assets', hedge_pct_assets: 'Hedge % assets', repo_pct_assets: 'Repo % assets', pb_implied: 'P/B' };
  $('#allTable').innerHTML = `<thead><tr><th data-k="name">Bank</th><th>Country</th><th>Business model</th>${TK.map(k => `<th class="n" data-k="${k}" title="${esc(M[k][3])}">${short[k]}</th>`).join('')}<th>Quadrant</th></tr></thead>
  <tbody>${rows.map(b => `<tr data-cc="${b.cc}" data-id="${b.id}"><td><b>${esc(b.name)}</b>${b.gsib ? ' <span class="mnote">G-SIB ' + b.gsib + '</span>' : ''}</td><td>${esc(b.country)}</td><td>${esc(b.archetype)}</td>${TK.map(k => `<td class="n">${fmt(b.m[k], M[k][1])}</td>`).join('')}<td>${esc(b.quad)}</td></tr>`).join('')}</tbody>`;
  $('#allTable thead').onclick = e => { const th = e.target.closest('th[data-k]'); if (!th) return; tsort = [th.dataset.k, tsort[0] === th.dataset.k ? -tsort[1] : -1]; renderTable(); };
  $('#allTable tbody').onclick = e => { const r = e.target.closest('tr'); if (r) openBank(r.dataset.cc, r.dataset.id); };
}

/* ---------------- global liquidity view ---------------- */
let GL = null;
async function initGlobal() {
  if (GL) return; GL = await fetch('../data/liq_global.json?v=' + DV).then(r => r.json());
  const g = GL, u = g.us_net_liquidity, W = () => Math.min(620, Math.max(300, innerWidth - 80));
  const tl = (ser, unit, lab) => { const s = ser.map(p => ({ d: new Date(p[0].length > 7 ? p[0] : p[0] + '-01'), v: +p[1] })); const w = W(), H = 230, x = d3.scaleTime(d3.extent(s, p => p.d), [44, w - 12]), y = d3.scaleLinear(d3.extent(s, p => p.v), [H - 28, 12]).nice();
    const ln = d3.line(p => x(p.d), p => y(p.v)), ar = d3.area(p => x(p.d), H - 28, p => y(p.v)); const lo = s.reduce((a, b) => b.v < a.v ? b : a), hi = s.reduce((a, b) => b.v > a.v ? b : a);
    return `<figure class="ch"><svg viewBox="0 0 ${w} ${H}" role="img" aria-label="${esc(lab)}">${y.ticks(5).map(t => `<line x1="44" x2="${w - 12}" y1="${y(t)}" y2="${y(t)}" class="grid"/><text x="38" y="${y(t) + 4}" text-anchor="end" class="ax">${t}${unit}</text>`).join('')}${x.ticks(5).map(t => `<text x="${x(t)}" y="${H - 8}" text-anchor="middle" class="ax">${d3.timeFormat('%b %Y')(t)}</text>`).join('')}<path d="${ar(s)}" class="area"/><path d="${ln(s)}" class="line"/>${s.map(p => `<circle cx="${x(p.d)}" cy="${y(p.v)}" r="5" fill="transparent"><title>${d3.timeFormat('%b %Y')(p.d)}: ${p.v}${unit}</title></circle>`).join('')}<text x="${x(hi.d)}" y="${y(hi.v) - 6}" text-anchor="middle" class="pk">High ${hi.v}${unit}</text><text x="${x(lo.d)}" y="${Math.min(y(lo.v) + 16, H - 32)}" text-anchor="middle" class="pk">Low ${lo.v}${unit}</text></svg><figcaption>${esc(lab)}</figcaption></figure>`; };
  const bars = (obj, unit, lab, colf) => { const e = Object.entries(obj).sort((a, b) => b[1] - a[1]); const w = W(), LW = 120, bh = 16, H = e.length * (bh + 5) + 24, mn = Math.min(0, d3.min(e, d => d[1])), mx = Math.max(0, d3.max(e, d => d[1])), x = d3.scaleLinear([mn, mx], [LW, w - 40]).nice();
    return `<figure class="ch"><svg viewBox="0 0 ${w} ${H}" role="img" aria-label="${esc(lab)}"><line x1="${x(0)}" x2="${x(0)}" y1="0" y2="${H - 20}" class="grid zero"/>${e.map(([k, v], i) => `<text x="${LW - 6}" y="${i * (bh + 5) + bh * .8}" text-anchor="end" class="lb">${esc(k.length > 18 ? k.slice(0, 17) + '…' : k)}</text><rect x="${Math.min(x(0), x(v))}" y="${i * (bh + 5)}" width="${Math.abs(x(v) - x(0))}" height="${bh}" fill="${colf ? colf(k, v) : v >= 0 ? 'var(--good)' : 'var(--bad)'}"><title>${esc(k)}: ${v}${unit}</title></rect><text x="${v >= 0 ? x(v) + 4 : x(v) - 4}" y="${i * (bh + 5) + bh * .8}" text-anchor="${v >= 0 ? 'start' : 'end'}" class="ax">${v}${unit}</text>`).join('')}</svg><figcaption>${esc(lab)}</figcaption></figure>`; };
  const cbs = Object.entries(g.cb_usd_tn).filter(([k]) => !k.startsWith('G4')), PC = ['#1f3a5f', '#2a7f7a', '#b5532d', '#c9a227', '#8c6d9e', '#7a5c2e'];
  const pie = (() => { const R = 80, r = 46, Wp = 190, arcs = d3.pie().value(d => d[1]).sort(null)(cbs), arc = d3.arc().innerRadius(r).outerRadius(R), tot = d3.sum(cbs, d => d[1]);
    return `<figure class="donut"><svg viewBox="0 0 ${Wp} ${Wp}" role="img" aria-label="Central-bank balance sheets by economy"><g transform="translate(${Wp / 2},${Wp / 2})">${arcs.map((a, i) => `<path d="${arc(a)}" fill="${PC[i]}" stroke="var(--surface)"><title>${esc(a.data[0])}: US$${a.data[1]}tn</title></path>`).join('')}<text text-anchor="middle" y="-2" class="dc">US$${tot.toFixed(1)}tn</text><text text-anchor="middle" y="14" class="ds">six central banks</text></g></svg><ul class="dleg">${cbs.map(([k, v], i) => `<li><i style="background:${PC[i]}"></i>${esc(k)} <b>${(v / tot * 100).toFixed(0)}%</b></li>`).join('')}</ul></figure>`; })();
  const sc = Object.values(g.scores).sort((a, b) => b.score.total - a.score.total || a.country.localeCompare(b.country));
  const scObj = Object.fromEntries(sc.map(s => [s.country, s.score.total]));
  const cnt = d3.rollup(sc, v => v.length, s => s.score.reading);
  $('#v-global').innerHTML = `<div class="prose" style="max-width:90ch"><p class="sub">Liquidity has four meanings: central-bank money (reserves), money held by the public (M1 and broad money), market liquidity and funding liquidity. This view tracks the first two worldwide. Chapter 7 of Volume 11 builds the framework from the central-bank balance sheet up; each country's drawer applies it under Banking-sector liquidity.</p></div>
  <div class="kpis mini"><div class="kpi"><span>G4 central-bank assets</span><b>US$${g.cb_usd_tn['G4 (Fed, ECB, BoJ, PBOC)']}tn</b></div><div class="kpi"><span>Change on a year</span><b>${g.cb_change_pct['G4 (Fed, ECB, BoJ, PBOC)'] > 0 ? '+' : ''}${g.cb_change_pct['G4 (Fed, ECB, BoJ, PBOC)']}%</b></div><div class="kpi"><span>US net liquidity</span><b>US$${u.net_liquidity_tn}tn</b></div><div class="kpi"><span>US bank reserves</span><b>US$${u.reserves_tn}tn</b></div><div class="kpi"><span>Systems reading Ample</span><b>${cnt.get('Ample') || 0} of ${sc.length}</b></div><div class="kpi"><span>Reading Tight</span><b>${cnt.get('Tight') || 0}</b></div></div>
  <div class="gl-grid">
   <div class="card"><h3>The G4 central-bank balance sheet</h3>${tl(g.g4_hist, 'tn', 'Federal Reserve, European Central Bank, Bank of Japan and People\u2019s Bank of China assets combined, US$ trillion at current exchange rates.')}<p class="explain">The combined balance sheet shrank from about US$26.7tn at the end of 2023 to a low near US$24.5tn in 2025 as the Fed and the ECB ran down bond holdings and the ECB's long-term loans to banks were repaid. It has been broadly flat since: the Fed stopped shrinking, the People's Bank of China kept growing and the Bank of Japan's sales offset both. ${esc(g.note)}</p></div>
   <div class="card"><h3>Who holds the central-bank money</h3>${pie}<p class="explain">Six central banks hold most of the world's central-bank money. China's is the largest balance sheet in dollars, but much of it is foreign-exchange reserves rather than domestic bond buying.</p></div>
   <div class="card"><h3>Change over the year</h3>${bars(Object.fromEntries(cbs.map(([k]) => [k, g.cb_change_pct[k]])), '%', 'Year-on-year change in central-bank assets at constant exchange rates, October 2026.')}<p class="explain">Japan is draining fastest as the Bank of Japan lets bonds mature; China is adding through lending to banks. The euro area keeps shrinking as bonds mature.</p></div>
   <div class="card"><h3>US net liquidity</h3>${tl(u.net_liquidity_hist || [], 'tn', 'Federal Reserve assets minus the Treasury General Account minus the overnight reverse repo facility, US$ trillion.')}<p class="explain">Net liquidity was US$${u.net_liquidity_tn}tn on ${esc(u.date)}: Fed assets US$${u.fed_assets_tn}tn, less the Treasury's cash account US$${u.tga_tn}tn, less overnight reverse repo US$${u.rrp_tn}tn. With the reverse repo facility empty, every rise in the Treasury's cash now drains bank reserves directly; reserves are ${u.reserves_pct_bank_assets}% of bank assets.</p></div>
   <div class="card"><h3>Broad money growth by country</h3>${bars(g.broad_money_yoy, '%', 'Broad money, year-on-year growth, latest month available.', (k, v) => v >= 8 ? 'var(--good)' : v < 3 ? 'var(--bad)' : 'var(--mid)')}<p class="explain">Broad money is mostly bank deposits, which banks create when they lend or buy securities. Fast growth (India, Colombia, Hong Kong) means credit and deposits are expanding quickly; slow growth (Japan, Singapore) means bank balance sheets are barely growing.</p></div>
   <div class="card"><h3>The liquidity scorecard</h3>${bars(scObj, '', 'Total score by banking system: +2 or more reads Ample, −2 or less Tight.', (k, v) => v >= 2 ? 'var(--good)' : v <= -2 ? 'var(--bad)' : 'var(--mid)')}<p class="explain">Each system scores up to four parts, each −1, 0 or +1: the central bank's structural position against the banks, the reserve trend, broad-money momentum against its three-year average, and narrow money against broad money. Click a country on the map and open Banking-sector liquidity to see its parts.</p></div>
  </div>`;
}

/* ---------------- ask ---------------- */
const LOCALH = new Set(['localhost', '127.0.0.1', '[::1]']);
const RAWAPI = String(window.__API_BASE__ || '');
const API = (!RAWAPI || RAWAPI.startsWith('__PORT_')) ? (LOCALH.has(location.hostname) ? 'http://localhost:8000' : '') : RAWAPI;
let IDX = null, ACCESS = '', HIST = [];
const STOPW = new Set('the a an of and or to in on for is are was were be by with as at from that this which what how why who does do did it its their there than then into about over under between vs versus'.split(' '));
const tk = s => (String(s).toLowerCase().match(/[a-z0-9]+(?:\.[0-9]+)?/g) || []).filter(t => !STOPW.has(t));
async function loadIdx() {
  if (IDX) return IDX;
  const P = await fetch('https://sankhaghosh82.github.io/aol-media/bank-balance-sheet-module/bbsdata/askidx.json?v=' + DV).then(r => r.json());
  const D = P.map(p => tk(p.t + ' ' + p.x)), df = new Map(), inv = new Map(); let L = 0;
  D.forEach((d, i) => { L += d.length; const c = new Map(); d.forEach(t => c.set(t, (c.get(t) || 0) + 1)); c.forEach((n, t) => { df.set(t, (df.get(t) || 0) + 1); if (!inv.has(t)) inv.set(t, []); inv.get(t).push([i, n]); }); });
  IDX = { P, D, df, inv, avg: L / D.length }; return IDX;
}
function bm25(q, k = 8) {
  const { P, D, df, inv, avg } = IDX, N = D.length, sc = new Map();
  new Set(tk(q)).forEach(t => { const l = inv.get(t); if (!l) return; const idf = Math.log(1 + (N - df.get(t) + .5) / (df.get(t) + .5)); l.forEach(([i, c]) => sc.set(i, (sc.get(i) || 0) + idf * c * 2.2 / (c + 1.2 * (.25 + .75 * D[i].length / avg)))); });
  const ql = q.toLowerCase(); const names = S.countries.map(c => c.name.toLowerCase()).concat(S.banks.map(b => b.name.toLowerCase())).filter(n => ql.includes(n));
  sc.forEach((v, i) => { const t = P[i].t.toLowerCase(); if (names.some(n => t.includes(n))) sc.set(i, v * 1.8); });
  return [...sc.entries()].sort((a, b) => b[1] - a[1]).slice(0, k).map(([i]) => P[i]);
}
const RANKM = [[/price[\s-]*to[\s-]*earnings|\bp\/?e\b|earnings multiple/, 'pe'], [/price[\s-]*to[\s-]*book|\bp\/?b\b|book multiple/, 'pb_implied'], [/dividend/, 'dy'], [/return on equity|\broe\b/, 'roe_pct'], [/cet1|common equity tier|capital ratio/, 'cet1_pct'], [/net interest margin|\bnim\b/, 'nim_pct'], [/liquidity coverage|\blcr\b/, 'lcr_pct'], [/loan[\s-]*to[\s-]*deposit|\bldr\b/, 'ldr_pct'], [/cost[\s-]*(to|-)?[\s-]*income/, 'cost_income_pct'], [/non[\s-]*performing|\bnpl/, 'npl_pct'], [/market (value|cap)/, 'mcap_usd_bn'], [/total assets|largest|biggest|smallest/, 'total_assets_usd_bn'], [/liquidity (score|reading)|most liquid|least liquid/, 'liq']];
function rankAnswer(q) {
  const ql = q.toLowerCase(); if (!/(highest|lowest|top|bottom|cheapest|most expensive|largest|biggest|smallest|rank|best|worst|most|least)/.test(ql)) return '';
  const hit = RANKM.find(([re]) => re.test(ql)); if (!hit) return '';
  const k = hit[1], low = /(lowest|bottom|cheapest|smallest|worst|least)/.test(ql) && !(k === 'npl_pct' && /best/.test(ql));
  if (k === 'liq') { const rows = S.countries.slice().sort((a, b) => (low ? 1 : -1) * (a.liq.score - b.liq.score)).slice(0, 10); return `<div class="answer"><p><b>Banking-sector liquidity, ${low ? 'tightest' : 'most ample'} first</b></p>${tbl(['System', 'Reading', 'Score'], rows.map(c => [c.name, c.liq.reading, String(c.liq.score)]))}</div>`; }
  const cty = S.countries.find(c => ql.includes(c.name.toLowerCase()));
  const rows = S.banks.filter(b => b.m[k] != null && (!cty || b.cc === cty.cc)).sort((a, b) => (low ? 1 : -1) * (a.m[k] - b.m[k])).slice(0, 10);
  const lab = M[k] ? M[k][0] : k, u = M[k] ? M[k][1] : '';
  return `<div class="answer"><p><b>${esc(lab)}: ${low ? 'lowest' : 'highest'} ${rows.length}${cty ? ' in ' + esc(cty.name) : ' across all banks'}</b></p>${tbl(['Bank', 'Country', lab + (u ? ' (' + u + ')' : '')], rows.map(b => [b.name, b.country, fmt(b.m[k], u)]))}<p class="mnote">Valuations use prices from 11–13 December 2026; other figures are each bank's latest published results.</p></div>`;
}
async function openSrc(cc, b, tab) {
  if (!cc || cc === 'global') { showView('global'); return; }
  if (b) { await openBank(cc, b); return; }
  await openCountry(cc); const btn = document.querySelector(`#drawerBody .dtabs[data-g="c"] button[data-t="${CSS.escape(String(tab))}"]`); if (btn) btn.click();
}
function srcList(src) { return `<div class="srcs">Drawn from: ${src.map(s => `<a href="#" data-cc="${esc(s.cc)}" data-b="${esc(s.b || '')}" data-tab="${esc(s.tab)}">[${esc(s.n)}] ${esc(s.t)}</a>`).join(' · ')}</div>`; }
function mdLite(t) { return esc(t).split(/\n{2,}/).map(p => /^(\s*[-•]\s)/m.test(p) ? `<ul>${p.split(/\n/).map(l => `<li>${l.replace(/^\s*[-•]\s*/, '').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')}</li>`).join('')}</ul>` : `<p>${p.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>')}</p>`).join(''); }
function initAsk() {
  const ex = ['Which banks trade at the highest price to earnings?', 'Why does Australia read Neutral on banking-sector liquidity?', 'What does the asset side of Japanese banks look like?', 'How is India\u2019s banking liquidity managed by the RBI?', 'Which country has the tightest banking-sector liquidity?', 'Compare JPMorgan and HSBC on capital and valuation.'];
  $('#v-ask').innerHTML = `<div class="ask"><h2 style="font-family:var(--font-display);font-weight:500">Ask the dashboard</h2>
  <p class="sub">Ask anything about the 145 banks and 31 systems in plain English. With the owner's access key, a written answer is composed from the dashboard's own material with numbered references. Without it, the dashboard searches its material and ranks banks for you directly.</p>
  <div class="mapbar"><label>Owner access key <input type="password" id="akey" autocomplete="off" placeholder="Optional"></label><button class="fb" id="averify" type="button">Verify</button><span class="status" id="astat">${API ? 'Search mode until a key is verified.' : 'Search mode.'}</span></div>
  <form id="aform"><textarea id="aq" maxlength="1200" placeholder="For example: why do Nordic banks trade above book?" aria-label="Your question"></textarea><button type="submit">Ask</button></form>
  <div class="qs">${ex.map(q => `<button type="button" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div><div id="aout"></div></div>`;
  $('#v-ask .qs').onclick = e => { const b = e.target.closest('button'); if (b) { $('#aq').value = b.dataset.q; $('#aform').requestSubmit(); } };
  $('#averify').onclick = async () => { const k = $('#akey').value.trim(); if (!k || !API) { $('#astat').textContent = API ? 'Enter the key first.' : 'The answer service is not available here.'; return; }
    $('#astat').textContent = 'Checking…';
    try { const r = await fetch(`${API}/api/verify`, { method: 'POST', headers: { 'X-Access-Key': k }, credentials: 'same-origin' }); if (r.ok) { ACCESS = k; $('#astat').textContent = 'Verified: written answers are on.'; } else { ACCESS = ''; $('#astat').textContent = r.status === 429 ? 'Too many attempts; try later.' : 'Key not recognised; search mode stays on.'; } } catch (e) { $('#astat').textContent = 'The answer service is unreachable; search mode stays on.'; } };
  if (API) { const ac = new AbortController(); const t = setTimeout(() => ac.abort(), 6000);
    fetch(`${API}/api/health`, { signal: ac.signal }).then(r => r.ok ? r.json() : null).catch(() => null).then(d => { clearTimeout(t); if (!d || !d.ok) { $('#akey').disabled = true; $('#averify').disabled = true; $('#astat').textContent = 'Written answers are not available on this copy of the dashboard; search mode is on.'; } });
  } else { $('#akey').disabled = true; $('#averify').disabled = true; }
  $('#aout').onclick = e => { const a = e.target.closest('a[data-cc]'); if (a) { e.preventDefault(); openSrc(a.dataset.cc, a.dataset.b, a.dataset.tab); } };
  $('#aform').onsubmit = async e => { e.preventDefault(); const q = $('#aq').value.trim(); if (q.length < 3) return; const out = $('#aout');
    const box = document.createElement('div'); box.className = 'answer'; box.innerHTML = `<p><b>${esc(q)}</b></p><p class="status">Working…</p>`; out.prepend(box);
    if (ACCESS && API) {
      try { const r = await fetch(`${API}/api/ask`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Access-Key': ACCESS }, credentials: 'same-origin', body: JSON.stringify({ question: q, history: HIST.slice(-4) }) });
        if (r.ok) { const d = await r.json(); HIST.push({ role: 'user', content: q.slice(0, 3900), q: q.slice(0, 290) }, { role: 'assistant', content: String(d.answer).slice(0, 3900) }); box.innerHTML = `<p><b>${esc(q)}</b></p>${mdLite(d.answer)}${srcList(d.sources || [])}`; return; }
        box.querySelector('.status').textContent = r.status === 401 ? 'Key no longer accepted; showing search results.' : 'The answer service is busy; showing search results.';
      } catch (err) { box.querySelector('.status').textContent = 'The answer service is unreachable; showing search results.'; }
    }
    await loadIdx(); const rk = rankAnswer(q), hits = bm25(q, 6);
    box.innerHTML = `<p><b>${esc(q)}</b></p>${rk}${hits.length ? `<p class="mnote">The most relevant passages in the dashboard:</p>${hits.map((h, i) => `<div class="hit"><a href="#" data-cc="${esc(h.cc)}" data-b="${esc(h.b || '')}" data-tab="${esc(h.tab)}"><b>${esc(h.t)}</b></a><p>${esc(h.x.length > 700 ? h.x.slice(0, 700) + '…' : h.x)}</p></div>`).join('')}` : '<p>No matching passages. Try naming a country, a bank or a measure.</p>'}`; };
}

function guide() {
  const g = S.med.glob, q = d3.rollup(S.banks, v => v.length, b => b.quad);
  $('#v-guide').innerHTML = `<h2>How to read the dashboard</h2>
  <p>Every bank is judged on four questions a bank analyst asks first, each scored low, medium or high from its latest published results:</p>
  <ul><li><b>NII pressure.</b> Is net interest income, the gap between interest earned and interest paid, under threat from the rates cycle or deposit competition?</li>
  <li><b>Deposit constraint.</b> Does the bank have enough customer deposits to fund its loans, or must it compete harder or borrow in wholesale markets?</li>
  <li><b>Liquidity constraint.</b> Is the stock of liquid assets comfortably above regulatory minimums?</li>
  <li><b>Capital volatility.</b> How much does the CET1 ratio move from quarter to quarter, for example because bond losses flow through other comprehensive income?</li></ul>
  <p>Scores run 1 (low) to 3 (high). Banks whose NII and capital-volatility scores add up to 4 or more fall in the <b>earnings or capital stretched</b> group (${q.get('Earnings or capital stretched') || 0} banks); deposit and liquidity scores adding up to 4 or more put them in <b>funding stretched</b> (${q.get('Funding stretched') || 0}); both puts them in <b>stretched on both</b> (${q.get('Stretched on both') || 0}); the rest are <b>comfortable</b> (${q.get('Comfortable') || 0}). The quadrant shows where attention is needed, not whether a bank is strong: a highly profitable bank can sit in a stretched group because its income is about to plateau.</p>
  <h2>The averages</h2>
  <p>Every comparison uses medians, the middle value, so that one outlier does not distort the picture. The global medians across the banks are: CET1 ${g.cet1_pct.toFixed(1)}%, net interest margin ${g.nim_pct.toFixed(2)}%, return on equity ${g.roe_pct.toFixed(1)}%, loan-to-deposit ratio ${g.ldr_pct.toFixed(0)}%, liquidity coverage ratio ${g.lcr_pct.toFixed(0)}%, cost-income ratio ${g.cost_income_pct.toFixed(1)}% and price to book ${g.pb_implied.toFixed(2)}x. A bank profile compares the bank with its country, its region, the global median and either the G-SIB median (for global systemically important banks) or the median of banks with the same business model.</p>
  <h2>The rates cycle in one paragraph</h2>
  <p>Policy rates fell close to zero in 2020 and 2021, rose sharply in 2022 and 2023, eased in 2024 and 2025, and turned up again in the second half of 2026 as an energy shock and tariffs revived inflation. Rising rates lift income on floating-rate loans and reinvested bonds, but they also push up deposit costs and cut the value of bonds already held. Which effect wins depends on each bank's deposit mix, its structural hedge and how its bond book is accounted for, and that is what the profiles show.</p>
  <h2>Sources and limits</h2>
  <p>Figures come from each bank's latest results, investor presentations and Pillar 3 disclosures, mostly for the third quarter or first half of 2026. Each profile lists its sources. Definitions differ between banks and regulators (for example CET1 under US standardised rules, Basel III final rules in Hong Kong, or Indian and Japanese domestic rules), so cross-country comparisons are indicative. A dash means the figure is not published in the sources used. This is educational material, not investment advice.</p>`;
}
window.showView = showView; window.openCountry = openCountry;
})();

function bmHTML(m, esc, P) {
  if (!m) return '';
  const L = a => (a || []).length ? `<ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
  const T = (h, rows) => rows.length ? `<div class="tablewrap"><table class="wbt"><thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '';
  const mix = m.mix || {}; const lab = [['consumer', 'Consumer banking'], ['commercial', 'Commercial banking'], ['wholesale_and_investment', 'Wholesale and investment banking'], ['wealth_and_asset_management', 'Wealth and asset management'], ['other', 'Other']];
  const sec = (k, t) => m[k] ? `<h5>${t}</h5>${P(m[k])}` : '';
  return `${m.archetype ? `<p class="eyebrow">${esc(m.archetype)}</p>` : ''}<h5>The story of the business</h5>${P(m.business_story)}<p><b>In short.</b> ${esc(m.summary || '')}</p>
  <h5>Business-line mix</h5>${T(['Business line', 'Share and what it covers'], lab.filter(([k]) => mix[k] && !/^none\.?$/i.test(String(mix[k]).trim())).map(([k, l]) => [l, mix[k]]))}
  <h5>What drives revenue</h5>${T(['Driver', 'How it works', 'Sensitivity'], (m.revenue_drivers || []).map(x => [x.driver, x.mechanism, x.sensitivity]))}
  <h5>The revenue engines</h5>${(m.engines || []).map(x => `<p><b>${esc(x.engine)}</b>${x.share ? ' (' + esc(x.share) + ')' : ''}. ${esc(x.how_it_earns)} ${esc(x.economics)}</p>`).join('')}
  ${sec('clients_and_franchise', 'Clients and franchise')}${sec('funding_model', 'Funding model')}${sec('balance_sheet_shape', 'Shape of the balance sheet')}${sec('cost_and_efficiency', 'Costs and efficiency')}${sec('capital_intensity', 'Capital intensity')}${sec('rate_and_hedge_sensitivity', 'Rates, hedges and currency')}${sec('risk_profile', 'Risk profile')}
  <h5>What protects it</h5>${L(m.moat)}<h5>What presses on it</h5>${L(m.pressures)}${sec('strategy_2026', 'Strategy in 2026')}${sec('versus_peers', 'Against its peers')}
  <h5>Key indicators</h5>${T(['Indicator', 'Latest', 'Why it matters'], (m.kpis || []).map(x => [x.kpi, x.latest, x.why]))}${m.remember ? `<p class="remline"><b>Remember.</b> ${esc(m.remember)}</p>` : ''}`;
}
