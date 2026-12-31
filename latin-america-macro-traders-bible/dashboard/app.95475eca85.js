'use strict';
/* Interactive companion for a Macro Trader's Bible: data in data.js (window.DASH). */
const D = window.DASH;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = u => /^(https:\/\/|\.\.\/|\.\/|#)/i.test(String(u ?? '').trim()) ? String(u).trim() : '';

/* Metric catalogue: label, unit, short explanation, and what a high reading usually means. */
const M = {
  policy_rate: ['Policy rate', '%', 'The central bank\u2019s main interest rate.', 'Tighter money, higher carry for currency investors.'],
  real_rate: ['Real policy rate', 'pp', 'Policy rate minus latest inflation: how tight policy really is.', 'Policy is restrictive; the currency earns a real return.'],
  cpi_inflation: ['Inflation', '%', 'Latest consumer-price inflation, year on year.', 'Price pressure the central bank must lean against.'],
  inflation_target: ['Inflation target', '%', 'The level the central bank aims for (mid-point where a band).', 'A looser anchor, usual for younger inflation-targeting regimes.'],
  yield_2y: ['2-year yield', '%', 'Two-year government bond yield: the market\u2019s view of policy over the next two years.', 'The market expects rates to stay high.'],
  yield_10y: ['10-year yield', '%', 'Ten-year government bond yield: policy expectations plus term and risk premia.', 'Higher long-run inflation, fiscal or risk premium.'],
  curve_10s2s: ['10y minus 2y', 'pp', 'Slope of the yield curve. Negative means the curve is inverted.', 'Steep curve: cuts priced, or a large term/fiscal premium.'],
  gdp_usd_bn: ['GDP', 'US$bn', 'Size of the economy in US dollars.', 'A larger economy and usually a deeper market.'],
  gdp_growth: ['Real GDP growth', '%', 'Latest or forecast growth of output after inflation.', 'A faster-growing economy.'],
  gdp_per_capita_usd: ['GDP per person', 'US$', 'Income per head, a rough gauge of development.', 'Richer economy, usually a lower risk premium.'],
  population_mn: ['Population', 'mn', 'Number of people.', 'Larger domestic market.'],
  current_account_gdp: ['Current account', '% GDP', 'Trade, income and transfers with the rest of the world. Negative means the country borrows from abroad.', 'Surplus: earns foreign currency, less reliant on capital inflows.'],
  fiscal_balance_gdp: ['Budget balance', '% GDP', 'Government revenue minus spending. Negative is a deficit.', 'Healthier public finances.'],
  gov_debt_gdp: ['Government debt', '% GDP', 'Stock of public debt relative to the economy.', 'Heavier debt load; more sensitive to rates and fiscal news.'],
  fx_reserves_usd_bn: ['FX reserves', 'US$bn', 'Foreign-currency assets held by the central bank: the war chest for defending the currency.', 'More firepower against currency pressure.'],
  external_debt_gdp: ['External debt', '% GDP', 'Debt owed to foreigners, public and private.', 'More exposed to the dollar cycle and sudden stops.'],
  unemployment: ['Unemployment', '%', 'Share of the labour force without work.', 'Slack in the economy.'],
  exports_gdp: ['Exports', '% GDP', 'Openness to world trade.', 'More exposed to the global and China cycles.'],
  fx_spot: ['Spot exchange rate', '', 'Latest rate quoted in the market convention shown.', ''],
  cds_5y_bp: ['5-year CDS', 'bp', 'Cost of insuring government debt against default: a market price of credit risk.', 'The market sees more sovereign risk.'],
};
const MAPM = ['policy_rate', 'real_rate', 'cpi_inflation', 'yield_10y', 'curve_10s2s', 'current_account_gdp', 'fiscal_balance_gdp', 'gov_debt_gdp', 'gdp_growth', 'gdp_per_capita_usd', 'fx_reserves_usd_bn', 'external_debt_gdp', 'exports_gdp', 'cds_5y_bp', 'unemployment'];
const CMPK = ['policy_rate', 'real_rate', 'cpi_inflation', 'inflation_target', 'yield_2y', 'yield_10y', 'curve_10s2s', 'gdp_growth', 'gdp_usd_bn', 'gdp_per_capita_usd', 'population_mn', 'current_account_gdp', 'fiscal_balance_gdp', 'gov_debt_gdp', 'external_debt_gdp', 'fx_reserves_usd_bn', 'exports_gdp', 'unemployment', 'cds_5y_bp'];
const TK = ['policy_rate', 'real_rate', 'cpi_inflation', 'yield_10y', 'curve_10s2s', 'gdp_growth', 'gdp_usd_bn', 'gdp_per_capita_usd', 'current_account_gdp', 'fiscal_balance_gdp', 'gov_debt_gdp', 'fx_reserves_usd_bn', 'cds_5y_bp'];
const PAL = ['#3a6ea5', '#b23a1f', '#3c7a4a', '#b7862a', '#7a4f9a', '#2f8f8f', '#a0522d', '#5b6770', '#c05780', '#6b8e23'];

const fmt = (v, u) => {
  if (v == null || Number.isNaN(+v)) return '\u2013';
  v = +v;
  if (u === 'US$bn') return v >= 1000 ? (v / 1000).toFixed(2) + 'tn' : Math.round(v).toLocaleString('en-GB');
  if (u === 'US$') return Math.round(v).toLocaleString('en-GB');
  if (u === 'bp') return Math.round(v).toString();
  if (u === 'mn') return v >= 100 ? Math.round(v).toLocaleString('en-GB') : v.toFixed(1);
  return v.toFixed(Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2);
};
const unitS = u => u === '%' || u.startsWith('% ') ? '%' : u === 'pp' ? 'pp' : u === 'bp' ? 'bp' : '';
const val = (m, k) => { const x = m.metrics[k]; return x && x.v != null && !Number.isNaN(+x.v) ? +x.v : null; };
const median = a => { a = a.filter(x => x != null).sort((x, y) => x - y); if (!a.length) return null; const h = a.length >> 1; return a.length % 2 ? a[h] : (a[h - 1] + a[h]) / 2; };
const P = t => (Array.isArray(t) ? t : String(t || '').split(/\n\s*\n/)).filter(x => String(x).trim()).map(p => `<p>${esc(p)}</p>`).join('');
const UL = a => a && a.length ? `<ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';

let REG = {}, GLO = {}, bySlug = {}, byName = {};
function computeMedians() {
  for (const k of CMPK) {
    REG[k] = median(D.markets.map(m => val(m, k)));
    GLO[k] = median(D.global.map(g => g.m[k] ?? null));
  }
}

/* ---------- views ---------- */
function showView(v, keepHash) {
  document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.view === (v === 'market' ? 'markets' : v) ? 'true' : 'false'));
  document.querySelectorAll('.view').forEach(s => { s.hidden = s.id !== 'v-' + v; });
  if (v === 'map') colourMap();
  if (v === 'patterns') drawScatter();
  if (v === 'live' && LIVEDRAW) LIVEDRAW();
  if (v === 'compare') renderCompare();
  if (v === 'gym') renderGym();
  if (v === 'history') renderHistory();
  if (v === 'week') renderWeek();
  if (v === 'world') renderWorld();
  if (v === 'ideas' && !keepHash) renderIdeas();
  if (!keepHash) { try { history.replaceState(null, '', '#' + v); } catch (e) { /* file: */ } }
}

function mkBtn(name) {
  const m = byName[name.toLowerCase()];
  return m ? `<button class="mk" data-open="${esc(m.slug)}">${esc(m.name)}</button>` : `<span class="mk" style="cursor:default">${esc(name)}</span>`;
}

function renderStart() {
  const R = D.region || {};
  const themes = (R.themes || []).map(t => `<h3>${esc(t.title)}</h3><p>${esc(t.body)}</p>`).join('');
  const clusters = (R.clusters || []).map(c => `<div class="cluster"><b>${esc(c.name)}</b><div>${(c.members || []).map(mkBtn).join('')}</div><p style="margin-top:.3rem">${esc(c.why)}</p></div>`).join('');
  const shocks = (R.shocks || []).map(s => `<div class="shock"><b>${esc(s.shock)}</b>
    ${s.hurt && s.hurt.length ? `<div class="hl"><span class="lab">Hurts</span>${s.hurt.map(n => mkBtn(n).replace('class="mk"', 'class="mk hurt"')).join('')}</div>` : ''}
    ${s.helped && s.helped.length ? `<div class="hl"><span class="lab">Helps</span>${s.helped.map(n => mkBtn(n).replace('class="mk"', 'class="mk help"')).join('')}</div>` : ''}
    <p>${esc(s.note)}</p></div>`).join('');
  const gd = (R.global_drivers || []).map(g => `<li><b>${esc(g.driver)}.</b> ${esc(g.how)}</li>`).join('');
  $('#v-start').innerHTML = `<div class="start"><div>
      <div class="card"><h2>The region in one paragraph</h2><p class="big">${esc(R.headline)}</p></div>
      <div class="card"><h2>The themes that tie it together</h2>${themes}</div>
      <div class="card"><h2>Markets that move together</h2><p class="sub">Click a market to open its page.</p><div class="clusters">${clusters}</div></div>
    </div><div>
      <div class="card"><h2>Who a shock hits</h2><p class="sub">Red: usually hurt. Green: usually helped. The note explains why.</p>${shocks}</div>
      <div class="card"><h2>Global forces</h2><ul>${gd}</ul></div>
      <div class="card"><h2>A reading routine</h2><ol>${(R.how_to_read || []).map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>
    </div></div>`;
}

/* ---------- map ---------- */
let world, mapSel, proj, path;
const ISO = {};
function drawMap() {
  const svg = d3.select('#map');
  const W = 960, H = 500;
  svg.attr('viewBox', `0 0 ${W} ${H}`);
  const land = topojson.feature(world, world.objects.countries).features;
  const mine = [];
  D.markets.forEach(m => (m.iso || []).forEach(id => { ISO[id] = m; }));
  land.forEach(f => { if (ISO[f.id]) mine.push(f); });
  proj = d3.geoNaturalEarth1();
  const fc = { type: 'FeatureCollection', features: mine.filter(f => !['250', '840', '578'].includes(f.id) || true) };
  proj.fitExtent([[20, 20], [W - 20, H - 20]], D.fit ? { type: 'MultiPoint', coordinates: D.fit } : fc);
  path = d3.geoPath(proj);
  svg.selectAll('*').remove();
  const g = svg.append('g');
  g.selectAll('path.land').data(land.filter(f => !ISO[f.id])).join('path').attr('class', 'land').attr('d', path);
  mapSel = g.selectAll('path.sys').data(mine).join('path').attr('class', 'sys').attr('d', path)
    .attr('tabindex', 0).attr('role', 'button').attr('aria-label', f => ISO[f.id].name)
    .on('click', (e, f) => openMarket(ISO[f.id].slug))
    .on('keydown', (e, f) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openMarket(ISO[f.id].slug); } })
    .on('mousemove', (e, f) => tip(e, ISO[f.id])).on('mouseleave', () => { $('#tip').hidden = true; });
  const dots = D.markets.filter(m => m.dot);
  g.selectAll('circle.dot').data(dots).join('circle').attr('class', 'dot').attr('r', 6)
    .attr('cx', m => proj(m.dot)[0]).attr('cy', m => proj(m.dot)[1])
    .attr('tabindex', 0).attr('role', 'button').attr('aria-label', m => m.name)
    .on('click', (e, m) => openMarket(m.slug))
    .on('keydown', (e, m) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openMarket(m.slug); } })
    .on('mousemove', (e, m) => tip(e, m)).on('mouseleave', () => { $('#tip').hidden = true; });
  colourMap();
}
function tip(e, m) {
  const k = $('#mapMetric').value, u = M[k][1], v = val(m, k);
  const t = $('#tip'), r = $('.mapwrap').getBoundingClientRect();
  t.innerHTML = `<b>${esc(m.name)}</b><br>${esc(M[k][0])}: ${fmt(v, u)}${v != null ? unitS(u) : ''}<br><span style="opacity:.75">Click to open</span>`;
  t.hidden = false;
  const x = Math.min(e.clientX - r.left + 12, r.width - 200);
  t.style.left = x + 'px'; t.style.top = (e.clientY - r.top + 12) + 'px';
}
function colourMap() {
  if (!mapSel) return;
  const k = $('#mapMetric').value, u = M[k][1];
  const vs = D.markets.map(m => val(m, k)).filter(v => v != null);
  const lo = d3.min(vs), hi = d3.max(vs);
  const sc = d3.scaleSequential(d3.interpolateRgbBasis(['#3c7a4a', '#d9c37a', '#b23a1f'])).domain([lo ?? 0, hi ?? 1]);
  const col = m => { const v = val(m, k); return v == null ? 'url(#nodata)' : sc(v); };
  ensureHatch();
  mapSel.attr('fill', f => col(ISO[f.id]));
  d3.select('#map').selectAll('circle.dot').attr('fill', m => { const v = val(m, k); return v == null ? '#9a917f' : sc(v); });
  const steps = 5;
  const leg = lo == null ? '' : d3.range(steps).map(i => { const v = lo + (hi - lo) * i / (steps - 1); return `<span><i style="background:${sc(v)}"></i>${fmt(v, u)}${unitS(u)}</span>`; }).join('');
  $('#legend').innerHTML = `<span><b>${esc(M[k][0])}</b></span>${leg}<span><i style="background:repeating-linear-gradient(45deg,#9a917f 0 2px,transparent 2px 4px)"></i>Not in the book</span>`;
  const r = REG[k], gl = GLO[k];
  $('#mapHint').innerHTML = `${esc(M[k][2])} ${M[k][3] ? 'Higher: ' + esc(M[k][3]) : ''} <span class="num">${D.short} median ${fmt(r, u)}${r != null ? unitS(u) : ''} \u00b7 all ${D.nGlobal} markets in the four Bibles ${fmt(gl, u)}${gl != null ? unitS(u) : ''}</span>`;
}
function ensureHatch() {
  const svg = d3.select('#map');
  if (!svg.select('#nodata').empty()) return;
  const p = svg.insert('defs', ':first-child').append('pattern').attr('id', 'nodata').attr('width', 5).attr('height', 5).attr('patternUnits', 'userSpaceOnUse').attr('patternTransform', 'rotate(45)');
  p.append('rect').attr('width', 5).attr('height', 5).attr('fill', 'var(--land)');
  p.append('line').attr('x1', 0).attr('y1', 0).attr('x2', 0).attr('y2', 5).attr('stroke', '#9a917f').attr('stroke-width', 2);
}

function word(v, med, k) {
  if (v == null || med == null) return '';
  const d = v - med, s = Math.max(Math.abs(med) * 0.15, k.endsWith('_bn') || k === 'gdp_per_capita_usd' || k === 'population_mn' ? 0 : 0.5);
  if (Math.abs(d) <= s) return '<span class="word mid">near</span>';
  return d > 0 ? '<span class="word hi">above</span>' : '<span class="word lo">below</span>';
}
function bar(v, r, g, k) {
  const xs = [v, r, g].filter(x => x != null);
  const all = D.global.map(x => x.m[k]).filter(x => x != null);
  if (v == null || !all.length) return '';
  const lo = Math.min(...all, ...xs), hi = Math.max(...all, ...xs);
  const pos = x => hi === lo ? 50 : ((x - lo) / (hi - lo)) * 100;
  return `<span class="bar" aria-hidden="true">${g != null ? `<i class="g" style="left:${pos(g)}%"></i>` : ''}${r != null ? `<i class="g" style="left:${pos(r)}%;background:var(--mid)"></i>` : ''}<i class="m" style="left:calc(${pos(v)}% - 2px)"></i></span>`;
}
function cmpTable(m) {
  const rows = CMPK.map(k => {
    const [lab, u] = M[k]; const v = val(m, k), r = REG[k], g = GLO[k];
    const note = (m.metrics[k] || {}).note || '';
    return `<tr><td>${esc(lab)}${note ? `<div class="mnote">${esc(note)}</div>` : ''}</td><td class="me${v == null ? ' nv' : ''}">${fmt(v, u)}${v != null ? unitS(u) : ''}</td><td>${fmt(r, u)}</td><td>${fmt(g, u)}</td><td>${v != null ? word(v, r, k) + ' region' : ''}</td><td>${bar(v, r, g, k)}</td></tr>`;
  }).join('');
  return `<div class="cmpwrap"><table class="cmp"><thead><tr><th>Measure</th><th>${esc(m.name)}</th><th>${esc(D.short)} median</th><th>All ${D.nGlobal} markets</th><th>Versus region</th><th>Where it sits</th></tr></thead><tbody>${rows}</tbody></table></div>
  <p class="notefoot">Bar: red mark is ${esc(m.name)}, amber the ${esc(D.short)} median, grey the median of all ${D.nGlobal} markets covered by the four Macro Trader\u2019s Bibles (a market in two books counts once). Figures are the latest the book states, with dates under each measure. Where the book gives no figure, an IMF World Economic Outlook 2025 estimate or the BIS policy-rate series is used and labelled. A dash means no figure is available. Real policy rate and the 10y\u20132y slope are worked out from the figures above.</p>`;
}
function chapterRows(list) {
  return `<ol class="chl">${list.map(c => {
    const ch = D.chapters[c.idx]; if (!ch) return '';
    return `<li><span class="n">${ch.ci != null ? ch.ci : ''}</span><span>${esc(ch.title)}${c.why ? `<div class="mnote">${esc(c.why)}</div>` : ''}</span><span class="acts">${acts(ch)}</span></li>`;
  }).join('')}</ol>`;
}
function acts(ch) {
  return [ch.primer && `<a class="pill" href="${esc(safeUrl(ch.primer))}" target="_blank" rel="noopener">Primer</a>`,
    ch.slides && `<a class="pill" href="${esc(safeUrl(ch.slides))}" target="_blank" rel="noopener">Slides</a>`,
    ch.listen && `<a class="pill" href="${esc(safeUrl(ch.listen))}">Listen</a>`].filter(Boolean).join('');
}
/* ---------- chart helpers ---------- */
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pT = t => typeof t === 'number' ? new Date(t, 6, 1) : new Date(+String(t).slice(0, 4), (+String(t).slice(5, 7) || 1) - 1, 15);
const tLab = t => typeof t === 'number' ? String(t) : `${MON[(+String(t).slice(5, 7) || 1) - 1]} ${String(t).slice(0, 4)}`;
const cssv = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const f2 = (v, d = 2) => v == null || Number.isNaN(+v) ? '\u2013' : (+v).toFixed(d);
const sgn = (v, d = 2) => v == null ? '\u2013' : (v > 0 ? '+' : v < 0 ? '\u2212' : '') + Math.abs(v).toFixed(d);
const REDRAW = new Set();
let rzT = null;
window.addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(() => REDRAW.forEach(fn => { try { fn(); } catch (e) { /* skip */ } }), 160); });

/* Rate cycles from a monthly policy-rate series: runs of moves in one direction. */
function findCycles(pol) {
  if (!pol || pol.length < 3) return [];
  const ch = [];
  for (let i = 1; i < pol.length; i++) { const d = pol[i][1] - pol[i - 1][1]; if (Math.abs(d) > 1e-6) ch.push({ t: pol[i][0], i, d, from: pol[i - 1][1], to: pol[i][1] }); }
  const out = []; let cur = null;
  const mo = t => +t.slice(0, 4) * 12 + +t.slice(5, 7);
  for (const c of ch) {
    const dir = c.d > 0 ? 'hike' : 'cut';
    if (cur && cur.dir === dir && mo(c.t) - mo(cur.b) <= 20) { cur.b = c.t; cur.to = c.to; cur.n++; }
    else { if (cur) out.push(cur); cur = { dir, a: c.t, b: c.t, from: c.from, to: c.to, n: 1, a0: pol[c.i - 1][0] }; }
  }
  if (cur) out.push(cur);
  return out.filter(c => Math.abs(c.to - c.from) >= 0.5 || c.n >= 3);
}

/* Time-series line chart with hover read-out, shaded cycles and event pins. */
function tsChart(el, o) {
  if (typeof el === 'string') el = $(el);
  if (!el) return;
  const lines = (o.lines || []).filter(l => l.data && l.data.length);
  if (!lines.length) { el.innerHTML = `<p class="empty">${esc(o.empty || 'No series is available for this market.')}</p>`; return; }
  const draw = () => {
    if (!document.body.contains(el)) { REDRAW.delete(draw); return; }
    const W = Math.max(300, el.clientWidth || 600), H = o.h || 260, m = { l: 44, r: o.right ? 46 : 14, t: 14, b: 26 };
    el.innerHTML = '';
    const leg = document.createElement('div'); leg.className = 'clegend';
    leg.innerHTML = lines.map(l => `<span><i style="background:${l.color};${l.dash ? 'height:0;border-top:2px dashed ' + l.color + ';background:none' : ''}"></i>${esc(l.label)}</span>`).join('') +
      (o.shade && o.shade.length ? `<span><i style="background:color-mix(in srgb,var(--bad) 22%,transparent)"></i>Hiking cycle</span><span><i style="background:color-mix(in srgb,var(--good) 22%,transparent)"></i>Cutting cycle</span>` : '') +
      (o.forecastFrom ? `<span><i style="background:color-mix(in srgb,var(--muted) 18%,transparent)"></i>IMF forecast</span>` : '');
    el.appendChild(leg);
    const wrap = document.createElement('div'); wrap.className = 'cwrap'; el.appendChild(wrap);
    const svg = d3.select(wrap).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('width', '100%').attr('role', 'img').attr('aria-label', o.aria || 'Chart');
    const all = lines.flatMap(l => l.data.map(d => ({ t: pT(d[0]), v: d[1] })));
    const left = lines.filter(l => !l.axis2), right = lines.filter(l => l.axis2);
    const x = d3.scaleTime().domain(o.xdom ? o.xdom.map(pT) : d3.extent(all, d => d.t)).range([m.l, W - m.r]);
    const ext = ls => { let a = d3.extent(ls.flatMap(l => l.data.map(d => d[1]))); if (o.zero) a = [Math.min(0, a[0]), Math.max(0, a[1])]; if (a[0] === a[1]) { a = [a[0] - 1, a[1] + 1]; } const p = (a[1] - a[0]) * .08; return [a[0] - p, a[1] + p]; };
    const y = d3.scaleLinear().domain(ext(left.length ? left : right)).nice().range([H - m.b, m.t]);
    const y2 = right.length && left.length ? d3.scaleLinear().domain(ext(right)).nice().range([H - m.b, m.t]) : null;
    const g = svg.append('g');
    (o.shade || []).forEach(c => {
      const a = x(pT(c.a0 || c.a)), b = x(pT(c.b)) + 2;
      g.append('rect').attr('x', a).attr('y', m.t).attr('width', Math.max(2, b - a)).attr('height', H - m.b - m.t).attr('fill', c.dir === 'hike' ? 'var(--bad)' : 'var(--good)').attr('opacity', .14);
    });
    if (o.focus) { const a = Math.max(m.l, x(pT(o.focus.a))), b = Math.min(W - m.r, x(pT(o.focus.b)) + 3);
      g.append('rect').attr('x', m.l).attr('y', m.t).attr('width', Math.max(0, a - m.l)).attr('height', H - m.b - m.t).attr('class', 'dim');
      g.append('rect').attr('x', b).attr('y', m.t).attr('width', Math.max(0, W - m.r - b)).attr('height', H - m.b - m.t).attr('class', 'dim');
      g.append('rect').attr('x', a).attr('y', m.t).attr('width', Math.max(3, b - a)).attr('height', H - m.b - m.t).attr('class', 'focus'); }
    if (o.forecastFrom) { const a = x(pT(o.forecastFrom)) - 4; g.append('rect').attr('x', a).attr('y', m.t).attr('width', Math.max(0, W - m.r - a)).attr('height', H - m.b - m.t).attr('fill', 'var(--muted)').attr('opacity', .12); }
    svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(Math.max(3, Math.floor(W / 90))).tickSizeOuter(0));
    svg.append('g').attr('class', 'axis').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(6).tickSize(-(W - m.l - m.r))).call(s => s.selectAll('.tick line').attr('class', 'gridl'));
    if (y2) svg.append('g').attr('class', 'axis').attr('transform', `translate(${W - m.r},0)`).call(d3.axisRight(y2).ticks(6));
    if (y.domain()[0] < 0 && y.domain()[1] > 0) g.append('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', y(0)).attr('y2', y(0)).attr('class', 'zero');
    (o.bands || []).forEach(b => { g.append('rect').attr('x', m.l).attr('width', W - m.l - m.r).attr('y', y(b.hi)).attr('height', Math.max(1, y(b.lo) - y(b.hi))).attr('fill', b.color || 'var(--good)').attr('opacity', .12); if (b.label) g.append('text').attr('x', W - m.r - 4).attr('y', y(b.hi) - 3).attr('text-anchor', 'end').attr('class', 'blab').text(b.label); });
    const ln = d3.line().defined(d => d[1] != null).x(d => x(pT(d[0]))).curve(d3.curveMonotoneX);
    lines.forEach(l => {
      const yy = l.axis2 && y2 ? y2 : y;
      const dd = o.upto ? l.data.filter(d => String(d[0]) <= o.upto) : l.data;
      svg.append('path').datum(dd).attr('fill', 'none').attr('stroke', l.color).attr('stroke-width', l.w || 2).attr('stroke-dasharray', l.dash ? '5 4' : null).attr('d', ln.y(d => yy(d[1])));
      if (l.dots) svg.selectAll(null).data(l.data).join('circle').attr('r', 3.5).attr('cx', d => x(pT(d[0]))).attr('cy', d => yy(d[1])).attr('fill', l.color);
    });
    (o.events || []).forEach((e, i) => {
      const xx = x(pT(e.t)); if (xx < m.l || xx > W - m.r) return;
      const pin = svg.append('g').attr('class', 'pin').attr('tabindex', 0).attr('transform', `translate(${xx},${m.t})`);
      pin.append('line').attr('y2', H - m.b - m.t).attr('class', 'pinl');
      pin.append('circle').attr('r', 7).attr('cy', 0).attr('class', 'pinc');
      pin.append('text').attr('y', 3.5).attr('text-anchor', 'middle').attr('class', 'pint').text(i + 1);
      pin.append('title').text(`${e.label}`);
    });
    const tip = document.createElement('div'); tip.className = 'tip'; tip.hidden = true; wrap.appendChild(tip);
    const vline = svg.append('line').attr('class', 'hov').attr('y1', m.t).attr('y2', H - m.b).style('display', 'none');
    svg.append('rect').attr('x', m.l).attr('y', m.t).attr('width', W - m.l - m.r).attr('height', H - m.t - m.b).attr('fill', 'transparent')
      .on('mousemove touchmove', ev => {
        const p = d3.pointer(ev.touches ? ev.touches[0] : ev, svg.node()); const t = x.invert(p[0]);
        const rows = lines.map(l => { let best = null, bd = Infinity; for (const d of l.data) { const dd = Math.abs(pT(d[0]) - t); if (dd < bd) { bd = dd; best = d; } } return best && bd < 1000 * 86400 * 400 ? [l, best] : null; }).filter(Boolean);
        if (!rows.length) return;
        vline.style('display', null).attr('x1', x(pT(rows[0][1][0]))).attr('x2', x(pT(rows[0][1][0])));
        tip.innerHTML = `<b>${esc(tLab(rows[0][1][0]))}</b>` + rows.map(([l, d]) => `<br><i style="background:${l.color}"></i>${esc(l.label)}: ${f2(d[1], l.dp ?? 2)}${esc(l.unit ?? o.unit ?? '')}`).join('');
        tip.hidden = false;
        const r = wrap.getBoundingClientRect(), sc = r.width / W;
        tip.style.left = Math.min(p[0] * sc + 12, r.width - 200) + 'px'; tip.style.top = Math.max(0, p[1] * sc - 30) + 'px';
      })
      .on('mouseleave touchend', () => { tip.hidden = true; vline.style('display', 'none'); });
    if (o.events && o.events.length) {
      const ev = document.createElement('ol'); ev.className = 'evlist';
      ev.innerHTML = o.events.map(e => `<li><b>${esc(tLab(e.t))}</b> ${esc(e.label)}</li>`).join('');
      el.appendChild(ev);
    }
    if (o.note) { const n = document.createElement('p'); n.className = 'cnote'; n.textContent = o.note; el.appendChild(n); }
  };
  el._o = o; el._draw = draw;
  draw(); REDRAW.add(draw);
}

/* Sparkline as inline SVG string. */
function spark(vals, w = 110, h = 30, col = 'var(--primary)') {
  vals = (vals || []).filter(v => v != null);
  if (vals.length < 2) return '';
  const lo = Math.min(...vals), hi = Math.max(...vals), r = hi - lo || 1;
  const pts = vals.map((v, i) => `${(i / (vals.length - 1) * (w - 4) + 2).toFixed(1)},${(h - 3 - (v - lo) / r * (h - 6)).toFixed(1)}`).join(' ');
  const last = pts.split(' ').pop().split(',');
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="${col}" stroke-width="1.6"/><circle cx="${last[0]}" cy="${last[1]}" r="2.4" fill="${col}"/></svg>`;
}

/* Horizontal bars: rows [{label, v, note}] ; diverging when negatives present. */
function hbars(rows, unit = '%') {
  rows = (rows || []).filter(r => r && r.v != null && !Number.isNaN(+r.v));
  if (!rows.length) return '';
  const mx = Math.max(...rows.map(r => Math.abs(+r.v))) || 1, div = rows.some(r => +r.v < 0);
  return `<div class="hbars${div ? ' div' : ''}">${rows.map(r => {
    const w = Math.abs(+r.v) / mx * (div ? 50 : 100);
    const st = div ? (+r.v < 0 ? `left:${50 - w}%;width:${w}%` : `left:50%;width:${w}%`) : `left:0;width:${w}%`;
    return `<div class="hb"><span class="hbl">${esc(r.label)}${r.note ? `<small>${esc(r.note)}</small>` : ''}</span><span class="hbt"><i class="${+r.v < 0 ? 'neg' : 'pos'}" style="${st}"></i>${div ? '<b class="mid0"></b>' : ''}</span><span class="hbv">${f2(r.v, Math.abs(r.v) >= 10 ? 1 : 2)}${esc(unit)}</span></div>`;
  }).join('')}</div>`;
}

/* Layered flowchart from {nodes:[{id,label,detail}], edges:[{from,to,label}]} */
let FLOWN = 0;
function flowchart(fc, title) {
  if (!fc || !fc.nodes || fc.nodes.length < 2) return '';
  const id = 'fc' + (++FLOWN);
  const ids = new Set(fc.nodes.map(n => n.id));
  const edges = (fc.edges || []).filter(e => ids.has(e.from) && ids.has(e.to) && e.from !== e.to);
  const layer = {}; fc.nodes.forEach(n => { layer[n.id] = 0; });
  for (let it = 0; it < fc.nodes.length; it++) {
    let ch = false;
    edges.forEach(e => { if (layer[e.to] < layer[e.from] + 1 && layer[e.from] + 1 < fc.nodes.length) { layer[e.to] = layer[e.from] + 1; ch = true; } });
    if (!ch) break;
  }
  const L = []; fc.nodes.forEach(n => { (L[layer[n.id]] = L[layer[n.id]] || []).push(n); });
  const rows = L.filter(Boolean);
  FLOWS[id] = { nodes: fc.nodes, edges };
  return `<figure class="flow" id="${id}"><figcaption>${esc(title)}<span>Click any box to see what happens there and where it leads.</span></figcaption>
    <div class="flowg">${rows.map((r, i) => `<div class="frow"><span class="fstep">${i + 1}</span>${r.map(n => `<button class="fnode" data-fn="${esc(n.id)}">${esc(n.label)}</button>`).join('')}</div>`).join('')}<svg class="fsvg" aria-hidden="true"></svg></div>
    <div class="fdetail" aria-live="polite"><p class="muted">${esc(rows[0].map(n => n.label).join(', '))} start the chain. Pick a box for detail.</p></div></figure>`;
}
const FLOWS = {};
function wireFlows(root) {
  root.querySelectorAll('figure.flow').forEach(fig => {
    const F = FLOWS[fig.id]; if (!F) return;
    const g = fig.querySelector('.flowg'), svg = fig.querySelector('.fsvg');
    let sel = null;
    const draw = () => {
      if (!document.body.contains(fig)) { REDRAW.delete(draw); return; }
      const r = g.getBoundingClientRect(); svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`); svg.setAttribute('width', r.width); svg.setAttribute('height', r.height);
      const pos = {}; g.querySelectorAll('.fnode').forEach(b => { const q = b.getBoundingClientRect(); pos[b.dataset.fn] = { x: q.left - r.left + q.width / 2, t: q.top - r.top, b: q.bottom - r.top, l: q.left - r.left, rr: q.right - r.left }; });
      svg.innerHTML = '<defs><marker id="ah' + fig.id + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>' + F.edges.map(e => {
        const a = pos[e.from], b = pos[e.to]; if (!a || !b) return '';
        const on = sel && (e.from === sel || e.to === sel);
        let d;
        if (b.t > a.b + 2) { const my = (a.b + b.t) / 2; d = `M${a.x},${a.b} C${a.x},${my} ${b.x},${my} ${b.x},${b.t - 2}`; }
        else { const sx = a.rr < b.l ? a.rr : a.l, ex = a.rr < b.l ? b.l : b.rr, y1 = (a.t + a.b) / 2, y2 = (b.t + b.b) / 2; d = `M${sx},${y1} C${(sx + ex) / 2},${y1 - 26} ${(sx + ex) / 2},${y2 - 26} ${ex},${y2}`; }
        return `<path d="${d}" class="fedge${on ? ' on' : ''}${sel && !on ? ' dim' : ''}" marker-end="url(#ah${fig.id})"/>`;
      }).join('');
    };
    fig.querySelectorAll('.fnode').forEach(b => b.onclick = () => {
      sel = sel === b.dataset.fn ? null : b.dataset.fn;
      fig.querySelectorAll('.fnode').forEach(x => x.classList.toggle('on', x.dataset.fn === sel));
      const n = F.nodes.find(x => x.id === sel);
      const out = F.edges.filter(e => e.from === sel), inn = F.edges.filter(e => e.to === sel);
      const nm = i => (F.nodes.find(x => x.id === i) || {}).label || '';
      fig.querySelector('.fdetail').innerHTML = n ? `<h4>${esc(n.label)}</h4><p>${esc(n.detail)}</p>
        ${inn.length ? `<p class="fl"><b>Fed by</b> ${inn.map(e => `${esc(nm(e.from))}${e.label ? ` <span class="muted">(${esc(e.label)})</span>` : ''}`).join('; ')}</p>` : ''}
        ${out.length ? `<p class="fl"><b>Leads to</b> ${out.map(e => `${esc(nm(e.to))}${e.label ? ` <span class="muted">(${esc(e.label)})</span>` : ''}`).join('; ')}</p>` : ''}` : '<p class="muted">Pick a box for detail.</p>';
      draw();
    });
    requestAnimationFrame(draw); REDRAW.add(draw);
  });
}

/* Policy corridor drawing: ceiling, policy, floor, market rate, beside inflation and the 10-year yield. Labels dodge each other. */
function corridorSVG(c, extra) {
  const r = x => (x && x.rate != null && !Number.isNaN(+x.rate)) ? +x.rate : null;
  const ce = r(c.ceiling), po = r(c.policy) ?? extra.policy, fl = r(c.floor), mk = r(c.market_rate);
  const vals = [ce, po, fl, mk, extra.cpi, extra.tlo, extra.thi, extra.y10, extra.policyNow].filter(v => v != null);
  if (po == null || !vals.length) return '';
  const vmin = Math.min(...vals), vmax = Math.max(...vals);
  const pad = Math.max(.4, (vmax - vmin) * .12);
  let lo = vmin - pad, hi = vmax + pad;
  if (vmin >= 0 && lo < 0) lo = 0;
  const W = 640, H = 340, m = { t: 22, b: 36 };
  const y = v => m.t + (hi - v) / (hi - lo) * (H - m.t - m.b);
  const cut = t => t;
  const dodge = (labs, gap = 15) => { labs.sort((a, b) => a.y - b.y); for (let i = 1; i < labs.length; i++) if (labs[i].y - labs[i - 1].y < gap) labs[i].y = labs[i - 1].y + gap; const over = labs.length ? labs[labs.length - 1].y - (H - m.b) : 0; if (over > 0) labs.forEach(l => { l.y -= over; }); return labs; };
  const label = (x, l) => `${Math.abs(l.y - l.y0) > 2 ? `<line x1="${x - 6}" x2="${x - 1}" y1="${l.y0}" y2="${l.y - 4}" class="lead"/>` : ''}<text x="${x}" y="${l.y}" class="ctx${l.b ? ' b' : ''}">${esc(l.t)}<title>${esc(l.full || l.t)}</title></text>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" class="corr" role="img" aria-label="Policy rate corridor">`;
  s += d3.ticks(lo, hi, 6).map(t => `<line x1="40" x2="${W - 10}" y1="${y(t)}" y2="${y(t)}" class="gridl"/><text x="34" y="${y(t) + 4}" text-anchor="end" class="axt">${t}%</text>`).join('');
  if (lo < 0 && hi > 0) s += `<line x1="40" x2="${W - 10}" y1="${y(0)}" y2="${y(0)}" class="zero"/>`;
  const A = 60, B = 175, LX = 184;
  const L1 = [];
  if (ce != null && fl != null) s += `<rect x="${A}" width="${B - A}" y="${y(ce)}" height="${Math.max(2, y(fl) - y(ce))}" class="cband"/>`;
  if (ce != null) { s += `<line x1="${A}" x2="${B}" y1="${y(ce)}" y2="${y(ce)}" class="cline"/>`; L1.push({ y0: y(ce), y: y(ce) + 4, t: `${cut((c.ceiling && c.ceiling.name) || 'Ceiling')} ${f2(ce)}%`, full: c.ceiling && c.ceiling.name }); }
  if (fl != null) { s += `<line x1="${A}" x2="${B}" y1="${y(fl)}" y2="${y(fl)}" class="cline"/>`; L1.push({ y0: y(fl), y: y(fl) + 4, t: `${cut((c.floor && c.floor.name) || 'Floor')} ${f2(fl)}%`, full: c.floor && c.floor.name }); }
  s += `<line x1="${A - 6}" x2="${B + 6}" y1="${y(po)}" y2="${y(po)}" class="cpol"/>`; L1.push({ y0: y(po), y: y(po) + 4, t: `${cut((c.policy && c.policy.name) || 'Policy rate')} ${f2(po)}%`, full: c.policy && c.policy.name, b: true });
  if (mk != null) { s += `<circle cx="${(A + B) / 2}" cy="${y(mk)}" r="5.5" class="cmk"/>`; L1.push({ y0: y(mk), y: y(mk) + 4, t: `${cut((c.market_rate && c.market_rate.name) || 'Market rate')} ${f2(mk)}%`, full: c.market_rate && c.market_rate.name }); }
  if (extra.policyNow != null && Math.abs(extra.policyNow - po) > .01) { s += `<line x1="${A - 6}" x2="${B + 6}" y1="${y(extra.policyNow)}" y2="${y(extra.policyNow)}" class="cnow"/>`; L1.push({ y0: y(extra.policyNow), y: y(extra.policyNow) + 4, t: `Latest policy rate ${f2(extra.policyNow)}%` }); }
  s += dodge(L1).map(l => label(LX, l)).join('');
  s += `<text x="${(A + B) / 2 + 40}" y="${H - 12}" text-anchor="middle" class="axt b">The corridor${c.as_of && c.as_of.length < 22 ? ' (' + esc(c.as_of) + ')' : ''}</text>`;
  const C = 468, L2 = [];
  if (extra.tlo != null && extra.thi != null) { s += `<rect x="${C - 22}" width="44" y="${y(extra.thi) - (extra.tlo === extra.thi ? 1.5 : 0)}" height="${Math.max(3, y(extra.tlo) - y(extra.thi))}" class="tband"/>`; L2.push({ y0: y((extra.tlo + extra.thi) / 2), y: y((extra.tlo + extra.thi) / 2) + 4, t: `Target ${extra.tlo === extra.thi ? f2(extra.tlo, 1) : f2(extra.tlo, 1) + '\u2013' + f2(extra.thi, 1)}%` }); }
  if (extra.cpi != null) { s += `<circle cx="${C}" cy="${y(extra.cpi)}" r="7" class="ccpi"/>`; L2.push({ y0: y(extra.cpi), y: y(extra.cpi) + 4, t: `Inflation ${f2(extra.cpi, 1)}%`, b: true }); }
  if (extra.y10 != null) { s += `<rect x="${C - 8}" width="16" y="${y(extra.y10) - 1.5}" height="3" class="ybar"/><circle cx="${C}" cy="${y(extra.y10)}" r="5" class="cy10"/>`; L2.push({ y0: y(extra.y10), y: y(extra.y10) + 4, t: `10-year yield ${f2(extra.y10)}%` }); }
  s += dodge(L2).map(l => label(C + 26, l)).join('');
  s += `<text x="${C + 40}" y="${H - 12}" text-anchor="middle" class="axt b">Inflation and yields${extra.cpiT ? ' (' + esc(tLab(extra.cpiT)) + ')' : ''}</text>`;
  if (extra.cpi != null) {
    const yA = y(po), yB = y(extra.cpi), xx = 392;
    s += `<line x1="${xx - 10}" x2="${xx}" y1="${yA}" y2="${yA}" class="rrg"/><line x1="${xx}" x2="${xx}" y1="${yA}" y2="${yB}" class="rr"/><line x1="${xx}" x2="${C - 8}" y1="${yB}" y2="${yB}" class="rrg"/>`;
    s += `<text x="${xx + 5}" y="${Math.abs(yA - yB) < 22 ? Math.max(yA, yB) + 22 : (yA + yB) / 2 + 4}" class="ctx rrt">real ${sgn(po - extra.cpi)}pp</text>`;
  }
  return `<div class="corrwrap">${s}</svg></div>`;
}
/* ---------- market page ---------- */
const CACHE = {};
const SECS = [['snap', 'Snapshot'], ['mem', 'Numbers to remember'], ['econ', 'Economy'], ['bs', 'Balance sheets'], ['mon', 'Monetary policy'], ['rule', 'How the central bank decides'], ['rates', 'Rate cycle and curve'], ['fx', 'Currency'],
  ['ext', 'External and fiscal'], ['imf', 'What the IMF says'], ['hist', 'History'], ['pol', 'Politics and links'], ['desk', 'Desk view'], ['ideas', 'Region-wide ideas'], ['chap', 'Chapters'], ['recall', 'Recall']];
const COL = { pol: '#b23a1f', cpi: '#3a6ea5', y10: '#b7862a', real: '#3c7a4a', reg: '#9a917f', fx: '#7a4f9a', neer: '#2f8f8f' };
const BISNOTE = { china: 'BIS series: one-year loan prime rate' };
const H3 = (t, sub) => `<h3>${esc(t)}</h3>${sub ? `<p class="sub">${esc(sub)}</p>` : ''}`;
const card = (inner, cls = '') => inner ? `<div class="card ${cls}">${inner}</div>` : '';
const has = a => Array.isArray(a) && a.length;
const yearOf = s => { const m = String(s || '').match(/(19|20)\d\d/); return m ? +m[0] : null; };
const monthOf = s => { const m = String(s || '').match(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\b/i); return m ? MON.findIndex(x => x.toLowerCase() === m[1].slice(0, 3).toLowerCase()) + 1 : 6; };
const toT = s => { const y = yearOf(s); return y ? `${y}-${String(monthOf(s)).padStart(2, '0')}` : null; };
function liveLatest(m, k) { const l = (m.live || {})[k]; return l ? l : null; }
function regMedLive(k, f = x => x.v) { return median(D.markets.map(m => { const l = (m.live || {})[k]; return l ? f(l) : null; })); }
function gloMedLive(k, f = x => x.v) { return median(D.global.map(g => { const l = (g.live || {})[k]; return l ? f(l) : null; })); }
const fxStrength = (l, inv) => l && l.y1 ? (inv ? l.v / l.y1 - 1 : l.y1 / l.v - 1) * 100 : null;
function targetBand(m) {
  const t = val(m, 'inflation_target'); if (t == null) return [null, null];
  const n = ((m.metrics.inflation_target || {}).note || '') + ' ' + ((((CACHE[m.slug] || {}).deep || {}).mon || {}).central_bank || {}).target;
  const r = String(n).match(/(\d+(?:\.\d+)?)\s*%?\s*(?:\u2013|-|to)\s*(\d+(?:\.\d+)?)\s*%/);
  if (r && +r[1] < +r[2] && +r[2] < 15) return [+r[1], +r[2]];
  const pm = String(n).match(/(?:\u00b1|plus or minus|either side)[^\d]*(\d+(?:\.\d+)?)/i) || String(n).match(/(\d+(?:\.\d+)?)\s*(?:percentage points?|pp)\s*(?:either side|band)/i);
  if (pm) return [t - +pm[1], t + +pm[1]];
  return [t, t];
}

function tile(label, v, unit, date, sub, sp, comp) {
  return `<div class="tile"><span class="tlab">${esc(label)}</span><b>${v}</b><span class="tu">${esc(unit)}</span>${sp || ''}
    <span class="td">${esc(date || '')}</span>${sub ? `<span class="ts">${sub}</span>` : ''}${comp ? `<span class="tc">${comp}</span>` : ''}</div>`;
}
const cmpLine = (v, r, g) => v == null ? '' : `${esc(D.short)} ${f2(r, 1)} \u00b7 all ${f2(g, 1)}`;

function snapTiles(m, S) {
  const L = m.live || {}, A = (S.annual || {});
  const lastA = (k, yr) => { const a = A[k] || []; const p = a.find(d => d[0] === yr) || a.filter(d => d[0] <= yr).pop(); return p || null; };
  const yr = new Date().getFullYear();
  const t = [];
  if (L.policy) {
    const ch = L.policy.y1 != null ? L.policy.v - L.policy.y1 : null;
    t.push(tile('Policy rate', f2(L.policy.v), '%', tLab(L.policy.t) + ' \u00b7 ' + (BISNOTE[m.slug] || 'BIS'), ch != null ? `${sgn(ch)}pp in a year${L.policy.last_move ? `; last move ${sgn(L.policy.last_move.d)}pp in ${esc(tLab(L.policy.last_move.t))}` : ''}` : '', spark(L.policy.h.map(d => d[1])), cmpLine(L.policy.v, regMedLive('policy'), gloMedLive('policy'))));
  } else if (val(m, 'policy_rate') != null) t.push(tile('Policy rate', f2(val(m, 'policy_rate')), '%', (m.metrics.policy_rate || {}).note || 'From the book', '', '', ''));
  if (L.cpi) t.push(tile('Inflation', f2(L.cpi.v, 1), '% y/y', tLab(L.cpi.t) + ' \u00b7 BIS', L.cpi.y1 != null ? `${sgn(L.cpi.v - L.cpi.y1, 1)}pp in a year` : '', spark((S.cpi || []).filter(d => d[0] >= '2018').map(d => d[1]), 110, 30, COL.cpi), cmpLine(L.cpi.v, regMedLive('cpi'), gloMedLive('cpi'))));
  else if (val(m, 'cpi_inflation') != null) t.push(tile('Inflation', f2(val(m, 'cpi_inflation'), 1), '%', (m.metrics.cpi_inflation || {}).note, '', '', ''));
  const pr = L.policy ? L.policy.v : val(m, 'policy_rate'), cp = L.cpi ? L.cpi.v : val(m, 'cpi_inflation');
  if (pr != null && cp != null) { const rr = pr - cp; t.push(tile('Real policy rate', sgn(rr), 'pp', 'Policy rate minus inflation', rr > 1.5 ? 'Restrictive: rates well above inflation' : rr < 0 ? 'Easy: rates below inflation' : 'Close to neutral territory', '', cmpLine(rr, regMedLive('policy', (l) => null) ?? median(D.markets.map(x => x.live && x.live.policy && x.live.cpi ? x.live.policy.v - x.live.cpi.v : null)), median(D.global.map(x => x.live && x.live.policy && x.live.cpi ? x.live.policy.v - x.live.cpi.v : null))))); }
  if (L.y10) t.push(tile('10-year yield', f2(L.y10.v), '%', tLab(L.y10.t) + ' \u00b7 OECD via FRED', L.y10.y1 != null ? `${sgn((L.y10.v - L.y10.y1) * 100, 0)}bp in a year` : '', spark((S.y10 || []).filter(d => d[0] >= '2018').map(d => d[1]), 110, 30, COL.y10), cmpLine(L.y10.v, regMedLive('y10'), gloMedLive('y10'))));
  else if (val(m, 'yield_10y') != null) t.push(tile('10-year yield', f2(val(m, 'yield_10y')), '%', (m.metrics.yield_10y || {}).note || 'From the book', '', '', ''));
  if (L.fx) { const st = fxStrength(L.fx, L.fx_inv); t.push(tile(L.fx_inv ? `US dollars per ${m.currency || 'unit'}` : `${m.currency || 'Local currency'} per US dollar`, f2(L.fx.v, L.fx.v > 100 ? 1 : L.fx.v > 10 ? 2 : 4), '', tLab(L.fx.t) + ' \u00b7 BIS', st != null ? `${st >= 0 ? 'Stronger' : 'Weaker'} by ${Math.abs(st).toFixed(1)}% against the dollar in a year` : '', spark((S.fx || []).filter(d => d[0] >= '2018').map(d => d[1]), 110, 30, COL.fx), '')); }
  if (L.neer && L.neer.y1) { const ch = (L.neer.v / L.neer.y1 - 1) * 100; t.push(tile('Trade-weighted currency', f2(L.neer.v, 1), 'index', tLab(L.neer.t) + ' \u00b7 BIS broad index, 2020 = 100', `${sgn(ch, 1)}% in a year (higher is stronger)`, spark((S.neer || []).filter(d => d[0] >= '2018').map(d => d[1]), 110, 30, COL.neer), '')); }
  const gr = lastA('gdp_growth', yr); if (gr) t.push(tile('Real GDP growth', f2(gr[1], 1), '%', `${gr[0]} \u00b7 IMF WEO`, '', spark((A.gdp_growth || []).filter(d => d[0] >= 2010 && d[0] <= yr + 1).map(d => d[1]), 110, 30, COL.real), cmpLine(gr[1], val(m, 'gdp_growth') != null ? REG.gdp_growth : null, GLO.gdp_growth)));
  const ca = lastA('current_account_gdp', yr); if (ca) t.push(tile('Current account', sgn(ca[1], 1), '% of GDP', `${ca[0]} \u00b7 IMF WEO`, ca[1] < 0 ? 'A deficit: borrows from abroad' : 'A surplus: lends to the world', spark((A.current_account_gdp || []).filter(d => d[0] >= 2010 && d[0] <= yr + 1).map(d => d[1])), cmpLine(ca[1], REG.current_account_gdp, GLO.current_account_gdp)));
  const fb = lastA('fiscal_balance_gdp', yr); if (fb) t.push(tile('Budget balance', sgn(fb[1], 1), '% of GDP', `${fb[0]} \u00b7 IMF WEO`, '', spark((A.fiscal_balance_gdp || []).filter(d => d[0] >= 2010 && d[0] <= yr + 1).map(d => d[1])), cmpLine(fb[1], REG.fiscal_balance_gdp, GLO.fiscal_balance_gdp)));
  const gd = lastA('gov_debt_gdp', yr); if (gd) t.push(tile('Government debt', f2(gd[1], 0), '% of GDP', `${gd[0]} \u00b7 IMF WEO`, '', spark((A.gov_debt_gdp || []).filter(d => d[0] >= 2010 && d[0] <= yr + 1).map(d => d[1])), cmpLine(gd[1], REG.gov_debt_gdp, GLO.gov_debt_gdp)));
  const rv = val(m, 'fx_reserves_usd_bn'); if (rv != null) t.push(tile('FX reserves', fmt(rv, 'US$bn'), 'US$bn', (m.metrics.fx_reserves_usd_bn || {}).note || 'From the book', '', '', cmpLine(rv, REG.fx_reserves_usd_bn, GLO.fx_reserves_usd_bn)));
  return `<div class="tiles">${t.join('')}</div><p class="cnote">Tiles show the latest monthly readings in the Bank for International Settlements (BIS) and OECD databases, and the IMF World Economic Outlook for annual figures (later years are IMF forecasts). The small line is the path since 2015 or 2018. The last line compares with the ${esc(D.short)} and all-market medians.</p>`;
}

function annualGrid(m, S) {
  const A = S.annual || {}; const yr = new Date().getFullYear();
  const K = [['gdp_growth', 'Real GDP growth', '%'], ['cpi_inflation', 'Inflation (annual average)', '%'], ['unemployment', 'Unemployment', '%'],
    ['current_account_gdp', 'Current account', '% GDP'], ['fiscal_balance_gdp', 'Budget balance', '% GDP'], ['gov_debt_gdp', 'Government debt', '% GDP']];
  const items = K.filter(([k]) => (A[k] || []).length > 3);
  if (!items.length) return '';
  return `<div class="smgrid">${items.map(([k, l]) => `<div class="sm"><h4>${esc(l)}</h4><div id="an-${k}"></div></div>`).join('')}</div>
    <p class="cnote">Red: ${esc(m.name)}. Grey dashed: ${esc(D.short)} median. Shaded: IMF forecasts from ${yr}. Source: IMF World Economic Outlook.</p>`;
}
function drawAnnual(m, S) {
  const A = S.annual || {}; const yr = new Date().getFullYear();
  ['gdp_growth', 'cpi_inflation', 'unemployment', 'current_account_gdp', 'fiscal_balance_gdp', 'gov_debt_gdp'].forEach(k => {
    const el = document.getElementById('an-' + k); if (!el) return;
    const own = (A[k] || []).filter(d => d[0] >= 2000);
    const reg = ((D.annMed || {}).reg || {})[k] || [];
    const cut = k === 'cpi_inflation' ? Math.max(...own.map(d => d[1])) > 60 : false;
    tsChart(el, { h: 170, unit: '%', dp: 1, zero: k !== 'gov_debt_gdp' && k !== 'unemployment', forecastFrom: yr, xdom: [2000, 2030],
      lines: [{ label: m.name, data: own, color: COL.pol, dp: 1 }, { label: D.short + ' median', data: cut ? [] : reg.filter(d => d[0] >= 2000), color: COL.reg, dash: true, dp: 1 }] });
  });
}

function kv(rows) { rows = rows.filter(r => r[1]); return rows.length ? `<dl class="kv">${rows.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>` : ''; }
function tbl(head, rows) { return rows.length ? `<div class="tablewrap"><table class="dt"><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i === 0 ? ' class="k"' : ''}>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''; }
const pill = (t, cls = '') => t ? `<span class="tag ${cls}">${esc(t)}</span>` : '';
function insightsBox(list, title = 'Insight and intuition') { return has(list) ? `<aside class="intu"><h4>${esc(title)}</h4><ul>${list.map(x => `<li>${esc(x)}</li>`).join('')}</ul></aside>` : ''; }
function keyNums(list) { return has(list) ? `<div class="knums">${list.map(k => `<div class="kn"><b>${esc(k.value)}</b><span>${esc(k.label)}</span>${k.date ? `<small>${esc(k.date)}</small>` : ''}${k.why ? `<p>${esc(k.why)}</p>` : ''}</div>`).join('')}</div>` : ''; }

function secSnap(m, X) {
  const e = X.deep.eco || {};
  const snap = [['Currency', m.currency], ['Quoted as', m.fx_pair], ['Exchange-rate regime', m.fx_regime], ['Central bank', m.central_bank], ['Policy framework', m.policy_regime], ['Credit rating', m.rating]];
  return `<p class="headline">${esc(e.headline || m.headline)}</p>
    ${snapTiles(m, X.series)}
    <div class="two">${card(H3('Big picture') + P(e.big_picture || m.business_model))}${card(H3('What to know first') + UL(e.insights || m.big_picture) + H3('Set-up at a glance') + kv(snap))}</div>
    ${card(H3('The numbers against the region and the world', 'Figures from the book with dates; gaps filled from IMF and BIS and labelled.') + cmpTable(m))}`;
}
function secEcon(m, X) {
  const e = X.deep.eco || {}, ec = e.economy || {};
  const comp = (ec.gdp_composition || []).filter(c => c.share_pct != null).map(c => ({ label: c.component, v: c.share_pct }));
  const sec = (ec.sectors || []).filter(c => c.share_pct != null).map(c => ({ label: c.sector, v: c.share_pct }));
  return `${card(H3('How the economy earns its living') + P(ec.growth_model || m.business_model))}
    ${flowchart(e.economy_flow, `How money moves through the ${m.name} economy`)}
    <div class="two">${comp.length ? card(H3('What GDP is made of') + hbars(comp)) : ''}${sec.length ? card(H3('Sectors that matter') + hbars(sec)) : ''}</div>
    <div class="two">${card(H3('Strengths') + UL(ec.strengths), 'good')}${card(H3('Weak points') + UL(ec.weaknesses), 'bad')}</div>
    ${card(H3('The economy since 2000 and the IMF outlook') + annualGrid(m, X.series))}`;
}
function secMon(m, X) {
  const o = X.deep.mon || {}, cb = o.central_bank || {}, c = o.corridor || {}, rf = o.reaction_function || {};
  const L = m.live || {}; const [tlo, thi] = targetBand(m);
  const extra = { policy: val(m, 'policy_rate'), policyNow: L.policy && !BISNOTE[m.slug] ? L.policy.v : null, cpi: L.cpi ? L.cpi.v : val(m, 'cpi_inflation'), cpiT: L.cpi ? L.cpi.t : null, y10: L.y10 ? L.y10.v : val(m, 'yield_10y'), tlo, thi };
  const W = { high: 100, medium: 62, low: 30 };
  const rfi = (rf.inputs || []).map(i => `<div class="rfi"><span class="rfl">${esc(i.factor)}</span><span class="rfb"><i style="width:${W[String(i.weight).toLowerCase()] || 50}%"></i></span><span class="rfw">${esc(i.weight)}</span><p>${esc(i.how)}</p></div>`).join('');
  return `${card(H3('The central bank') + kv([['Name', cb.name], ['Founded', cb.founded], ['Mandate', cb.mandate], ['Target', cb.target], ['Independence', cb.independence], ['Who decides', cb.decision_body], ['Meetings', cb.meetings], ['Operating target', cb.operating_target], ['Communication', cb.communication]]))}
    ${card(H3('The rate corridor', c.system && !/^(other|n\/?a|none)$/i.test(c.system) ? 'System: ' + c.system : '') + corridorSVG(c, extra) + `<p>${esc(c.explain || '')}</p><p class="cnote">Corridor rates from the book (${esc(((c.as_of || 'date in the book').split(/[;(]/)[0]).replace(/[\s.,]+$/, ''))}). Inflation and the 10-year yield are the latest BIS and OECD readings. The green line marks the real policy rate. ${extra.policyNow != null ? 'The dashed line is the latest BIS policy rate.' : ''}</p>`)}
      ${card(H3('How the central bank reacts') + `<p>${esc(rf.summary || '')}</p>` + (rfi ? `<div class="rf">${rfi}</div>` : '') +
        `<div class="two tight">${has(rf.hawkish_triggers) ? `<div><h4 class="hawk">Would hike if</h4>${UL(rf.hawkish_triggers)}</div>` : ''}${has(rf.dovish_triggers) ? `<div><h4 class="dove">Would cut if</h4>${UL(rf.dovish_triggers)}</div>` : ''}</div>`)}
    ${flowchart(o.transmission, 'How a policy decision reaches the economy and markets')}
    ${has(o.instruments) ? card(H3('The tool kit') + tbl(['Instrument', 'What it does', 'Tenor'], o.instruments.map(i => [esc(i.name), esc(i.what), esc(i.tenor)]))) : ''}
    ${has(o.framework_history) ? card(H3('How the framework evolved') + `<ol class="steps">${o.framework_history.map(f => `<li><span class="when">${esc(f.period)}</span><b>${esc(f.regime)}</b><p>${esc(f.detail)}</p></li>`).join('')}</ol>`) : ''}
    ${insightsBox(o.insights)}`;
}
function secRates(m, X) {
  const o = X.deep.mon || {}, ms = o.market_structure || {}, cv = o.curve || {}, pl = o.plumbing || {};
  const cyc = findCycles(X.series.policy);
  const cycRows = (o.rate_cycles || []).map(c => [esc(`${c.start}${c.end && c.end !== c.start ? '\u2013' + c.end : ''}`), pill(c.direction, c.direction === 'hike' ? 'bad' : c.direction === 'cut' ? 'good' : ''), c.from_rate != null || c.to_rate != null ? `${f2(c.from_rate)} \u2192 ${f2(c.to_rate)}%` : '', esc(c.why), esc(c.market_effect)]);
  const auto = cyc.slice(-8).reverse().map(c => [esc(`${tLab(c.a)} \u2013 ${tLab(c.b)}`), pill(c.dir, c.dir === 'hike' ? 'bad' : 'good'), `${f2(c.from)} \u2192 ${f2(c.to)}%`, `${sgn((c.to - c.from) * 100, 0)}bp in ${c.n} move${c.n > 1 ? 's' : ''}`]);
  return `${card(H3('Policy rate, inflation and the 10-year yield since 2000', 'Shaded bands are hiking (red) and cutting (green) cycles worked out from the monthly policy rate. Hover for values.') + '<div id="ch-policy"></div>')}
    <div class="two">${auto.length ? card(H3('Cycles in the data') + tbl(['When', 'Direction', 'Policy rate', 'Size'], auto)) : ''}${card(H3('Rates market in brief') + P(o.rates_story))}</div>
    ${cycRows.length ? card(H3('The cycles the book explains') + tbl(['Period', 'Direction', 'Rate', 'Why', 'What markets did'], cycRows)) : ''}
    <div class="two">${has(cv.points) ? card(H3('The government bond curve', cv.as_of ? 'As of ' + cv.as_of : '') + '<div id="ch-curve"></div>' + `<p>${esc(cv.shape_explained || '')}</p>` + (has(cv.drivers) ? '<h4>What sets each part</h4>' + UL(cv.drivers) : '')) : ''}
      ${card(H3('Market structure') + `<p>${esc(ms.summary || '')}</p>` + kv([['Bonds outstanding', ms.bonds_outstanding], ['Foreign holding', ms.foreign_holding]]) + (has(ms.participants) ? '<h4>Who holds and trades</h4>' + tbl(['Who', 'Role'], ms.participants.map(p => [esc(p.who), esc(p.role)])) : ''))}</div>
    ${has(ms.instruments) ? card(H3('Instruments a desk uses') + tbl(['Instrument', 'Role', 'Liquidity'], ms.instruments.map(i => [esc(i.name), esc(i.role), pill(i.liquidity, /deep|high/i.test(i.liquidity) ? 'good' : /thin|low|poor/i.test(i.liquidity) ? 'bad' : '')]))) : ''}
    ${pl.summary || has(pl.points) ? card(H3('Money-market plumbing') + `<p>${esc(pl.summary || '')}</p>` + UL(pl.points)) : ''}
    ${keyNums(o.key_numbers)}`;
}
function drawRates(m, X) {
  const S = X.series; const cyc = findCycles(S.policy);
  const pol = S.policy || [], cpi = S.cpi || [];
  const real = pol.length && cpi.length ? (() => { const c = Object.fromEntries(cpi); return pol.filter(d => c[d[0]] != null).map(d => [d[0], +(d[1] - c[d[0]]).toFixed(2)]); })() : [];
  const ev = ((X.deep.mon || {}).rate_cycles || []).map(c => ({ t: toT(c.start), label: `${c.direction === 'hike' ? 'Hiking' : c.direction === 'cut' ? 'Cutting' : 'Cycle'} from ${c.start}: ${c.why}` })).filter(e => e.t && e.t >= '2000');
  const capped = cpi.some(d => d[1] > 40);
  tsChart('#ch-policy', { h: 300, unit: '%', shade: cyc, events: ev.slice(-8), aria: 'Policy rate history',
    empty: 'The BIS database has no policy-rate series for this market. The book\u2019s cycle table below gives the history.',
    lines: [{ label: BISNOTE[m.slug] ? 'Loan prime rate, 1 year (BIS)' : `Policy rate (${S.policy_src || 'BIS'})`, data: pol, color: COL.pol, w: 2.4 }, { label: `Inflation, y/y (${S.cpi_src || 'BIS'})`, data: capped ? cpi.filter(d => d[0] >= '2004') : cpi, color: COL.cpi, w: 1.4 }, { label: '10-year yield (OECD)', data: S.y10 || [], color: COL.y10, w: 1.4 }, { label: 'Real policy rate', data: real, color: COL.real, dash: true, w: 1.2 }] });
  const cv = (X.deep.mon || {}).curve || {};
  const pts = (cv.points || []).filter(p => p.years != null && p.yield_pct != null).sort((a, b) => a.years - b.years);
  const el = $('#ch-curve');
  if (el && pts.length) {
    const draw = () => {
      if (!document.body.contains(el)) { REDRAW.delete(draw); return; }
      const W = Math.max(280, el.clientWidth), H = 220, mg = { l: 40, r: 16, t: 16, b: 30 };
      const x = d3.scaleLinear().domain([0, Math.max(10, d3.max(pts, p => p.years))]).range([mg.l, W - mg.r]);
      const [a, b] = d3.extent(pts, p => p.yield_pct); const pad = Math.max(.3, (b - a) * .25);
      const y = d3.scaleLinear().domain([a - pad, b + pad]).nice().range([H - mg.b, mg.t]);
      el.innerHTML = '';
      const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('width', '100%');
      svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - mg.b})`).call(d3.axisBottom(x).ticks(6).tickFormat(d => d + 'y'));
      svg.append('g').attr('class', 'axis').attr('transform', `translate(${mg.l},0)`).call(d3.axisLeft(y).ticks(5).tickFormat(d => d + '%'));
      svg.append('path').datum(pts).attr('fill', 'none').attr('stroke', COL.pol).attr('stroke-width', 2.4).attr('d', d3.line().x(p => x(p.years)).y(p => y(p.yield_pct)).curve(d3.curveMonotoneX));
      svg.selectAll(null).data(pts).join('circle').attr('r', 4).attr('cx', p => x(p.years)).attr('cy', p => y(p.yield_pct)).attr('fill', COL.pol);
      svg.selectAll(null).data(pts).join('text').attr('x', p => x(p.years)).attr('y', p => y(p.yield_pct) - 9).attr('text-anchor', 'middle').attr('class', 'ctx').text(p => `${p.tenor} ${f2(p.yield_pct)}%`);
      const L = m.live || {}; if (L.policy) { svg.append('line').attr('x1', mg.l).attr('x2', W - mg.r).attr('y1', y(L.policy.v)).attr('y2', y(L.policy.v)).attr('class', 'cnow'); svg.append('text').attr('x', W - mg.r).attr('y', y(L.policy.v) - 4).attr('text-anchor', 'end').attr('class', 'ctx').text(`Policy rate ${f2(L.policy.v)}%`); }
    };
    draw(); REDRAW.add(draw);
  }
}
function secFx(m, X) {
  const o = X.deep.fx || {}, f = o.fx || {};
  const ir = (f.intervention_tools || []).map(t => [esc(t.tool), esc(t.how)]);
  return `<div class="two">${card(H3('The currency in brief') + P(o.fx_story || m.currency_story))}${card(H3('Regime and set-up') + kv([['Pair', f.pair || m.fx_pair], ['Regime', f.regime || m.fx_regime], ['How it works', f.regime_detail], ['Spot in the book', f.spot != null ? `${f.spot}${f.spot_date ? ' (' + f.spot_date + ')' : ''}` : ''], ['Reserves', f.reserves_usd_bn != null ? `US$${fmt(f.reserves_usd_bn, 'US$bn')}bn${f.reserves_date ? ' (' + f.reserves_date + ')' : ''}` : ''], ['Are reserves enough', f.reserves_adequacy], ['Onshore and offshore', f.onshore_offshore], ['Carry', f.carry], ['Positioning and flows', f.positioning_flows]]))}</div>
    ${card(H3('The exchange rate since 2000', 'Monthly averages. Numbered pins are the episodes the book describes.') + '<div id="ch-fx"></div><div id="ch-neer"></div>')}
    ${flowchart(o.fx_drivers, `What moves the ${m.currency || 'currency'}`)}
    ${ir.length ? card(H3('How the authorities lean on the currency') + tbl(['Tool', 'How it works'], ir)) : ''}
    ${has(o.fx_regime_history) ? card(H3('Regimes over time') + `<ol class="steps">${o.fx_regime_history.map(r => `<li><span class="when">${esc(r.period)}</span><b>${esc(r.regime)}</b><p>${esc(r.detail)}</p></li>`).join('')}</ol>`) : ''}
    ${has(o.fx_episodes) ? card(H3('Episodes that shaped the currency') + `<div class="eps">${o.fx_episodes.map((e, i) => `<div class="ep"><span class="epn">${i + 1}</span><b>${esc(e.date)}</b><p class="mv">${esc(e.move)}</p><p><span class="lab2">Cause</span> ${esc(e.cause)}</p>${e.lesson ? `<p><span class="lab2">Lesson</span> ${esc(e.lesson)}</p>` : ''}</div>`).join('')}</div>`) : ''}
    ${X.gold ? goldBox(m, X) : ''}
    ${insightsBox(o.insights)}`;
}
function drawFx(m, X) {
  const S = X.series, o = X.deep.fx || {};
  const ev = (o.fx_episodes || []).map(e => ({ t: toT(e.date), label: e.move })).filter(e => e.t && e.t >= '2000');
  const lab = S.fx_inverted ? `US dollars per ${m.currency || 'unit'}` : `${m.currency || 'Local currency'} per US dollar`;
  tsChart('#ch-fx', { h: 260, unit: '', aria: 'Exchange rate history', events: ev, empty: 'The BIS database has no exchange-rate series against the US dollar for this market.',
    lines: [{ label: S.fx_label || (lab + (S.fx_inverted ? ' (up = stronger)' : ' (up = weaker)')), data: S.fx || [], color: COL.fx, dp: S.fx_label ? 1 : 3 }] });
  tsChart('#ch-neer', { h: 180, unit: '', aria: 'Trade-weighted index', empty: 'The BIS publishes no trade-weighted (effective) exchange-rate index for this market, so only the rate against the US dollar is shown above. The currency regime and episodes below explain what drives it.',
    lines: [{ label: `Trade-weighted index, ${S.neer_src ? S.neer_src + ', rebased' : 'BIS broad'}, 2020 = 100 (up = stronger)`, data: S.neer || [], color: COL.neer, dp: 1 }] });
  if (X.gold) drawGold(X);
}
function secExt(m, X) {
  const o = X.deep.fx || {}, e = o.external || {}, f = o.fiscal || {};
  const bop = (e.bop || []).filter(b => b.pct_gdp != null).map(b => ({ label: b.item, v: b.pct_gdp, note: b.note }));
  const ex = (e.exports || []).filter(b => b.share_pct != null).map(b => ({ label: b.item, v: b.share_pct }));
  const pa = (e.partners || []).filter(b => b.share_pct != null).map(b => ({ label: b.name, v: b.share_pct }));
  const paNo = (e.partners || []).filter(b => b.share_pct == null).map(b => b.name);
  return `${card(H3('Living with the rest of the world') + `<p>${esc(e.summary || '')}</p>`)}
    <div class="two">${bop.length ? card(H3('Balance of payments, % of GDP', 'Bars to the left are outflows or deficits.') + hbars(bop)) : ''}
      ${ex.length || pa.length || paNo.length ? card((ex.length ? H3('What it sells, % of exports') + hbars(ex) : '') + (pa.length ? H3('Who it sells to, % of exports') + hbars(pa) : '') + (paNo.length ? `<h4>Main partners</h4><p>${paNo.map(x => pill(x)).join(' ')}</p>` : '')) : ''}</div>
    <div class="two">${has(e.financing) ? card(H3('How the gap is financed') + UL(e.financing)) : ''}${has(e.vulnerabilities) ? card(H3('External weak points') + UL(e.vulnerabilities), 'bad') : ''}</div>
    ${card(H3('Public finances') + `<p>${esc(f.summary || '')}</p>` + kv([['Fiscal rules', f.rules], ['Issuance', f.issuance]]) +
      (has(f.debt_structure) ? '<h4>Debt structure</h4>' + tbl(['Item', 'Figure', 'Note'], f.debt_structure.map(d => [esc(d.item), esc(d.value), esc(d.note)])) : '') +
      (has(f.ratings) ? '<h4>Credit ratings</h4>' + tbl(['Agency', 'Rating', 'Outlook', 'Date'], f.ratings.map(r => [esc(r.agency), `<b>${esc(r.rating)}</b>`, esc(r.outlook), esc(r.date)])) : '') +
      (has(f.risks) ? '<h4>Fiscal risks</h4>' + UL(f.risks) : ''))}
    ${keyNums(o.key_numbers)}`;
}
function secHist(m, X) {
  const e = X.deep.eco || {};
  const tl = (e.timeline || []).slice().sort((a, b) => (yearOf(a.year) || 9999) - (yearOf(b.year) || 9999));
  const kinds = [...new Set(tl.map(t => String(t.kind || 'other').toLowerCase()))];
  const crises = (e.crises || []).map(c => `<div class="crisis"><h4>${esc(c.name)}</h4><span class="when">${esc(c.period)}</span>
      <div class="cflow"><div><span class="lab2">What happened</span><p>${esc(c.what_happened)}</p></div><div><span class="lab2">Policy response</span><p>${esc(c.policy_response)}</p></div><div><span class="lab2">Market moves</span><p>${esc(c.market_moves)}</p></div></div>
      ${c.lesson ? `<p class="lesson"><b>Lesson.</b> ${esc(c.lesson)}</p>` : ''}</div>`).join('');
  const old = (m.history || []).map(h => `<li><span class="when">${esc(h.when)}</span><p>${esc(h.event)}</p>${h.lesson ? `<p class="lesson"><b>Lesson.</b> ${esc(h.lesson)}</p>` : ''}</li>`).join('');
  return `${tl.length ? card(H3('Timeline', 'Filter by type. Each entry says what it did to markets.') + `<div class="chips kf">${['all', ...kinds].map((k, i) => `<button data-kind="${esc(k)}" aria-pressed="${i ? 'false' : 'true'}">${esc(k === 'all' ? 'Everything' : k)}</button>`).join('')}</div>
      <ol class="vtl">${tl.map(t => `<li data-kind="${esc(String(t.kind || 'other').toLowerCase())}"><span class="yr">${esc(t.year)}</span><span class="kd k-${esc(String(t.kind || 'other').toLowerCase().replace(/[^a-z]/g, ''))}"></span><div><p><b>${esc(t.event)}</b></p>${t.market_impact ? `<p class="mi">${esc(t.market_impact)}</p>` : ''}</div></li>`).join('')}</ol>`) : ''}
    ${crises ? card(H3('Crises and what they taught') + `<div class="crises">${crises}</div>`) : ''}
    ${old ? card(H3('Episodes the book returns to') + `<ol class="steps">${old}</ol>`) : ''}`;
}
function secPol(m, X) {
  const e = X.deep.eco || {}, p = e.politics || {};
  return `<div class="two">${card(H3('How politics works here') + `<p>${esc(p.system || '')}</p>` + (has(p.actors) ? tbl(['Who', 'Role', 'Stance'], p.actors.map(a => [esc(a.who), esc(a.role), esc(a.stance)])) : ''))}
    ${card((has(p.upcoming) ? H3('Dates ahead') + `<ol class="steps">${p.upcoming.map(u => `<li><span class="when">${esc(u.date)}</span><b>${esc(u.event)}</b><p>${esc(u.why)}</p></li>`).join('')}</ol>` : '') + (has(p.risks) ? H3('Political risks for markets') + UL(p.risks) : ''))}</div>
    ${has(e.cross_market) ? card(H3('How its markets move together', 'Links between rates, currency, credit, equities and commodities.') + tbl(['Link', 'Relationship', 'Why'], e.cross_market.map(c => [esc(c.pair), esc(c.relationship), esc(c.why)]))) : ''}
    ${has(m.drivers) ? card(H3('What moves prices') + tbl(['Driver', 'How it shows up'], m.drivers.map(d => [esc(d.driver), esc(d.effect)]))) : ''}`;
}
function secDesk(m, X) {
  const e = X.deep.eco || {};
  const pb = (e.playbook || []).map(p => `<div class="play"><h4>${esc(p.name)}</h4><p>${esc(p.setup)}</p><p><span class="lab2">Expression</span> ${esc(p.expression)}</p><div class="wf"><p class="w"><b>Works when</b> ${esc(p.works_when)}</p><p class="f"><b>Fails when</b> ${esc(p.fails_when)}</p></div></div>`).join('');
  const sc = (e.scenarios || []).map(s => `<div class="scen ${/base/i.test(s.likelihood) ? 'base' : /low|tail|risk/i.test(s.likelihood) ? 'tail' : ''}"><span class="tag">${esc(s.likelihood)}</span><h4>${esc(s.name)}</h4><p>${esc(s.what)}</p><p><span class="lab2">Rates</span> ${esc(s.rates)}</p><p><span class="lab2">Currency</span> ${esc(s.fx)}</p></div>`).join('');
  const trades = (m.trades || []).map(t => `<div class="play"><h4>${esc(t.idea)}</h4><p>${esc(t.why)}</p><div class="wf"><p class="f"><b>What could go wrong</b> ${esc(t.risk)}</p></div></div>`).join('');
  return `${pb ? card(H3('The playbook', 'How a desk expresses views here: the set-up, the instrument and when it works or fails.') + `<div class="plays">${pb}</div>`) : ''}
    ${sc ? card(H3('Scenarios') + `<div class="scens">${sc}</div>`) : ''}
    ${has(e.watch) ? card(H3('The watch list') + tbl(['Indicator', 'Why it matters', 'When'], e.watch.map(w => [esc(w.indicator), esc(w.why), esc(w.when)]))) : ''}
    <div class="two">${card(H3('What makes it different') + UL(m.distinctive))}${card(H3('Risks') + UL(m.risks), 'bad')}</div>
    ${trades ? card(H3('Trade illustrations in the book') + `<div class="plays">${trades}</div>`) : ''}
    <p class="notefoot">Trade ideas are the book\u2019s illustrations of how a desk thinks at the time of writing. They are not recommendations.</p>`;
}
function secChap(m, X) {
  const other = (D.others || {})[m.name] || [];
  const cards = (X.cards || []).map(c => `<article class="chcard"><span class="chn">${c.ci != null ? 'Chapter ' + esc(c.ci) : ''}</span><h4>${esc(c.title)}</h4>
      ${c.q ? `<p class="q">${esc(c.q)}</p>` : ''}${has(c.covers) ? `<p class="cov">${c.covers.map(x => pill(x)).join(' ')}</p>` : ''}
      ${has(c.points) ? `<details><summary>Key points</summary>${UL(c.points)}</details>` : ''}<div class="acts">${acts(c)}</div></article>`).join('');
  return `${has(m.read_more) ? card(H3('Start with these chapters') + chapterRows(m.read_more)) : ''}
    ${card(H3(`Every chapter on ${m.name}`, 'Each card links to the chapter primer and slides, both with clickable contents, and to the audio for that chapter.') + `<div class="chcards">${cards}</div>`)}
    ${other.length ? card(H3(`${m.name} in the other Bibles`) + `<ul>${other.map(o => `<li><a href="${esc(safeUrl(o.url))}">${esc(o.book)}</a></li>`).join('')}</ul>`) : ''}`;
}
function secRecall(m, X) {
  const r = (X.deep.eco || {}).recall || [];
  return r.length ? card(H3('Test yourself', 'Click a card to reveal the answer.') + `<div class="recall">${r.map(x => `<button class="rc" aria-expanded="false"><span class="rq">${esc(x.q)}</span><span class="ra">${esc(x.a)}</span></button>`).join('')}</div>`) : '<p class="empty">No recall cards for this market yet.</p>';
}

async function loadMarket(slug) {
  if (CACHE[slug]) return CACHE[slug];
  const r = await fetch(`m/${encodeURIComponent(slug)}.json?v=${D.v}`);
  if (!r.ok) throw new Error('load');
  return (CACHE[slug] = await r.json());
}
async function openMarket(slug) {
  if (!Object.hasOwn(bySlug, slug)) return;
  const m = bySlug[slug];
  showView('market', true);
  const box = $('#v-market');
  box.innerHTML = `<div class="loading">Loading ${esc(m.name)}</div>`;
  try { history.replaceState(null, '', '#m-' + slug); } catch (e) { /* file: */ }
  let X;
  try { X = await loadMarket(slug); } catch (e) { box.innerHTML = '<p class="empty">This market page could not load. Check the connection and try again.</p>'; return; }
  X.deep = X.deep || {}; X.series = X.series || {};
  const fns = { ideas: secIdeas, mem: secMem, bs: secBS, rule: secRule, imf: secIMF, snap: secSnap, econ: secEcon, mon: secMon, rates: secRates, fx: secFx, ext: secExt, hist: secHist, pol: secPol, desk: secDesk, chap: secChap, recall: secRecall };
  const opts = D.markets.map(x => `<option value="${esc(x.slug)}"${x.slug === slug ? ' selected' : ''}>${esc(x.name)}</option>`).join('');
  box.innerHTML = `<div class="mhead"><div><p class="eyebrow">${esc(m.vol)} \u00b7 ${esc(D.short)}</p><h2>${esc(m.name)}</h2>${flags(m)}</div>
      <label class="msel">Switch market <select id="mSwitch">${opts}</select></label></div>
    <div class="mlayout"><nav class="snav" aria-label="Sections">${SECS.map(([k, t], i) => `<a href="#s-${k}" data-s="${k}"${i ? '' : ' aria-current="true"'}>${esc(t)}</a>`).join('')}</nav>
    <div class="mbody">${SECS.map(([k, t]) => `<section class="msec" id="s-${k}"><h2 class="sech">${esc(t)}</h2>${preSection(k, m, X)}${fns[k](m, X)}${postSection(k, m, X)}</section>`).join('')}</div></div>`;
  $('#mSwitch').onchange = e => openMarket(e.target.value);
  box.querySelectorAll('.snav a').forEach(a => a.onclick = ev => { ev.preventDefault(); const t = document.getElementById('s-' + a.dataset.s); if (t) window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - 70, behavior: 'smooth' }); });
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) box.querySelectorAll('.snav a').forEach(a => a.toggleAttribute('aria-current', a.dataset.s === en.target.id.slice(2))); }), { rootMargin: '-20% 0px -70% 0px' });
  box.querySelectorAll('.msec').forEach(s => io.observe(s));
  box.querySelectorAll('.kf button').forEach(b => b.onclick = () => { box.querySelectorAll('.kf button').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); box.querySelectorAll('.vtl li').forEach(li => { li.hidden = b.dataset.kind !== 'all' && li.dataset.kind !== b.dataset.kind; }); });
  box.querySelectorAll('.rc').forEach(b => b.onclick = () => b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') === 'true' ? 'false' : 'true'));
  drawRates(m, X); drawFx(m, X); drawAnnual(m, X); wireFlows(box); drawV3(m, X, box); drawV4(m, X, box);
  window.scrollTo(0, 0);
}
/* ---------- scatter ---------- */
const INS = {
  'current_account_gdp|policy_rate': 'Deficit countries usually need higher rates to attract the capital that funds them. Markets far above the line pay more than their external position alone would suggest, often for inflation or credibility reasons.',
  'cpi_inflation|policy_rate': 'Points above the diagonal have positive real policy rates: the central bank is holding rates above inflation. Points below are running easy money.',
  'gov_debt_gdp|yield_10y': 'Debt alone does not set yields: Japan carries very high debt at low yields because its savers fund the state at home. Look for markets where high debt and high yields come together; that is where fiscal news moves the curve.',
  'current_account_gdp|fiscal_balance_gdp': 'The twin-deficit map. Markets in the lower-left run both a budget and a current-account deficit and depend most on foreign money.',
  'gdp_per_capita_usd|cds_5y_bp': 'Richer economies usually carry lower sovereign risk premia. Outliers tell you where politics or the external balance outweigh income.',
};
function drawScatter() {
  const kx = $('#px').value, ky = $('#py').value;
  const svg = d3.select('#scatter'); const W = 900, H = 460, m = { l: 56, r: 20, t: 16, b: 46 };
  svg.attr('viewBox', `0 0 ${W} ${H}`); svg.selectAll('*').remove();
  const pts = D.markets.map(x => ({ x: val(x, kx), y: val(x, ky), mk: x })).filter(p => p.x != null && p.y != null);
  const gpts = D.global.filter(g => !bySlug[g.slug] || g.book !== D.book).map(g => ({ x: g.m[kx], y: g.m[ky], g })).filter(p => p.x != null && p.y != null && !D.markets.some(mm => mm.name === p.g.name));
  const all = pts.concat(gpts);
  if (!all.length) { svg.append('text').attr('x', 20).attr('y', 40).attr('class', 'axlab').text('The book gives too few figures for this pair.'); $('#pinsight').innerHTML = ''; return; }
  const ext = a => { let [lo, hi] = d3.extent(a); if (lo === hi) { lo -= 1; hi += 1; } const p = (hi - lo) * 0.08; return [lo - p, hi + p]; };
  const x = d3.scaleLinear().domain(ext(all.map(p => p.x))).range([m.l, W - m.r]);
  const y = d3.scaleLinear().domain(ext(all.map(p => p.y))).range([H - m.b, m.t]);
  svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(8));
  svg.append('g').attr('class', 'axis').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(7));
  svg.append('text').attr('class', 'axlab').attr('x', W - m.r).attr('y', H - 8).attr('text-anchor', 'end').text(`${M[kx][0]} (${M[kx][1] || 'level'})`);
  svg.append('text').attr('class', 'axlab').attr('x', 12).attr('y', 12).text(`${M[ky][0]} (${M[ky][1] || 'level'})`);
  const rx = REG[kx], ry = REG[ky];
  if (rx != null) svg.append('line').attr('class', 'medline').attr('x1', x(rx)).attr('x2', x(rx)).attr('y1', m.t).attr('y2', H - m.b);
  if (ry != null) svg.append('line').attr('class', 'medline').attr('x1', m.l).attr('x2', W - m.r).attr('y1', y(ry)).attr('y2', y(ry));
  if (kx === 'cpi_inflation' && ky === 'policy_rate') { const [a, b] = x.domain(); svg.append('line').attr('class', 'medline').style('stroke', 'var(--primary)').attr('x1', x(a)).attr('y1', y(a)).attr('x2', x(b)).attr('y2', y(b)); }
  const show = $('#pglob').checked;
  if (show) svg.selectAll('circle.gp').data(gpts).join('circle').attr('class', 'pt gp').attr('r', 4.5).attr('cx', p => x(p.x)).attr('cy', p => y(p.y)).attr('fill', '#9a917f').attr('opacity', .55)
    .append('title').text(p => `${p.g.name} (${p.g.short})`);
  if (show) svg.selectAll('text.gl').data(gpts).join('text').attr('x', p => x(p.x) + 6).attr('y', p => y(p.y) + 3).attr('font-size', 9.5).attr('fill', 'var(--muted)').text(p => p.g.name);
  const tipEl = $('#tip2');
  svg.selectAll('circle.mp').data(pts).join('circle').attr('class', 'pt mp').attr('r', 7).attr('cx', p => x(p.x)).attr('cy', p => y(p.y)).attr('fill', 'var(--primary)')
    .attr('tabindex', 0).attr('role', 'button').attr('aria-label', p => p.mk.name)
    .on('click', (e, p) => openMarket(p.mk.slug)).on('keydown', (e, p) => { if (e.key === 'Enter') openMarket(p.mk.slug); })
    .on('mousemove', (e, p) => { const r = $('.scatterwrap').getBoundingClientRect(); tipEl.innerHTML = `<b>${esc(p.mk.name)}</b><br>${esc(M[kx][0])}: ${fmt(p.x, M[kx][1])}<br>${esc(M[ky][0])}: ${fmt(p.y, M[ky][1])}`; tipEl.hidden = false; tipEl.style.left = Math.min(e.clientX - r.left + 12, r.width - 190) + 'px'; tipEl.style.top = (e.clientY - r.top + 12) + 'px'; })
    .on('mouseleave', () => { tipEl.hidden = true; });
  svg.selectAll('text.ml').data(pts).join('text').attr('x', p => x(p.x) + 9).attr('y', p => y(p.y) + 4).attr('font-size', 12).attr('font-weight', 600).attr('fill', 'var(--text)').text(p => p.mk.name);
  const ins = INS[kx + '|' + ky] || INS[ky + '|' + kx];
  const miss = D.markets.filter(mm => val(mm, kx) == null || val(mm, ky) == null).map(mm => mm.name);
  $('#plegend').innerHTML = `<span><i style="background:var(--primary);border-radius:50%"></i>${esc(D.short)} markets</span>${show ? `<span><i style="background:#9a917f;border-radius:50%"></i>Markets in the other Bibles</span>` : ''}<span><i style="background:none;border-top:2px dashed var(--muted);height:0"></i>${esc(D.short)} medians</span>`;
  $('#pinsight').innerHTML = `<h3>How to read this pair</h3><p>${esc(ins || `${M[kx][0]}: ${M[kx][2]} ${M[ky][0]}: ${M[ky][2]} The dashed lines split the chart at the ${D.short} medians, so each quarter groups markets with a similar mix.`)}</p>${miss.length ? `<p class="notefoot">Not shown, because no figure is available: ${esc(miss.join(', '))}.</p>` : ''}`;
}

/* ---------- table ---------- */
let tsort = ['gdp_usd_bn', -1];
function renderTable() {
  const q = ($('#q').value || '').toLowerCase();
  const rows = D.markets.filter(m => !q || (m.name + ' ' + (m.currency || '') + ' ' + (m.fx_regime || '')).toLowerCase().includes(q));
  const [k, dir] = tsort;
  rows.sort((a, b) => k === 'name' ? dir * a.name.localeCompare(b.name) : ((val(b, k) ?? -1e15) - (val(a, k) ?? -1e15)) * -dir);
  const th = [['name', 'Market']].concat(TK.map(t => [t, M[t][0] + (M[t][1] ? ` (${M[t][1]})` : '')]));
  const head = `<thead><tr>${th.map(([t, l]) => `<th data-k="${t}" class="${t === 'name' ? '' : 'n'}" aria-sort="${t === k ? (dir > 0 ? 'ascending' : 'descending') : 'none'}">${esc(l)}${t === k ? (dir > 0 ? ' \u25b2' : ' \u25bc') : ''}</th>`).join('')}</tr></thead>`;
  const body = rows.map(m => `<tr data-open="${esc(m.slug)}" tabindex="0"><td>${esc(m.name)}</td>${TK.map(t => `<td class="n">${fmt(val(m, t), M[t][1])}</td>`).join('')}</tr>`).join('');
  const med = `<tr class="medrow"><td>${esc(D.short)} median</td>${TK.map(t => `<td class="n">${fmt(REG[t], M[t][1])}</td>`).join('')}</tr><tr class="medrow"><td>All ${D.nGlobal} markets</td>${TK.map(t => `<td class="n">${fmt(GLO[t], M[t][1])}</td>`).join('')}</tr>`;
  $('#allTable').innerHTML = head + `<tbody>${body}${med}</tbody>`;
  $('#allTable').querySelectorAll('th').forEach(h => h.onclick = () => { const t = h.dataset.k; tsort = [t, tsort[0] === t ? -tsort[1] : (t === 'name' ? 1 : -1)]; renderTable(); });
}

/* ---------- chapters ---------- */
function renderChapters() {
  const q = ($('#cq').value || '').toLowerCase();
  const vols = [];
  D.chapters.forEach((c, i) => {
    if (q && !(c.title + ' ' + c.volname).toLowerCase().includes(q)) return;
    let v = vols.find(x => x.vol === c.vol); if (!v) vols.push(v = { vol: c.vol, name: c.volname, list: [] });
    v.list.push(c);
  });
  $('#chList').innerHTML = vols.map(v => `<section class="vol"><h3>${esc(v.name)}<small>${esc(v.vol)} \u00b7 ${v.list.length} chapters</small></h3><ol class="chl">${v.list.map(c => `<li><span class="n">${c.ci != null ? c.ci : ''}</span><span>${esc(c.title)}</span><span class="acts">${acts(c)}</span></li>`).join('')}</ol></section>`).join('') || '<p>No chapter matches.</p>';
}

/* ---------- latest data board ---------- */
function cyclePos(l) {
  if (!l || !l.policy) return null;
  const p = l.policy, lm = p.last_move;
  if (!lm) return { k: 'hold', t: 'On hold' };
  const mo = t => +t.slice(0, 4) * 12 + +t.slice(5, 7);
  const ago = mo(p.t) - mo(lm.t);
  if (ago > 9) return { k: 'hold', t: `On hold since ${tLab(lm.t)}` };
  return lm.d > 0 ? { k: 'hike', t: `Hiking: last move ${tLab(lm.t)}` } : { k: 'cut', t: `Cutting: last move ${tLab(lm.t)}` };
}
function heat(v, lo, hi, rev) {
  if (v == null) return '';
  let z = (v - lo) / ((hi - lo) || 1); z = Math.max(0, Math.min(1, z)); if (rev) z = 1 - z;
  return `background:color-mix(in srgb, var(--bad) ${Math.round(z * 30)}%, color-mix(in srgb, var(--good) ${Math.round((1 - z) * 30)}%, transparent))`;
}
function renderLive() {
  const rows = D.markets.map(m => {
    const L = m.live || {};
    const real = L.policy && L.cpi ? L.policy.v - L.cpi.v : null;
    return { m, L, pol: L.policy ? L.policy.v : null, d12: L.policy && L.policy.y1 != null ? L.policy.v - L.policy.y1 : null, cpi: L.cpi ? L.cpi.v : null, real,
      y10: L.y10 ? L.y10.v : null, fx: fxStrength(L.fx, L.fx_inv), neer: L.neer && L.neer.y1 ? (L.neer.v / L.neer.y1 - 1) * 100 : null, cp: cyclePos(L) };
  });
  const ext = k => { const a = rows.map(r => r[k]).filter(v => v != null); return [Math.min(...a), Math.max(...a)]; };
  const E = { pol: ext('pol'), cpi: ext('cpi'), real: ext('real'), y10: ext('y10') };
  const cnt = { hike: 0, cut: 0, hold: 0 }; rows.forEach(r => { if (r.cp) cnt[r.cp.k]++; });
  const latest = rows.map(r => r.L.policy && r.L.policy.t).filter(Boolean).sort().pop();
  const body = rows.map(r => `<tr data-open="${esc(r.m.slug)}" tabindex="0"><td>${esc(r.m.name)}</td>
    <td class="n" style="${heat(r.pol, ...E.pol)}">${f2(r.pol)}</td>
    <td>${r.cp ? `<span class="cyc ${r.cp.k}">${esc(r.cp.t)}</span>` : '<span class="muted">No BIS series</span>'}</td>
    <td class="n">${r.d12 != null ? sgn(r.d12) : '\u2013'}</td>
    <td class="n" style="${heat(r.cpi, ...E.cpi)}">${f2(r.cpi, 1)}</td>
    <td class="n" style="${heat(r.real, ...E.real, true)}">${r.real != null ? sgn(r.real) : '\u2013'}</td>
    <td class="n">${f2(r.y10)}</td>
    <td class="n ${r.fx > 0 ? 'up' : r.fx < 0 ? 'dn' : ''}">${r.fx != null ? sgn(r.fx, 1) + '%' : '\u2013'}</td>
    <td class="n ${r.neer > 0 ? 'up' : r.neer < 0 ? 'dn' : ''}">${r.neer != null ? sgn(r.neer, 1) + '%' : '\u2013'}</td>
    <td>${r.L.policy ? spark(r.L.policy.h.map(d => d[1]), 120, 28) : ''}</td></tr>`).join('');
  $('#v-live').innerHTML = `<div class="cycbar"><div class="cb hike"><b>${cnt.hike}</b> hiking</div><div class="cb cut"><b>${cnt.cut}</b> cutting</div><div class="cb hold"><b>${cnt.hold}</b> on hold</div>
      <p>Where each central bank sits in its cycle, from the monthly BIS policy-rate series${latest ? ` (latest reading ${esc(tLab(latest))})` : ''}. A bank counts as hiking or cutting if it moved in the last nine months.</p></div>
    <div class="card"><h3>Policy rates across ${esc(D.short)} since 2015</h3><p class="sub">Pick markets to compare. Hover for values.</p><div class="chips" id="liveChips">${D.markets.filter(m => m.live && m.live.policy).map((m, i) => `<button data-s="${esc(m.slug)}" aria-pressed="${i < 6 ? 'true' : 'false'}">${esc(m.name)}</button>`).join('')}</div><div id="liveChart"></div></div>
    <div class="card"><h3>The board</h3><p class="sub">Click a row to open the market page. Colour runs from green (low) to red (high); for the real rate, green means tighter policy. Currency columns: change against the dollar and against the trade-weighted basket over twelve months, positive meaning the currency strengthened.</p>
    <div class="tablewrap"><table class="grid live"><thead><tr><th>Market</th><th class="n">Policy rate %</th><th>Cycle</th><th class="n">12-month change pp</th><th class="n">Inflation %</th><th class="n">Real rate pp</th><th class="n">10-year %</th><th class="n">vs US dollar, 1y</th><th class="n">Trade-weighted, 1y</th><th>Policy rate since 2015</th></tr></thead>
    <tbody>${body}<tr class="medrow"><td>${esc(D.short)} median</td><td class="n">${f2(median(rows.map(r => r.pol)))}</td><td></td><td class="n">${sgn(median(rows.map(r => r.d12)))}</td><td class="n">${f2(median(rows.map(r => r.cpi)), 1)}</td><td class="n">${sgn(median(rows.map(r => r.real)))}</td><td class="n">${f2(median(rows.map(r => r.y10)))}</td><td class="n">${sgn(median(rows.map(r => r.fx)), 1)}%</td><td class="n">${sgn(median(rows.map(r => r.neer)), 1)}%</td><td></td></tr></tbody></table></div>
    <p class="cnote">Sources: <a href="https://data.bis.org" target="_blank" rel="noopener">BIS data portal</a> (central bank policy rates, consumer prices, US dollar exchange rates and broad effective exchange rates), <a href="https://fred.stlouisfed.org" target="_blank" rel="noopener">FRED</a> (OECD long-term government bond yields). Monthly readings as published when the dashboard was last rebuilt. Markets the BIS does not cover show a dash.</p></div>`;
  const draw = () => {
    const on = [...document.querySelectorAll('#liveChips button[aria-pressed="true"]')].map(b => b.dataset.s);
    tsChart('#liveChart', { h: 320, unit: '%', aria: 'Policy rates since 2015', lines: on.map((s, i) => ({ label: bySlug[s].name, color: PAL[i % PAL.length], data: bySlug[s].live.policy.h })) });
  };
  document.querySelectorAll('#liveChips button').forEach(b => b.onclick = () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); draw(); });
  LIVEDRAW = draw;
}
let LIVEDRAW = null;

/* ---------- guide ---------- */
function renderGuide() {
  const list = CMPK.map(k => `<li><b>${esc(M[k][0])}.</b> ${esc(M[k][2])}${M[k][3] ? ' A high reading usually means: ' + esc(M[k][3].charAt(0).toLowerCase() + M[k][3].slice(1)) : ''}</li>`).join('');
  $('#v-guide').innerHTML = `<h2>What this dashboard is for</h2>
  <p>It is a map of the ${esc(D.title)}. The region page shows the forces that tie the markets together. The latest-data board shows where every central bank sits in its rate cycle. The world map and the comparison views help you pick a market.</p>
  <h2>A market page</h2><p>Every market page runs in the same order, so you can go from the big picture to the detail in one scroll:</p>
  <ol><li><b>Snapshot.</b> The latest policy rate, inflation, real rate, 10-year yield, currency and IMF figures, each with its date, a small chart of the path and the regional and all-market medians.</li>
  <li><b>Economy.</b> How the country earns its living, a flowchart of how money moves through it, and the IMF history and forecasts against the regional median.</li>
  <li><b>Monetary policy.</b> The central bank, a drawing of the rate corridor beside inflation and the 10-year yield, how it reacts, a flowchart of how a decision reaches markets, and its tools.</li>
  <li><b>Rate cycle and curve.</b> Policy rate, inflation and yields since 2000 with each hiking and cutting cycle shaded, the cycles the book explains, the bond curve and who owns it.</li>
  <li><b>Currency.</b> The regime, the exchange rate since 2000 with the book\u2019s episodes pinned on it, a flowchart of what moves it, and intervention tools.</li>
  <li><b>External and fiscal.</b> Balance of payments, exports and partners, how the gap is financed, public debt and ratings.</li>
  <li><b>History, politics, desk view.</b> A filterable timeline, crises and their lessons, the political calendar, cross-market links, the playbook, scenarios and a watch list.</li>
  <li><b>Chapters and recall.</b> A card for each chapter with its question, topics and key points, linked to the chapter primer, slides and audio, then cards to test yourself.</li></ol>
  <h2>Three medians</h2><p>A market\u2019s figure is compared with the median of this Bible\u2019s markets and with the median of all ${D.nGlobal} markets across the G10, Asia, CEEMEA and Latin America Bibles. The median is the middle market, so one extreme case cannot drag it.</p>
  <h2>The measures</h2><ul>${list}</ul>
  <h2>Where the numbers come from</h2><p>Text, diagrams, cycles, episodes and trade illustrations come from the book. Time series come from the BIS (policy rates, inflation, exchange rates), the OECD via FRED (10-year yields) and the IMF World Economic Outlook (annual figures and forecasts), each with its date. They are the latest monthly readings when the dashboard was rebuilt, not tick-by-tick prices.</p>`;
}

/* ---------- init ---------- */
async function init() {
  D.markets.forEach(m => { bySlug[m.slug] = m; byName[m.name.toLowerCase()] = m; (m.alias || []).forEach(a => { byName[a.toLowerCase()] = m; }); });
  computeMedians();
  const kp = [[D.markets.length, 'markets'], [D.chapters.length, 'chapters'], [D.vols, 'volumes'], [D.pages.toLocaleString('en-GB'), 'pages in the primer'], [D.slides.toLocaleString('en-GB'), 'slides'], [D.hours, 'hours of audio']];
  $('#kpis').innerHTML = kp.map(([v, l]) => `<div class="kpi"><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join('');
  renderStart(); renderLive();
  const strip = D.markets.map(m => { const L = m.live || {}, cp = cyclePos(L); return `<button class="sm2 ${cp ? cp.k : ''}" data-open="${esc(m.slug)}"><b>${esc(m.name)}</b><span>${L.policy ? f2(L.policy.v) + '%' : '\u2013'}${L.cpi ? ` \u00b7 inflation ${f2(L.cpi.v, 1)}%` : ''}</span><i>${cp ? esc(cp.k === 'hold' ? 'on hold' : cp.k === 'hike' ? 'hiking' : 'cutting') : 'no BIS series'}</i></button>`; }).join('');
  $('#v-start').insertAdjacentHTML('afterbegin', `<div class="card"><h2>The region at a glance</h2><p class="sub">Policy rate, latest inflation and where each central bank sits in its cycle (BIS monthly data). Click a market for its full page, or open <a href="#live" data-view-link="live">Latest data and cycles</a> for the board.</p><div class="strip">${strip}</div></div>`);
  const rc = regionClock(); if (rc) $('#v-start').querySelector('.card').insertAdjacentHTML('afterend', rc);
  initSearch();
  const vl = document.querySelector('[data-view-link]'); if (vl) vl.onclick = e => { e.preventDefault(); showView('live'); };
  $('#mapMetric').innerHTML = MAPM.map(k => `<option value="${k}">${esc(M[k][0])}</option>`).join('');
  $('#mapMetric').onchange = colourMap;
  $('#countryChips').innerHTML = D.markets.map(m => `<button data-open="${esc(m.slug)}">${esc(m.name)}</button>`).join('');
  $('#marketGrid').innerHTML = D.markets.map(m => { const L = m.live || {}; const cp = cyclePos(L); return `<button class="mcard" data-open="${esc(m.slug)}"><b>${esc(m.name)}</b><span>${esc(m.headline || '')}</span><span class="mrow">${L.policy ? `Policy ${f2(L.policy.v)}%` : ''}${cp ? ` <i class="cyc ${cp.k}">${esc(cp.k === 'hold' ? 'on hold' : cp.k === 'hike' ? 'hiking' : 'cutting')}</i>` : ''}</span>${L.policy ? spark(L.policy.h.map(d => d[1]), 140, 26) : ''}</button>`; }).join('');
  const opts = k => CMPK.map(x => `<option value="${x}"${x === k ? ' selected' : ''}>${esc(M[x][0])}</option>`).join('');
  $('#px').innerHTML = opts('current_account_gdp'); $('#py').innerHTML = opts('policy_rate');
  $('#px').onchange = $('#py').onchange = $('#pglob').onchange = drawScatter;
  document.querySelectorAll('#presets button').forEach(b => b.onclick = () => { const [a, c] = b.dataset.p.split('|'); $('#px').value = a; $('#py').value = c; drawScatter(); });
  $('#q').oninput = renderTable; renderTable();
  $('#cq').oninput = renderChapters; renderChapters();
  renderGuide();
  document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => showView(b.dataset.view));
  document.addEventListener('click', e => { const t = e.target.closest('[data-open]'); if (t) openMarket(t.dataset.open); });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches && e.target.matches('tr[data-open]')) openMarket(e.target.dataset.open); });
  const route = () => { const h = location.hash.slice(1);
    if (h.startsWith('m-')) openMarket(h.slice(2));
    else if (h.startsWith('s-')) return;
    else if (h === 'ideas-imf') { showView('ideas', true); renderIdeas().then(() => { const t = document.getElementById('ideas-imf'); if (t) t.scrollIntoView(); }); }
    else if (/^i-\d+$/.test(h)) { showView('ideas', true); renderIdeas(+h.slice(2)); }
    else showView(['start', 'live', 'markets', 'map', 'patterns', 'table', 'chapters', 'guide', 'compare', 'gym', 'ideas', 'history', 'week', 'world'].includes(h) ? h : 'start'); };
  route(); window.addEventListener('hashchange', route);
  try {
    world = await fetch('vendor/countries-50m.json?v=' + D.v).then(r => r.json());
    drawMap();
  } catch (e) { $('#mapHint').textContent = 'The map could not load. The table and market pages still work.'; }
}

/* ---------- v3: explanation layer, creative visuals, country-vs-country view ---------- */
const SKEY = { snap: 'snapshot', econ: 'economy', mon: 'monetary', rates: 'rates', fx: 'fx', ext: 'external', hist: 'history', pol: 'politics', desk: 'desk' };
const SBACK = Object.fromEntries(Object.entries(SKEY).map(([a, b]) => [b, a]));
const SNAME = k => (SECS.find(s => s[0] === SBACK[k]) || [, k])[1];
const PHASES = ['on hold at trough', 'early hiking', 'late hiking', 'on hold at peak', 'early cutting', 'late cutting'];
const PH_ANG = { 'on hold at trough': 180, 'early hiking': 240, 'late hiking': 300, 'on hold at peak': 0, 'early cutting': 60, 'late cutting': 120 };
const story = X => X.story || {};

/* chapter chips and cross links */
function chChips(X, ids, at) {
  const cards = X.cards || []; const seen = new Set();
  return (ids || []).map(i => cards.find(c => c.idx === i)).filter(c => c && !seen.has(c.idx) && seen.add(c.idx)).map(c =>
    `<span class="chip"><b>${esc(c.title)}</b><a href="${esc(safeUrl(c.primer))}" target="_blank" rel="noopener">Primer</a><a href="${esc(safeUrl(c.slides))}" target="_blank" rel="noopener">Slides</a>${chListen(c, at)}</span>`).join('');
}
function chListen(c, at) {
  const t = at && at[c.idx]; if (!t) return `<a href="${esc(safeUrl(c.listen))}">Listen</a>`;
  return `<a href="${esc(safeUrl(c.listen + '-t' + Math.floor(t)))}" title="Start the audio where this point is discussed">Listen from this point</a>`;
}
function seeLinks(list) {
  return (list || []).filter(k => SBACK[k]).map(k => `<a class="see" href="#s-${SBACK[k]}" data-goto="${SBACK[k]}">${esc(SNAME(k))}</a>`).join('');
}
function deeper(X, ids, see, at) {
  const c = chChips(X, ids, at), s = seeLinks(see);
  return c || s ? `<div class="deeper">${c ? `<span class="dl">Read more in</span>${c}` : ''}${s ? `<span class="dl">Connects to</span>${s}` : ''}</div>` : '';
}
function wireGoto(root) {
  root.querySelectorAll('[data-goto]').forEach(a => a.onclick = ev => { ev.preventDefault(); const t = document.getElementById('s-' + a.dataset.goto); if (t) window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - 70, behavior: 'smooth' }); });
}

/* section explainer: what you need to understand + intuition sidebar + how to read */
function explainer(X, k) {
  const s = (story(X).sections || []).find(x => x.key === SKEY[k]);
  if (!s) return '';
  const nums = (s.numbers || []).filter(n => n.label && n.value);
  return `<div class="expl"><div class="expl-main"><p class="eyebrow">What you need to understand</p>${P(s.explain)}
      ${nums.length ? `<div class="rat"><h4>The numbers, rationalised</h4>${nums.map(n => `<div class="ratr"><span class="ratv">${esc(n.value)}</span><span><b>${esc(n.label)}</b> ${esc(n.why)}</span></div>`).join('')}</div>` : ''}
      ${s.misconception ? `<p class="myth"><b>A common misreading.</b> ${esc(s.misconception)}</p>` : ''}
      ${s.read_this ? `<p class="readthis"><b>How to read the charts in this section.</b> ${esc(s.read_this)}</p>` : ''}</div>
    ${has(s.intuition) ? `<aside class="intu side"><h4>Intuition</h4>${UL(s.intuition)}</aside>` : ''}</div>${deeper(X, s.ch, s.see, s.at)}`;
}
function digest(X, k) {
  const list = (story(X).chapter_digest || []).filter(d => d.section === SKEY[k]);
  if (!list.length) return '';
  const cards = X.cards || [];
  return card(H3('The chapters behind this section', 'Each chapter in a few lines. Open the primer, slides or audio to go deeper.') + `<div class="digs">${list.map(d => {
    const c = cards.find(x => x.idx === d.idx); if (!c) return '';
    return `<div class="dig"><b>${esc(c.title)}</b><p>${esc(d.takeaway)}</p>${has(d.key_terms) ? `<p class="kt">${d.key_terms.map(t => `<span>${esc(t)}</span>`).join('')}</p>` : ''}<p class="acts"><a href="${esc(safeUrl(c.primer))}" target="_blank" rel="noopener">Primer</a><a href="${esc(safeUrl(c.slides))}" target="_blank" rel="noopener">Slides</a><a href="${esc(safeUrl(c.listen))}">Listen</a></p></div>`;
  }).join('')}</div>`, 'digcard');
}

/* snapshot top: big picture, must-know, how it works (playable), where now (cycle clock) */
function storyTop(m, X) {
  const s = story(X), bp = s.big_picture || {}, hw = s.how_it_works || {}, wn = s.where_now || {};
  if (!bp.headline && !has(bp.summary)) return '';
  const mk = (bp.must_know || []).map((p, i) => `<div class="mk"><span class="mkn">${i + 1}</span><div><b>${esc(p.point)}</b><p>${esc(p.detail)}</p>${deeper(X, p.ch, p.see, p.at)}</div></div>`).join('');
  const steps = hw.steps || [];
  return `<div class="bigp"><p class="eyebrow">The big picture</p><h3 class="bph">${esc(bp.headline)}</h3>${P(bp.summary)}</div>
    ${mk ? card(H3('What you must know', 'The handful of facts that explain most of what this market does.') + `<div class="mks">${mk}</div>`) : ''}
    ${steps.length ? card(H3(`How ${m.name} works, step by step`, hw.intro || '') + `<div class="chain" data-n="${steps.length}">${steps.map((st, i) => `<button class="lk" data-i="${i}" aria-pressed="${i ? 'false' : 'true'}"><span class="lkn">${i + 1}</span>${esc(st.title)}</button>${i < steps.length - 1 ? '<span class="lka" aria-hidden="true">\u2192</span>' : ''}`).join('')}</div>
      <div class="chainx" aria-live="polite"></div><p class="chainc"><button class="play" type="button">Play the chain</button><span class="sub">Click a step, or play to walk through it.</span></p>`, 'chaincard') : ''}
    ${wn.cycle_phase ? `<div class="two">${card(H3('Where the rate cycle stands') + cycleClock([{ name: m.name, phase: wn.cycle_phase, me: true }]) + `<p><b>${esc(cap1(wn.cycle_phase))}.</b> ${esc(wn.phase_why)}</p>`)}${card(H3('What happens next') + `<p>${esc(wn.next_move)}</p>` + (has(wn.what_changes_it) ? '<h4>What would change the picture</h4>' + UL(wn.what_changes_it) : ''))}</div>` : ''}`;
}
const cap1 = t => String(t || '').charAt(0).toUpperCase() + String(t || '').slice(1);
function wireChain(root, X) {
  const steps = ((story(X).how_it_works || {}).steps) || [];
  const box = root.querySelector('.chainx'); if (!box || !steps.length) return;
  const btns = [...root.querySelectorAll('.chain .lk')];
  const show = i => { btns.forEach((b, j) => b.setAttribute('aria-pressed', j === i ? 'true' : 'false')); const st = steps[i]; box.innerHTML = `<p><b>Step ${i + 1}. ${esc(st.title)}.</b> ${esc(st.explain)}</p>${deeper(X, st.ch, null, st.at)}`; };
  btns.forEach(b => b.onclick = () => { stop(); show(+b.dataset.i); });
  let timer = null; const pb = root.querySelector('.chaincard .play');
  const stop = () => { if (timer) { clearInterval(timer); timer = null; pb.textContent = 'Play the chain'; } };
  pb.onclick = () => { if (timer) return stop(); let i = 0; show(0); pb.textContent = 'Pause'; timer = setInterval(() => { i++; if (i >= steps.length) return stop(); show(i); }, 4200); };
  show(0);
}

/* cycle clock: one or many markets */
function cycleClock(list, big) {
  const W = big ? 520 : 300, H = big ? 400 : 250, cx = W / 2, cy = H / 2 + 4, R = big ? 128 : 78;
  const pt = (a, r) => [cx + r * Math.sin(a * Math.PI / 180), cy - r * Math.cos(a * Math.PI / 180)];
  const arc = (a0, a1, r) => { const [x0, y0] = pt(a0, r), [x1, y1] = pt(a1, r); return `M${x0},${y0} A${r},${r} 0 0 1 ${x1},${y1}`; };
  let s = `<svg viewBox="0 0 ${W} ${H}" class="clock" role="img" aria-label="Rate cycle clock">`;
  s += `<path d="${arc(180, 360, R)}" class="ck-hike"/><path d="${arc(0, 180, R)}" class="ck-cut"/>`;
  s += `<text x="${cx - R - 8}" y="${cy + 4}" text-anchor="end" class="ck-side">Hiking</text><text x="${cx + R + 8}" y="${cy + 4}" class="ck-side">Cutting</text>`;
  PHASES.forEach(p => { const [x, y] = pt(PH_ANG[p], R + (big ? 26 : 18)); const [tx, ty] = pt(PH_ANG[p], R);
    s += `<circle cx="${tx}" cy="${ty}" r="3" class="ck-tick"/><text x="${x}" y="${y + 4}" text-anchor="${Math.abs(x - cx) < 10 ? 'middle' : x < cx ? 'end' : 'start'}" class="ck-lab">${esc(cap1(p))}</text>`; });
  s += `<text x="${cx}" y="${cy + 4}" text-anchor="middle" class="ck-mid">${big ? 'On hold, near neutral' : 'Neutral'}</text>`;
  const groups = {};
  list.forEach(d => { if (!d.phase || d.phase === 'not applicable') return; (groups[d.phase] = groups[d.phase] || []).push(d); });
  Object.entries(groups).forEach(([ph, arr]) => {
    arr.forEach((d, i) => {
      const neutral = ph === 'on hold neutral';
      const a = neutral ? (i * 360 / Math.max(arr.length, 1)) : PH_ANG[ph] + (i - (arr.length - 1) / 2) * (big ? 9 : 12);
      const r = neutral ? (big ? 34 : 22) + (big && i % 2 ? 14 : 0) : R - (big ? 18 + (i % 3) * 16 : 16);
      const [x, y] = pt(a, r);
      s += `<g class="ck-dot${d.me ? ' me' : ''}"${d.slug ? ` data-open="${esc(d.slug)}" tabindex="0" role="button"` : ''}><circle cx="${x}" cy="${y}" r="${d.me ? 8 : 6}"/><title>${esc(d.name)}: ${esc(ph)}</title>${big || d.me ? `<text x="${x}" y="${y - 10}" text-anchor="middle">${esc(d.short || d.name)}</text>` : ''}</g>`;
    });
  });
  return `<div class="clockw">${s}</svg></div>`;
}

/* rate build: a waterfall that rationalises the level */
function waterfall(parts, total, totalLab) {
  parts = (parts || []).filter(p => p.pp != null && !Number.isNaN(+p.pp));
  if (!parts.length) return '';
  const W = 640, rowH = 34, H = (parts.length + 1) * rowH + 30, L = 210, Rm = 70;
  let cum = 0; const rows = parts.map(p => { const a = cum; cum += +p.pp; return { ...p, a, b: cum }; });
  const vals = [0, ...rows.map(r => r.a), ...rows.map(r => r.b), total ?? cum];
  const lo = Math.min(...vals), hi = Math.max(...vals);
  const x = v => L + (v - lo) / ((hi - lo) || 1) * (W - L - Rm);
  let s = `<svg viewBox="0 0 ${W} ${H}" class="wf" role="img" aria-label="Rate build-up">`;
  s += `<line x1="${x(0)}" x2="${x(0)}" y1="6" y2="${H - 20}" class="zero"/>`;
  rows.forEach((r, i) => { const y = 10 + i * rowH; const x0 = x(Math.min(r.a, r.b)), x1 = x(Math.max(r.a, r.b));
    s += `<text x="${L - 10}" y="${y + 17}" text-anchor="end" class="ctx">${wfName(r.name, L - 10, y + 17)}</text><rect x="${x0}" y="${y + 4}" width="${Math.max(2, x1 - x0)}" height="${rowH - 12}" class="${r.pp >= 0 ? 'wfp' : 'wfn'}"><title>${esc(r.name)}: ${sgn(+r.pp)}pp</title></rect><text x="${x1 + 6}" y="${y + 17}" class="ctx b">${sgn(+r.pp)}</text>`;
    if (i < rows.length - 1) s += `<line x1="${x(r.b)}" x2="${x(r.b)}" y1="${y + rowH - 8}" y2="${y + rowH + 4}" class="lead"/>`; });
  const yT = 10 + rows.length * rowH;
  s += `<text x="${L - 10}" y="${yT + 17}" text-anchor="end" class="ctx b">${esc(totalLab)}</text><rect x="${x(Math.min(0, cum))}" y="${yT + 4}" width="${Math.abs(x(cum) - x(0))}" height="${rowH - 12}" class="wft"/><text x="${x(Math.max(0, cum)) + 6}" y="${yT + 17}" class="ctx b">${f2(cum)}%</text>`;
  if (total != null) s += `<line x1="${x(total)}" x2="${x(total)}" y1="6" y2="${H - 22}" class="cnow"/><text x="${x(total)}" y="${H - 6}" text-anchor="middle" class="ctx">Actual ${f2(total)}%</text>`;
  return `<div class="corrwrap">${s}</svg></div>`;
}
function buildCard(title, b, total, totalLab, X) {
  if (!b || (!has(b.parts) && !b.intro)) return '';
  return card(H3(title, b.intro || '') + waterfall(b.parts, total, totalLab) +
    (has(b.parts) ? `<div class="wfl">${b.parts.map(p => `<p><b>${esc(p.name)}${p.pp != null ? ` (${sgn(+p.pp)}pp)` : ''}.</b> ${esc(p.why)}</p>`).join('')}</div>` : '') + (b.note ? `<p class="cnote">${esc(b.note)}</p>` : ''));
}

/* FX tug of war */
function tugOfWar(fb, m) {
  const fs = (fb && fb.forces) || []; if (!fs.length) return '';
  const row = f => { const w = (f.strength || 1) * 30; const d = f.direction;
    return `<div class="tw"><div class="twl">${d === 'weakens' || d === 'two-way' ? `<i class="twb neg" style="width:${d === 'two-way' ? w / 2 : w}%"></i>` : ''}</div><div class="twm">${esc(f.name)}</div><div class="twr">${d === 'supports' || d === 'two-way' ? `<i class="twb pos" style="width:${d === 'two-way' ? w / 2 : w}%"></i>` : ''}</div><p class="twy">${esc(f.why)}</p></div>`; };
  return card(H3(`The tug of war on the ${m.currency || 'currency'}`, fb.intro || '') + `<div class="twh"><span>Pulls it weaker</span><span></span><span>Holds it up</span></div>${fs.map(row).join('')}`);
}

/* monthly rate-move heat strip */
function moveStrip(pol) {
  if (!pol || pol.length < 24) return '';
  const by = {}; for (let i = 1; i < pol.length; i++) { const d = pol[i][1] - pol[i - 1][1]; by[pol[i][0]] = d; }
  const y0 = +pol[1][0].slice(0, 4), y1 = +pol[pol.length - 1][0].slice(0, 4);
  const mx = Math.max(.25, ...Object.values(by).map(Math.abs));
  let rows = '';
  for (let y = y1; y >= y0; y--) {
    let cells = ''; let net = 0;
    for (let mth = 1; mth <= 12; mth++) { const t = `${y}-${String(mth).padStart(2, '0')}`; const d = by[t];
      if (d == null) { cells += '<i class="ms none"></i>'; continue; }
      net += d; const a = Math.min(1, .25 + Math.abs(d) / mx * .75);
      cells += `<i class="ms" style="${Math.abs(d) < 1e-9 ? '' : `background:color-mix(in srgb,${d > 0 ? 'var(--bad)' : 'var(--good)'} ${Math.round(a * 100)}%,transparent)`}" title="${tLab(t)}: ${Math.abs(d) < 1e-9 ? 'no change' : sgn(d * 100, 0) + 'bp'}"></i>`; }
    rows += `<div class="msr"><span class="msy">${y}</span>${cells}<span class="msn">${Math.abs(net) < 1e-9 ? '' : sgn(net * 100, 0)}</span></div>`;
  }
  return card(H3('Every rate move, month by month', 'Each square is a month: red for a hike, green for a cut, deeper colour for a bigger move. The right column is the net change in basis points that year. Hover a square for the move.') + `<div class="msw"><div class="msr msh"><span class="msy"></span>${MON.map(x => `<span class="msm">${x[0]}</span>`).join('')}<span class="msn">Net</span></div>${rows}</div>`);
}

/* inflation-policy path: connected scatter by year, playable */
function annualAvg(series) { const by = {}; (series || []).forEach(([t, v]) => { const y = +t.slice(0, 4); (by[y] = by[y] || []).push(v); }); return Object.entries(by).map(([y, a]) => [+y, a.reduce((p, c) => p + c, 0) / a.length]); }
function drawPath(el, X) {
  if (typeof el === 'string') el = $(el); if (!el) return;
  const pol = Object.fromEntries(annualAvg(X.series.policy)), cpi = annualAvg(X.series.cpi).filter(([y]) => pol[y] != null);
  if (cpi.length < 5) { el.closest('.card') && (el.closest('.card').hidden = true); return; }
  const pts = cpi.map(([y, c]) => ({ y, c, p: pol[y] }));
  const draw = (upto) => {
    if (!document.body.contains(el)) { REDRAW.delete(rd); return; }
    const W = Math.max(300, el.clientWidth || 600), H = 330, mg = { l: 46, r: 18, t: 14, b: 38 };
    const ext = a => { const lo = Math.min(0, ...a), hi = Math.max(...a); return [lo, hi + (hi - lo) * .08]; };
    const cap = v => Math.min(v, 60);
    const x = d3.scaleLinear().domain(ext(pts.map(d => cap(d.c)))).nice().range([mg.l, W - mg.r]);
    const y = d3.scaleLinear().domain(ext(pts.map(d => cap(d.p)))).nice().range([H - mg.b, mg.t]);
    el.innerHTML = '';
    const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('width', '100%');
    svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - mg.b})`).call(d3.axisBottom(x).ticks(6).tickFormat(d => d + '%'));
    svg.append('g').attr('class', 'axis').attr('transform', `translate(${mg.l},0)`).call(d3.axisLeft(y).ticks(6).tickFormat(d => d + '%'));
    svg.append('text').attr('x', W - mg.r).attr('y', H - 6).attr('text-anchor', 'end').attr('class', 'ctx').text('Inflation, yearly average \u2192');
    svg.append('text').attr('x', mg.l + 4).attr('y', mg.t + 8).attr('class', 'ctx').text('\u2191 Policy rate, yearly average');
    const d0 = Math.max(x.domain()[0], y.domain()[0]), d1 = Math.min(x.domain()[1], y.domain()[1]);
    svg.append('line').attr('x1', x(d0)).attr('y1', y(d0)).attr('x2', x(d1)).attr('y2', y(d1)).attr('class', 'diag');
    svg.append('text').attr('x', x(d1) - 4).attr('y', y(d1) + 14).attr('text-anchor', 'end').attr('class', 'ctx dg').text('Real rate zero');
    svg.append('text').attr('x', x(d0) + 6).attr('y', y(d1) + 4).attr('class', 'ctx dg2').text('Above the line: tight');
    svg.append('text').attr('x', x(d1) - 4).attr('y', y(d0) - 6).attr('text-anchor', 'end').attr('class', 'ctx dg2').text('Below the line: loose');
    const sh = pts.slice(0, upto);
    svg.append('path').datum(sh).attr('fill', 'none').attr('stroke', COL.pol).attr('stroke-width', 1.6).attr('opacity', .7).attr('d', d3.line().x(d => x(cap(d.c))).y(d => y(cap(d.p))).curve(d3.curveCatmullRom.alpha(.5)));
    const g = svg.selectAll(null).data(sh).join('g');
    g.append('circle').attr('cx', d => x(cap(d.c))).attr('cy', d => y(cap(d.p))).attr('r', (d, i) => i === sh.length - 1 ? 6 : 3.2).attr('fill', (d, i) => i === sh.length - 1 ? COL.pol : COL.cpi).append('title').text(d => `${d.y}: inflation ${f2(d.c, 1)}%, policy ${f2(d.p)}%`);
    g.filter((d, i) => i === sh.length - 1 || d.y % 5 === 0).append('text').attr('x', d => x(cap(d.c)) + 7).attr('y', d => y(cap(d.p)) - 6).attr('class', 'ctx b').text(d => d.y);
  };
  let cur = pts.length; const rd = () => draw(cur); draw(cur); REDRAW.add(rd);
  const btn = el.parentElement.querySelector('.play');
  if (btn) btn.onclick = () => { if (btn._t) { clearInterval(btn._t); btn._t = null; btn.textContent = 'Play the path'; return; } cur = 1; btn.textContent = 'Pause'; btn._t = setInterval(() => { cur++; draw(cur); if (cur >= pts.length) { clearInterval(btn._t); btn._t = null; btn.textContent = 'Play the path'; } }, 450); };
}

/* percentile profile radar */
const PROF = [
  ['policy', 'Policy rate', m => liv(m, 'policy') ?? val(m, 'policy_rate')], ['cpi', 'Inflation', m => liv(m, 'cpi') ?? val(m, 'cpi_inflation')],
  ['real', 'Real rate', m => { const p = liv(m, 'policy') ?? val(m, 'policy_rate'), c = liv(m, 'cpi') ?? val(m, 'cpi_inflation'); return p != null && c != null ? p - c : null; }],
  ['gdp', 'Growth', m => val(m, 'gdp_growth')], ['ca', 'Current account', m => val(m, 'current_account_gdp')], ['bud', 'Budget balance', m => val(m, 'fiscal_balance_gdp')],
  ['debt', 'Government debt', m => val(m, 'gov_debt_gdp')], ['open', 'Trade openness', m => st(m, 'exp') != null && st(m, 'imp') != null ? st(m, 'exp') + st(m, 'imp') : null],
  ['inc', 'Income per head', m => st(m, 'gdppc_ppp') ?? val(m, 'gdp_per_capita_usd')], ['old', 'Ageing (65+)', m => st(m, 'old')],
  ['cred', 'Bank credit', m => st(m, 'credit')], ['res', 'Reserve cover', m => st(m, 'resm')]];
const liv = (m, k) => (m.live && m.live[k]) ? m.live[k].v : null;
const st = (m, k) => (m.struct && m.struct[k] != null) ? m.struct[k] : null;
function pctile(k, m) {
  const f = PROF.find(p => p[0] === k)[2]; const v = f(m); if (v == null) return null;
  const all = D.markets.map(f).filter(x => x != null); if (all.length < 3) return null;
  return all.filter(x => x < v).length / (all.length - 1);
}
function radar(list) {
  const W = 460, H = 400, cx = W / 2, cy = H / 2 + 6, R = 140, n = PROF.length;
  const pt = (i, r) => [cx + r * Math.sin(i / n * 2 * Math.PI), cy - r * Math.cos(i / n * 2 * Math.PI)];
  const pal = [COL.pol, COL.cpi, COL.y10, COL.fx];
  let s = `<svg viewBox="0 0 ${W} ${H}" class="radar" role="img" aria-label="Profile against the other markets">`;
  [.25, .5, .75, 1].forEach(r => { s += `<polygon points="${PROF.map((_, i) => pt(i, R * r).join(',')).join(' ')}" class="${r === .5 ? 'rd-med' : 'rd-grid'}"/>`; });
  PROF.forEach((p, i) => { const [x, y] = pt(i, R); const [lx, ly] = pt(i, R + 22); s += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" class="rd-grid"/><text x="${lx}" y="${ly + 4}" text-anchor="${Math.abs(lx - cx) < 8 ? 'middle' : lx < cx ? 'end' : 'start'}" class="ctx">${esc(p[1])}</text>`; });
  list.forEach((m, j) => {
    const pts = PROF.map((p, i) => { const q = pctile(p[0], m); return q == null ? null : pt(i, R * (.06 + .94 * q)); });
    const ok = pts.filter(Boolean);
    s += `<polygon points="${pts.map((p, i) => (p || pt(i, R * .5)).join(',')).join(' ')}" style="fill:${pal[j]};fill-opacity:${list.length > 1 ? .08 : .16};stroke:${pal[j]}" class="rd-poly"/>`;
    ok.forEach(p => { s += `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="${pal[j]}"/>`; });
  });
  s += `<text x="${cx}" y="${cy - R * .5 - 4}" text-anchor="middle" class="ctx dg2">median</text>`;
  return `<div class="radw">${s}</svg>${list.length > 1 ? `<div class="clegend">${list.map((m, j) => `<span><i style="background:${pal[j]}"></i>${esc(m.name)}</span>`).join('')}</div>` : ''}</div>`;
}
function rankDots(m) {
  const rows = PROF.map(([k, lab, f]) => {
    const all = D.markets.map(x => ({ x, v: f(x) })).filter(d => d.v != null); const me = all.find(d => d.x.slug === m.slug);
    if (!me || all.length < 3) return '';
    const vs = all.map(d => d.v); let lo = Math.min(...vs), hi = Math.max(...vs); if (hi === lo) hi = lo + 1;
    const sc = v => 3 + (v - lo) / (hi - lo) * 94; const med = median(vs);
    const rank = all.filter(d => d.v > me.v).length + 1;
    const unit = { policy: '%', cpi: '%', real: 'pp', gdp: '%', ca: '% GDP', bud: '% GDP', debt: '% GDP', open: '% GDP', inc: '', old: '%', cred: '% GDP', res: ' mths' }[k];
    return `<div class="rk"><span class="rkl">${esc(lab)}</span><span class="rkt"><i class="rkm" style="left:${sc(med)}%" title="Median ${f2(med, 1)}"></i>${all.map(d => `<i class="rkd${d.x.slug === m.slug ? ' me' : ''}" style="left:${sc(d.v)}%" title="${esc(d.x.name)}: ${k === 'inc' ? Math.round(d.v).toLocaleString() : f2(d.v, 1)}"></i>`).join('')}</span><span class="rkv">${k === 'inc' ? '$' + Math.round(me.v / 1000) + 'k' : f2(me.v, 1) + unit} <em>#${rank} of ${all.length}</em></span></div>`;
  }).join('');
  return rows ? `<div class="rks">${rows}</div>` : '';
}

/* structure of the economy: proportional blocks and a treemap */
function stackBar(parts, title) {
  parts = parts.filter(p => p.v != null && p.v > 0); if (!parts.length) return '';
  const tot = parts.reduce((a, p) => a + p.v, 0);
  const pal = ['#b23a1f', '#3a6ea5', '#b7862a', '#3c7a4a', '#7a4f9a', '#2f8f8f', '#9a917f'];
  return `<div class="sbar"><p class="sbt">${esc(title)}</p><div class="sbb">${parts.map((p, i) => `<span style="flex:${p.v};background:${pal[i % pal.length]}" title="${esc(p.l)}: ${f2(p.v, 1)}%">${p.v / tot > .3 ? `${esc(p.l)} ${Math.round(p.v)}%` : (p.v / tot > .09 ? `${Math.round(p.v)}%` : '')}</span>`).join('')}</div><div class="clegend">${parts.map((p, i) => `<span><i style="background:${pal[i % pal.length]}"></i>${esc(p.l)} ${f2(p.v, 1)}%</span>`).join('')}</div></div>`;
}
function structCard(m, X) {
  const S = X.struct || {}; const g = k => S[k] ? S[k].v : null; const yr = k => S[k] ? S[k].y : '';
  const regMed = k => median(D.markets.map(x => st(x, k)));
  const spend = [{ l: 'Households', v: g('cons') }, { l: 'Government', v: g('gov') }, { l: 'Investment', v: g('inv') }];
  const nx = g('nx');
  const sect = [{ l: 'Services', v: g('srv') }, { l: 'Industry', v: g('ind') != null && g('man') != null ? g('ind') - g('man') : g('ind') }, { l: 'Manufacturing', v: g('man') }, { l: 'Agriculture', v: g('agr') }];
  const xm = [{ l: 'Manufactures', v: g('x_manf') }, { l: 'Fuel', v: g('x_fuel') }, { l: 'Ores and metals', v: g('x_metal') }, { l: 'Food', v: g('x_food') }];
  const xs = xm.reduce((a, p) => a + (p.v || 0), 0); if (xs && xs < 99) xm.push({ l: 'Other', v: 100 - xs });
  if (!spend.some(p => p.v != null) && !sect.some(p => p.v != null)) return '';
  const tiles = [['Income per head (PPP)', g('gdppc_ppp') != null ? '$' + Math.round(g('gdppc_ppp')).toLocaleString() : null, yr('gdppc_ppp'), regMed('gdppc_ppp') != null ? `${D.short} median $${Math.round(regMed('gdppc_ppp')).toLocaleString()}` : ''],
    ['Population', g('pop') != null ? (g('pop') / 1e6).toFixed(1) + 'm' : null, yr('pop'), g('popg') != null ? `growing ${f2(g('popg'), 1)}% a year` : ''],
    ['Aged 65 and over', g('old') != null ? f2(g('old'), 1) + '%' : null, yr('old'), regMed('old') != null ? `${D.short} median ${f2(regMed('old'), 1)}%` : ''],
    ['Bank credit to companies and households', g('credit') != null ? f2(g('credit'), 0) + '% of GDP' : null, yr('credit'), regMed('credit') != null ? `${D.short} median ${f2(regMed('credit'), 0)}%` : ''],
    ['Exports plus imports', g('exp') != null && g('imp') != null ? f2(g('exp') + g('imp'), 0) + '% of GDP' : null, yr('exp'), 'how open the economy is'],
    ['Tax take', g('tax') != null ? f2(g('tax'), 1) + '% of GDP' : null, yr('tax'), regMed('tax') != null ? `${D.short} median ${f2(regMed('tax'), 1)}%` : '']].filter(t => t[1]);
  return card(H3('What the economy is made of', 'World Bank data, latest year available. Bars are shares of GDP; the export bar is shares of goods exports.') +
    stackBar(spend, `Who spends: GDP by spending${nx != null ? ` (net exports ${sgn(nx, 1)}% of GDP)` : ''}`) + stackBar(sect, 'What is produced: output by sector') + (xs ? stackBar(xm, 'What is sold abroad: goods exports by type') : '') +
    (tiles.length ? `<div class="stiles">${tiles.map(t => `<div class="stile"><span class="tlab">${esc(t[0])}</span><b>${esc(t[1])}</b><span class="sub">${esc(String(t[2]))}${t[3] ? ' \u00b7 ' + esc(t[3]) : ''}</span></div>`).join('')}</div>` : ''));
}
function drawStruct(m, X) {
  const S = X.struct || {};
  if ($('#ch-si')) tsChart('#ch-si', { h: 220, unit: '%', aria: 'Savings and investment', empty: 'Neither the World Bank nor the IMF publishes savings and investment series for this market.',
    lines: [{ label: `Gross savings, % of GDP${(S.sav || {}).src ? ' (' + S.sav.src + ')' : ''}`, data: (S.sav || {}).h || [], color: COL.real, w: 2 }, { label: `Investment, % of GDP${(S.inv || {}).src ? ' (' + S.inv.src + ')' : ''}`, data: (S.inv || {}).h || [], color: COL.pol, w: 2 }] });
}

/* FX: valuation thermometer, carry against the dollar, yearly moves */
function fxValuation(m, X) {
  const ne = X.series.neer || []; if (ne.length < 60) return '';
  const cpi = (m.live && m.live.cpi) ? m.live.cpi.v : null;
  const last = ne[ne.length - 1], win = ne.filter(d => d[0] >= `${+last[0].slice(0, 4) - 10}${last[0].slice(4)}`).map(d => d[1]);
  const avg = win.reduce((a, b) => a + b, 0) / win.length, lo = Math.min(...win), hi = Math.max(...win);
  const pc = win.filter(v => v < last[1]).length / (win.length - 1);
  const dev = (last[1] / avg - 1) * 100;
  const yy = v => 200 - (v - lo) / ((hi - lo) || 1) * 170;
  const nearLo = Math.abs(yy(last[1]) - yy(lo)) < 14, nearHi = Math.abs(yy(last[1]) - yy(hi)) < 14;
  const svg = `<svg viewBox="0 0 230 230" class="thermo" role="img" aria-label="Currency valuation against its ten-year range"><rect x="60" y="20" width="26" height="190" rx="13" class="th-tube"/><rect x="64" y="${yy(last[1])}" width="18" height="${206 - yy(last[1])}" rx="9" class="th-fill"/>
    <line x1="52" x2="96" y1="${yy(avg)}" y2="${yy(avg)}" class="th-avg"/><text x="102" y="${yy(avg) + 4}" class="ctx">10-year average ${f2(avg, 1)}</text>
    ${nearHi ? '' : `<text x="102" y="${yy(hi) + 4}" class="ctx">High ${f2(hi, 1)}</text>`}${nearLo ? '' : `<text x="102" y="${yy(lo) + 4}" class="ctx">Low ${f2(lo, 1)}</text>`}
    <text x="102" y="${Math.min(196, Math.max(36, yy(last[1]) + 4)) + (Math.abs(yy(last[1]) - yy(avg)) < 14 ? 16 : 0)}" class="ctx b">Now ${f2(last[1], 1)}${nearLo ? ' (low ' + f2(lo, 1) + ')' : nearHi ? ' (high ' + f2(hi, 1) + ')' : ''}</text></svg>`;
  const word = pc > .8 ? 'near the top of its ten-year range: strong' : pc < .2 ? 'near the bottom of its ten-year range: weak' : 'in the middle of its ten-year range';
  return card(H3('How strong is the currency against its own history', `${X.series.neer_src ? X.series.neer_src + ' trade-weighted index, rebased to 2020 = 100' : 'BIS broad trade-weighted index'} (against a basket of trading partners). Higher is stronger.`) + `<div class="thw">${svg}<div><p>The ${esc(m.currency || 'currency')} is <b>${sgn(dev, 1)}%</b> against its ten-year average and ${word} (stronger than ${Math.round(pc * 100)}% of months).</p>${cpi != null && cpi > 6 ? '<p class="myth"><b>Caution.</b> This is a nominal index. With high inflation, a currency tends to fall in nominal terms without becoming cheaper in real terms, so a low reading overstates how cheap it is.</p>' : '<p class="cnote">This is a nominal index, so it does not adjust for inflation differences. Treat it as a guide to how far the currency has moved, not as a measure of fair value.</p>'}</div></div>`);
}
function drawCarry(m, X) {
  const el = $('#ch-carry'); if (!el) return;
  const us = (D.global || []).find(g => g.slug === 'united-states'); const uh = us && us.live && us.live.policy ? us.live.policy.h : null;
  const mh = (X.series.policy || []).filter(d => d[0] >= '2010');
  if (!uh || !mh.length || m.slug === 'united-states') { el.closest('.card').hidden = true; return; }
  const u = Object.fromEntries(uh); const car = mh.filter(d => u[d[0]] != null).map(d => [d[0], +(d[1] - u[d[0]]).toFixed(2)]);
  tsChart(el, { h: 220, unit: 'pp', aria: 'Policy rate gap with the US', lines: [{ label: `${m.name} policy rate minus the US federal funds rate (percentage points)`, data: car, color: COL.fx, w: 2 }] });
}
function fxYears(m, X) {
  const fx = X.series.fx || []; if (fx.length < 36) return '';
  const dec = {}; fx.forEach(([t, v]) => { if (t.slice(5, 7) === '12' || !dec[t.slice(0, 4)]) dec[t.slice(0, 4)] = v; });
  const ys = Object.keys(dec).sort(); const rows = [];
  for (let i = 1; i < ys.length; i++) { const a = dec[ys[i - 1]], b = dec[ys[i]]; const ch = X.series.fx_inverted ? (b / a - 1) * 100 : (a / b - 1) * 100; rows.push([ys[i], ch]); }
  const mx = Math.max(5, ...rows.map(r => Math.abs(r[1])));
  return card(H3('Year by year against the dollar', 'Change from one December to the next. Green: the currency strengthened; red: it weakened.') + `<div class="yb">${rows.map(([y, c]) => `<div class="ybr"><span class="yby">${y}</span><span class="ybt"><i class="${c >= 0 ? 'pos' : 'neg'}" style="${c >= 0 ? 'left:50%' : `left:${50 - Math.abs(c) / mx * 50}%`};width:${Math.abs(c) / mx * 50}%"></i></span><span class="ybv">${sgn(c, 1)}%</span></div>`).join('')}</div>`);
}
function drawSpread(m, X) {
  const el = $('#ch-spread'); if (!el) return;
  const y = Object.fromEntries(X.series.y10 || []); const sp = (X.series.policy || []).filter(d => y[d[0]] != null).map(d => [d[0], +(y[d[0]] - d[1]).toFixed(2)]);
  if (sp.length < 24) { el.closest('.card').hidden = true; return; }
  tsChart(el, { h: 220, unit: 'pp', aria: 'Ten-year yield minus policy rate', lines: [{ label: '10-year yield minus policy rate (percentage points)', data: sp, color: COL.y10, w: 2 }] });
}

/* extra blocks injected into each section */
function preSection(k, m, X) {
  const s = story(X); const L = m.live || {};
  if (k === 'snap') return brief60(m, X) + storyTop(m, X);
  if (k === 'econ') return explainer(X, k) + structCard(m, X) + card(H3('Savings and investment', 'When investment runs above savings, the gap is borrowed from abroad and shows up as a current-account deficit.') + '<div id="ch-si"></div>');
  if (k === 'mon') return explainer(X, k) + buildCard('Why the policy rate is where it is', s.rate_build, L.policy ? L.policy.v : val(m, 'policy_rate'), 'Adds up to', X) + moveStrip(X.series.policy);
  if (k === 'rates') return explainer(X, k) + buildCard('Why the 10-year yield is where it is', s.curve_build, L.y10 ? L.y10.v : val(m, 'yield_10y'), 'Adds up to', X) +
    `<div class="two">${card(H3('Inflation against the policy rate, year by year', 'Each dot is a year. Above the diagonal the real rate is positive (tight); below it, negative (loose).') + '<div id="ch-path"></div><p class="chainc"><button class="play" type="button">Play the path</button></p>')}${card(H3('Curve steepness: 10-year yield minus policy rate', 'Positive: the market prices higher rates or a term premium ahead. Negative (inverted): cuts are expected.') + '<div id="ch-spread"></div>')}</div>`;
  if (k === 'fx') return explainer(X, k) + tugOfWar(s.fx_build, m) + `<div class="two">${fxValuation(m, X)}${card(H3('Carry against the dollar', 'The gap between this policy rate and the US rate. A wide positive gap pays investors to hold the currency, until risk appetite turns.') + '<div id="ch-carry"></div>')}</div>` + fxYears(m, X);
  if (k === 'ext' || k === 'hist' || k === 'pol' || k === 'desk') return explainer(X, k);
  if (k === 'recall') return quizCard(X) + glossCard(X);
  return '';
}
function postSection(k, m, X) {
  if (k === 'snap') return card(H3('Where it ranks', `Each row places ${m.name} (dark dot) among the ${D.markets.length} markets in this volume; the tick is the median. Hover any dot for the market.`) + rankDots(m)) +
    card(H3('Profile against the region', 'Each spoke is a percentile among the markets in this volume: the centre is the lowest, the outer ring the highest, the dashed ring the median.') + radar([m])) +
    (has(story(X).peers) ? card(H3('How it compares with its peers') + `<div class="peers">${story(X).peers.map(p => `<div class="peer"><b>${esc(p.name)}</b><p><span class="lab2">Alike</span> ${esc(p.similar)}</p><p><span class="lab2">Different</span> ${esc(p.different)}</p></div>`).join('')}</div>`) : '');
  if (k === 'mon') return corridorStory(X) + digest(X, k);
  if (k === 'rates') return curveStory(X) + digest(X, k);
  return digest(X, k);
}
function quizCard(X) {
  const q = story(X).quiz || []; if (!q.length) return '';
  return card(H3('Test yourself', 'Think of the answer, then click to reveal it.') + `<div class="quiz">${q.map(x => `<details class="qz"><summary>${esc(x.q)}</summary><p>${esc(x.a)}</p>${deeper(X, x.ch, null, x.at)}</details>`).join('')}</div>`);
}
function glossCard(X) {
  const g = story(X).glossary || []; if (!g.length) return '';
  return card(H3('Terms used for this market') + `<dl class="gloss">${g.map(x => `<dt>${esc(x.term)}</dt><dd>${esc(x.plain)}</dd>`).join('')}</dl>`);
}
function drawV3(m, X, box) {
  drawStruct(m, X); drawPath('#ch-path', X); drawSpread(m, X); drawCarry(m, X); wireChain(box, X); wireGoto(box);
}

/* ---------- country vs country ---------- */
let CMP = null;
async function renderCompare() {
  const box = $('#v-compare'); if (!box) return;
  if (!CMP) CMP = D.markets.slice(0, 3).map(m => m.slug);
  box.innerHTML = `<div class="prose"><h2>Country against country</h2><p>Pick up to four markets. The page lines them up side by side: the latest numbers, their histories on the same axes, how their central banks and currencies are set up, and where each sits in its rate cycle.</p></div>
    <div class="cpick">${D.markets.map(m => `<button type="button" data-s="${esc(m.slug)}" aria-pressed="${CMP.includes(m.slug)}">${esc(m.name)}</button>`).join('')}</div><div id="cmpBody"><p class="loading">Loading</p></div>`;
  box.querySelectorAll('.cpick button').forEach(b => b.onclick = () => { const s = b.dataset.s; if (CMP.includes(s)) { if (CMP.length > 1) CMP = CMP.filter(x => x !== s); } else { CMP = [...CMP, s].slice(-4); } renderCompare(); });
  const ms = CMP.map(s => bySlug[s]).filter(Boolean);
  let Xs; try { Xs = await Promise.all(ms.map(m => loadMarket(m.slug))); } catch (e) { $('#cmpBody').innerHTML = '<p class="empty">The market files could not load. Check the connection and try again.</p>'; return; }
  const pal = [COL.pol, COL.cpi, COL.y10, COL.fx];
  const head = `<tr><th></th>${ms.map((m, j) => `<th><span class="cdot" style="background:${pal[j]}"></span><a href="#m-${esc(m.slug)}" data-open="${esc(m.slug)}">${esc(m.name)}</a></th>`).join('')}</tr>`;
  const row = (lab, f, hl) => { const vs = ms.map((m, j) => f(m, Xs[j])); if (vs.every(v => v == null || v === '')) return ''; return `<tr><th>${esc(lab)}</th>${vs.map(v => `<td>${v == null || v === '' ? '\u2013' : v}</td>`).join('')}</tr>`; };
  const num = (k, d = 2, u = '%') => (m) => { const v = PROF.find(p => p[0] === k)[2](m); return v == null ? null : f2(v, d) + u; };
  const txt = f => (m, X) => esc(f(m, X) || '');
  const ph = (m, X) => { const w = (story(X).where_now || {}).cycle_phase; return w ? esc(cap1(w)) : ''; };
  const t1 = `<table class="dt cmp">${head}
    ${row('Where the cycle stands', ph)}${row('Policy rate (latest)', num('policy'))}${row('Inflation (latest)', num('cpi', 1))}${row('Real policy rate', num('real', 2, 'pp'))}
    ${row('10-year yield', m => liv(m, 'y10') != null ? f2(liv(m, 'y10')) + '%' : null)}${row('Currency vs dollar, past year', m => { const l = m.live && m.live.fx; const v = fxStrength(l, m.live && m.live.fx_inv); return v == null ? null : `<span class="${v >= 0 ? 'up' : 'dn'}">${sgn(v, 1)}%</span>`; })}
    ${row('GDP growth', num('gdp', 1))}${row('Current account', num('ca', 1, '% GDP'))}${row('Budget balance', num('bud', 1, '% GDP'))}${row('Government debt', num('debt', 0, '% GDP'))}
    ${row('Income per head (PPP)', m => st(m, 'gdppc_ppp') != null ? '$' + Math.round(st(m, 'gdppc_ppp')).toLocaleString() : null)}${row('Aged 65 and over', num('old', 1))}${row('Reserves, months of imports', num('res', 1, ''))}</table>`;
  const t2 = `<table class="dt cmp">${head}
    ${row('Central bank', txt((m, X) => ((X.deep.mon || {}).central_bank || {}).name || m.central_bank))}${row('Target', txt((m, X) => ((X.deep.mon || {}).central_bank || {}).target))}
    ${row('Operating target', txt((m, X) => ((X.deep.mon || {}).central_bank || {}).operating_target))}${row('Currency regime', txt((m, X) => ((X.deep.fx || {}).fx || {}).regime || m.fx_regime))}
    ${row('What happens next', txt((m, X) => (story(X).where_now || {}).next_move))}${row('The big picture', txt((m, X) => (story(X).big_picture || {}).headline))}</table>`;
  $('#cmpBody').innerHTML = `${card(H3('The numbers side by side', 'Latest BIS and OECD monthly readings; IMF and World Bank annual figures.') + `<div class="tablewrap">${t1}</div>`)}
    <div class="two">${card(H3('Where each stands in the rate cycle') + cycleClock(ms.map((m, j) => ({ name: m.name, phase: (story(Xs[j]).where_now || {}).cycle_phase, me: true }))))}${card(H3('Profiles overlaid', 'Percentile among the markets in this volume on each spoke; the dashed ring is the median.') + radar(ms))}</div>
    ${card(H3('Policy rates since 2005') + '<div id="cc-pol"></div>')}
    <div class="two">${card(H3('Inflation since 2005') + '<div id="cc-cpi"></div>')}${card(H3('Real policy rates since 2005', 'Policy rate minus inflation.') + '<div id="cc-real"></div>')}</div>
    <div class="two">${card(H3('10-year yields') + '<div id="cc-y10"></div>')}${card(H3('Currencies against the dollar, indexed', 'January 2015 = 100. Above 100: stronger against the dollar than in 2015.') + '<div id="cc-fx"></div>')}</div>
    ${card(H3('How they are set up') + `<div class="tablewrap">${t2}</div>`)}`;
  const since = (a, t = '2005') => (a || []).filter(d => d[0] >= t);
  const L = (key, f) => ms.map((m, j) => ({ label: m.name, data: f(Xs[j], m), color: pal[j], w: 2 }));
  tsChart('#cc-pol', { h: 280, unit: '%', lines: L('p', X => since(X.series.policy)) });
  tsChart('#cc-cpi', { h: 230, unit: '%', lines: L('c', X => since(X.series.cpi)) });
  tsChart('#cc-real', { h: 230, unit: 'pp', lines: L('r', X => { const c = Object.fromEntries(X.series.cpi || []); return since(X.series.policy).filter(d => c[d[0]] != null).map(d => [d[0], +(d[1] - c[d[0]]).toFixed(2)]); }) });
  tsChart('#cc-y10', { h: 230, unit: '%', lines: L('y', X => since(X.series.y10)) });
  tsChart('#cc-fx', { h: 230, unit: '', lines: L('f', X => { const a = since(X.series.fx, '2015-01'); if (!a.length) return []; const b = a[0][1]; return a.map(d => [d[0], +((X.series.fx_inverted ? d[1] / b : b / d[1]) * 100).toFixed(1)]); }) });
  box.querySelectorAll('[data-open]').forEach(a => a.addEventListener('click', ev => ev.preventDefault()));
}
function regionClock() {
  const list = D.markets.map(m => ({ name: m.name, short: m.short || m.name, slug: m.slug, phase: m.phase }));
  if (!list.some(d => d.phase)) return '';
  return card(H3('The rate-cycle clock', 'Every market in this volume placed on the cycle, from the latest data and each country\u2019s explanation. Click a dot to open that market.') + cycleClock(list, true));
}
/* ---------- v4: 60-second brief, story players, balance sheets, IMF, numbers to remember, rate rule, memory gym, search ---------- */
const ccy = m => { const x = String(m.currency || '').match(/\(([A-Z]{3})\)/); return x ? x[1] : 'local'; };
const big = v => { if (v == null || !isFinite(v)) return '\u2013'; const a = Math.abs(v); return a >= 1e12 ? f2(v / 1e12, 2) + 'trn' : a >= 1e9 ? f2(v / 1e9, a >= 1e11 ? 0 : 1) + 'bn' : a >= 1e6 ? f2(v / 1e6, 0) + 'm' : f2(v, 0); };
const money = (v, cur) => v < 0 ? '\u2212' + money(-v, cur) : (cur === 'USD' ? 'US$' + big(v) : big(v) + ' ' + cur);
const pc = (a, b) => b ? Math.round(a / b * 100) : null;
const MONTHS3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const tNice = t => { const [y, mo] = String(t).split('-'); return mo && +mo <= 12 ? `${MONTHS3[+mo - 1]} ${y}` : String(t); };
const monthsBetween = (a, b) => { const [y1, m1] = a.split('-').map(Number), [y2, m2] = b.split('-').map(Number); return (y2 - y1) * 12 + (m2 - m1); };

/* what changed recently, from the live readings */
function changes(m) {
  const L = m.live || {}, out = [];
  const p = L.policy;
  if (p && p.last_move && monthsBetween(p.last_move.t, p.t) <= 4) out.push({ cls: p.last_move.d > 0 ? 'bad' : 'good', t: `${p.last_move.d > 0 ? 'Hiked' : 'Cut'} ${Math.abs(Math.round(p.last_move.d * 100))}bp in ${tNice(p.last_move.t)}` });
  else if (p && p.last_move) out.push({ cls: '', t: `Policy rate unchanged since ${tNice(p.last_move.t)}` });
  const c = L.cpi; if (c && c.y1 != null && Math.abs(c.v - c.y1) >= 1) out.push({ cls: c.v > c.y1 ? 'bad' : 'good', t: `Inflation ${c.v > c.y1 ? 'up' : 'down'} ${f2(Math.abs(c.v - c.y1), 1)}pp on a year ago` });
  const fs = fxStrength(L.fx, L.fx_inv); if (fs != null && Math.abs(fs) >= 8) out.push({ cls: fs > 0 ? 'good' : 'bad', t: `Currency ${fs > 0 ? 'up' : 'down'} ${f2(Math.abs(fs), 0)}% against the dollar in a year` });
  return out;
}
const flags = m => { const c = changes(m); return c.length ? `<div class="flags">${c.map(x => `<span class="flag ${x.cls}">${esc(x.t)}</span>`).join('')}</div>` : ''; };

/* 60-second brief */
function brief60(m, X) {
  const s = story(X), b = s.brief || {}, mem = (s.memory || {}).five || [], wn = s.where_now || {}, im = X.imf || {};
  if (!b.one_line && !mem.length) return '';
  return `<div class="brief"><div class="brief-h"><p class="eyebrow">${esc(m.name)} in 60 seconds</p><p class="b1">${esc(b.one_line || '')}</p>${flags(m)}</div>
    ${mem.length ? `<div class="b5">${mem.map(n => `<div class="b5i"><b>${esc(n.remember_as)}</b><span>${esc(n.label)}</span></div>`).join('')}</div>` : ''}
    <div class="brief-g">${wn.cycle_phase ? `<div><h4>Rate cycle</h4><p><b>${esc(cap1(wn.cycle_phase))}.</b> ${esc(wn.next_move || '')}</p></div>` : ''}
      ${has(b.risks) ? `<div><h4>What could change it</h4>${UL(b.risks)}</div>` : ''}
      ${im.headline ? `<div><h4>The IMF view</h4><p>${esc(im.headline)}</p><a class="see" href="#s-imf" data-goto="imf">More</a></div>` : ''}</div>
    <p class="bnav">Go straight to: <a class="see" href="#s-mem" data-goto="mem">Numbers to remember</a><a class="see" href="#s-rule" data-goto="rule">How the central bank decides</a><a class="see" href="#s-bs" data-goto="bs">Balance sheets</a><a class="see" href="#s-rates" data-goto="rates">Rate history</a><a class="see" href="#s-fx" data-goto="fx">Currency history</a></p></div>`;
}

/* story player: steps through eras on an existing tsChart */
function storyPlayer(sel, st, X, what) {
  const el = typeof sel === 'string' ? $(sel) : sel; const steps = ((st || {}).steps || []).filter(s => s.from && s.to);
  if (!el || !el._draw || !steps.length) return;
  const id = 'sp-' + el.id;
  el.insertAdjacentHTML('afterend', `<div class="splayer" id="${id}"><div class="spbar"><button type="button" data-a="prev" aria-label="Previous era">\u2190</button><button type="button" data-a="play" class="play">Play the story of ${esc(what)}</button><button type="button" data-a="next" aria-label="Next era">\u2192</button><button type="button" data-a="all" class="ghostb">Show all</button><span class="spn"></span></div>
    <div class="sptl">${steps.map((s, i) => `<button type="button" data-i="${i}" title="${esc(s.title)}"><span>${esc(s.from.slice(0, 4))}</span></button>`).join('')}</div><div class="spx" aria-live="polite">${st.intro ? `<p>${esc(st.intro)}</p>` : ''}</div></div>`);
  const box = $('#' + id); let cur = -1, timer = null;
  const show = i => {
    cur = i; const s = steps[i]; el._o.focus = { a: s.from, b: s.to }; el._o.upto = null; el._draw();
    box.querySelectorAll('.sptl button').forEach((b, j) => b.setAttribute('aria-pressed', j === i ? 'true' : 'false'));
    box.querySelector('.spn').textContent = `${i + 1} of ${steps.length}`;
    box.querySelector('.spx').innerHTML = `<p class="spw">${esc(tNice(s.from))} to ${esc(tNice(s.to))}</p><h4>${esc(s.title)}</h4><p><span class="lab2">What happened</span> ${esc(s.what_happened)}</p><p><span class="lab2">Why</span> ${esc(s.why)}</p>${s.market_effect ? `<p><span class="lab2">Markets</span> ${esc(s.market_effect)}</p>` : ''}${deeper(X, s.ch)}`;
  };
  const stop = () => { clearInterval(timer); timer = null; box.querySelector('[data-a=play]').textContent = `Play the story of ${what}`; };
  box.querySelector('[data-a=prev]').onclick = () => { stop(); show(Math.max(0, cur - 1)); };
  box.querySelector('[data-a=next]').onclick = () => { stop(); show(Math.min(steps.length - 1, cur + 1)); };
  box.querySelector('[data-a=all]').onclick = () => { stop(); cur = -1; el._o.focus = null; el._o.upto = null; el._draw(); box.querySelectorAll('.sptl button').forEach(b => b.setAttribute('aria-pressed', 'false')); box.querySelector('.spn').textContent = ''; box.querySelector('.spx').innerHTML = st.intro ? `<p>${esc(st.intro)}</p>` : ''; };
  box.querySelectorAll('.sptl button').forEach(b => b.onclick = () => { stop(); show(+b.dataset.i); });
  box.querySelector('[data-a=play]').onclick = ev => {
    if (timer) { stop(); return; }
    ev.target.textContent = 'Pause'; show(cur < steps.length - 1 ? cur + 1 : 0);
    timer = setInterval(() => { if (!document.body.contains(box)) { stop(); return; } if (cur >= steps.length - 1) { stop(); return; } show(cur + 1); }, 7000);
  };
}

/* corridor and curve stories */
function corridorStory(X) {
  const c = story(X).corridor_story || {}; if (!c.how_to_read && !c.today) return '';
  return card(H3('Reading the corridor') + `<div class="two tight"><div><h4>How to read it</h4><p>${esc(c.how_to_read || '')}</p></div><div><h4>What it says today</h4><p>${esc(c.today || '')}</p></div></div>` +
    (has(c.what_changed) ? `<h4>How the corridor has changed</h4><ol class="steps">${c.what_changed.map(w => `<li>${typeof w === 'string' ? esc(w) : `<span class="when">${esc(w.when || '')}</span><b>${esc(w.change || w.title || '')}</b><p>${esc(w.why || w.detail || '')}</p>`}</li>`).join('')}</ol>` : ''), 'cstory');
}
function curveStory(X) {
  const c = story(X).curve_story || {}; if (!c.how_to_read && !c.now) return '';
  return card(H3('Reading the curve') + `<div class="two tight"><div><h4>How to read it</h4><p>${esc(c.how_to_read || '')}</p></div><div><h4>What it says now</h4><p>${esc(c.now || '')}</p></div></div>`);
}

/* balance sheets */
const BSC = { loss: '#8a3b2e', fa: '#3a6ea5', gov: '#b7862a', bank: '#3c7a4a', ofc: '#2f8f8f', priv: '#7a4f9a', oth: '#9a917f', cash: '#b23a1f', res: '#3a6ea5', mbo: '#6b8e23', ster: '#7a4f9a', bills: '#2f8f8f', nres: '#a0522d', tga: '#b7862a', cap: '#3c7a4a',
  d: '#3a6ea5', pe: '#7a4f9a', pd: '#b7862a', o: '#2f8f8f', fd: '#9a917f' };
function tAccount(A, L, cur, lpu, opt = {}) {
  const base = opt.base || 'LC';
  const neg = (l, other) => l.filter(x => x.v < 0).map(x => ({ k: x.k === 'cap' || /capital/i.test(x.l) ? 'loss' : x.k, l: /capital/i.test(x.l) ? 'Accumulated losses (negative capital, shown here so both sides balance)' : x.l.split(' (')[0] + ' (negative balance, moved to this side)', v: -x.v }));
  const A0 = A, L0 = L; A = A0.filter(x => x.v >= 0).concat(neg(L0)); L = L0.filter(x => x.v >= 0).concat(neg(A0));
  const conv = v => base === 'USD' ? (cur === 'USD' ? v : v * (lpu || 1)) : (cur === 'USD' ? v / (lpu || 1) : v);
  const usd = v => base === 'USD' ? v : v / (lpu || 1);
  const tA = A.reduce((s, x) => s + Math.max(0, x.v), 0), tL = L.reduce((s, x) => s + Math.max(0, x.v), 0), T = Math.max(tA, tL) || 1;
  const col = (list, tot, lab) => `<div class="tcol"><p class="tl">${esc(lab)} <b>${money(conv(tot), cur)}</b></p><div class="tbar">${list.filter(x => x.v > 0).map(x => `<div class="tseg" style="height:${Math.max(2.5, x.v / T * 100)}%;background:${BSC[x.k] || '#9a917f'}" title="${esc(x.l)}: ${money(conv(x.v), cur)}"><span>${x.v / T >= .1 ? esc(x.l.split(' (')[0]) : ''}</span></div>`).join('')}</div>
      <ul class="tleg">${list.map(x => `<li><i style="background:${BSC[x.k] || '#9a917f'}"></i><span>${esc(x.l)}</span><b>${money(conv(x.v), cur)}</b><small>${tot ? Math.round(x.v / tot * 100) + '% of total' : ''}${opt.gdp ? ' \u00b7 ' + f2(usd(x.v) / opt.gdp * 100, 0) + '% of GDP' : ''}</small></li>`).join('')}</ul></div>`;
  return `<div class="tacc">${col(A, tA, opt.al || 'Assets')}${col(L, tL, opt.ll || 'Liabilities')}</div>`;
}
function bsInsights(m, B) {
  const out = [], cb = B.cb, ip = B.iip, g = B.gdp_usd;
  if (cb && cb.A.length) {
    const t = cb.total, get = (l, k) => (l.find(x => x.k === k) || {}).v || 0;
    const fa = get(cb.A, 'fa'), gv = get(cb.A, 'gov'), cash = get(cb.L, 'cash'), res = get(cb.L, 'res'), ster = get(cb.L, 'ster') + get(cb.L, 'bills'), tga = get(cb.L, 'tga');
    if (fa / t > .5) out.push(`Foreign assets are ${pc(fa, t)}% of the central bank's assets: it is first of all a holder of FX reserves, so the currency drives the size of the balance sheet.`);
    else if (gv / t > .4) out.push(`Government bonds are ${pc(gv, t)}% of the central bank's assets: the balance sheet was built by buying government debt (quantitative easing or direct financing), so it is tied closely to the bond market.`);
    if (ster / t > .2) out.push(`About ${pc(ster, t)}% of liabilities are sterilisation instruments (repos, bills or term deposits). The central bank is soaking up surplus cash, usually created when it bought FX, and it pays interest on it.`);
    if (cash / t > .4) out.push(`Banknotes are ${pc(cash, t)}% of liabilities, a large share. Cash still matters here, and printing it is a cheap source of funding for the central bank.`);
    if (res / t > .3) out.push(`Bank reserves are ${pc(res, t)}% of liabilities. With so much spare cash in the banking system, the rate paid on reserves, not their scarcity, is what sets short-term rates (a floor system).`);
    if (tga / t > .15) out.push(`Government deposits are ${pc(tga, t)}% of liabilities. When the treasury spends from this account, cash flows into the banking system, so treasury cash management moves market liquidity.`);
    if (g && cb.lpu) out.push(`The central bank's balance sheet is ${f2(t / cb.lpu / g * 100, 0)}% of GDP.`);
  }
  if (ip && ip.A.length && g) {
    const n = ip.net; out.push(`The country's net foreign position is ${n >= 0 ? 'a creditor' : 'a debtor'} position of ${f2(Math.abs(n) / g * 100, 0)}% of GDP (US$${big(Math.abs(n))}).`);
    const pd = (ip.L.find(x => x.k === 'pd') || {}).v || 0, pe = (ip.L.find(x => x.k === 'pe') || {}).v || 0, rs = (ip.A.find(x => x.k === 'res') || {}).v || 0;
    if (pd + pe > 0) out.push(`Foreigners own US$${big(pd)} of local bonds and US$${big(pe)} of shares (${f2((pd + pe) / g * 100, 0)}% of GDP). This is the money that can leave quickly in a sell-off${rs ? `; FX reserves of US$${big(rs)} cover it ${f2(rs / (pd + pe), 1)} times` : ''}.`);
  }
  return out;
}
function secBS(m, X) {
  const B = X.bs || {};
  if (!B.cb && !B.iip && !B.debt) return `<p class="empty">${esc(B.note || 'The IMF, BIS and national sources used here do not publish a comparable balance sheet for this market.')}</p>`;
  const ins = bsInsights(m, B), lc = ccy(m);
  return `${explainer(X, 'bs')}<div class="bstog" role="group" aria-label="Currency"><span>Show in</span><button type="button" data-c="USD" aria-pressed="true">US dollars</button><button type="button" data-c="${esc(lc)}" aria-pressed="false">${esc(lc === 'local' ? 'Local currency' : lc)}</button></div>
    ${B.cb ? card(H3('The central bank balance sheet', `${B.cb.src}, ${tNice(B.cb.date)}. What it owns (left) against what it owes (right). Hover a block for its size.`) + `<div id="bs-cb"></div>` + (B.cbh && B.cbh.length > 4 ? '<h4>Size over time</h4><div id="ch-cbh"></div>' : '')) : ''}
    ${B.iip ? card(H3('The country balance sheet with the rest of the world', `International investment position, ${B.iip.src || 'IMF'}, ${B.iip.date}. What residents own abroad against what foreigners own here.`) + '<div id="bs-iip"></div>' + (B.iip.hist && B.iip.hist.length > 4 ? '<h4>Foreign assets and liabilities over time (US$bn)</h4><div id="ch-iip"></div>' : '')) : ''}
    ${B.debt ? card(H3('Who owes what at home', `${B.debt_src ? B.debt_src + ' debt and credit' : 'BIS credit to households, companies and the government'}, % of GDP. Debt that grows faster than income is where crises usually start.`) + (B.note && !B.cb && !B.iip ? `<p class="sub">${esc(B.note)}</p>` : '') + '<div id="ch-debt"></div>') : ''}
    ${ins.length ? `<aside class="intu"><h4>What the balance sheets tell you</h4>${UL(ins)}</aside>` : ''}`;
}
function drawBS(m, X, cur) {
  const B = X.bs || {}; cur = cur || 'USD'; const lc = ccy(m); if (lc === 'local' && cur !== 'USD') cur = 'local';
  const g = B.gdp_usd;
  if (B.cb && $('#bs-cb')) $('#bs-cb').innerHTML = B.cb.A.length ? tAccount(B.cb.A, B.cb.L, cur, B.cb.lpu, { gdp: g }) : `<p>Total assets: <b>${money(cur === 'USD' ? B.cb.total / (B.cb.lpu || 1) : B.cb.total, cur)}</b>${g && B.cb.lpu ? ` (${f2(B.cb.total / B.cb.lpu / g * 100, 0)}% of GDP)` : ''}. The breakdown is not published in a comparable form.</p>`;
  if (B.iip && $('#bs-iip')) $('#bs-iip').innerHTML = tAccount(B.iip.A, B.iip.L, cur, B.iip.lpu, { base: 'USD', gdp: g, al: 'Owned abroad', ll: 'Owed to foreigners' });
  if (B.cbh && $('#ch-cbh')) tsChart('#ch-cbh', { h: 200, unit: '', aria: 'Central bank assets over time', lines: [cur === 'USD' ? { label: `Total assets, US$bn (${B.cbh_src || 'BIS'})`, data: B.cbh.map(r => [r[0], r[2] != null ? r[2] : (B.cb && B.cb.lpu === 1 ? r[1] : null)]).filter(r => r[1] != null).map(r => [r[0].length === 4 ? r[0] + '-12' : r[0], r[1]]), color: COL.cpi, w: 2 } : { label: `Total assets, ${lc}bn (${B.cbh_src || 'BIS'})`, data: B.cbh.map(r => [r[0].length === 4 ? r[0] + '-12' : r[0], r[1]]), color: COL.cpi, w: 2 }] });
  if (B.iip && B.iip.hist && $('#ch-iip')) { const q = r => r[0].length === 4 ? r[0] + '-12' : r[0].replace(/-Q(\d)/, (a, n) => '-' + String(n * 3).padStart(2, '0'));
    tsChart('#ch-iip', { h: 200, unit: '', aria: 'Foreign assets and liabilities', lines: [{ label: 'Owned abroad', data: B.iip.hist.map(r => [q(r), r[1]]), color: COL.real, w: 2 }, { label: 'Owed to foreigners', data: B.iip.hist.map(r => [q(r), r[2]]), color: COL.pol, w: 2 }] }); }
  if (B.debt && $('#ch-debt')) { const q = r => r[0].length === 4 ? r[0] + '-12' : r[0].replace(/-Q(\d)/, (a, n) => '-' + String(n * 3).padStart(2, '0'));
    const N = { H: ['Households', COL.cpi], N: ['Companies', COL.fx], G: ['Government', COL.y10], P: ['Private sector, bank credit', COL.fx] };
    tsChart('#ch-debt', { h: 220, unit: '%', aria: 'Debt by sector', lines: Object.keys(N).filter(k => B.debt[k]).map(k => ({ label: N[k][0] + ' (% of GDP)', data: B.debt[k].map(r => [q(r), r[1]]), color: N[k][1], w: 2 })) }); }
}

/* IMF */
function secIMF(m, X) {
  const im = X.imf;
  if (!im && X.imf_weo) { const W = X.imf_weo, r = k => (W.rows.find(x => x[0].startsWith(k)) || [0, []])[1];
    const g = r('Real GDP'), ca = r('Current account'), d = r('Government gross'), cpi = r('Consumer');
    return `<p class="muted">Taiwan is not a member of the IMF, so there is no Article IV country review. The IMF still publishes figures and projections for Taiwan (as \u201cTaiwan Province of China\u201d) in its World Economic Outlook, shown here. The central bank (CBC) and the statistics agency (DGBAS) remain the main official sources.</p>
    ${card(H3('IMF World Economic Outlook figures', 'Each row is one measure; read across for the IMF path. Columns from 2026 are IMF projections, not outturns.') + tbl(['Measure'].concat(W.years.map(String)), W.rows.map(x => [esc(x[0])].concat(x[1].map(v => v == null ? '\u2013' : f2(v, 1))))) + `<p class="sub">Source: ${esc(W.src)}, <a href="${esc(safeUrl(W.url))}" target="_blank" rel="noopener">IMF data portal</a>.</p>`)}
    <aside class="intu"><h4>What it means for a trader</h4><p>The IMF sees growth of ${f2(g[2], 1)}% in 2026 slowing to ${f2(g[3], 1)}% in 2027 as the AI-chip export surge matures, inflation near ${f2(cpi[2], 1)}%, a current-account surplus of about ${f2(ca[2], 0)}% of GDP and government debt of only ${f2(d[2], 0)}% of GDP. A surplus that large is the savings that life insurers recycle abroad, which is why the Taiwan dollar and insurer hedging matter more for rates than the budget does.</p></aside>
    ${imfChLinks()}`; }
  if (!im) return `<p class="empty">${m.slug === 'taiwan' ? 'Taiwan is not a member of the IMF, so there is no IMF country review. The central bank and the statistics agency are the main official sources.' : 'No recent IMF country assessment was found for this market.'}</p>`;
  const u = safeUrl(im.url);
  const blk = (t, v) => v ? `<div class="imfb"><h4>${esc(t)}</h4><p>${esc(v)}</p></div>` : '';
  return `${card(`<p class="eyebrow">${esc(im.kind || 'IMF assessment')} \u00b7 ${esc(im.date || '')}</p><h3>${esc(im.headline)}</h3>${has(im.key_messages) ? `<ol class="imfk">${im.key_messages.map(k => `<li>${esc(k)}</li>`).join('')}</ol>` : ''}${u ? `<p><a class="btn ghost" href="${esc(safeUrl(u))}" target="_blank" rel="noopener">Read the IMF statement</a></p>` : ''}`, 'imfc')}
    <div class="imfg">${blk('Outlook', im.outlook)}${blk('Monetary policy', im.monetary)}${blk('The currency', im.fx)}${blk('Fiscal policy', im.fiscal)}${blk('Banks and financial stability', im.financial)}</div>
    <div class="two">${has(im.risks) ? card(H3('Risks the IMF flags') + UL(im.risks)) : ''}${has(im.recommendations) ? card(H3('What the IMF recommends') + UL(im.recommendations)) : ''}</div>
    ${has(im.forecasts) ? card(H3('IMF forecasts') + tbl(['Measure', 'IMF figure'], im.forecasts.map(f => [esc(f.label), esc(f.value)]))) : ''}
    ${im.trader_take ? `<aside class="intu"><h4>What it means for a trader</h4><p>${esc(im.trader_take)}</p></aside>` : ''}
    ${imfChLinks()}`;
}
function imfChLinks() {
  const c = D.imfch; if (!c) return '';
  return `<p class="chips"><span class="chip"><b>Whole-region IMF chapter</b><a href="${esc(safeUrl(c.primer))}" target="_blank" rel="noopener">Primer</a><a href="${esc(safeUrl(c.slides))}" target="_blank" rel="noopener">Slides</a><a href="#ideas-imf">Side by side</a></span></p>`;
}
function imfRegion() {
  const c = D.imfch; if (!c || !has(c.rows)) return '';
  const slug = n => { const m = D.markets.find(x => x.name.toLowerCase() === String(n).toLowerCase()); return m ? `<a href="#m-${esc(m.slug)}">${esc(n)}</a>` : esc(n); };
  return card(`${H3('What the IMF says about the region', 'The latest IMF assessment of every market, side by side. Click a market to open its full IMF section.')}
    <p>${esc(c.intro || '')}</p>
    <div class="tscroll">${tbl(['Market', 'Growth', 'Inflation', 'Monetary advice', 'FX advice', 'Fiscal advice'], c.rows.map(r => [`<b>${slug(r.market)}</b><br><small>${esc(r.date || '')}</small>`, esc(r.growth), esc(r.inflation), esc(r.monetary), esc(r.fx), esc(r.fiscal)]))}</div>
    <div class="two">${has(c.themes) ? `<div><h4>Common themes</h4>${c.themes.map(t => `<p><b>${esc(t.title)}.</b> ${esc(t.body)}</p>`).join('')}</div>` : ''}${has(c.divergences) ? `<div><h4>Where the advice diverges</h4>${UL(c.divergences)}${has(c.watch) ? `<h4>What to watch next</h4>${UL(c.watch)}` : ''}</div>` : ''}</div>
    ${imfChLinks()}`, 'imfreg');
}

/* numbers to remember + then and now */
const YRS = [2000, 2008, 2015, 2020];
function atYear(series, y) { const a = (series || []).filter(d => String(d[0]).startsWith(String(y))); return a.length ? a.reduce((s, d) => s + d[1], 0) / a.length : null; }
function thenNow(m, X) {
  const S = X.series || {}, A = S.annual || {}, R = (D.annMed || {}).reg || {};
  const last = (a) => a && a.length ? a[a.length - 1] : null;
  const ann = (k, y) => { const r = (A[k] || []).find(d => d[0] === y); return r ? r[1] : null; };
  const med = (k, y) => { const r = (R[k] || []).find(d => d[0] === y); return r ? r[1] : null; };
  const fxIdx = y => { const b = atYear(S.fx, 2015), v = atYear(S.fx, y); return b && v ? (S.fx_inverted ? v / b : b / v) * 100 : null; };
  const rows = [
    ['Policy rate', '%', y => atYear(S.policy, y), () => (last(S.policy) || [])[1], null],
    ['Inflation', '%', y => atYear(S.cpi, y), () => (last(S.cpi) || [])[1], 'cpi_inflation'],
    ['GDP growth', '%', y => ann('gdp_growth', y), null, 'gdp_growth'],
    ['Current account, % GDP', '', y => ann('current_account_gdp', y), null, 'current_account_gdp'],
    ['Budget balance, % GDP', '', y => ann('fiscal_balance_gdp', y), null, 'fiscal_balance_gdp'],
    ['Government debt, % GDP', '', y => ann('gov_debt_gdp', y), null, 'gov_debt_gdp'],
    ['Currency vs US$ (2015 = 100)', '', fxIdx, () => { const b = atYear(S.fx, 2015), v = (last(S.fx) || [])[1]; return b && v ? (S.fx_inverted ? v / b : b / v) * 100 : null; }, null]];
  const nowY = new Date().getFullYear();
  const body = rows.map(([lab, u, f, nowf, mk]) => {
    const cells = YRS.map(y => f(y)); const now = nowf ? nowf() : ann(mk, nowY) ?? ann(mk, nowY - 1);
    if ([...cells, now].every(v => v == null)) return '';
    const md = mk ? YRS.map(y => med(mk, y)) : [];
    return `<tr><th>${esc(lab)}</th>${cells.map((v, i) => `<td>${v == null ? '\u2013' : f2(v, 1) + u}${md[i] != null ? `<small>region ${f2(md[i], 1)}</small>` : ''}</td>`).join('')}<td class="now">${now == null ? '\u2013' : f2(now, 1) + u}</td></tr>`;
  }).join('');
  return card(H3('Then and now', `${m.name} at four turning points: 2000 (after the 1990s crises), 2008 (the global financial crisis), 2015 (the commodity bust and the dollar's surge) and 2020 (the pandemic). The small figure in each cell is the median for the region. Annual averages from BIS, IMF and OECD data.`) + `<div class="tablewrap"><table class="dt tn"><thead><tr><th></th>${YRS.map(y => `<th>${y}</th>`).join('')}<th>Now</th></tr></thead><tbody>${body}</tbody></table></div>`);
}
function ladder(m) {
  const L = m.live || {}; const us = (D.global.find(g => g.slug === 'united-states') || {}).live || {};
  const [tlo, thi] = targetBand(m);
  const pts = [['Policy rate', L.policy && L.policy.v, COL.pol], ['Inflation', L.cpi && L.cpi.v, COL.cpi], ['10-year yield', L.y10 && L.y10.v, COL.y10], ['Inflation target', tlo != null ? (thi != null ? (tlo + thi) / 2 : tlo) : null, COL.real], [m.slug === 'united-states' ? null : 'US policy rate', us.policy && us.policy.v, '#5b6770']].filter(p => p[0] && p[1] != null && isFinite(p[1]));
  if (pts.length < 2) return '';
  const lo = Math.min(0, ...pts.map(p => p[1])), hi = Math.max(...pts.map(p => p[1])) * 1.08 + .5;
  const H = 260, y = v => 14 + (hi - v) / (hi - lo) * (H - 28);
  const sorted = pts.slice().sort((a, b) => b[1] - a[1]); let lastY = -99; const lab = sorted.map(p => { let yy = y(p[1]); if (yy - lastY < 17) yy = lastY + 17; lastY = yy; return [p, yy]; });
  return card(H3('The number ladder', 'The key rates in order, top to bottom. The gaps between them tell the story: policy rate above inflation means tight; the 10-year above the policy rate means the market expects higher rates or wants a premium for lending long.') +
    `<svg viewBox="0 0 360 ${H}" class="ladder" role="img" aria-label="Number ladder"><line x1="120" x2="120" y1="10" y2="${H - 10}" class="lax"/>${lo < 0 ? `<line x1="110" x2="130" y1="${y(0)}" y2="${y(0)}" class="lax"/><text x="104" y="${y(0) + 4}" text-anchor="end" class="ctx">0%</text>` : ''}
      ${lab.map(([p, yy]) => `<circle cx="120" cy="${y(p[1])}" r="6" fill="${p[2]}"/><line x1="126" x2="150" y1="${y(p[1])}" y2="${yy}" stroke="${p[2]}"/><text x="156" y="${yy + 4}" class="ltx"><tspan font-weight="700">${f2(p[1], 2)}%</tspan> ${esc(p[0])}</text>`).join('')}</svg>`);
}
function secMem(m, X) {
  const s = story(X), mm = s.memory || {}, five = mm.five || [];
  if (!five.length) return '<p class="empty">Memory anchors are not available for this market yet.</p>';
  return `${mm.story_line ? `<div class="bigp"><p class="eyebrow">The five numbers as one sentence</p><h3 class="bph">${esc(mm.story_line)}</h3></div>` : ''}
    <div class="mem5">${five.map((n, i) => `<div class="memc"><span class="mkn">${i + 1}</span><p class="mlab">${esc(n.label)}</p><p class="mra">${esc(n.remember_as)}</p><p class="mex">Exact: ${esc(n.exact)}</p><p class="mhook">${esc(n.hook)}</p>${n.compare ? `<p><span class="lab2">Against peers</span> ${esc(n.compare)}</p>` : ''}${n.then ? `<p><span class="lab2">In history</span> ${esc(n.then)}</p>` : ''}</div>`).join('')}</div>
    <div class="two">${ladder(m)}${has(mm.rules_of_thumb) ? card(H3('Rules of thumb', 'Sensitivities worth knowing by heart.') + UL(mm.rules_of_thumb)) : ''}</div>
    ${card(H3('Guess the number', 'Move each slider to your best guess, then reveal. Recall beats rereading: guessing first, even wrongly, makes the real number stick.') + `<div class="drill">${five.filter(n => typeof n.value === 'number').map((n, i) => { const v = n.value, mx = Math.max(10, Math.abs(v) * 2.2), mn = v < 0 ? -mx : 0; return `<div class="dr" data-v="${v}"><label>${esc(n.label)}<input type="range" min="${mn.toFixed(1)}" max="${mx.toFixed(1)}" step="${mx > 200 ? 1 : .1}" value="${((mn + mx) / 2).toFixed(1)}"></label><output>${f2((mn + mx) / 2, 1)}</output><button type="button">Reveal</button><span class="ans" aria-live="polite"></span></div>`; }).join('')}</div>`)}
    ${thenNow(m, X)}
    ${has(mm.identity_clues) ? card(H3('How to recognise it', 'Clues that point to this country and no other.') + UL(mm.identity_clues)) : ''}
    <p class="bnav">Practise across all markets in the <a class="see" href="#gym" data-view="gym">Memory gym</a>.</p>`;
}
function wireDrill(box) {
  box.querySelectorAll('.dr').forEach(d => { const r = d.querySelector('input'), o = d.querySelector('output'), a = d.querySelector('.ans');
    r.oninput = () => { o.textContent = f2(+r.value, 1); };
    d.querySelector('button').onclick = () => { const v = +d.dataset.v, g = +r.value, err = Math.abs(g - v), rel = err / Math.max(1, Math.abs(v));
      a.textContent = `${f2(v, 2)}. ${rel < .1 ? 'Spot on.' : rel < .3 ? 'Close.' : 'Worth another look.'}`; a.className = 'ans ' + (rel < .1 ? 'good' : rel < .3 ? '' : 'bad'); }; });
}

/* how the central bank decides */
function secRule(m, X) {
  const p = story(X).policy_formula || {}; if (!p.target_measure) return '<p class="empty">Not available for this market yet.</p>';
  const r = p.rule || {}, L = m.live || {}, [tlo, thi] = targetBand(m);
  const infl = r.inflation_now ?? (L.cpi ? L.cpi.v : val(m, 'cpi_inflation')) ?? 2, tgt = r.target ?? (tlo != null ? (thi != null ? (tlo + thi) / 2 : tlo) : 2);
  const rs = r.neutral_real ?? 1, gap = r.gap_now ?? 0, a = r.a_infl ?? .5, b = r.b_gap ?? .5;
  const act = L.policy ? L.policy.v : val(m, 'policy_rate');
  const sl = (id, lab, v, mn, mx, st) => `<label class="tsl"><span>${esc(lab)}</span><input type="range" id="${id}" min="${mn}" max="${mx}" step="${st}" value="${v}"><output>${f2(v, 2)}</output></label>`;
  const infMax = Math.max(10, Math.ceil(infl * 2 + 2));
  return `${card(`<p class="eyebrow">The target</p><h3>${esc(p.target_measure)}</h3><div class="two tight"><div>${kv([['Target', p.target_level], ['Horizon', p.horizon]])}</div><div><p>${esc(p.why_measure || '')}</p></div></div>`, 'tgtc')}
    ${has(p.inputs) ? card(H3('The inputs the central bank weighs', 'The official series behind each decision, how each is used and where to find it.') + tbl(['Input', 'Official series', 'How it is used', 'Latest', 'Published'], p.inputs.map(i => [esc(i.input), esc(i.series), esc(i.how_used), esc(i.latest), esc(i.release)]))) : ''}
    ${card(H3('Try the rule yourself', 'A simple rule of the kind economists use to check whether policy is tight or loose: neutral real rate + inflation + ' + 'a share of the inflation miss + a share of the slack. Move the sliders and compare the answer with the actual rate.') +
      `<div class="taylor" data-act="${act ?? ''}" data-anchor="${r.anchor_rate ?? ''}">${sl('t-rs', 'Neutral real rate', rs, -1, 6, .1)}${sl('t-pi', 'Inflation now', +(+infl).toFixed(2), -2, infMax, .1)}${sl('t-tg', 'Inflation target', tgt, 0, 8, .1)}${sl('t-gap', esc(r.gap_name || 'Output gap') + ' (positive = overheating)', gap, -6, 6, .1)}${sl('t-a', 'Weight on the inflation miss', a, 0, 2, .05)}${sl('t-b', 'Weight on the gap', b, 0, 2, .05)}
        <div class="tout"><div class="tbars"></div><p class="tmsg" aria-live="polite"></p></div></div><p class="sub">${esc(r.explain || '')}</p>`)}
    <div class="two">${has(p.signals) ? card(H3('Signals of the next move') + `<dl class="kv">${p.signals.map(s => `<dt>${esc(s.tool)}</dt><dd>${esc(s.what_it_tells)}</dd>`).join('')}</dl>`) : ''}${has(p.watch_calendar) ? card(H3('The data calendar to watch') + tbl(['Release', 'When', 'Why it matters'], p.watch_calendar.map(c => [esc(c.release), esc(c.when), esc(c.why)]))) : ''}</div>`;
}
function wireTaylor(box) {
  const t = box.querySelector('.taylor'); if (!t) return;
  const g = id => +t.querySelector('#' + id).value, act = t.dataset.act === '' ? null : +t.dataset.act;
  const upd = () => {
    t.querySelectorAll('input').forEach(i => { i.nextElementSibling.textContent = f2(+i.value, 2); });
    const pi = g('t-pi'), rule = g('t-rs') + pi + g('t-a') * (pi - g('t-tg')) + g('t-b') * g('t-gap');
    const mx = Math.max(1, rule, act || 0) * 1.15, w = v => Math.max(0, v / mx * 100);
    t.querySelector('.tbars').innerHTML = `<div class="tb"><span>Rule</span><i style="width:${w(rule)}%;background:${COL.cpi}"></i><b>${f2(rule, 2)}%</b></div>${act != null ? `<div class="tb"><span>Actual</span><i style="width:${w(act)}%;background:${COL.pol}"></i><b>${f2(act, 2)}%</b></div>` : ''}`;
    const d = act != null ? act - rule : null;
    t.querySelector('.tmsg').textContent = d == null ? '' : Math.abs(d) < .5 ? 'The actual rate is close to what the simple rule suggests.' : d > 0 ? `The actual rate is ${f2(d, 2)}pp above the rule: policy is tighter than the simple rule says, for example to protect the currency, rebuild credibility or lean against inflation expectations.` : `The actual rate is ${f2(-d, 2)}pp below the rule: policy is looser than the simple rule says, for example because the central bank expects inflation to fall, worries about growth or financial stability, or is tied to a peg.`;
  };
  t.querySelectorAll('input').forEach(i => i.oninput = upd); upd();
}

/* ---------- memory gym ---------- */
const GKEY = 'gym:' + (D.book || '');
const ghash = id => { let h = 5381; for (let i = 0; i < id.length; i++) h = ((h * 33) ^ id.charCodeAt(i)) >>> 0; return (h % 1679616).toString(36).padStart(4, '0'); };
const gck = () => GKEY.replace(/[^a-z0-9]/gi, '_');
const graw = () => { try { const m = document.cookie.split('; ').find(x => x.startsWith(gck() + '=')); const o = {}; if (m) decodeURIComponent(m.split('=')[1]).split('.').forEach(t => { if (t.length === 5) o[t.slice(0, 4)] = +t[4]; }); return o; } catch (e) { return {}; } };
const gload = () => { const r = graw(), o = {}; gymCards().forEach(c => { const k = ghash(c.id); if (r[k] != null) o[c.id] = r[k]; }); return o; };
const gsave = s => { try { const t = Object.entries(s).filter(([, v]) => v > 0).map(([k, v]) => ghash(k) + Math.min(5, v)).join('.'); document.cookie = `${gck()}=${encodeURIComponent(t)}; max-age=31536000; path=/; SameSite=Lax`; } catch (e) { /* cookies off */ } };
const GM = [['policy', 'Policy rate', m => liv(m, 'policy'), '%'], ['cpi', 'Inflation', m => liv(m, 'cpi'), '%'], ['y10', '10-year yield', m => liv(m, 'y10'), '%'],
  ['real', 'Real policy rate', m => liv(m, 'policy') != null && liv(m, 'cpi') != null ? liv(m, 'policy') - liv(m, 'cpi') : null, 'pp'], ['debt', 'Government debt, % GDP', m => val(m, 'gov_debt_gdp'), '%'],
  ['ca', 'Current account, % GDP', m => val(m, 'current_account_gdp'), '%'], ['gdp', 'GDP growth', m => val(m, 'gdp_growth'), '%'], ['ppc', 'GDP per head, US$', m => val(m, 'gdp_per_capita_usd'), '']];
function gymCards() {
  const c = [];
  D.markets.forEach(m => {
    (m.mem || []).forEach((n, i) => { if (typeof n.value === 'number') c.push({ id: `n:${m.slug}:${i}`, kind: 'num', m, n }); });
    if (has(m.clues)) c.push({ id: `w:${m.slug}`, kind: 'who', m });
    const h = (m.live && m.live.policy && m.live.policy.h) || []; [['2015-06', 'mid-2015'], ['2020-06', 'mid-2020'], ['2022-12', 'the end of 2022']].forEach(([t, lab]) => { const r = h.find(d => d[0] === t); if (r) c.push({ id: `h:${m.slug}:${t}`, kind: 'hist', m, t, lab, v: r[1] }); });
  });
  if (IDEAS) Object.entries(IDEAS.items).forEach(([i, it]) => (it.recall || []).forEach((r, k) => c.push({ id: `i:${i}:${k}`, kind: 'idea', i: +i, r })));
  for (let i = 0; i < D.markets.length; i++) for (const g of GM) c.push({ id: `p:${D.markets[i].slug}:${g[0]}`, kind: 'pair', m: D.markets[i], g });
  return c;
}
function renderGym() {
  const box = $('#v-gym'); if (!box) return;
  if (!IDEAS) { loadIdeas().then(() => renderGym()); return; }
  const S = gload(); const cards = gymCards();
  const due = cards.map(c => ({ c, w: [8, 4, 2, 1, .5][Math.min(4, S[c.id] || 0)] }));
  const pick = (mode) => { const pool = due.filter(d => mode === 'all' || d.c.kind === mode); const tot = pool.reduce((s, d) => s + d.w, 0); let r = Math.random() * tot; for (const d of pool) { r -= d.w; if (r <= 0) return d.c; } return pool[0] && pool[0].c; };
  const known = Object.values(S).filter(v => v >= 3).length;
  box.innerHTML = `<div class="prose"><h2>Memory gym</h2><p>Short drills that build the mental map: each market's anchor numbers, which market is higher on what, what rates were at past turning points, and the clues that identify each country. Cards you get wrong come back more often; cards you know come back less. Progress is saved in this browser only.</p></div>
    <div class="gbar"><div class="cpick">${[['all', 'Mixed'], ['num', 'Anchor numbers'], ['pair', 'Higher or lower'], ['hist', 'Then and now'], ['who', 'Which country'], ['idea', 'Region-wide ideas']].map(([k, t]) => `<button type="button" data-m="${k}" aria-pressed="${(window.GMODE || 'all') === k}">${t}</button>`).join('')}</div><p class="gsc">${known} of ${cards.length} cards known well <button type="button" class="ghostb" id="greset">Reset</button></p></div>
    <div class="gcard" id="gcard"></div>`;
  box.querySelectorAll('.gbar .cpick button').forEach(b => b.onclick = () => { window.GMODE = b.dataset.m; renderGym(); });
  $('#greset').onclick = () => { gsave({}); renderGym(); };
  const next = () => {
    const c = pick(window.GMODE || 'all'); const el = $('#gcard'); if (!c) { el.innerHTML = '<p class="empty">No cards in this set.</p>'; return; }
    const mark = ok => { const s = gload(); s[c.id] = ok ? Math.min(5, (s[c.id] || 0) + 1) : 0; gsave(s); };
    const foot = (ok, msg, slug) => `<p class="gres ${ok ? 'good' : 'bad'}">${ok ? 'Right.' : 'Not quite.'} ${msg}</p><p><button type="button" class="play" id="gnext">Next card</button> <a class="see" href="#m-${esc(slug)}" data-open="${esc(slug)}">Open ${esc(bySlug[slug].name)}</a></p>`;
    const wire = () => { $('#gnext').onclick = () => renderGym(); el.querySelectorAll('[data-open]').forEach(a => a.addEventListener('click', ev => ev.preventDefault())); };
    if (c.kind === 'num' || c.kind === 'hist') {
      const v = c.kind === 'num' ? c.n.value : c.v, q = c.kind === 'num' ? `${c.m.name}: ${c.n.label}` : `${c.m.name}: what was the policy rate in ${c.lab}?`;
      const mx = Math.max(10, Math.abs(v) * 2.2), mn = v < 0 ? -mx : 0;
      el.innerHTML = `<p class="eyebrow">${c.kind === 'num' ? 'Anchor number' : 'Then and now'}</p><h3>${esc(q)}</h3><div class="dr"><input type="range" min="${mn.toFixed(1)}" max="${mx.toFixed(1)}" step="${mx > 200 ? 1 : .1}" value="${((mn + mx) / 2).toFixed(1)}" aria-label="Your guess"><output>${f2((mn + mx) / 2, 1)}</output><button type="button" class="play">Check</button></div><div class="gout"></div>`;
      const r = el.querySelector('input'); r.oninput = () => { el.querySelector('output').textContent = f2(+r.value, 1); };
      el.querySelector('.dr button').onclick = () => { const rel = Math.abs(+r.value - v) / Math.max(1, Math.abs(v)); const ok = rel < .2; mark(ok);
        const now = liv(c.m, 'policy');
        el.querySelector('.gout').innerHTML = foot(ok, c.kind === 'num' ? `${c.n.exact}. Remember it as ${c.n.remember_as}. ${c.n.hook || ''}` : `It was ${f2(v, 2)}%${now != null ? `; today it is ${f2(now, 2)}%` : ''}.`, c.m.slug); wire(); };
    } else if (c.kind === 'pair') {
      const g = c.g, others = D.markets.filter(x => x.slug !== c.m.slug && g[2](x) != null && g[2](c.m) != null && Math.abs(g[2](x) - g[2](c.m)) > .05);
      if (!others.length) { renderGym(); return; }
      const o = others[Math.floor(Math.random() * others.length)], pair = Math.random() < .5 ? [c.m, o] : [o, c.m];
      el.innerHTML = `<p class="eyebrow">Higher or lower</p><h3>Which has the higher ${esc(g[1].replace(/^[A-Z](?=[a-z])/, x => x.toLowerCase()))}?</h3><div class="gpair">${pair.map(x => `<button type="button" data-s="${esc(x.slug)}">${esc(x.name)}</button>`).join('')}</div><div class="gout"></div>`;
      el.querySelectorAll('.gpair button').forEach(b => b.onclick = () => { const hi = g[2](pair[0]) > g[2](pair[1]) ? pair[0] : pair[1]; const ok = b.dataset.s === hi.slug; mark(ok);
        const fv = x => g[0] === 'ppc' ? 'US$' + Math.round(g[2](x)).toLocaleString() : f2(g[2](x), 1) + g[3];
        el.querySelector('.gout').innerHTML = foot(ok, `${pair[0].name} ${fv(pair[0])}, ${pair[1].name} ${fv(pair[1])}.`, c.m.slug); wire(); el.querySelectorAll('.gpair button').forEach(x => x.disabled = true); });
    } else if (c.kind === 'idea') {
      el.innerHTML = `<p class="eyebrow">Region-wide idea \u00b7 ${esc(ideaTitle(c.i))}</p><h3>${esc(c.r.q)}</h3><p><button type="button" class="play" id="gshow">Show the answer</button></p><div class="gout"></div>`;
      $('#gshow').onclick = () => { $('#gshow').disabled = true; el.querySelector('.gout').innerHTML = `<p class="gans">${esc(c.r.a)}</p><p>Did you have it? <button type="button" class="play" data-ok="1">Yes</button> <button type="button" class="ghostb" data-ok="0">Not yet</button> <a class="see" href="#i-${c.i}">Open the idea</a></p>`;
        el.querySelectorAll('[data-ok]').forEach(b => b.onclick = () => { mark(b.dataset.ok === '1'); renderGym(); }); };
    } else {
      const opts = [c.m, ...D.markets.filter(x => x.slug !== c.m.slug).sort(() => Math.random() - .5).slice(0, 3)].sort(() => Math.random() - .5);
      el.innerHTML = `<p class="eyebrow">Which country</p><h3>Which market is this?</h3>${UL(c.m.clues)}<div class="gpair">${opts.map(x => `<button type="button" data-s="${esc(x.slug)}">${esc(x.name)}</button>`).join('')}</div><div class="gout"></div>`;
      el.querySelectorAll('.gpair button').forEach(b => b.onclick = () => { const ok = b.dataset.s === c.m.slug; mark(ok); el.querySelector('.gout').innerHTML = foot(ok, `It is ${c.m.name}.`, c.m.slug); wire(); el.querySelectorAll('.gpair button').forEach(x => x.disabled = true); });
    }
  };
  next();
}

/* ---------- search across the dashboard ---------- */
let SIDX = null;
async function buildIndex() {
  if (SIDX) return SIDX;
  const docs = [];
  D.markets.forEach(m => {
    docs.push({ slug: m.slug, sec: 'snap', title: m.name, text: [m.name, m.currency, m.fx_regime, m.central_bank, (m.brief || {}).one_line, ...(m.alias || [])].join(' ') });
    (m.mem || []).forEach(n => docs.push({ slug: m.slug, sec: 'mem', title: `${m.name}: ${n.label}`, text: `${n.label} ${n.exact} ${n.hook}` }));
  });
  (D.chapters || []).forEach((c, i) => docs.push({ ch: i, title: c.title, text: `${c.title} ${c.volname || ''}` }));
  const Xs = await Promise.all(D.markets.map(m => loadMarket(m.slug).catch(() => null)));
  Xs.forEach((X, j) => { if (!X) return; const m = D.markets[j], s = story(X);
    (s.sections || []).forEach(x => docs.push({ slug: m.slug, sec: SBACK[x.key] || 'snap', title: `${m.name}: ${SNAME(x.key)}`, text: [...(x.explain || []), ...(x.intuition || []), x.misconception || ''].join(' ') }));
    (s.glossary || []).forEach(g => docs.push({ slug: m.slug, sec: 'recall', title: `${m.name}: ${g.term}`, text: `${g.term} ${g.plain}` }));
    const pf = s.policy_formula || {}; if (pf.target_measure) docs.push({ slug: m.slug, sec: 'rule', title: `${m.name}: how the central bank decides`, text: [pf.target_measure, pf.why_measure, ...(pf.inputs || []).map(i => i.input + ' ' + i.series)].join(' ') });
    if (X.imf) docs.push({ slug: m.slug, sec: 'imf', title: `${m.name}: what the IMF says`, text: [X.imf.headline, ...(X.imf.key_messages || []), X.imf.monetary, X.imf.fx, X.imf.fiscal].join(' ') });
  });
  const I = await loadIdeas(); Object.entries(I.items).forEach(([i, it]) => docs.push({ idea: +i, title: `Region-wide idea: ${ideaTitle(+i)}`, text: [it.one_line, it.big_idea, it.why_it_matters, ...(it.terms || []).map(t => t.term + ' ' + t.gloss), ...(it.flow || []).map(f => f.label)].join(' ') }));
  return (SIDX = docs);
}
function wfName(t, x, y) { t = String(t || ''); if (t.length <= 30) return esc(t); const w = t.split(' '); let a = '', i = 0; while (i < w.length && (a + ' ' + w[i]).trim().length <= Math.ceil(t.length / 2)) a = (a + ' ' + w[i++]).trim(); if (!a) a = w[i++]; const b = w.slice(i).join(' '); return `<tspan x="${x}" y="${y - 7}">${esc(a)}</tspan><tspan x="${x}" y="${y + 8}">${esc(b)}</tspan>`; }
function snippet(t, q) { const i = Math.max(0, t.toLowerCase().indexOf(q[0])); const ends = [...t.matchAll(/[.?](?=\s+[A-Z\u201c(])/g)].map(m => m.index + 1); let a = 0, b = t.length; for (const e of ends) { if (e <= i) a = e; else { b = e; break; } } return t.slice(a, b).trim(); }
async function runSearch(qs) {
  const out = $('#sres'); const q = qs.toLowerCase().split(/\s+/).filter(w => w.length > 1);
  if (!q.length) { out.hidden = true; return; }
  out.hidden = false; out.innerHTML = '<p class="loading">Searching</p>';
  const docs = await buildIndex();
  const hits = docs.map(d => { const t = (d.title + ' ' + d.text).toLowerCase(); let sc = 0; for (const w of q) { if (!t.includes(w)) return null; sc += d.title.toLowerCase().includes(w) ? 3 : 1; } return { d, sc }; }).filter(Boolean).sort((a, b) => b.sc - a.sc).slice(0, 14);
  out.innerHTML = hits.length ? hits.map(({ d }) => d.idea != null ? `<a class="sr" href="#i-${d.idea}"><b>${esc(d.title)}</b><span>${esc(snippet(d.text, q))}</span></a>` : d.ch != null ? `<a class="sr" href="${esc(safeUrl(D.chapters[d.ch].primer))}" target="_blank" rel="noopener"><b>Chapter: ${esc(d.title)}</b><span>Open the chapter primer</span></a>` : `<a class="sr" href="#m-${esc(d.slug)}" data-slug="${esc(d.slug)}" data-sec="${esc(d.sec)}"><b>${esc(d.title)}</b><span>${esc(snippet(d.text, q))}</span></a>`).join('') : '<p class="empty">No matches. Try a market, a term such as carry or peg, or a central bank.</p>';
  out.querySelectorAll('a[href^="#i-"]').forEach(a => a.addEventListener('click', () => { out.hidden = true; }));
  out.querySelectorAll('[data-slug]').forEach(a => a.onclick = async ev => { ev.preventDefault(); out.hidden = true; await openMarket(a.dataset.slug); const t = document.getElementById('s-' + a.dataset.sec); if (t) window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - 70 }); });
}
function initSearch() {
  const tabs = document.querySelector('.tabs'); if (!tabs || $('#sbox')) return;
  tabs.insertAdjacentHTML('afterend', `<div class="sbox" id="sbox"><label><span class="vh">Search the dashboard</span><input id="sq" type="search" placeholder="Search every market: a term, a central bank, a number to remember" autocomplete="off"></label><div id="sres" class="sres" hidden></div></div>`);
  let tmo; $('#sq').oninput = e => { clearTimeout(tmo); tmo = setTimeout(() => runSearch(e.target.value), 220); };
  document.addEventListener('click', e => { if (!e.target.closest('#sbox')) $('#sres').hidden = true; });
}

function drawV4(m, X, box) {
  storyPlayer('#ch-policy', story(X).rate_story, X, 'the policy rate');
  storyPlayer('#ch-fx', story(X).fx_story, X, 'the currency');
  drawBS(m, X, 'USD');
  box.querySelectorAll('.bstog button').forEach(b => b.onclick = () => { box.querySelectorAll('.bstog button').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); drawBS(m, X, b.dataset.c); });
  wireDrill(box); wireTaylor(box); wireIdeasInMarket(box);
  box.querySelectorAll('[data-view]').forEach(a => a.onclick = ev => { ev.preventDefault(); showView(a.dataset.view); });
}

/* ---------- region-wide ideas: chapters that are not country deep dives ---------- */
let IDEAS = null;
async function loadIdeas() {
  if (IDEAS) return IDEAS;
  try { IDEAS = await fetch('ideas.json?v=' + D.v).then(r => r.json()); } catch (e) { IDEAS = { vols: [], items: {} }; }
  return IDEAS;
}
const ICOL = ['#b23a1f', '#3a6ea5', '#3c7a4a', '#b7862a', '#7a4f9a', '#2f8f8f', '#a0522d', '#6b8e23'];
const ideaTitle = i => { const c = D.chapters[i] || {}; return c.title || ''; };
const ideaLinks = i => { const c = D.chapters[i]; if (!c) return ''; return `<span class="chip"><b>Read more</b><a href="${esc(safeUrl(c.primer))}" target="_blank" rel="noopener">Primer</a><a href="${esc(safeUrl(c.slides))}" target="_blank" rel="noopener">Slides</a><a href="${esc(safeUrl(c.listen))}">Listen</a></span>`; };

function ideaMap(I, cur) {
  const conn = new Set(cur != null && I.items[cur] ? (I.items[cur].links || []) : []);
  const back = new Set(Object.entries(I.items).filter(([, it]) => (it.links || []).includes(+cur)).map(([k]) => +k));
  return `<div class="imap" role="list">${I.vols.map((v, vi) => `<div class="icol" role="listitem"><p class="ivh" style="border-color:${ICOL[vi % ICOL.length]}"><span>${esc(v.vol)}</span>${esc(v.volname)}</p><p class="ivs">${esc(v.blurb || '')}</p>
    ${v.chapters.map(i => { const it = I.items[i] || {}; const st = +i === +cur ? 'cur' : conn.has(+i) ? 'out' : back.has(+i) ? 'in' : ''; return `<button type="button" class="inode ${st}" data-idea="${i}" title="${esc(it.one_line || '')}" style="--c:${ICOL[vi % ICOL.length]}"><span class="inum">${esc(String((D.chapters[i] || {}).ci || ''))}</span>${esc(ideaTitle(i))}</button>`; }).join('')}</div>`).join('')}</div>
    ${cur != null ? `<p class="ilegend"><span class="k cur"></span>this chapter <span class="k out"></span>builds on or feeds <span class="k in"></span>points back here</p>` : '<p class="ilegend">Pick any chapter. The map then lights up the chapters it builds on and the ones that build on it.</p>'}`;
}

function flowSVG(flow) {
  if (!has(flow)) return '';
  return `<div class="iflow" role="list">${flow.map((s, k) => `${k ? '<span class="iarr" aria-hidden="true">\u2192</span>' : ''}<button type="button" class="istep" role="listitem" data-k="${k}" aria-expanded="false"><span class="isn">${k + 1}</span>${esc(s.label)}</button>`).join('')}</div><div class="iflowx" aria-live="polite"><p class="sub">Click a step to see what happens at that link of the chain.</p></div>`;
}

function ideaVisual(v) {
  if (!v || !v.kind) return '';
  if (v.kind === 'compare' && has(v.rows)) {
    return card(`${H3(v.title)}<div class="tscroll"><table class="itab"><thead><tr>${(v.cols || []).map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${v.rows.map(r => `<tr>${r.map((c, j) => j ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`);
  }
  if (v.kind === 'timeline' && has(v.events)) {
    return card(`${H3(v.title)}<ol class="itl">${v.events.map(e => `<li><span class="itw">${esc(e.when)}</span><span class="itd"></span><span class="itx">${esc(e.label)}</span></li>`).join('')}</ol>`);
  }
  if (v.kind === 'levels' && has(v.levels)) {
    return card(`${H3(v.title, 'Thresholds and ranges to carry in your head.')}<div class="ilev">${v.levels.map((l, k) => `<div class="ilv" style="--c:${ICOL[k % ICOL.length]}"><b>${esc(l.value)}</b><span class="iln">${esc(l.name)}</span><span class="ilm">${esc(l.meaning)}</span></div>`).join('')}</div>`);
  }
  return '';
}

function ideaDetail(I, i) {
  const it = I.items[i]; if (!it) return '<p class="empty">This chapter card is not available yet.</p>';
  const c = D.chapters[i] || {};
  const vlist = I.vols.flatMap(v => v.chapters); const pos = vlist.indexOf(+i);
  const prev = pos > 0 ? vlist[pos - 1] : null, nxt = pos >= 0 && pos < vlist.length - 1 ? vlist[pos + 1] : null;
  const mk = (it.markets || []).filter(x => bySlug[x.slug]);
  const we = it.worked_example || {};
  return `<article class="idet">
    <p class="eyebrow">${esc(c.vol || '')} \u00b7 ${esc(c.volname || '')} \u00b7 Chapter ${esc(String(c.ci || ''))}</p>
    <h2>${esc(c.title || '')}</h2>
    <p class="ione">${esc(it.one_line)}</p>
    ${it.memory_hook ? `<p class="ihook"><b>Hook</b>${esc(it.memory_hook)}</p>` : ''}
    <div class="igrid2">${card(`${H3('Why a trader cares')}<p>${esc(it.why_it_matters)}</p>`)}${card(`${H3('The intuition')}<p>${esc(it.big_idea)}</p>`)}</div>
    ${has(it.flow) ? card(`${H3('The chain of cause and effect', 'Each box is one link. If a link breaks, the chain after it behaves differently.')}${flowSVG(it.flow)}`) : ''}
    ${has(it.key_numbers) ? card(`${H3('Numbers worth remembering')}<div class="inum3">${it.key_numbers.map(n => `<div class="ikn"><b class="${String(n.value).length > 18 ? 'long' : ''}">${esc(n.value)}</b><span class="ikl">${esc(n.label)}</span><span class="ikm">${esc(n.meaning)}</span></div>`).join('')}</div>`) : ''}
    ${ideaVisual(it.visual)}
    ${we.setup ? card(`${H3('Worked example', 'Step through it; try to call the next step before you reveal it.')}<p>${esc(we.setup)}</p><ol class="iwe">${(we.steps || []).map((s, k) => `<li${k ? ' hidden' : ''}>${esc(s)}</li>`).join('')}</ol><p class="iwa" hidden><b>Answer</b> ${esc(we.answer)}</p><p class="iweb"><button type="button" class="play" data-we="next">Next step</button><button type="button" class="ghostb" data-we="all">Show all</button></p>`, 'iwec') : ''}
    ${has(mk) ? card(`${H3('Where it shows up in this region', 'What is specific to each market. Click a name for its full page.')}<div class="imk">${mk.map(x => `<div class="imki"><button type="button" class="mk" data-open="${esc(x.slug)}">${esc(bySlug[x.slug].name)}</button><p>${esc(x.how)}</p></div>`).join('')}</div>`) : ''}
    ${has(it.history) ? card(`${H3('History that teaches it')}<div class="ihist">${it.history.map(h => `<div class="ihi"><span class="itw">${esc(h.when)}</span><p>${esc(h.what)}</p><p class="iles"><b>Lesson</b> ${esc(h.lesson)}</p></div>`).join('')}</div>`) : ''}
    <div class="igrid2">${has(it.desk_rules) ? card(`${H3('Desk rules')}${UL(it.desk_rules)}`) : ''}${has(it.mistakes) ? card(`${H3('Common mistakes')}${UL(it.mistakes)}`) : ''}</div>
    ${has(it.terms) ? card(`${H3('Terms in plain English')}<dl class="igl">${it.terms.map(t => `<div><dt>${esc(t.term)}</dt><dd>${esc(t.gloss)}</dd></div>`).join('')}</dl>`) : ''}
    ${has(it.recall) ? card(`${H3('Test yourself', 'Answer in your head, then flip the card. These also appear in the Memory gym.')}<div class="iflip">${it.recall.map(r => `<button type="button" class="ifc" aria-pressed="false"><span class="ifq">${esc(r.q)}</span><span class="ifa">${esc(r.a)}</span></button>`).join('')}</div>`) : ''}
    ${has(it.links) ? `<p class="ilinks"><b>Connected chapters</b> ${it.links.map(j => `<button type="button" class="ghostb" data-idea="${j}">${esc(ideaTitle(j))}</button>`).join(' ')}</p>` : ''}
    <p class="iread">${ideaLinks(i)}</p>
    <p class="inav">${prev != null ? `<button type="button" class="ghostb" data-idea="${prev}">\u2190 ${esc(ideaTitle(prev))}</button>` : '<span></span>'}${nxt != null ? `<button type="button" class="ghostb" data-idea="${nxt}">${esc(ideaTitle(nxt))} \u2192</button>` : ''}</p>
  </article>`;
}

async function renderIdeas(cur) {
  const box = $('#v-ideas'); if (!box) return;
  const I = await loadIdeas();
  if (cur == null) cur = window.ICUR;
  window.ICUR = cur;
  const n = Object.keys(I.items).length;
  box.innerHTML = `<div class="prose"><h2>Region-wide ideas</h2><p>The ${n} chapters that are not about one country: the foundations, the plumbing, the crisis patterns, the driver atlas and the desk. Each card explains the idea in the dashboard itself: the chain of cause and effect, the numbers to remember, a worked example, the history, and what is specific to each market. Use the map to see how the ideas fit together.</p></div>
    ${card(`${H3('The map of ideas', 'Columns are volumes of the book, read left to right. Hover for the one-line idea; click to open it.')}${ideaMap(I, cur)}`, 'imapc')}
    <div id="idet">${cur != null ? ideaDetail(I, cur) : ''}</div>
    <div id="ideas-imf">${imfRegion()}</div>`;
  wireIdeas(box, I);
}

function wireIdeas(box, I) {
  box.querySelectorAll('[data-idea]').forEach(b => b.onclick = () => { const i = +b.dataset.idea; try { history.replaceState(null, '', '#i-' + i); } catch (e) { /* file: */ } renderIdeas(i).then(() => { const t = $('#idet'); if (t) window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - 70, behavior: 'smooth' }); }); });
  const it = I.items[window.ICUR];
  box.querySelectorAll('.istep').forEach(b => b.onclick = () => {
    box.querySelectorAll('.istep').forEach(x => x.setAttribute('aria-expanded', x === b ? 'true' : 'false'));
    const s = it.flow[+b.dataset.k]; box.querySelector('.iflowx').innerHTML = `<p><b>Step ${+b.dataset.k + 1}: ${esc(s.label)}.</b> ${esc(s.detail)}</p>`;
  });
  const we = box.querySelector('.iwec');
  if (we) we.querySelectorAll('[data-we]').forEach(b => b.onclick = () => {
    const hid = [...we.querySelectorAll('.iwe li[hidden]')];
    if (b.dataset.we === 'all') { hid.forEach(x => x.hidden = false); we.querySelector('.iwa').hidden = false; }
    else if (hid.length) hid[0].hidden = false; else we.querySelector('.iwa').hidden = false;
    if (!we.querySelector('.iwe li[hidden]') && !we.querySelector('.iwa').hidden) we.querySelector('[data-we="next"]').disabled = true;
  });
  box.querySelectorAll('.ifc').forEach(b => b.onclick = () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'));
  box.querySelectorAll('[data-open]').forEach(a => a.addEventListener('click', ev => ev.preventDefault()));
}

/* country page: which region-wide ideas are at work here */
function secIdeas(m) {
  const L = (D.ideaIdx || []).map(x => ({ x, how: (x.mk || {})[m.slug] })).filter(o => o.how);
  if (!L.length) return card(`<p>The region-wide chapters do not single out ${esc(m.name)}; open <a class="see" href="#ideas" data-view="ideas">Region-wide ideas</a> for the framework that applies to every market.</p>`);
  return card(`${H3(`Region-wide ideas at work in ${m.name}`, 'Ideas from the foundation, plumbing, crisis and desk chapters, and what is specific here.')}<div class="imk">${L.map(({ x, how }) => `<div class="imki"><button type="button" class="ghostb" data-goidea="${x.i}">${esc(ideaTitle(x.i))}</button><p>${esc(how)}</p></div>`).join('')}</div>`);
}
function wireIdeasInMarket(box) {
  box.querySelectorAll('[data-goidea]').forEach(b => b.onclick = () => { showView('ideas', true); try { history.replaceState(null, '', '#i-' + b.dataset.goidea); } catch (e) { /* file: */ } renderIdeas(+b.dataset.goidea).then(() => window.scrollTo({ top: 0 })); });
}

/* ---------- v6: history since 1945, present day, trade, gauges, shocks, weekly, grouped navigation ---------- */
const GROUPS = [
  ['The big picture', [['snap', 'Snapshot'], ['mem', 'Numbers to remember'], ['h_story', 'The story in one page']]],
  ['History since 1945', [['h_inh', 'What it inherited and how it is run'], ['h_eras', 'Eras and GDP growth'], ['h_bus', 'Business cycles'], ['h_rates', 'Rates and inflation cycles'],
    ['h_fx', 'Currency and reserves'], ['h_crises', 'Crises and booms'], ['hist', 'Lessons from history'], ['pol', 'Politics and links'], ['h_peers', 'Countries with similar stories']]],
  ['The present day', [['h_now', 'Macro readings today'], ['h_gauge', 'Cheap or expensive against its history'], ['weekly', 'This week'], ['econ', 'What the economy is made of'],
    ['h_trade', 'Industries, exports and imports'], ['bs', 'Balance sheets']]],
  ['Policy deep dives', [['mon', 'Monetary policy and its target'], ['rule', 'How the central bank decides'], ['fx', 'Currency policy and trading'], ['ext', 'Fiscal and external'], ['imf', 'What the IMF says']]],
  ['Markets', [['rates', 'Rate cycle and curve'], ['ideas', 'Region-wide ideas']]],
  ['The trader\u2019s view', [['h_trader', 'What a macro trader must know'], ['h_shock', 'How shocks usually hit'], ['desk', 'Desk view'], ['chap', 'Chapters, slides and audio'], ['recall', 'Recall']]]
];
const HC = {}; let WEEK = null, SHOCKS = null, ANN = null, EPS = null;
const getJ = async (u, fb) => { try { const r = await fetch(u); if (!r.ok) return fb; return await r.json(); } catch (e) { return fb; } };
const loadH = async s => HC[s] !== undefined ? HC[s] : (HC[s] = await getJ(`h/${encodeURIComponent(s)}.json?v=${D.v}`, null));
const loadWeek = async () => WEEK || (WEEK = await getJ(`weekly.json?t=${Math.floor(Date.now() / 36e5)}`, { weeks: [] }));
const loadShocks = async () => SHOCKS || (SHOCKS = await getJ(`shocks.json?v=${D.v}`, { shocks: {}, gauges: {} }));
const loadAnn = async () => ANN || (ANN = await getJ(`annual.json?v=${D.v}`, {}));
const nameOf = s => (bySlug[s] && bySlug[s].name) || (ANN && ANN[s] && ANN[s].name) || s;
const HOW = t => t ? `<p class="howto"><b>How to read this.</b> ${esc(t)}</p>` : '';
const yr = s => { const m = String(s ?? '').match(/(19|20)\d\d/); return m ? +m[0] : null; };
const NOTE = (t) => `<p class="cnote">${esc(t)}</p>`;

/* ---- generic history chart: bars and/or lines over time, optional log scale, shaded bands, era ribbon, numbered pins ---- */
function hChart(el, o) {
  if (typeof el === 'string') el = $(el);
  if (!el) return;
  const bars = (o.bars || []).filter(d => d[1] != null);
  const lines = (o.lines || []).filter(l => l.data && l.data.filter(d => d[1] != null).length > 1);
  if (!bars.length && !lines.length) { el.innerHTML = `<p class="empty">${esc(o.empty || 'No long history is available for this series.')}</p>`; return; }
  const tt = t => typeof t === 'number' ? new Date(t, 6, 1) : pT(t);
  const draw = () => {
    if (!document.body.contains(el)) { REDRAW.delete(draw); return; }
    const W = Math.max(300, el.clientWidth || 640), H = o.h || 280, rib = o.ribbon && o.ribbon.length ? 22 : 0;
    const m = { l: 46, r: lines.some(l => l.axis2) ? 50 : 14, t: 12 + rib, b: 26 };
    el.innerHTML = '';
    const leg = document.createElement('div'); leg.className = 'clegend';
    leg.innerHTML = (o.legend || []).map(l => `<span><i style="background:${l.c};${l.dash ? 'height:0;border-top:2px dashed ' + l.c + ';background:none' : ''}"></i>${esc(l.t)}</span>`).join('');
    el.appendChild(leg);
    const wrap = document.createElement('div'); wrap.className = 'cwrap'; el.appendChild(wrap);
    const svg = d3.select(wrap).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('width', '100%').attr('role', 'img').attr('aria-label', o.aria || 'Chart');
    const ts = [...bars.map(d => d[0]), ...lines.flatMap(l => l.data.map(d => d[0]))];
    const xd = o.xdom ? o.xdom.map(tt) : d3.extent(ts.map(tt));
    if (bars.length) { xd[0] = new Date(xd[0].getFullYear(), 0, 1); xd[1] = new Date(xd[1].getFullYear() + 1, 0, 1); }
    const b0 = xd[0].getFullYear(); if (o.xfrom && b0 > o.xfrom) xd[0] = new Date(o.xfrom, 0, 1);
    const x = d3.scaleTime().domain(xd).range([m.l, W - m.r]);
    const L = lines.filter(l => !l.axis2), R = lines.filter(l => l.axis2);
    const vals = [...bars.map(d => d[1]), ...L.flatMap(l => l.data.map(d => d[1]))].filter(v => v != null && (!o.log || v > 0));
    let ext = d3.extent(vals); if (!o.log) { ext = [Math.min(0, ext[0]), Math.max(0, ext[1])]; if (o.clip) ext = [Math.max(ext[0], o.clip[0]), Math.min(ext[1], o.clip[1])]; }
    const y = (o.log ? d3.scaleLog().domain([ext[0] * .9, ext[1] * 1.1]) : d3.scaleLinear().domain(ext).nice()).range([H - m.b, m.t]);
    const y2 = R.length ? d3.scaleLinear().domain(d3.extent(R.flatMap(l => l.data.map(d => d[1])).filter(v => v != null))).nice().range([H - m.b, m.t]) : null;
    const g = svg.append('g');
    (o.bands || []).forEach(b => { const a = x(tt(b.a)), e = x(tt(b.b)); if (e < m.l || a > W - m.r) return;
      g.append('rect').attr('x', Math.max(m.l, a)).attr('y', m.t).attr('width', Math.max(2, Math.min(W - m.r, e) - Math.max(m.l, a))).attr('height', H - m.b - m.t).attr('fill', b.c).attr('opacity', b.op ?? .13); });
    if (rib) {
      o.ribbon.forEach((r, i) => { const a = Math.max(m.l, x(tt(r.a))), e = Math.min(W - m.r, x(tt(r.b))); if (e <= a) return;
        const gg = svg.append('g').attr('class', 'rib').attr('tabindex', 0).attr('data-i', i);
        gg.append('rect').attr('x', a).attr('y', 2).attr('width', e - a - 1).attr('height', rib - 4).attr('rx', 3).attr('fill', i % 2 ? 'var(--rib2)' : 'var(--rib1)');
        if (e - a > 26) gg.append('text').attr('x', a + 4).attr('y', rib - 8).attr('class', 'ribt').text(r.short && e - a < 90 ? r.short : r.label).each(function () { const w = e - a - 8; if (this.getComputedTextLength && this.getComputedTextLength() > w) { if (r.short && this.textContent !== r.short) this.textContent = r.short; if (this.getComputedTextLength() > w) this.textContent = ''; } });
        gg.append('title').text(`${r.label} (${r.range || ''})`);
        if (o.onRibbon) gg.on('click', () => o.onRibbon(i)).on('keydown', ev => { if (ev.key === 'Enter') o.onRibbon(i); });
        g.append('rect').attr('x', a).attr('y', m.t).attr('width', e - a).attr('height', H - m.b - m.t).attr('fill', i % 2 ? 'var(--muted)' : 'transparent').attr('opacity', .05);
      });
    }
    if (o.xfrom && b0 > o.xfrom && x(new Date(b0, 0, 1)) - m.l > 60) g.append('text').attr('x', (m.l + x(new Date(b0, 0, 1))) / 2).attr('y', (m.t + H - m.b) / 2).attr('text-anchor', 'middle').attr('class', 'blab').text(`No annual GDP data before ${b0}`);
    if (o.forecastFrom) { const a = x(new Date(o.forecastFrom, 0, 1)); if (a < W - m.r) { g.append('rect').attr('x', a).attr('y', m.t).attr('width', W - m.r - a).attr('height', H - m.b - m.t).attr('fill', 'var(--muted)').attr('opacity', .14);
      g.append('text').attr('x', W - m.r - 3).attr('y', m.t + 11).attr('text-anchor', 'end').attr('class', 'blab').text('IMF forecast'); } }
    svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`).call((o.xfmt && (xd[1] - xd[0]) < 25 * 3.2e10 ? d3.axisBottom(x).tickValues(d3.range(xd[0].getFullYear(), xd[1].getFullYear() + 1).map(y => new Date(y, 6, 1)).filter(d => d >= xd[0] && d <= xd[1])).tickFormat(d => String(d.getFullYear())) : d3.axisBottom(x).ticks(Math.max(3, Math.floor(W / 80)))).tickSizeOuter(0));
    const ya = o.log ? d3.axisLeft(y).ticks(5, '~g') : d3.axisLeft(y).ticks(6);
    svg.append('g').attr('class', 'axis').attr('transform', `translate(${m.l},0)`).call(ya.tickSize(-(W - m.l - m.r))).call(s => s.selectAll('.tick line').attr('class', 'gridl'));
    if (y2) svg.append('g').attr('class', 'axis').attr('transform', `translate(${W - m.r},0)`).call(d3.axisRight(y2).ticks(6));
    if (!o.log && y.domain()[0] < 0) g.append('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', y(0)).attr('y2', y(0)).attr('class', 'zero');
    const yc = v => o.log ? y(Math.max(v, y.domain()[0])) : y(Math.max(y.domain()[0], Math.min(y.domain()[1], v)));
    bars.forEach(d => { const a = x(new Date(d[0], 0, 1)) + .6, e = x(new Date(d[0] + 1, 0, 1)) - .6; const y0 = y(Math.max(0, y.domain()[0])), y1 = yc(d[1]);
      svg.append('rect').attr('x', a).attr('width', Math.max(1, e - a)).attr('y', Math.min(y0, y1)).attr('height', Math.max(1, Math.abs(y1 - y0))).attr('fill', o.barColor ? o.barColor(d) : 'var(--primary)').attr('opacity', d[0] >= (o.forecastFrom || 1e4) ? .45 : .9);
      if (o.clip && (d[1] < o.clip[0] || d[1] > o.clip[1])) svg.append('text').attr('x', (a + e) / 2).attr('y', d[1] < 0 ? H - m.b - 3 : m.t + 9).attr('text-anchor', 'middle').attr('class', 'blab').text(Math.round(d[1])); });
    const ln = d3.line().defined(d => d[1] != null && (!o.log || d[1] > 0)).x(d => x(tt(d[0])));
    lines.forEach(l => { const yy = l.axis2 && y2 ? y2 : null; svg.append('path').datum(l.data).attr('fill', 'none').attr('stroke', l.color).attr('stroke-width', l.w || 2).attr('stroke-dasharray', l.dash ? '5 4' : null).attr('d', ln.y(d => yy ? yy(d[1]) : yc(d[1]))); });
    const pins = (o.pins || []).filter(p => p.t != null);
    pins.forEach((p, i) => { const xx = x(new Date(p.t, 6, 1)); if (xx < m.l || xx > W - m.r) return;
      const pin = svg.append('g').attr('class', 'pin' + (o.active === i ? ' on' : '')).attr('tabindex', 0).attr('transform', `translate(${xx},${m.t})`).attr('data-i', i);
      pin.append('line').attr('y2', H - m.b - m.t).attr('class', 'pinl');
      pin.append('circle').attr('r', 8).attr('cy', 6 + (i % 2) * 14).attr('class', 'pinc');
      pin.append('text').attr('y', 9.5 + (i % 2) * 14).attr('text-anchor', 'middle').attr('class', 'pint').text(p.n ?? i + 1);
      pin.append('title').text(p.label);
      if (o.onPin) pin.on('click', () => o.onPin(i)).on('keydown', ev => { if (ev.key === 'Enter') o.onPin(i); }); });
    const tip = document.createElement('div'); tip.className = 'tip'; tip.hidden = true; wrap.appendChild(tip);
    const vl = svg.append('line').attr('class', 'hov').attr('y1', m.t).attr('y2', H - m.b).style('display', 'none');
    svg.insert('rect', '.pin').attr('x', m.l).attr('y', m.t).attr('width', W - m.l - m.r).attr('height', H - m.t - m.b).attr('fill', 'transparent')
      .on('mousemove touchmove', ev => {
        const p = d3.pointer(ev.touches ? ev.touches[0] : ev, svg.node()); const t = x.invert(p[0]);
        const rows = [];
        if (bars.length) { const b = bars.find(d => d[0] === t.getFullYear()); if (b) rows.push([o.barLabel || 'Value', b[1], o.unit || '', b[0]]); }
        lines.forEach(l => { let best = null, bd = Infinity; for (const d of l.data) { if (d[1] == null) continue; const dd = Math.abs(tt(d[0]) - t); if (dd < bd) { bd = dd; best = d; } } if (best && bd < 864e5 * 400) rows.push([l.label, best[1], l.unit ?? o.unit ?? '', best[0]]); });
        if (!rows.length) return;
        vl.style('display', null).attr('x1', p[0]).attr('x2', p[0]);
        const extra = o.tipExtra ? o.tipExtra(t.getFullYear()) : '';
        tip.innerHTML = `<b>${esc(o.xfmt ? o.xfmt(t.getFullYear()) : tLab(rows[0][3]))}</b>` + rows.map(r => `<br>${esc(r[0])}: ${f2(r[1], Math.abs(r[1]) >= 100 ? 0 : Math.abs(r[1]) >= 10 ? 1 : 2)}${esc(r[2])}`).join('') + (extra ? `<br><span class="muted">${esc(extra)}</span>` : '');
        tip.hidden = false; const r = wrap.getBoundingClientRect(), sc = r.width / W;
        tip.style.left = Math.min(p[0] * sc + 12, r.width - 210) + 'px'; tip.style.top = Math.max(0, p[1] * sc - 30) + 'px';
      }).on('mouseleave touchend', () => { tip.hidden = true; vl.style('display', 'none'); });
    if (o.xfmt) svg.selectAll('.axis .tick text').filter(function () { return /^\d{4}$/.test(this.textContent); }).text(function () { return o.xfmt(+this.textContent); });
  };
  el._draw = draw; draw(); REDRAW.add(draw);
}
const BIZC = { boom: 'var(--good)', recession: 'var(--bad)', slowdown: 'var(--mid)', recovery: '#3a6ea5', '': 'var(--muted)' };
function bizTag(Hd) { const t = {}; ((Hd.cycles || {}).business_episodes || []).forEach(e => { for (let y = e.from; y <= e.to; y++) t[y] = e.tag; }); return t; }
const ERAL = e => `${e.from}\u2013${e.to}`;

/* ---- sections ---- */
function hMissing(what) { return `<p class="empty">The ${esc(what)} for this market is being prepared.</p>`; }
function secHStory(m, X, Hd) {
  const A = Hd && Hd.A; if (!A) return hMissing('history');
  const eras = A.eras || [];
  return `<div class="bigp"><p class="eyebrow">From 1945 to today</p><h3 class="bph">${esc(A.headline)}</h3>${P(A.big_picture)}</div>
    ${A.era_mnemonic ? `<p class="mnem"><b>Remember the eras as</b> ${esc(A.era_mnemonic)}</p>` : ''}
    ${card(H3('The eras at a glance', 'Each chip is one era of the economy since 1945. Pick one to read what drove it, the policy mix, what markets did and the lesson for today. The same eras are shaded on every history chart below.') +
      `<div class="erachips">${eras.map((e, i) => `<button type="button" class="erachip" data-era="${i}" aria-pressed="${i === eras.length - 1}"><span>${esc(ERAL(e))}</span>${esc(e.name)}</button>`).join('')}</div><div class="erabox" aria-live="polite">${eraCard(eras[eras.length - 1])}</div>`)}`;
}
function eraCard(e) {
  if (!e) return '';
  return `<div class="hera"><p class="eyebrow">${esc(ERAL(e))}</p><h4>${esc(e.name)}</h4><p class="lead">${esc(e.one_line)}</p>${P(e.story)}
    <div class="three"><div><span class="lab2">How the economy grew</span><p>${esc(e.growth_model)}</p></div><div><span class="lab2">Policy mix</span><p>${esc(e.policy_mix)}</p></div><div><span class="lab2">What markets did</span><p>${esc(e.markets)}</p></div></div>
    ${has(e.numbers) ? `<div class="nums">${e.numbers.map(n => `<span><b>${esc(n.value)}</b>${esc(n.label)}</span>`).join('')}</div>` : ''}
    ${e.lesson ? `<p class="hlesson"><b>Lesson.</b> ${esc(e.lesson)}</p>` : ''}${e.trader_angle ? `<p class="hlesson"><b>For a trader today.</b> ${esc(e.trader_angle)}</p>` : ''}</div>`;
}
function secHInh(m, X, Hd) {
  const A = Hd && Hd.A; if (!A) return hMissing('history');
  const I = A.inheritance || {}, pt = A.political_timeline || [];
  return `<div class="two">${card(H3('The starting point after 1945') + P(I.starting_point) + `<p><b>Natural endowments.</b> ${esc(I.endowments)}</p>`)}${card(H3('How it is governed') + P(I.political_system))}</div>
    ${card(H3('Industrial policy and what it built') + P(I.industrial_policy) + `<div class="two"><div><span class="lab2">Strengths it created</span>${UL(I.strengths)}</div><div><span class="lab2">Dependencies it left</span>${UL(I.dependencies)}</div></div>`)}
    ${pt.length ? card(H3('Political timeline', 'Each row is a political period: who governed, how, and their stance on the economy. Read down for the sequence of regimes.') +
      `<div class="ptl">${pt.map(p => `<div class="ptr"><span class="ptd">${esc(p.from)}\u2013${esc(p.to)}</span><div><b>${esc(p.system)}</b>${p.leaders ? ` <span class="muted">${esc(p.leaders)}</span>` : ''}<p>${esc(p.economic_stance)}</p></div></div>`).join('')}</div>`) : ''}`;
}
function secHEras(m, X, Hd) {
  const A = Hd && Hd.A; if (!A) return hMissing('history');
  const g = (Hd.table || {}).gdp_growth || [];
  return card(H3('GDP growth every year, with the eras and turning points', `Real GDP growth, per cent a year, from ${g.length ? g[0][0] : 1961}. Green bars are boom years, red are recessions, amber are slowdowns (each judged against the country\u2019s own 10-year median growth). The coloured strip on top names the eras; numbered pins mark the turning points listed below. Paler bars at the right are IMF forecasts.`) +
      '<div id="h-gdp"></div>' + HOW(`Look for three things: the level of growth in each era (it tells you the growth model), the depth and frequency of red bars (how crisis-prone the economy is), and what came just before each pin. Click a pin or use the player to walk through the turning points in order.`) +
      `<div class="jplayer" id="h-jp"></div>`) +
    card(H3('Every era in sequence', 'Open any era for the full story.') + `<div class="eralist">${(A.eras || []).map(e => `<details class="erad"><summary><span class="ptd">${esc(ERAL(e))}</span> <b>${esc(e.name)}</b> <span class="muted">${esc(e.one_line)}</span></summary>${eraCard(e)}</details>`).join('')}</div>`);
}
function drawHEras(m, X, Hd, box) {
  const A = Hd && Hd.A; if (!A || !$('#h-gdp')) return;
  const tag = bizTag(Hd), eras = A.eras || [], J = (A.junctures || []).map(j => ({ ...j, y: yr(j.date) })).filter(j => j.y);
  const gdp = ((Hd.table || {}).gdp_growth || []).filter(d => d[0] >= 1950);
  const lo = Math.min(...gdp.map(d => d[1])), hi = Math.max(...gdp.map(d => d[1]));
  let cur = -1, timer = null;
  const jp = $('#h-jp');
  const opts = act => ({ h: 300, xfrom: 1945, unit: '%', barLabel: 'GDP growth', aria: `GDP growth in ${m.name}, with turning points since 1945`, bars: gdp, forecastFrom: Hd.forecast_from,
    clip: (hi - lo > 40) ? [Math.max(lo, -15), Math.min(hi, 20)] : null,
    barColor: d => BIZC[tag[d[0]] || ''], ribbon: eras.map(e => ({ a: Math.max(1945, yr(e.from) || 1945), b: (yr(e.to) || 2026) + 1, label: e.name, range: ERAL(e) })).filter(r => r.b > 1945),
    pins: J.map((j, i) => ({ t: j.y, n: i + 1, label: `${j.date}: ${j.title}` })), active: act,
    onPin: i => show(i), onRibbon: i => { const c = box.querySelector(`.erachip[data-era="${i}"]`); if (c) c.click(); },
    tipExtra: y => { const e = eras.find(e => (yr(e.from) || 0) <= y && y <= (yr(e.to) || 3000)); return [e && e.name, tag[y] ? tag[y] : ''].filter(Boolean).join(' \u00b7 '); },
    legend: [{ c: BIZC.boom, t: 'Boom' }, { c: BIZC.recession, t: 'Recession' }, { c: BIZC.slowdown, t: 'Slowdown' }, { c: BIZC.recovery, t: 'Recovery' }, { c: BIZC[''], t: 'Normal year' }] });
  const show = i => { cur = i; hChart('#h-gdp', opts(i)); const j = J[i]; if (!j) return;
    jp.querySelector('.jpx').innerHTML = `<p class="eyebrow">Turning point ${i + 1} of ${J.length} \u00b7 ${esc(j.date)} \u00b7 ${esc(j.kind)}</p><h4>${esc(j.title)}</h4><p>${esc(j.what)}</p><p><b>Why it mattered.</b> ${esc(j.why)}</p>
      <div class="two"><p><span class="lab2">Rates</span> ${esc(j.effect_rates)}</p><p><span class="lab2">Currency</span> ${esc(j.effect_fx)}</p></div>${j.lesson ? `<p class="hlesson"><b>Lesson.</b> ${esc(j.lesson)}</p>` : ''}`;
    jp.querySelectorAll('.jtl button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === i)); };
  jp.innerHTML = `<div class="spbar"><button type="button" data-a="prev" aria-label="Previous turning point">\u2190</button><button type="button" data-a="play" class="play">Play the turning points</button><button type="button" data-a="next" aria-label="Next turning point">\u2192</button></div>
    <div class="jtl">${J.map((j, i) => `<button type="button" data-i="${i}" title="${esc(j.title)}"><b>${i + 1}</b> ${esc(j.y)}</button>`).join('')}</div><div class="jpx" aria-live="polite"><p class="muted">${J.length} turning points. Press play, or pick a number.</p></div>`;
  jp.querySelectorAll('.jtl button').forEach(b => b.onclick = () => { clearInterval(timer); show(+b.dataset.i); });
  jp.querySelector('[data-a=prev]').onclick = () => { clearInterval(timer); show(Math.max(0, cur - 1)); };
  jp.querySelector('[data-a=next]').onclick = () => { clearInterval(timer); show(Math.min(J.length - 1, cur + 1)); };
  jp.querySelector('[data-a=play]').onclick = ev => { if (timer) { clearInterval(timer); timer = null; ev.target.textContent = 'Play the turning points'; return; }
    ev.target.textContent = 'Pause'; show(cur < 0 || cur >= J.length - 1 ? 0 : cur + 1); timer = setInterval(() => { if (cur >= J.length - 1 || !document.body.contains(jp)) { clearInterval(timer); timer = null; return; } show(cur + 1); }, 7000); };
  hChart('#h-gdp', opts(-1));
}
function secHBus(m, X, Hd) {
  const B = Hd && Hd.B; if (!B) return hMissing('business-cycle history');
  const b = B.business || {};
  return card(H3('Growth against its own trend', 'Bars are real GDP growth each year; the dashed line is the country\u2019s 10-year median growth, the yardstick for boom and recession.') + '<div id="h-bus"></div>' + HOW(b.how_to_read || 'Bars above the dashed line are years of above-trend growth; a run of bars below it is a downturn. A falling dashed line means the economy\u2019s speed limit itself is slowing.')) +
    `<div class="prose">${P(b.intro)}</div>` +
    card(H3('Each business cycle', 'Read across: when, what drove it, how policy reacted, what ended it, and the lesson.') + `<div class="cycs">${(b.cycles || []).map(c => `<details class="cyc1"><summary><span class="ptd">${esc(c.from)}\u2013${esc(c.to)}</span> <i class="tag ${esc(String(c.phase).toLowerCase().split(' ')[0])}">${esc(c.phase)}</i> <span class="muted">${esc(c.growth)}</span></summary>
      <div class="steps4"><div><span class="lab2">Driver</span><p>${esc(c.driver)}</p></div><div><span class="lab2">Policy response</span><p>${esc(c.policy_response)}</p></div><div><span class="lab2">What ended it</span><p>${esc(c.what_ended_it)}</p></div><div><span class="lab2">Lesson</span><p>${esc(c.lesson)}</p></div></div></details>`).join('')}</div>`) +
    (has(b.patterns) ? card(H3('Patterns that repeat') + UL(b.patterns)) : '');
}
function drawHBus(m, X, Hd) {
  if (!$('#h-bus')) return; const tag = bizTag(Hd);
  const gdp = ((Hd.table || {}).gdp_growth || []).filter(d => d[0] >= 1960);
  const tr = []; for (let i = 0; i < gdp.length; i++) { if (i < 10) continue; const w = gdp.slice(i - 10, i).map(d => d[1]).sort((a, b) => a - b); tr.push([gdp[i][0], (w[4] + w[5]) / 2]); }
  const lo = Math.min(...gdp.map(d => d[1])), hi = Math.max(...gdp.map(d => d[1]));
  hChart('#h-bus', { h: 260, unit: '%', barLabel: 'GDP growth', bars: gdp, barColor: d => BIZC[tag[d[0]] || ''], forecastFrom: Hd.forecast_from, clip: (hi - lo > 40) ? [Math.max(lo, -15), Math.min(hi, 20)] : null,
    lines: [{ label: '10-year median growth', data: tr, color: 'var(--text)', dash: true, w: 1.6, unit: '%' }],
    legend: [{ c: BIZC.boom, t: 'Boom' }, { c: BIZC.recession, t: 'Recession' }, { c: BIZC.slowdown, t: 'Slowdown' }, { c: 'var(--text)', t: '10-year median', dash: true }], aria: 'GDP growth against trend' });
}
function cycBands(Hd) { return ((Hd.cycles || {}).rates_cycles || []).map(c => ({ a: c.start, b: c.end, c: c.kind === 'hiking' ? 'var(--bad)' : 'var(--good)', op: .15 })); }
function secHRates(m, X, Hd) {
  const B = Hd && Hd.B; if (!B) return hMissing('rates history');
  const r = B.rates_inflation || {}, dec = (Hd.cycles || {}).inflation_decades || {};
  return card(H3('Policy rate and inflation, month by month', `${Hd.policy_note ? Hd.policy_note + ' ' : ''}Red shading marks hiking cycles, green shading easing cycles. The gap between the two lines is the real policy rate: policy above inflation is tight, below it is loose.`) + '<div id="h-rates"></div>' + HOW(r.how_to_read)) +
    `<div class="prose">${P(r.intro)}</div>` +
    (has(r.regimes) ? card(H3('Monetary regimes', 'How the anchor for money and prices changed over time.') + `<div class="ptl">${r.regimes.map(g => `<div class="ptr"><span class="ptd">${esc(g.from)}\u2013${esc(g.to)}</span><div><b>${esc(g.regime)}</b> <span class="muted">${esc(g.inflation_avg)}</span><p>${esc(g.what)}</p></div></div>`).join('')}</div>`) : '') +
    card(H3('Every rates cycle', 'Each cycle with the start and end level, why it began, what ended it and how it turned out.') + `<div class="cycs">${(r.cycles || []).map(c => `<details class="cyc1"><summary><span class="ptd">${esc(c.start)} to ${esc(c.end)}</span> <i class="tag ${c.kind === 'hiking' ? 'recession' : 'boom'}">${esc(c.kind)}</i> <span class="muted">${f2(c.from)}% \u2192 ${f2(c.to)}%</span></summary>
      <div class="steps4"><div><span class="lab2">Why</span><p>${esc(c.why)}</p></div><div><span class="lab2">What ended it</span><p>${esc(c.what_ended_it)}</p></div><div><span class="lab2">Outcome</span><p>${esc(c.outcome)}</p></div></div></details>`).join('')}</div>`) +
    `<div class="two">${card(H3('The inflation story') + P(r.inflation_story))}${Object.keys(dec).length ? card(H3('Inflation by decade', 'Average annual inflation in each decade, with the highest and lowest year. The 2020s include IMF forecasts.') + hbars(Object.entries(dec).filter(([k]) => k !== '2030s').map(([k, v]) => ({ label: k, v: v.avg, note: `range ${f2(v.min, 1)} to ${f2(v.max, 1)}` })))) : ''}</div>` +
    (has(r.patterns) ? card(H3('Patterns that repeat') + UL(r.patterns)) : '');
}
function drawHRates(m, X, Hd) {
  if (!$('#h-rates')) return; const Mo = Hd.monthly || {};
  const pol = Mo.policy || [], cpi = (Mo.cpi || []).filter(d => !pol.length || d[0] >= pol[0][0].slice(0, 4) - 5 + '');
  const all = [...pol, ...cpi].map(d => d[1]).filter(v => v != null); const hi = Math.max(...all);
  if (!pol.length) { const a = (Hd.table || {}).policy_rate_avg || []; if (!a.length && !cpi.length) { $('#h-rates').innerHTML = '<p class="empty">No long policy-rate history is published for this market; the currency regime sets local rates. See the currency chapter below.</p>'; return; } }
  hChart('#h-rates', { h: 290, unit: '%', clip: hi > 60 ? [-5, 60] : null, bands: cycBands(Hd),
    lines: [{ label: 'Policy rate', data: pol, color: COL.pol, w: 2.2 }, { label: 'Inflation (year on year)', data: cpi.map(d => [d[0], hi > 60 ? Math.min(d[1], 60) : d[1]]), color: COL.cpi, w: 1.6 }],
    legend: [{ c: COL.pol, t: 'Policy rate' }, { c: COL.cpi, t: 'Inflation, year on year' }, { c: 'color-mix(in srgb,var(--bad) 30%,transparent)', t: 'Hiking cycle' }, { c: 'color-mix(in srgb,var(--good) 30%,transparent)', t: 'Easing cycle' }], aria: 'Policy rate and inflation' });
}
function secHFx(m, X, Hd) {
  const B = Hd && Hd.B; if (!B) return hMissing('currency history');
  const f = B.fx || {}, rs = f.reserves || {};
  return card(H3(`The ${Hd.fx_ccy || 'currency'} against the US dollar since records begin`, 'Units of local currency per US dollar, on a log scale so that equal distances are equal percentage moves. A rising line means the local currency is weakening. Grey shading marks periods when it was pegged or held within 2%.') + '<div id="h-fx"></div>' + HOW(f.how_to_read)) +
    `<div class="prose">${P(f.intro)}</div>` +
    (has(f.regimes) ? card(H3('Currency regimes') + `<div class="ptl">${f.regimes.map(g => `<div class="ptr"><span class="ptd">${esc(g.from)}\u2013${esc(g.to)}</span><div><b>${esc(g.regime)}</b><p>${esc(g.what)}</p></div></div>`).join('')}</div>`) : '') +
    card(H3('The big currency episodes', 'Each with the size of the move, what happened, why and how policy responded.') + `<div class="cycs">${(f.episodes || []).map(e => `<details class="cyc1"><summary><span class="ptd">${esc(e.from)}\u2013${esc(e.to)}</span> <b>${esc(e.move)}</b></summary>
      <div class="steps4"><div><span class="lab2">What happened</span><p>${esc(e.what)}</p></div><div><span class="lab2">Why</span><p>${esc(e.why)}</p></div><div><span class="lab2">Policy response</span><p>${esc(e.policy_response)}</p></div><div><span class="lab2">Lesson</span><p>${esc(e.lesson)}</p></div></div></details>`).join('')}</div>`) +
    card(H3('Foreign-exchange reserves', 'Reserves in US dollars billions each year. They show how much ammunition the central bank has had to lean against currency moves.') + '<div id="h-res"></div>' + P(rs.story) + UL(rs.milestones)) +
    (has(f.patterns) ? card(H3('Patterns that repeat') + UL(f.patterns)) : '');
}
function drawHFx(m, X, Hd) {
  if (!$('#h-fx')) return; const fx = ((Hd.monthly || {}).fx || []).filter(d => d[1] > 0);
  const pegs = ((Hd.cycles || {}).fx_pegs || []).map(p => ({ a: p.start, b: p.end, c: 'var(--muted)', op: .22 }));
  hChart('#h-fx', { h: 270, log: true, unit: '', lines: [{ label: `${Hd.fx_ccy || 'Local currency'} per US dollar`, data: fx, color: COL.fx, w: 2, unit: '' }], bands: pegs,
    legend: [{ c: COL.fx, t: `${Hd.fx_ccy || 'Local currency'} per US dollar (log scale; up = weaker)` }, { c: 'color-mix(in srgb,var(--muted) 40%,transparent)', t: 'Pegged or held within 2%' }], aria: 'Exchange rate history', empty: 'No long exchange-rate history is available.' });
  const res = ((Hd.table || {}).reserves_usd_bn || []).filter(d => d[0] <= 2025);
  hChart('#h-res', { h: 200, unit: 'bn', barLabel: 'Reserves, US$', bars: res, barColor: () => 'var(--good)', aria: 'Reserves', empty: 'No reserves history is available.' });
}
function secHCrises(m, X, Hd) {
  const B = Hd && Hd.B; if (!B) return hMissing('crisis history');
  const cr = B.crises_booms || [];
  return `<p class="howto"><b>How to read this.</b> Each card follows one crisis or boom through six steps, left to right: the build-up, the trigger, how it spread, the policy response, what markets did and the recovery. The small chart shows growth (bars) and inflation (line) from three years before to three years after. The last row compares then with now: which conditions are present today.</p>` +
    `<div class="hcrises">${cr.map((c, i) => `<article class="hcrisis"><header><span class="ptd">${esc(c.from)}\u2013${esc(c.to)}</span><h4>${esc(c.name)}</h4><i class="tag ${/boom/i.test(c.kind) ? 'boom' : 'recession'}">${esc(c.kind)}</i></header>
      <div class="cr-mini" id="cr-${i}"></div>
      <ol class="cr-steps">${[['Build-up', c.build_up], ['Trigger', c.trigger], ['How it spread', c.mechanism], ['Policy response', c.policy_response], ['Markets', c.market_moves], ['Recovery', c.recovery]].map(([a, b]) => b ? `<li><span class="lab2">${a}</span><p>${esc(b)}</p></li>` : '').join('')}</ol>
      ${c.lesson ? `<p class="hlesson"><b>Lesson.</b> ${esc(c.lesson)}</p>` : ''}
      <div class="thennow"><div><span class="lab2">Then</span><p>${esc(c.then)}</p></div><div><span class="lab2">Now</span><p>${esc(c.now)}</p></div></div></article>`).join('')}</div>`;
}
function drawHCrises(m, X, Hd) {
  const B = Hd && Hd.B; if (!B) return; const T = Hd.table || {};
  (B.crises_booms || []).forEach((c, i) => { const a = yr(c.from), b = yr(c.to) || a; if (!a) return;
    const g = (T.gdp_growth || []).filter(d => d[0] >= a - 3 && d[0] <= b + 3), p = (T.cpi_inflation || []).filter(d => d[0] >= a - 3 && d[0] <= b + 3);
    if (g.length < 3) { const el = $('#cr-' + i); if (el) el.hidden = true; return; }
    hChart('#cr-' + i, { h: 150, unit: '%', barLabel: 'GDP growth', bars: g, barColor: d => d[0] >= a && d[0] <= b ? 'var(--primary)' : 'var(--muted)', lines: p.length > 2 ? [{ label: 'Inflation', data: p.map(d => [d[0], d[1]]), color: COL.cpi, w: 1.6, axis2: Math.max(...p.map(d => d[1])) > 40 }] : [],
      legend: [{ c: 'var(--primary)', t: 'Growth in the episode' }, { c: 'var(--muted)', t: 'Growth before and after' }, { c: COL.cpi, t: 'Inflation' }], aria: c.name });
  });
}
function secHPeers(m, X, Hd) {
  const C = Hd && Hd.C; if (!C || !has(C.peers)) return hMissing('peer comparison');
  return `<p class="howto"><b>How to read this.</b> These are the countries whose history rhymes with ${esc(m.name)}\u2019s. Each card says why, what is alike and what is different. The chart overlays the two histories, either on the calendar or lined up on the comparable episode (year 0), so you can see whether the paths matched.</p>
    <div class="peers">${C.peers.map(p => `<div class="peer"><b>${esc(nameOf(p.slug))}</b><p>${esc(p.why_similar)}</p><p><span class="lab2">Alike</span></p>${UL(p.alike)}<p><span class="lab2">Different</span></p>${UL(p.different)}
      ${p.episode ? `<p><span class="lab2">Comparable episode</span> ${esc(p.episode.name)} (${esc(m.name)} ${esc(p.episode.this_year)}, ${esc(nameOf(p.slug))} ${esc(p.episode.peer_year)})</p>` : ''}<p class="hlesson"><b>Lesson.</b> ${esc(p.lesson)}</p></div>`).join('')}</div>` +
    card(H3('Overlay the histories') + `<div class="ovbar"><label>Peer <select id="pv-peer">${C.peers.map((p, i) => `<option value="${i}">${esc(nameOf(p.slug))}</option>`).join('')}</select></label>
      <label>Measure <select id="pv-k"><option value="gdp_growth">GDP growth</option><option value="cpi_inflation">Inflation</option><option value="policy_rate_avg">Policy rate</option><option value="fxchg">Currency move against the dollar</option><option value="current_account_gdp">Current account, % of GDP</option><option value="gov_debt_gdp">Government debt, % of GDP</option></select></label>
      <label>Time <select id="pv-t"><option value="ev">Lined up on the episode</option><option value="cal">Calendar years</option></select></label></div><div id="pv-ch"></div><p class="cnote" id="pv-note"></p>`);
}
function annSeries(s, k) {
  const A = (ANN || {})[s]; if (!A) return [];
  if (k === 'fxchg') { const f = A.fx_lcu_per_usd || []; const o = []; for (let i = 1; i < f.length; i++) if (f[i][1] && f[i - 1][1]) o.push([f[i][0], 100 * (f[i - 1][1] / f[i][1] - 1)]); return o; }
  return A[k] || [];
}
async function drawHPeers(m, X, Hd) {
  const C = Hd && Hd.C; if (!C || !$('#pv-ch')) return; await loadAnn();
  const go = () => { const p = C.peers[+$('#pv-peer').value], k = $('#pv-k').value, ev = $('#pv-t').value === 'ev' && p.episode;
    let a = annSeries(m.slug, k), b = annSeries(p.slug, k);
    let xfmt = null, xdom = null;
    if (ev) { const t0 = +p.episode.this_year, t1 = +p.episode.peer_year; a = a.filter(d => Math.abs(d[0] - t0) <= 8).map(d => [2000 + d[0] - t0, d[1]]); b = b.filter(d => Math.abs(d[0] - t1) <= 8).map(d => [2000 + d[0] - t1, d[1]]);
      xfmt = y => y === 2000 ? 'Year 0' : (y > 2000 ? '+' : '\u2212') + Math.abs(y - 2000); xdom = [1992, 2008]; }
    else { a = a.filter(d => d[0] >= 1970); b = b.filter(d => d[0] >= 1970); }
    const all = [...a, ...b].map(d => d[1]); const hi = Math.max(...all), lo = Math.min(...all);
    const cl = d => [d[0], Math.max(-30, Math.min(80, d[1]))];
    hChart('#pv-ch', { h: 260, unit: k === 'fxchg' ? '%' : '%', xdom, xfmt, bands: ev ? [{ a: 2000, b: 2000.9, c: 'var(--primary)', op: .15 }] : [],
      lines: [{ label: m.name, data: a.map(cl), color: COL.pol, w: 2.4 }, { label: nameOf(p.slug), data: b.map(cl), color: COL.cpi, w: 2, dash: true }],
      legend: [{ c: COL.pol, t: m.name }, { c: COL.cpi, t: nameOf(p.slug), dash: true }], aria: 'Peer overlay' });
    $('#pv-note').textContent = (ev ? `Year 0 is ${m.name} in ${p.episode.this_year} and ${nameOf(p.slug)} in ${p.episode.peer_year}: ${p.episode.name}. ` : '') + (hi > 80 || lo < -30 ? 'Extreme values are cut at \u221230 and +80 so the rest stays readable. ' : '') + (k === 'fxchg' ? 'Positive means the currency strengthened against the dollar that year.' : '');
  };
  ['#pv-peer', '#pv-k', '#pv-t'].forEach(s => $(s).onchange = go); go();
}
function secHNow(m, X, Hd) {
  const C = Hd && Hd.C; if (!C) return hMissing('present-day view');
  const p = C.present || {}, L = m.live || {};
  const tiles = [['policy_rate', L.policy ? L.policy.v : val(m, 'policy_rate')], ['cpi_inflation', val(m, 'cpi_inflation')], ['real_rate', val(m, 'real_rate')], ['gdp_growth', val(m, 'gdp_growth')], ['yield_10y', L.y10 ? L.y10.v : val(m, 'yield_10y')], ['current_account_gdp', val(m, 'current_account_gdp')], ['fiscal_balance_gdp', val(m, 'fiscal_balance_gdp')], ['gov_debt_gdp', val(m, 'gov_debt_gdp')]].filter(t => t[1] != null && M[t[0]]);
  return `<div class="bigp"><p class="eyebrow">Where the economy is now</p><h3 class="bph">${esc(p.headline)}</h3>${P(p.summary)}</div>
    ${tiles.length ? `<div class="htiles">${tiles.map(([k, v]) => `<div class="htile"><span>${esc(M[k][0])}</span><b>${fmt(v, M[k][1])}${esc(unitS(M[k][1]))}</b><small>${esc(M[k][2])}</small></div>`).join('')}</div><p class="cnote">Readings are the latest available when this page was last rebuilt; the weekly section below carries this week\u2019s releases.</p>` : ''}
    <div class="two">${[['Growth', p.growth], ['Inflation', p.inflation], ['Jobs and wages', p.labour], ['External position', p.external], ['Fiscal position', p.fiscal], ['Money and credit', p.money_credit]].map(([a, b]) => b ? card(H3(a) + P(b)) : '').join('')}</div>
    ${p.where_in_cycle ? card(H3('Where it sits in the cycle') + P(p.where_in_cycle)) : ''}${has(p.watch) ? card(H3('What to watch next') + UL(p.watch)) : ''}`;
}
function secHGauge(m, X, Hd) {
  const G = (Hd && Hd.gauges) || []; if (!G.length) return hMissing('gauges');
  return `<p class="howto"><b>How to read this.</b> Each bar is this country\u2019s own history, from its lowest reading on the left to its highest on the right; the dark marker is today and the thin tick is the median. The percentile says what share of past readings were lower. The second line places today\u2019s reading among all the markets covered by the four Bibles. Extremes are where mean reversion and policy change are most likely, but a structural break can keep a reading extreme for years.</p>
    <div class="hgauges">${G.map(g => { const u = g.unit === 'US$bn' ? 'bn' : g.unit === '% of GDP' ? '%' : g.unit; const w = g.pct ?? 50;
      const word = w >= 90 ? 'near the top of its history' : w >= 70 ? 'high for this country' : w <= 10 ? 'near the bottom of its history' : w <= 30 ? 'low for this country' : 'around its usual level';
      return `<div class="hgauge"><div class="gh"><b>${esc(g.label)}</b><span>${f2(g.value, Math.abs(g.value) >= 100 ? 0 : 1)}${esc(u)} <small>${esc(g.asof)}</small></span></div>
        <div class="pgbar" role="img" aria-label="${esc(g.label)} at the ${w}th percentile"><i class="gmed" style="left:50%"></i><i class="gnow" style="left:${w}%"></i></div>
        <div class="gends"><span>${f2(g.min, 1)}${esc(u)} low</span><span>median ${f2(g.median, 1)}${esc(u)}</span><span>${f2(g.max, 1)}${esc(u)} high</span></div>
        <p>Higher than ${w}% of readings since ${esc(g.since)}: ${word}.${g.xpct != null ? ` Among ${g.xn} markets, higher than ${g.xpct}%.` : ''} <span class="muted">${esc(g.note)}</span></p></div>`; }).join('')}</div>`;
}
const WKEYS = [['growth', 'Growth'], ['inflation', 'Inflation'], ['employment', 'Employment'], ['rates', 'Rates'], ['credit_spreads', 'Credit spreads'], ['monetary_stance', 'Monetary policy stance'], ['fiscal_stance', 'Fiscal stance'], ['fx', 'Currency'], ['regulatory', 'Regulation']];
const SECN = { pulse: 'Growth pulse', monetary: 'Monetary plumbing', external: 'External anchor', labor: 'Jobs and wages', geopolitics: 'Politics and geopolitics' };
function weekCard(c, wk, m) {
  if (!c) return `<p class="empty">${esc(m.name)} has no weekly card yet; the first one arrives with the next weekly run.</p>`;
  if (c.composite) return `<p class="howto">${esc(m.name)} is covered through its largest economies. Each row is one country\u2019s weekly card.</p>` + c.members.map(x => `<details class="cyc1"><summary><b>${esc(x.code)}</b> ${esc(x.headline)}</summary>${x.cycle ? `<p class="muted">${esc(x.cycle.one_line)}</p>` : ''}${P(x.monetary)}${x.dashboard ? wkGrid(x.dashboard) : ''}</details>`).join('') + `<p><a href="${esc(safeUrl(c.page))}">Open the week\u2019s episodes</a></p>`;
  const cy = c.cycle || {};
  return `<div class="bigp"><p class="eyebrow">${esc(wk.label)}</p><h3 class="bph">${esc(c.headline)}</h3><p class="lead">${esc(c.dek)}</p>${P(c.hook)}</div>
    ${cy.business_phase ? `<div class="cycb"><span><small>Business cycle</small><b>${esc(cy.business_phase)}</b> ${esc(cy.business_direction)}</span><span><small>Rates</small><b>${esc(cy.rates_stance)}</b> ${esc(cy.rates_direction)}</span><span><small>Liquidity</small><b>${esc(cy.liquidity)}</b></span></div><p class="muted">${esc(cy.one_line)}</p>` : ''}
    ${c.dashboard ? card(H3('The week in nine readings', 'Latest figure, then what it means.') + wkGrid(c.dashboard)) : ''}
    ${has(c.takeaways) ? card(H3('Key takeaways') + UL(c.takeaways)) : ''}
    ${(c.sections || []).map(s => `<details class="cyc1"><summary><span class="lab2">${esc(SECN[s.key] || s.key)}</span> <b>${esc(s.title)}</b></summary>${P(s.narrative)}</details>`).join('')}
    ${has(c.watch) ? card(H3('Coming up') + `<div class="ptl">${c.watch.map(w => `<div class="ptr"><span class="ptd">${esc(w.when)}</span><div><b>${esc(w.what)}</b><p>${esc(w.why)}</p></div></div>`).join('')}</div>`) : ''}
    ${has(c.views) ? card(H3('What others are saying') + c.views.map(v => `<p><b>${esc(v.who)}</b> ${esc(v.view)}</p>`).join('')) : ''}
    ${has(c.sources) ? `<details class="srcs"><summary>Sources (${c.sources.length})</summary><ol>${c.sources.map(s => `<li><a href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener">${esc(s.publisher)}: ${esc(s.title)}</a>${s.date ? ` <span class="muted">${esc(s.date)}</span>` : ''}</li>`).join('')}</ol></details>` : ''}
    ${c.page ? `<p class="acts"><a class="pill" href="${esc(safeUrl(c.page))}">Listen to this week\u2019s episode, with slides and briefing</a></p>` : ''}${c.interim_note ? `<p class="cnote">${esc(c.interim_note)}</p>` : ''}`;
}
function wkGrid(d) { return `<div class="wkg">${WKEYS.filter(([k]) => d[k]).map(([k, t]) => `<div class="wk"><span class="lab2">${esc(t)}</span><b>${esc(d[k].reading)}</b><p>${esc(d[k].comment)}</p></div>`).join('')}</div>`; }
function secWeekly() { return '<div class="weekbox"><p class="loading">Loading the latest week</p></div>'; }
async function drawWeekly(m, box) {
  const el = box.querySelector('.weekbox'); if (!el) return; const W = await loadWeek();
  if (!W.weeks || !W.weeks.length) { el.innerHTML = '<p class="empty">The weekly cards appear here after the next weekly update.</p>'; return; }
  const go = i => { const wk = W.weeks[i]; el.querySelector('.wkbody').innerHTML = weekCard(wk.markets[m.slug], wk, m); };
  el.innerHTML = `<div class="ovbar"><label>Week <select class="wksel">${W.weeks.map((w, i) => `<option value="${i}">${esc(w.label)}</option>`).join('')}</select></label><span class="muted">Updated every weekend with the Global Economy Weekly.</span></div><div class="wkbody"></div>`;
  el.querySelector('.wksel').onchange = e => go(+e.target.value); go(0);
}
function barList(rows, unit = '%') { rows = rows.filter(r => r[1] != null); if (!rows.length) return ''; const mx = Math.max(...rows.map(r => r[1])) || 1;
  return `<div class="blist">${rows.map(r => `<div class="bl"><span>${esc(r[0])}</span><span class="blt"><i style="width:${100 * r[1] / mx}%"></i></span><b>${f2(r[1], 1)}${esc(unit)}</b></div>`).join('')}</div>`; }
const SECNM = { Animal: 'Animal products', Vegetable: 'Vegetables', FoodProd: 'Food products', Minerals: 'Minerals', Fuels: 'Fuels', Chemicals: 'Chemicals', PlastiRub: 'Plastics and rubber', 'HidesSkin': 'Hides and skins', Wood: 'Wood and paper', TextCloth: 'Textiles and clothing', Footwear: 'Footwear', StoneGlas: 'Stone and glass', Metals: 'Metals', MachElec: 'Machinery and electronics', Transport: 'Transport equipment', Miscellan: 'Other manufactures' };
const REGN = { EAS: 'East Asia and Pacific', ECS: 'Europe and Central Asia', NAC: 'North America', LCN: 'Latin America', MEA: 'Middle East and North Africa', SAS: 'South Asia', SSF: 'Sub-Saharan Africa' };
function secHTrade(m, X, Hd) {
  const Dd = Hd && Hd.D, T = (Hd && Hd.trade) || {};
  if (!Dd && !T.year) return hMissing('industry and trade view');
  const ep = T.exp_partners, ip = T.imp_partners, xp = T.exp_products, mp = T.imp_products;
  const regShift = () => { const h = T.hist || {}; const yrs = [...Object.keys(h), T.year].filter(Boolean); const src = [...Object.values(h), ep].filter(Boolean); if (src.length < 2) return '';
    return `<div class="tablewrap"><table class="grid sm"><thead><tr><th>Exports going to</th>${yrs.map(y => `<th>${esc(y)}</th>`).join('')}</tr></thead><tbody>${Object.keys(REGN).map(k => `<tr><td>${esc(REGN[k])}</td>${src.map(s => `<td>${s.regions && s.regions[k] != null ? f2(s.regions[k], 1) + '%' : '\u2013'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; };
  return (Dd ? `<div class="bigp"><p class="eyebrow">What it makes and trades</p>${P(Dd.summary)}</div>` : '') +
    (Dd && has(Dd.numbers) ? `<div class="htiles">${Dd.numbers.map(n => `<div class="htile"><b>${esc(n.n)}</b><small>${esc(n.what)}</small></div>`).join('')}</div>` : '') +
    (Dd ? card(H3('Key industries', 'The industries that matter most for growth, jobs, exports or tax, with their weight, the best-known firms, and why a macro trader should care.') + `<div class="inds">${Dd.industries.map(x => `<div class="ind"><b>${esc(x.name)}</b> <span class="muted">${esc(x.weight)}</span><p><span class="lab2">Champions</span> ${esc(x.champions)}</p><p>${esc(x.why)}</p></div>`).join('')}</div>`) : '') +
    (T.year ? `<div class="two">${card(H3(`Where exports go, ${T.year}`, `Share of goods exports by destination; total US$${f2(ep && ep.total_bn, 0)}bn${ep && ep.eu_share ? `, of which ${f2(ep.eu_share, 1)}% to the European Union` : ''}.`) + barList((ep ? ep.top : []).slice(0, 10).map(r => [r[0], r[2]])))}
      ${card(H3(`What it exports, ${T.year}`, 'Share of goods exports by product group.') + barList((xp ? xp.sections : []).slice(0, 8).map(r => [SECNM[r[0]] || r[0], r[2]])))}</div>
      <div class="two">${card(H3(`Where imports come from, ${T.year}`, `Share of goods imports by origin; total US$${f2(ip && ip.total_bn, 0)}bn.`) + barList((ip ? ip.top : []).slice(0, 10).map(r => [r[0], r[2]])))}
      ${card(H3(`What it imports, ${T.year}`, 'Share of goods imports by product group: the dependencies.') + barList((mp ? mp.sections : []).slice(0, 8).map(r => [SECNM[r[0]] || r[0], r[2]])))}</div>
      ${regShift() ? card(H3('How the destination mix has shifted', 'Share of goods exports going to each world region in each year. Read across a row to see which markets grew in importance.') + regShift()) : ''}
      <p class="cnote">Goods trade only, from UN Comtrade via the World Bank\u2019s WITS database; services, which matter a lot for financial centres, are not included.</p>` : '<p class="cnote">Detailed partner data is not published for this market; the shares below come from national and IMF sources.</p>') +
    (Dd ? card(H3('Exports in words') + `<p>${esc(Dd.exports.what)}</p><p>${esc(Dd.exports.to_whom)}</p><p><b>How it shifted.</b> ${esc(Dd.exports.shift)}</p>`) + card(H3('Import dependencies', 'What it cannot easily do without, who supplies it, and what a shock would do. Each tile: the size of the dependency, the suppliers, then the risk.') + `<p>${esc(Dd.imports.overview)}</p>` + `<div class="deps">${Dd.imports.dependencies.map(x => `<div class="dep"><b>${esc(x.item)}</b><p class="dep-s">${esc(x.share)}</p><p><span class="lab2">Suppliers</span> ${esc(x.suppliers)}</p><p><span class="lab2">If it is disrupted</span> ${esc(x.risk)}</p></div>`).join('')}</div>`) + `
      ${card(H3('Place in the supply chain') + P(Dd.supply_chain))}
      ${card(H3('How trade reaches rates and the currency', 'The channels a trader watches.') + `<div class="ptl">${Dd.channels.map(x => `<div class="ptr"><span class="ptd">\u2192</span><div><b>${esc(x.channel)}</b><p>${esc(x.how)}</p></div></div>`).join('')}</div>`)}` : '');
}
function secHTrader(m, X, Hd) {
  const C = Hd && Hd.C; if (!C) return hMissing('trader view'); const t = C.trader || {};
  return card(H3('The essentials') + `<div class="mks">${(t.essentials || []).map((e, i) => `<div class="mk"><span class="mkn">${i + 1}</span><div><b>${esc(e.title)}</b><p>${esc(e.detail)}</p></div></div>`).join('')}</div>`) +
    (has(t.patterns) ? card(H3('Patterns that have paid', 'The pattern, the historical evidence, and how traders have expressed it.') + `<div class="tablewrap"><table class="grid sm"><thead><tr><th>Pattern</th><th>Evidence</th><th>How it is traded</th></tr></thead><tbody>${t.patterns.map(p => `<tr><td><b>${esc(p.pattern)}</b></td><td>${esc(p.evidence)}</td><td>${esc(p.how_to_trade)}</td></tr>`).join('')}</tbody></table></div>`) : '') +
    `<div class="two">${has(t.relationships) ? card(H3('Relationships to know', 'When the first moves, the second usually follows, for the reason given.') + t.relationships.map(r => `<p><b>${esc(r.a)} \u2192 ${esc(r.b)}.</b> ${esc(r.how)}</p>`).join('')) : ''}
      ${has(t.indicators) ? card(H3('Indicators that move markets') + t.indicators.map(r => `<p><b>${esc(r.name)}</b> <span class="muted">${esc(r.when)}</span><br>${esc(r.why)}</p>`).join('')) : ''}</div>
    <div class="two">${has(t.calendar) ? card(H3('The recurring calendar') + `<div class="ptl">${t.calendar.map(c => `<div class="ptr"><span class="ptd">${esc(c.timing)}</span><div><p>${esc(c.item)}</p></div></div>`).join('')}</div>`) : ''}
      ${card(H3('Tail risks') + UL(t.tail_risks) + H3('Common mistakes') + UL(t.mistakes))}</div>`;
}
const SHK = ['Fed hikes 100bp', 'Dollar rises 10%', 'Oil up 30%', 'China slows sharply', 'Global risk-off', 'Domestic political shock'];
const SHKN = { 'Fed hikes 100bp': 'US rates up 1 point', 'Dollar rises 10%': 'Dollar up 10%', 'Oil up 30%': 'Oil up 30%', 'China slows sharply': 'China slows sharply', 'Global risk-off': 'Global risk-off', 'Domestic political shock': 'Political shock at home' };
const RA = { up: ['\u2191', 'bad', 'Local rates up'], down: ['\u2193', 'good', 'Local rates down'], mixed: ['\u2195', 'mid', 'Mixed'], little: ['\u2013', 'muted', 'Little effect'] };
const FA = { stronger: ['\u25b2', 'good', 'Currency stronger'], weaker: ['\u25bc', 'bad', 'Currency weaker'], mixed: ['\u2195', 'mid', 'Mixed'], little: ['\u2013', 'muted', 'Little effect'] };
const shCell = s => s ? `<span class="shc"><i class="${RA[s.rates] ? RA[s.rates][1] : ''}" title="${esc(RA[s.rates] ? RA[s.rates][2] : '')}">${RA[s.rates] ? RA[s.rates][0] : '?'}</i><i class="${FA[s.fx] ? FA[s.fx][1] : ''}" title="${esc(FA[s.fx] ? FA[s.fx][2] : '')}">${FA[s.fx] ? FA[s.fx][0] : '?'}</i></span>` : '<span class="muted">\u2013</span>';
const SHLEG = '<p class="shleg"><b>Key.</b> First symbol: local interest rates (\u2191 up, \u2193 down). Second: the currency (\u25b2 stronger, \u25bc weaker). \u2195 mixed, \u2013 little effect. Red marks the painful direction for a holder of local bonds or currency.</p>';
function secHShock(m, X, Hd) {
  const C = Hd && Hd.C; if (!C || !has(C.shocks)) return hMissing('shock grid');
  return `<p class="howto"><b>How to read this.</b> Six shocks that hit every market, and how they usually move ${esc(m.name)}\u2019s interest rates and currency, based on the dated past episode shown. Open a row for the reasoning. The grid below lines up the same answers for every market in this Bible, so you can see who suffers most from each shock.</p>${SHLEG}
    <div class="shocks">${SHK.map(k => { const s = C.shocks.find(x => x.shock === k); return s ? `<details class="cyc1"><summary>${shCell(s)} <b>${esc(SHKN[k])}</b> <span class="muted">${esc(RA[s.rates] ? RA[s.rates][2] : '')}; ${esc(FA[s.fx] ? FA[s.fx][2].toLowerCase() : '')}</span></summary><p>${esc(s.why)}</p><p><span class="lab2">Past episode</span> ${esc(s.episode)}</p></details>` : ''; }).join('')}</div>
    <div class="shgrid" id="shg"></div>`;
}
async function drawShockGrid(el, mark) {
  if (!el) return; const S = await loadShocks(); const rows = D.markets.filter(x => S.shocks[x.slug]);
  if (!rows.length) { el.innerHTML = ''; return; }
  el.innerHTML = card(H3(`Every market in this Bible`, 'Rows are markets, columns are shocks. Click a market to open its page.') + SHLEG + `<div class="tablewrap"><table class="grid sm shk"><thead><tr><th>Market</th>${SHK.map(k => `<th>${esc(SHKN[k])}</th>`).join('')}</tr></thead><tbody>${rows.map(x => `<tr${x.slug === mark ? ' class="me"' : ''}><td><a href="#m-${esc(x.slug)}">${esc(x.name)}</a></td>${SHK.map(k => `<td>${shCell((S.shocks[x.slug] || []).find(s => s.shock === k))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
}

/* ---- flow diagrams: numbered cause-and-effect chain instead of crossing lines ---- */
flowchart = function (fc, title) {
  if (!fc || !fc.nodes || fc.nodes.length < 2) return '';
  const id = 'fc' + (++FLOWN); const ids = new Set(fc.nodes.map(n => n.id));
  const edges = (fc.edges || []).filter(e => ids.has(e.from) && ids.has(e.to) && e.from !== e.to);
  const layer = {}; fc.nodes.forEach(n => { layer[n.id] = 0; });
  for (let it = 0; it < fc.nodes.length; it++) { let ch = false; edges.forEach(e => { if (layer[e.to] < layer[e.from] + 1 && layer[e.from] + 1 < fc.nodes.length) { layer[e.to] = layer[e.from] + 1; ch = true; } }); if (!ch) break; }
  const order = [...fc.nodes].sort((a, b) => layer[a.id] - layer[b.id]); const num = {}; order.forEach((n, i) => { num[n.id] = i + 1; });
  const lab = i => (fc.nodes.find(n => n.id === i) || {}).label || '';
  FLOWS[id] = { nodes: order, edges, num };
  return `<figure class="flow2" id="${id}"><figcaption>${esc(title)}</figcaption>
    <p class="howto"><b>How to read this.</b> Each numbered box is one link in the chain, in the order things usually happen. Under each box, the arrows say what it causes next and why. Press \u201cWalk me through it\u201d to follow the chain one step at a time.</p>
    <p class="chainc"><button type="button" class="play fwalk">Walk me through it</button></p><div class="fwx" aria-live="polite"></div>
    <ol class="fchain">${order.map(n => { const out = edges.filter(e => e.from === n.id);
      return `<li data-fn="${esc(n.id)}"><div class="fbox"><span class="fno">${num[n.id]}</span><div><b>${esc(n.label)}</b><p>${esc(n.detail)}</p></div></div>
        ${out.length ? `<ul class="fouts">${out.map(e => `<li><span class="farr">\u2192 ${num[e.to]}</span> <b>${esc(lab(e.to))}</b>${e.label ? `: ${esc(e.label)}` : ''}</li>`).join('')}</ul>` : '<p class="fend">End of the chain.</p>'}</li>`; }).join('')}</ol></figure>`;
};
wireFlows = function (root) {
  root.querySelectorAll('figure.flow2').forEach(fig => { const F = FLOWS[fig.id]; if (!F) return; let k = -1;
    const steps = F.edges.slice().sort((a, b) => F.num[a.from] - F.num[b.from] || F.num[a.to] - F.num[b.to]);
    const nm = i => (F.nodes.find(n => n.id === i) || {});
    fig.querySelector('.fwalk').onclick = ev => { k = (k + 1) % (steps.length + 1);
      fig.querySelectorAll('.fchain > li').forEach(li => li.classList.remove('on', 'on2'));
      if (k === steps.length) { fig.querySelector('.fwx').innerHTML = '<p class="muted">That is the whole chain. Press again to start over.</p>'; ev.target.textContent = 'Walk me through it'; k = -1; return; }
      const e = steps[k], a = nm(e.from), b = nm(e.to);
      const la = fig.querySelector(`.fchain > li[data-fn="${CSS.escape(e.from)}"]`), lb = fig.querySelector(`.fchain > li[data-fn="${CSS.escape(e.to)}"]`);
      if (la) la.classList.add('on'); if (lb) lb.classList.add('on2');
      fig.querySelector('.fwx').innerHTML = `<p><b>Step ${k + 1} of ${steps.length}.</b> ${esc(a.label)} (${F.num[e.from]}) \u2192 ${esc(b.label)} (${F.num[e.to]})${e.label ? `: ${esc(e.label)}` : ''}. ${esc(b.detail || '')}</p>`;
      ev.target.textContent = 'Next step'; };
  });
};

/* ---- inline audio: play a chapter here, starting at its time-stamp ---- */
async function loadEps() { if (EPS) return EPS; try { const t = await (await fetch('../episodes.js')).text(); EPS = JSON.parse(t.slice(t.indexOf('['), t.lastIndexOf(']') + 1)); } catch (e) { EPS = []; } return EPS; }
async function playHere(href, title) {
  const mm = String(href).match(/#ch-(\d+)-(\d+)(?:-t(\d+))?/); if (!mm) { location.href = href; return; }
  const E = await loadEps(); const ep = E.find(e => e.n === +mm[1]); if (!ep) { location.href = href; return; }
  const c = ep.ch[+mm[2]] || ep.ch[0];
  const at = mm[3] != null && +mm[3] >= c.s ? +mm[3] : c.s;
  let bar = $('#miniplay'); if (!bar) { bar = document.createElement('div'); bar.id = 'miniplay'; document.body.appendChild(bar); }
  bar.innerHTML = `<div><b>${esc(c.t)}</b><span class="muted">${esc(ep.vol)} \u00b7 ${esc(ep.name)}</span></div><audio controls preload="metadata" src="${esc(safeUrl(ep.src))}"></audio><a href="${esc(safeUrl(href))}">Open in the player</a><button type="button" aria-label="Close player">\u00d7</button>`;
  const au = bar.querySelector('audio'); au.addEventListener('loadedmetadata', () => { au.currentTime = at; au.play().catch(() => {}); }, { once: true });
  bar.querySelector('button').onclick = () => { au.pause(); bar.remove(); };
}
document.addEventListener('click', e => { const a = e.target.closest('a'); if (!a || !/#ch-\d+-\d+(-t\d+)?$/.test(a.getAttribute('href') || '') || e.metaKey || e.ctrlKey) return;
  if (!a.closest('#v-market, #v-chapters, #v-ideas, .chcard, .dig, .chip')) return; e.preventDefault(); playHere(a.getAttribute('href'), a.textContent); });

/* ---- market page with grouped navigation ---- */
openMarket = async function (slug) {
  if (!Object.hasOwn(bySlug, slug)) return;
  const m = bySlug[slug]; showView('market', true);
  const box = $('#v-market'); box.innerHTML = `<div class="loading">Loading ${esc(m.name)}</div>`;
  try { history.replaceState(null, '', '#m-' + slug); } catch (e) { /* file: */ }
  let X, Hd; try { [X, Hd] = await Promise.all([loadMarket(slug), loadH(slug)]); } catch (e) { box.innerHTML = '<p class="empty">This market page could not load. Check the connection and try again.</p>'; return; }
  X.deep = X.deep || {}; X.series = X.series || {};
  const base = { ideas: secIdeas, mem: secMem, bs: secBS, rule: secRule, imf: secIMF, snap: secSnap, econ: secEcon, mon: secMon, rates: secRates, fx: secFx, ext: secExt, hist: secHist, pol: secPol, desk: secDesk, chap: secChap, recall: secRecall };
  const hf = { h_story: secHStory, h_inh: secHInh, h_eras: secHEras, h_bus: secHBus, h_rates: secHRates, h_fx: secHFx, h_crises: secHCrises, h_peers: secHPeers, h_now: secHNow, h_gauge: secHGauge, weekly: secWeekly, h_trade: secHTrade, h_trader: secHTrader, h_shock: secHShock };
  const run = k => { try { if (base[k]) return preSection(k, m, X) + base[k](m, X) + postSection(k, m, X) + (k === 'recall' && Hd && Hd.C && has(Hd.C.recall) ? card(H3('History and present-day recall', 'Twelve questions on the story of this economy. Think of the answer, then click.') + `<div class="recall">${Hd.C.recall.map(x => `<button class="rc" aria-expanded="false"><span class="rq">${esc(x.q)}</span><span class="ra">${esc(x.a)}</span></button>`).join('')}</div>`) : '');
    return hf[k](m, X, Hd); } catch (e) { return '<p class="empty">This section could not be drawn.</p>'; } };
  const flat = GROUPS.flatMap(([g, l]) => l.map(s => [...s, g]));
  const opts = D.markets.map(x => `<option value="${esc(x.slug)}"${x.slug === slug ? ' selected' : ''}>${esc(x.name)}</option>`).join('');
  box.innerHTML = `<div class="mhead"><div><p class="eyebrow">${esc(m.vol)} \u00b7 ${esc(D.short)}</p><h2>${esc(m.name)}</h2>${flags(m)}</div>
      <label class="msel">Switch market <select id="mSwitch">${opts}</select></label></div>
    <div class="parts" role="navigation" aria-label="Parts of this page">${GROUPS.map(([g, l], i) => `<a href="#s-${l[0][0]}" data-s="${l[0][0]}" class="part"><span>${i + 1}</span>${esc(g)}</a>`).join('')}</div>
    <label class="jump">Jump to <select id="sJump">${GROUPS.map(([g, l], i) => `<optgroup label="${i + 1}. ${esc(g)}">${l.map(([k, t]) => `<option value="${k}">${esc(t)}</option>`).join('')}</optgroup>`).join('')}</select></label>
    <div class="mlayout"><nav class="snav" aria-label="Sections">${GROUPS.map(([g, l], i) => `<span class="sgrp">${i + 1}. ${esc(g)}</span>${l.map(([k, t]) => `<a href="#s-${k}" data-s="${k}">${esc(t)}</a>`).join('')}`).join('')}</nav>
    <div class="mbody">${GROUPS.map(([g, l], i) => `<div class="pgrp"><p class="pgh"><span>Part ${i + 1}</span>${esc(g)}</p>${l.map(([k, t]) => `<section class="msec" id="s-${k}"><h2 class="sech">${esc(t)}</h2>${run(k)}</section>`).join('')}</div>`).join('')}</div></div>`;
  $('#mSwitch').onchange = e => openMarket(e.target.value);
  const goS = k => { const t = document.getElementById('s-' + k); if (t) window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - 70, behavior: 'smooth' }); };
  box.querySelectorAll('.snav a, .parts a').forEach(a => a.onclick = ev => { ev.preventDefault(); goS(a.dataset.s); });
  $('#sJump').onchange = e => goS(e.target.value);
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { const k = en.target.id.slice(2); box.querySelectorAll('.snav a').forEach(a => a.toggleAttribute('aria-current', a.dataset.s === k)); const g = (flat.find(f => f[0] === k) || [])[2]; box.querySelectorAll('.parts a').forEach((a, i) => a.toggleAttribute('aria-current', GROUPS[i][0] === g)); const j = $('#sJump'); if (j && j.value !== k) j.value = k; } }), { rootMargin: '-20% 0px -70% 0px' });
  box.querySelectorAll('.msec').forEach(s => io.observe(s));
  box.querySelectorAll('.kf button').forEach(b => b.onclick = () => { box.querySelectorAll('.kf button').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); box.querySelectorAll('.vtl li').forEach(li => { li.hidden = b.dataset.kind !== 'all' && li.dataset.kind !== b.dataset.kind; }); });
  box.querySelectorAll('.rc').forEach(b => b.onclick = () => b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') === 'true' ? 'false' : 'true'));
  box.querySelectorAll('.erachip').forEach(b => b.onclick = () => { box.querySelectorAll('.erachip').forEach(x => x.setAttribute('aria-pressed', x === b)); box.querySelector('.erabox').innerHTML = eraCard(((Hd || {}).A || {}).eras[+b.dataset.era]); });
  const safe = f => { try { f(); } catch (e) { /* keep page */ } };
  safe(() => drawRates(m, X)); safe(() => drawFx(m, X)); safe(() => drawAnnual(m, X)); safe(() => wireFlows(box)); safe(() => drawV3(m, X, box)); safe(() => drawV4(m, X, box));
  if (Hd) { safe(() => drawHEras(m, X, Hd, box)); safe(() => drawHBus(m, X, Hd)); safe(() => drawHRates(m, X, Hd)); safe(() => drawHFx(m, X, Hd)); safe(() => drawHCrises(m, X, Hd)); drawHPeers(m, X, Hd).catch(() => {}); }
  drawShockGrid($('#shg'), slug).catch(() => {}); drawWeekly(m, box).catch(() => {});
  window.scrollTo(0, 0);
};

/* ---- region history view: heatmap of every year, shared junctures, event-time replay, shock grid ---- */
const JUNC = [[1973, 'First oil shock'], [1979, 'Second oil shock and the Volcker hikes'], [1982, 'Latin American debt crisis'], [1992, 'European currency crisis'], [1994, 'Tequila crisis and the Fed\u2019s 1994 hikes'], [1997, 'Asian financial crisis'], [1998, 'Russian default and LTCM'], [2001, 'Dot-com bust and 9/11'], [2008, 'Global financial crisis'], [2011, 'Euro-area debt crisis'], [2013, 'Taper tantrum'], [2015, 'China devaluation and the commodity slump'], [2020, 'Covid-19'], [2022, 'Global inflation shock and synchronised hikes']];
const HK = [['gdp_growth', 'GDP growth', '%'], ['cpi_inflation', 'Inflation', '%'], ['policy_rate_avg', 'Policy rate', '%'], ['fxchg', 'Currency move against the dollar', '%'], ['current_account_gdp', 'Current account, % of GDP', '%']];
async function renderHistory() {
  const box = $('#v-history'); if (!box) return; await loadAnn();
  box.innerHTML = `<div class="prose"><h2>The region\u2019s history, side by side</h2><p>Every market in this Bible on one page, year by year since 1970. Use it to see which shocks hit everyone at once, which were local, and who recovered fastest.</p></div>
    ${card(H3('Every market, every year', 'Each row is a market and each square a year. For growth, green is strong and red is a contraction; for the other measures, darker red means higher. The outlined columns, numbered in black along the top, are the shared turning points listed underneath; look down a column to see who was hit. Hover a square for the figure; click a market name to open its page.') +
      `<div class="ovbar"><label>Measure <select id="hm-k">${HK.map(k => `<option value="${k[0]}">${esc(k[1])}</option>`).join('')}</select></label></div><div class="tablewrap" id="hm"></div>
      <ol class="jlist">${JUNC.map(j => `<li><b>${j[0]}</b> ${esc(j[1])}</li>`).join('')}</ol>`)}
    ${card(H3('Replay a global shock', 'Pick a shared crisis and a measure. Each line is one market, lined up on the crisis year (year 0) from two years before to four years after. Press play to watch the shock spread year by year.') +
      `<div class="ovbar"><label>Shock <select id="rp-j">${JUNC.filter(j => j[0] >= 1990).map(j => `<option value="${j[0]}"${j[0] === 2008 ? ' selected' : ''}>${j[0]}: ${esc(j[1])}</option>`).join('')}</select></label><label>Measure <select id="rp-k">${HK.map(k => `<option value="${k[0]}">${esc(k[1])}</option>`).join('')}</select></label><button type="button" class="play" id="rp-go">Play</button></div><div id="rp-ch"></div><p class="cnote" id="rp-note"></p>`)}
    <div id="hshg"></div>`;
  const drawHM = () => { const k = $('#hm-k').value, yrs = []; for (let y = 1970; y <= 2026; y++) yrs.push(y);
    const vals = D.markets.flatMap(m => annSeries(m.slug, k).map(d => d[1])).filter(v => v != null).sort((a, b) => a - b);
    const q = p => vals[Math.floor(p * (vals.length - 1))] ?? 0, lo = q(.05), hi = q(.95);
    const col = v => { if (v == null) return 'transparent'; if (k === 'gdp_growth' || k === 'current_account_gdp' || k === 'fxchg') { if (v < 0) return `color-mix(in srgb,var(--bad) ${Math.min(100, 25 + 75 * v / Math.min(-.1, lo))}%,transparent)`; return `color-mix(in srgb,var(--good) ${Math.min(100, 15 + 85 * v / Math.max(.1, hi))}%,transparent)`; }
      return `color-mix(in srgb,var(--bad) ${Math.max(6, Math.min(100, 100 * (v - Math.min(0, lo)) / (hi - Math.min(0, lo))))}%,transparent)`; };
    const JS = new Set(JUNC.map(j => j[0]));
    $('#hm').innerHTML = `<table class="heat"><thead><tr class="hy"><th></th>${yrs.map(y => `<th>${y % 5 === 0 ? `<span>${y}</span>` : ''}</th>`).join('')}</tr><tr class="hj"><th class="muted">Turning point</th>${yrs.map(y => `<th>${JS.has(y) ? `<i>${JUNC.findIndex(j => j[0] === y) + 1}</i>` : ''}</th>`).join('')}</tr></thead><tbody>${D.markets.map(m => { const s = Object.fromEntries(annSeries(m.slug, k));
      return `<tr><th><a href="#m-${esc(m.slug)}">${esc(m.name)}</a></th>${yrs.map(y => `<td class="${JS.has(y) ? 'jx' : ''}" style="background:${col(s[y])}" title="${esc(m.name)} ${y}: ${s[y] != null ? f2(s[y], 1) + '%' : 'no data'}"></td>`).join('')}</tr>`; }).join('')}</tbody></table>`; };
  let timer = null;
  const drawRP = (upto = 4) => { const j = +$('#rp-j').value, k = $('#rp-k').value;
    const lines = D.markets.map((m, i) => ({ label: m.name, color: PAL[i % PAL.length], w: 1.8, data: annSeries(m.slug, k).filter(d => d[0] >= j - 2 && d[0] <= j + upto).map(d => [2000 + d[0] - j, Math.max(-25, Math.min(60, d[1]))]) })).filter(l => l.data.length > 1);
    hChart('#rp-ch', { h: 300, unit: '%', xdom: [1998, 2004], xfmt: y => y === 2000 ? 'Year 0' : (y > 2000 ? '+' : '\u2212') + Math.abs(y - 2000), lines, bands: [{ a: 2000, b: 2000.95, c: 'var(--primary)', op: .14 }], legend: lines.map(l => ({ c: l.color, t: l.label })), aria: 'Crisis replay' });
    const at0 = D.markets.map(m => [m.name, (annSeries(m.slug, k).find(d => d[0] === j) || [])[1]]).filter(x => x[1] != null).sort((a, b) => a[1] - b[1]);
    $('#rp-note').textContent = at0.length ? `In year 0 (${j}), the lowest reading was ${at0[0][0]} at ${f2(at0[0][1], 1)}% and the highest ${at0[at0.length - 1][0]} at ${f2(at0[at0.length - 1][1], 1)}%. Values beyond \u221225 and +60 are cut so the rest stays readable.` : ''; };
  $('#hm-k').onchange = drawHM; $('#rp-j').onchange = $('#rp-k').onchange = () => { clearInterval(timer); drawRP(); };
  $('#rp-go').onclick = () => { clearInterval(timer); let u = -2; drawRP(u); timer = setInterval(() => { u++; if (u > 4 || !document.body.contains($('#rp-ch'))) { clearInterval(timer); return; } drawRP(u); }, 1100); };
  drawHM(); drawRP(); drawShockGrid($('#hshg'));
}
async function renderWeek() {
  const box = $('#v-week'); if (!box) return; const W = await loadWeek();
  if (!W.weeks || !W.weeks.length) { box.innerHTML = '<p class="empty">The weekly cards appear here after the next weekly update.</p>'; return; }
  const go = i => { const wk = W.weeks[i];
    box.querySelector('.wkall').innerHTML = `<div class="tablewrap"><table class="grid sm wkt"><thead><tr><th>Market</th><th>Headline</th><th>Business cycle</th><th>Rates</th><th>Growth</th><th>Inflation</th><th>Rates and spreads</th><th>Currency</th></tr></thead><tbody>${D.markets.map(m => { const c = wk.markets[m.slug];
      if (!c) return `<tr><td><a href="#m-${esc(m.slug)}">${esc(m.name)}</a></td><td colspan="7" class="muted">No weekly card yet; the first arrives with the next weekly run.</td></tr>`;
      if (c.composite) return `<tr><td><a href="#m-${esc(m.slug)}">${esc(m.name)}</a></td><td colspan="7">${c.members.map(x => `<b>${esc(x.code)}</b> ${esc(x.headline)}`).join('; ')}</td></tr>`;
      const d = c.dashboard || {}, cy = c.cycle || {}, r = k => d[k] ? `<b>${esc(d[k].reading)}</b><br><span class="muted">${esc(d[k].comment)}</span>` : '';
      return `<tr><td><a href="#m-${esc(m.slug)}">${esc(m.name)}</a></td><td><b>${esc(c.headline)}</b><br><span class="muted">${esc(cy.one_line || c.dek)}</span></td><td>${esc(cy.business_phase)}<br><span class="muted">${esc(cy.business_direction)}</span></td><td>${esc(cy.rates_stance)}<br><span class="muted">${esc(cy.rates_direction)}</span></td><td>${r('growth')}</td><td>${r('inflation')}</td><td>${r('rates')}${d.credit_spreads ? '<br>' + r('credit_spreads') : ''}</td><td>${r('fx')}</td></tr>`; }).join('')}</tbody></table></div>`; };
  box.innerHTML = `<div class="prose"><h2>This week across the region</h2><p>One line per market from the latest Global Economy Weekly: the headline, where the business and rates cycles stand, and this week\u2019s readings. Open a market for its full weekly card under \u201cThe present day\u201d. Columns for growth and the other readings fill in from the week of 14\u201318 December 2026.</p></div>
    <div class="ovbar"><label>Week <select id="wk-sel">${W.weeks.map((w, i) => `<option value="${i}">${esc(w.label)}</option>`).join('')}</select></label></div><div class="wkall"></div>`;
  $('#wk-sel').onchange = e => go(+e.target.value); go(0);
}
const _cc6 = cycleClock;
cycleClock = (list, big) => _cc6(list.map(d => ({ ...d, phase: String(d.phase || '').toLowerCase() })), big);

/* ---------- compare all markets across the four Bibles ---------- */
const WCOLL = { g10: 'g10-rates-traders-bible', asia: 'asia-macro-traders-bible', ceemea: 'ceemea-macro-traders-bible', latam: 'latin-america-macro-traders-bible' };
const WREG = [['G10', '#3a6ea5'], ['Asia', '#b7862a'], ['CEEMEA', '#3c7a4a'], ['Latin America', '#7a4f9a']];
const WCOL = Object.fromEntries(WREG);
const wl = (g, k) => (g.live || {})[k] || null;
const ws = (g, k) => { const v = (g.struct || {})[k]; return v == null || Number.isNaN(+v) ? null : +v; };
const wm = (g, k) => { const v = (g.m || {})[k]; return v == null || Number.isNaN(+v) ? null : +v; };
const WSRC = {
  live: 'Latest monthly reading: BIS policy rates, consumer prices and effective exchange rates, OECD and national sources for 10-year yields, and the CBC, IMF or Bruegel where the BIS has no series. Falls back to the market page figure where there is no monthly series.',
  page: 'The figure on each market page. Hover a cell to see its own source note (mostly IMF World Economic Outlook, BIS, OECD and the Bible text).',
  wb: 'World Bank World Development Indicators, latest year available for each market.',
};
/* key, label, unit, theme, getter, what it is, what a high reading usually means, source group */
const WP = [
  ['policy_rate', 'Policy rate', '%', 'Policy and inflation', g => wl(g, 'policy') ? +wl(g, 'policy').v : wm(g, 'policy_rate'), M.policy_rate[2], M.policy_rate[3], 'live'],
  ['cpi_inflation', 'Inflation', '%', 'Policy and inflation', g => wl(g, 'cpi') ? +wl(g, 'cpi').v : wm(g, 'cpi_inflation'), M.cpi_inflation[2], M.cpi_inflation[3], 'live'],
  ['real_rate', 'Real policy rate', 'pp', 'Policy and inflation', g => wl(g, 'policy') && wl(g, 'cpi') ? +wl(g, 'policy').v - +wl(g, 'cpi').v : wm(g, 'real_rate'), M.real_rate[2], M.real_rate[3], 'live'],
  ['inflation_target', 'Inflation target', '%', 'Policy and inflation', g => wm(g, 'inflation_target'), M.inflation_target[2], M.inflation_target[3], 'page'],
  ['pol_chg', 'Policy rate change over a year', 'pp', 'Policy and inflation', g => { const p = wl(g, 'policy'); return p && p.y1 != null ? +p.v - +p.y1 : null; }, 'Latest policy rate minus its level twelve months earlier. Negative means the central bank has been cutting.', 'The central bank has been hiking.', 'live'],
  ['cpi_chg', 'Inflation change over a year', 'pp', 'Policy and inflation', g => { const p = wl(g, 'cpi'); return p && p.y1 != null ? +p.v - +p.y1 : null; }, 'Latest inflation minus its level twelve months earlier.', 'Inflation is picking up.', 'live'],
  ['yield_10y', '10-year yield', '%', 'Bond markets', g => wl(g, 'y10') ? +wl(g, 'y10').v : wm(g, 'yield_10y'), M.yield_10y[2], M.yield_10y[3], 'live'],
  ['y10_real', '10-year yield minus inflation', 'pp', 'Bond markets', g => { const y = wl(g, 'y10') ? +wl(g, 'y10').v : wm(g, 'yield_10y'), c = wl(g, 'cpi') ? +wl(g, 'cpi').v : wm(g, 'cpi_inflation'); return y != null && c != null ? y - c : null; }, 'A rough real long-term yield: the 10-year yield less latest inflation.', 'Bond investors are paid well above inflation.', 'live'],
  ['yield_2y', '2-year yield', '%', 'Bond markets', g => wm(g, 'yield_2y'), M.yield_2y[2], M.yield_2y[3], 'page'],
  ['curve_10s2s', '10y minus 2y', 'pp', 'Bond markets', g => wm(g, 'curve_10s2s'), M.curve_10s2s[2], M.curve_10s2s[3], 'page'],
  ['cds_5y_bp', '5-year CDS', 'bp', 'Bond markets', g => wm(g, 'cds_5y_bp'), M.cds_5y_bp[2], M.cds_5y_bp[3], 'page'],
  ['neer_chg', 'Trade-weighted currency, change over a year', '%', 'Currency', g => { const n = wl(g, 'neer'); return n && n.y1 ? (n.v / n.y1 - 1) * 100 : null; }, 'Change in the currency against a basket of trading partners over twelve months. Positive means it strengthened.', 'The currency has strengthened against its trading partners.', 'live'],
  ['gdp_growth', 'Real GDP growth', '%', 'Growth and people', g => wm(g, 'gdp_growth'), M.gdp_growth[2], M.gdp_growth[3], 'page'],
  ['gdp_usd_bn', 'GDP', 'US$bn', 'Growth and people', g => wm(g, 'gdp_usd_bn'), M.gdp_usd_bn[2], M.gdp_usd_bn[3], 'page'],
  ['gdp_per_capita_usd', 'GDP per person', 'US$', 'Growth and people', g => wm(g, 'gdp_per_capita_usd'), M.gdp_per_capita_usd[2], M.gdp_per_capita_usd[3], 'page'],
  ['gdppc_ppp', 'Income per head (PPP)', 'US$', 'Growth and people', g => ws(g, 'gdppc_ppp'), 'Income per head at local purchasing power, which corrects for cheaper prices in poorer economies.', 'Higher living standards.', 'wb'],
  ['population_mn', 'Population', 'mn', 'Growth and people', g => wm(g, 'population_mn'), M.population_mn[2], M.population_mn[3], 'page'],
  ['popg', 'Population growth', '% a year', 'Growth and people', g => ws(g, 'popg'), 'Yearly change in the number of people.', 'A growing workforce and housing demand.', 'wb'],
  ['old', 'Aged 65 and over', '% of people', 'Growth and people', g => ws(g, 'old'), 'Share of the population aged 65 or more.', 'An older society: more saving, pension demand for long bonds, slower trend growth.', 'wb'],
  ['unemployment', 'Unemployment', '%', 'Growth and people', g => wm(g, 'unemployment'), M.unemployment[2], M.unemployment[3], 'page'],
  ['current_account_gdp', 'Current account', '% GDP', 'External position', g => wm(g, 'current_account_gdp'), M.current_account_gdp[2], M.current_account_gdp[3], 'page'],
  ['nx', 'Net exports', '% GDP', 'External position', g => ws(g, 'nx'), 'Exports minus imports of goods and services.', 'The economy sells more abroad than it buys.', 'wb'],
  ['exp', 'Exports', '% GDP', 'External position', g => ws(g, 'exp'), M.exports_gdp[2], M.exports_gdp[3], 'wb'],
  ['imp', 'Imports', '% GDP', 'External position', g => ws(g, 'imp'), 'Purchases of foreign goods and services.', 'More dependent on foreign supply; a weaker currency feeds faster into prices.', 'wb'],
  ['fdi', 'Foreign direct investment inflows', '% GDP', 'External position', g => ws(g, 'fdi'), 'Long-term foreign money building or buying businesses. Stickier than portfolio money.', 'The deficit is funded by stable money.', 'wb'],
  ['resm', 'Reserves, months of imports', 'months', 'External position', g => ws(g, 'resm'), 'How many months of imports the central bank\u2019s foreign reserves could pay for. Three months is the old rule of thumb for an emerging market.', 'More firepower against currency pressure.', 'wb'],
  ['fx_reserves_usd_bn', 'FX reserves', 'US$bn', 'External position', g => wm(g, 'fx_reserves_usd_bn'), M.fx_reserves_usd_bn[2], M.fx_reserves_usd_bn[3], 'page'],
  ['extdebt', 'External debt', '% of income', 'External position', g => ws(g, 'extdebt') ?? wm(g, 'external_debt_gdp'), M.external_debt_gdp[2], M.external_debt_gdp[3], 'wb'],
  ['fiscal_balance_gdp', 'Budget balance', '% GDP', 'Public finances', g => wm(g, 'fiscal_balance_gdp'), M.fiscal_balance_gdp[2], M.fiscal_balance_gdp[3], 'page'],
  ['gov_debt_gdp', 'Government debt', '% GDP', 'Public finances', g => wm(g, 'gov_debt_gdp'), M.gov_debt_gdp[2], M.gov_debt_gdp[3], 'page'],
  ['tax', 'Tax revenue', '% GDP', 'Public finances', g => ws(g, 'tax'), 'Central-government tax take relative to the economy.', 'A broader tax base to service debt.', 'wb'],
  ['cons', 'Household spending', '% GDP', 'Spending and savings', g => ws(g, 'cons'), 'Consumer spending as a share of output.', 'Growth leans on the consumer.', 'wb'],
  ['gov', 'Government spending', '% GDP', 'Spending and savings', g => ws(g, 'gov'), 'Government consumption (wages, goods and services, not transfers).', 'A larger state in day-to-day demand.', 'wb'],
  ['inv', 'Investment', '% GDP', 'Spending and savings', g => ws(g, 'inv'), 'Spending on buildings, machines and infrastructure.', 'Building capacity; often a catch-up economy.', 'wb'],
  ['sav', 'Gross savings', '% GDP', 'Spending and savings', g => ws(g, 'sav'), 'National income not consumed. Savings above investment show up as a current-account surplus.', 'Domestic money to fund the state and banks, so less need for foreign capital.', 'wb'],
  ['credit', 'Bank credit to the private sector', '% GDP', 'Spending and savings', g => ws(g, 'credit'), 'Bank loans to households and companies.', 'Deeper credit: rate changes pass through faster, and credit booms are a risk.', 'wb'],
  ['agr', 'Agriculture', '% GDP', 'What it produces', g => ws(g, 'agr'), 'Farming, forestry and fishing.', 'Food prices and weather move growth and inflation.', 'wb'],
  ['ind', 'Industry', '% GDP', 'What it produces', g => ws(g, 'ind'), 'Mining, manufacturing, utilities and construction.', 'More cyclical output, tied to global trade and commodities.', 'wb'],
  ['man', 'Manufacturing', '% GDP', 'What it produces', g => ws(g, 'man'), 'Factories only.', 'Exposed to the global goods and chip cycle.', 'wb'],
  ['srv', 'Services', '% GDP', 'What it produces', g => ws(g, 'srv'), 'Everything else: retail, finance, property, health, tourism and the state.', 'A mature, domestically driven economy with stickier services inflation.', 'wb'],
  ['x_manf', 'Manufactures', '% of goods exports', 'What it exports', g => ws(g, 'x_manf'), 'Share of goods exports that are manufactured goods.', 'Tied to global demand for goods and supply chains.', 'wb'],
  ['x_fuel', 'Fuel', '% of goods exports', 'What it exports', g => ws(g, 'x_fuel'), 'Share of goods exports that are oil, gas and coal.', 'An oil-and-gas exporter: the currency and budget move with energy prices.', 'wb'],
  ['x_metal', 'Ores and metals', '% of goods exports', 'What it exports', g => ws(g, 'x_metal'), 'Share of goods exports that are ores and metals.', 'A metals exporter: tied to China and the industrial cycle.', 'wb'],
  ['x_food', 'Food', '% of goods exports', 'What it exports', g => ws(g, 'x_food'), 'Share of goods exports that are food.', 'A food exporter: tied to crop prices and weather.', 'wb'],
];
const WPK = Object.fromEntries(WP.map(p => [p[0], p]));
const WTHEMES = [...new Set(WP.map(p => p[3]))];
const WPRE = [['current_account_gdp|policy_rate', 'External position and rates'], ['cpi_inflation|policy_rate', 'Inflation and policy'], ['gov_debt_gdp|yield_10y', 'Debt and long yields'], ['current_account_gdp|fiscal_balance_gdp', 'Twin deficits'], ['sav|inv', 'Savings and investment'], ['old|yield_10y', 'Ageing and long yields'], ['x_fuel|neer_chg', 'Oil exporters and the currency'], ['gdppc_ppp|real_rate', 'Income and real rates']];
const W = { theme: 'Policy and inflation', regs: new Set(WREG.map(r => r[0])), sort: ['policy_rate', -1], bar: 'policy_rate', sx: 'cpi_inflation', sy: 'policy_rate', q: '', notes: null };
const wfmt = (v, u) => v == null || Number.isNaN(+v) ? '\u2013' : (u === 'US$bn' || u === 'US$' || u === 'mn' || u === 'bp') ? fmt(v, u) : (+v).toFixed(Math.abs(v) >= 100 ? 0 : 1);
const wu = u => u === '%' || u === 'pp' || u === 'bp' ? u : '';
const wvals = k => D.global.map(g => WPK[k][4](g)).filter(v => v != null && !Number.isNaN(v));
const wmed = (k, reg) => median(D.global.filter(g => !reg || g.short === reg).map(g => WPK[k][4](g)));
const wpct = (k, v) => { if (v == null) return null; const a = wvals(k); return a.length > 1 ? a.filter(x => x < v).length / (a.length - 1) : .5; };
const wlink = g => bySlug[g.slug] ? `data-open="${esc(g.slug)}"` : `data-href="../../${WCOLL[g.book]}/dashboard/index.html#m-${esc(g.slug)}"`;
const wsel = () => D.global.filter(g => W.regs.has(g.short) && (!W.q || g.name.toLowerCase().includes(W.q)));
const wtip = (g, k) => { const p = WPK[k], L = g.live || {}; const lk = { policy_rate: 'policy', cpi_inflation: 'cpi', yield_10y: 'y10' }[k];
  if (lk && L[lk]) return `${p[1]}, ${L[lk].t}`;
  const n = W.notes && W.notes[g.slug] && W.notes[g.slug][k]; return n ? n : p[7] === 'wb' ? 'World Bank World Development Indicators' : '';
};

async function renderWorld() {
  const box = $('#v-world'); if (!box) return;
  if (!box.dataset.ready) {
    box.dataset.ready = '1';
    box.innerHTML = `<div class="card wintro"><p class="eyebrow">All four Bibles in one place</p><h3>Compare all ${D.global.length} markets</h3>
      <p>This view lines up every market in the G10, Asia, CEEMEA and Latin America Bibles on the same measures, so you can see where any country sits against its region and against the world. It works in three steps:</p>
      <ol class="wsteps"><li><b>Pick a theme</b> to choose which columns the table shows, and the regions to include.</li><li><b>Read the table.</b> Darker cells are higher among all ${D.global.length} markets, so a dark column cell means \u201chigh by world standards\u201d, not \u201cgood\u201d or \u201cbad\u201d. The bottom rows give the median for each region and for all markets. Click a heading to sort and to draw it as a ranking; click a market to open its page, even if it sits in another Bible.</li><li><b>Pair two measures</b> in the scatter to see which economies share a pattern, for example twin deficits or high debt with low yields.</li></ol>
      <p class="sub">The same tab exists in all four Bible dashboards. For a deep side-by-side of two to four markets, use \u201cCountry against country\u201d.</p></div>
      <div class="card"><div class="wbar"><span class="wlab">Theme</span><div class="cpick" id="wTheme"></div></div>
      <div class="wbar"><span class="wlab">Regions</span><div class="cpick" id="wReg"></div><label class="wq">Find <input id="wq" type="search" placeholder="Market name"></label></div>
      <div class="tablewrap"><table class="grid wgrid" id="wTable"></table></div><p class="sub" id="wSrc"></p></div>
      <div class="card"><h3 id="wBarH"></h3><p class="sub" id="wBarS"></p><div class="wrank" id="wRank"></div><div class="legend" id="wLeg"></div><div class="insight" id="wBarT"></div></div>
      <div class="card"><h3>Pair any two measures</h3><p class="sub">Each dot is a market, coloured by region; where dots crowd, some names are hidden, so hover or tap a dot to see it. The dashed lines are the all-market medians, so each quarter groups markets with a similar mix. Click a dot to open the market.</p>
      <div class="mapbar"><label>Across <select id="wsx"></select></label><label>Up <select id="wsy"></select></label></div>
      <div class="chips" id="wPre" style="margin:0 0 .6rem"></div>
      <div class="scatterwrap"><svg id="wScatter" role="img" aria-label="Scatter of all markets"></svg><div class="tip" id="wTip" hidden></div></div>
      <div class="legend" id="wLeg2"></div><div class="insight" id="wScT"></div></div>`;
    const opts = k => WTHEMES.map(t => `<optgroup label="${esc(t)}">${WP.filter(p => p[3] === t).map(p => `<option value="${p[0]}"${p[0] === k ? ' selected' : ''}>${esc(p[1])}</option>`).join('')}</optgroup>`).join('');
    $('#wsx').innerHTML = opts(W.sx); $('#wsy').innerHTML = opts(W.sy);
    $('#wsx').onchange = () => { W.sx = $('#wsx').value; wScatter(); }; $('#wsy').onchange = () => { W.sy = $('#wsy').value; wScatter(); };
    $('#wPre').innerHTML = WPRE.map(([p, l]) => `<button data-p="${p}">${esc(l)}</button>`).join('');
    $('#wPre').querySelectorAll('button').forEach(b => b.onclick = () => { [W.sx, W.sy] = b.dataset.p.split('|'); $('#wsx').value = W.sx; $('#wsy').value = W.sy; wScatter(); });
    $('#wq').oninput = e => { W.q = e.target.value.trim().toLowerCase(); wAll(); };
    box.addEventListener('click', e => { const t = e.target.closest('[data-href]'); if (t) location.href = t.dataset.href; });
    box.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset && e.target.dataset.href) location.href = e.target.dataset.href; });
    if (!W.notes) fetch('world.json?v=' + D.v).then(r => r.ok ? r.json() : {}).then(j => { W.notes = j || {}; wTable(); }).catch(() => { W.notes = {}; });
  }
  wAll();
}
function wAll() {
  $('#wTheme').innerHTML = WTHEMES.map(t => `<button aria-pressed="${t === W.theme}" data-t="${esc(t)}">${esc(t)}</button>`).join('');
  $('#wTheme').querySelectorAll('button').forEach(b => b.onclick = () => { W.theme = b.dataset.t; const f = WP.find(p => p[3] === W.theme); W.sort = [f[0], -1]; W.bar = f[0]; wAll(); });
  $('#wReg').innerHTML = WREG.map(([r, c]) => `<button aria-pressed="${W.regs.has(r)}" data-r="${esc(r)}"><i class="wdot" style="background:${c}"></i>${esc(r)} (${D.global.filter(g => g.short === r).length})</button>`).join('');
  $('#wReg').querySelectorAll('button').forEach(b => b.onclick = () => { const r = b.dataset.r; if (W.regs.has(r) && W.regs.size > 1) W.regs.delete(r); else W.regs.add(r); wAll(); });
  wTable(); wRank(); wScatter();
}
function wTable() {
  const cols = WP.filter(p => p[3] === W.theme), [k, dir] = W.sort, rows = wsel();
  const gv = (g, c) => WPK[c][4](g);
  rows.sort((a, b) => k === 'name' ? dir * a.name.localeCompare(b.name) : ((gv(a, k) ?? (dir > 0 ? 1e15 : -1e15)) - (gv(b, k) ?? (dir > 0 ? 1e15 : -1e15))) * dir);
  const th = [['name', 'Market']].concat(cols.map(p => [p[0], p[1] + (p[2] ? ` (${p[2]})` : '')]));
  const head = `<thead><tr>${th.map(([t, l]) => `<th data-k="${t}" class="${t === 'name' ? '' : 'n'}" aria-sort="${t === k ? (dir > 0 ? 'ascending' : 'descending') : 'none'}" title="${t === 'name' ? '' : esc(WPK[t][5])}">${esc(l)}${t === k ? (dir > 0 ? ' \u25b2' : ' \u25bc') : ''}</th>`).join('')}</tr></thead>`;
  const cell = (g, p) => { const v = gv(g, p[0]), q = wpct(p[0], v); const tip = wtip(g, p[0]);
    return `<td class="n" style="${q == null ? '' : `background:color-mix(in srgb, #3a6ea5 ${Math.round(3 + q * 52)}%, transparent)`}"${tip ? ` title="${esc(tip)}"` : ''}>${wfmt(v, p[2])}</td>`; };
  const body = rows.map(g => `<tr ${wlink(g)} tabindex="0"><td><i class="wdot" style="background:${WCOL[g.short]}"></i>${esc(g.name)}${bySlug[g.slug] ? '' : ` <span class="wother">${esc(g.short)}</span>`}</td>${cols.map(p => cell(g, p)).join('')}</tr>`).join('');
  const med = WREG.filter(([r]) => W.regs.has(r)).map(([r]) => `<tr class="medrow"><td>${esc(r)} median</td>${cols.map(p => `<td class="n">${wfmt(wmed(p[0], r), p[2])}</td>`).join('')}</tr>`).join('') + `<tr class="medrow"><td>All ${D.global.length} markets, median</td>${cols.map(p => `<td class="n">${wfmt(wmed(p[0]), p[2])}</td>`).join('')}</tr>`;
  $('#wTable').innerHTML = head + `<tbody>${body}${med}</tbody>`;
  $('#wTable').querySelectorAll('th').forEach(h => h.onclick = () => { const t = h.dataset.k; W.sort = [t, W.sort[0] === t ? -W.sort[1] : (t === 'name' ? 1 : -1)]; if (t !== 'name') { W.bar = t; wRank(); } wTable(); });
  const sg = [...new Set(cols.map(p => p[7]))];
  $('#wSrc').innerHTML = `Sources for this theme: ${sg.map(s => esc(WSRC[s])).join(' ')} A dash means no comparable figure. Markets tagged with a region code open in their own Bible.`;
}
function wRank() {
  const p = WPK[W.bar], rows = wsel().map(g => ({ g, v: p[4](g) })).filter(r => r.v != null).sort((a, b) => b.v - a.v);
  const miss = wsel().filter(g => p[4](g) == null).map(g => g.name);
  $('#wBarH').textContent = `Ranking: ${p[1]}${p[2] ? ` (${p[2]})` : ''}`;
  $('#wBarS').textContent = `${p[5]} Click any table heading to rank by that measure instead.`;
  if (!rows.length) { $('#wRank').innerHTML = '<p class="empty">No market has this figure.</p>'; $('#wBarT').innerHTML = ''; return; }
  const lo = Math.min(0, ...rows.map(r => r.v)), hi = Math.max(0, ...rows.map(r => r.v)), span = hi - lo || 1, z = (0 - lo) / span * 100, gm = wmed(p[0]);
  $('#wRank').innerHTML = rows.map((r, i) => { const a = (Math.min(r.v, 0) - lo) / span * 100, w = Math.abs(r.v) / span * 100;
    return `<div class="wr" ${wlink(r.g)} tabindex="0" role="link"><span class="wn">${i + 1}. ${esc(r.g.name)}</span><span class="wt"><i style="left:${a}%;width:${Math.max(w, .4)}%;background:${WCOL[r.g.short]}${bySlug[r.g.slug] ? '' : ';opacity:.75'}"></i>${lo < 0 ? `<b class="wz" style="left:${z}%"></b>` : ''}${gm != null ? `<b class="wm" style="left:${(gm - lo) / span * 100}%"></b>` : ''}</span><span class="wv">${wfmt(r.v, p[2])}${wu(p[2])}</span></div>`; }).join('');
  $('#wLeg').innerHTML = WREG.filter(([r]) => W.regs.has(r)).map(([r, c]) => `<span><i style="background:${c}"></i>${esc(r)}</span>`).join('') + `<span><i style="background:none;border-left:2px dashed var(--text);height:12px;width:0"></i>All-market median ${wfmt(gm, p[2])}${wu(p[2])}</span>`;
  const top = rows.slice(0, 3).map(r => `${r.g.name} (${wfmt(r.v, p[2])})`).join(', '), bot = rows.slice(-3).reverse().map(r => `${r.g.name} (${wfmt(r.v, p[2])})`).join(', ');
  const regm = WREG.filter(([r]) => W.regs.has(r)).map(([r]) => [r, wmed(p[0], r)]).filter(x => x[1] != null).sort((a, b) => b[1] - a[1]);
  const mine = rows.map((r, i) => [r, i + 1]).filter(([r]) => bySlug[r.g.slug]);
  $('#wBarT').innerHTML = `<h3>How to read this ranking</h3><p>Highest: ${esc(top)}. Lowest: ${esc(bot)}. ${regm.length > 1 ? `By region, the median is highest in ${esc(regm[0][0])} (${wfmt(regm[0][1], p[2])}) and lowest in ${esc(regm[regm.length - 1][0])} (${wfmt(regm[regm.length - 1][1], p[2])}).` : ''} ${p[6] ? `A high reading usually means: ${esc(p[6].charAt(0).toLowerCase() + p[6].slice(1))}` : ''}</p>${mine.length ? `<p>${esc(D.short)} markets in this ranking: ${mine.map(([r, i]) => `${esc(r.g.name)} ${i} of ${rows.length}`).join(', ')}.</p>` : ''}${miss.length ? `<p class="notefoot">No comparable figure: ${esc(miss.join(', '))}.</p>` : ''}`;
}
function wScatter() {
  const kx = W.sx, ky = W.sy, px = WPK[kx], py = WPK[ky];
  const svg = d3.select('#wScatter'), Wd = 900, H = 480, m = { l: 56, r: 20, t: 18, b: 46 };
  svg.attr('viewBox', `0 0 ${Wd} ${H}`); svg.selectAll('*').remove();
  const pts = wsel().map(g => ({ g, x: px[4](g), y: py[4](g) })).filter(p => p.x != null && p.y != null);
  const miss = wsel().filter(g => px[4](g) == null || py[4](g) == null).map(g => g.name);
  if (pts.length < 3) { svg.append('text').attr('x', 20).attr('y', 40).attr('class', 'axlab').text('Too few markets have both figures.'); $('#wScT').innerHTML = ''; $('#wLeg2').innerHTML = ''; return; }
  const ext = a => { let [lo, hi] = d3.extent(a); if (lo === hi) { lo -= 1; hi += 1; } const q = (hi - lo) * .08; return [lo - q, hi + q]; };
  const x = d3.scaleLinear().domain(ext(pts.map(p => p.x))).range([m.l, Wd - m.r]), y = d3.scaleLinear().domain(ext(pts.map(p => p.y))).range([H - m.b, m.t]);
  svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(8));
  svg.append('g').attr('class', 'axis').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(7));
  svg.append('text').attr('class', 'axlab').attr('x', Wd - m.r).attr('y', H - 8).attr('text-anchor', 'end').text(`${px[1]} (${px[2]})`);
  svg.append('text').attr('class', 'axlab').attr('x', 12).attr('y', 12).text(`${py[1]} (${py[2]})`);
  const mx = median(pts.map(p => p.x)), my = median(pts.map(p => p.y));
  svg.append('line').attr('class', 'medline').attr('x1', x(mx)).attr('x2', x(mx)).attr('y1', m.t).attr('y2', H - m.b);
  svg.append('line').attr('class', 'medline').attr('x1', m.l).attr('x2', Wd - m.r).attr('y1', y(my)).attr('y2', y(my));
  if (px[2] === py[2] && (px[2] === '%' || px[2] === 'pp')) { const [a, b] = x.domain(); svg.append('line').attr('class', 'medline').style('stroke', 'var(--primary)').attr('x1', x(a)).attr('y1', y(a)).attr('x2', x(b)).attr('y2', y(b)); }
  const tip = $('#wTip');
  svg.selectAll('circle.wp').data(pts).join('circle').attr('class', 'pt wp').attr('r', p => bySlug[p.g.slug] ? 7.5 : 6).attr('cx', p => x(p.x)).attr('cy', p => y(p.y)).attr('fill', p => WCOL[p.g.short]).attr('stroke', p => bySlug[p.g.slug] ? 'var(--text)' : 'none').attr('stroke-width', 1.5)
    .attr('tabindex', 0).attr('role', 'link').attr('aria-label', p => `${p.g.name}: ${px[1]} ${wfmt(p.x, px[2])}, ${py[1]} ${wfmt(p.y, py[2])}`)
    .on('click', (e, p) => bySlug[p.g.slug] ? openMarket(p.g.slug) : (location.href = `../../${WCOLL[p.g.book]}/dashboard/index.html#m-${p.g.slug}`))
    .on('keydown', (e, p) => { if (e.key === 'Enter') e.target.dispatchEvent(new MouseEvent('click')); })
    .on('mousemove', (e, p) => { const r = $('#wScatter').parentNode.getBoundingClientRect(); tip.innerHTML = `<b>${esc(p.g.name)}</b> (${esc(p.g.short)})<br>${esc(px[1])}: ${wfmt(p.x, px[2])}<br>${esc(py[1])}: ${wfmt(p.y, py[2])}`; tip.hidden = false; tip.style.left = Math.min(e.clientX - r.left + 12, r.width - 190) + 'px'; tip.style.top = (e.clientY - r.top + 12) + 'px'; })
    .on('mouseleave', () => { tip.hidden = true; });
  const placed = [], lab = pts.slice().sort((a, b) => (bySlug[b.g.slug] ? 1 : 0) - (bySlug[a.g.slug] ? 1 : 0)).filter(p => { const bx = [x(p.x) + 9, y(p.y) - 7, x(p.x) + 9 + p.g.name.length * 6.2, y(p.y) + 6];
    if (bx[2] > Wd) { bx[2] = x(p.x) - 9; bx[0] = bx[2] - p.g.name.length * 6.2; p.left = true; }
    if (placed.some(q => bx[0] < q[2] && bx[2] > q[0] && bx[1] < q[3] && bx[3] > q[1]) || !bySlug[p.g.slug] && pts.some(o => o !== p && x(o.x) > bx[0] - 4 && x(o.x) < bx[2] && y(o.y) > bx[1] - 4 && y(o.y) < bx[3] + 4)) return false; placed.push(bx); return true; });
  svg.selectAll('text.wl').data(lab).join('text').attr('x', p => p.left ? x(p.x) - 9 : x(p.x) + 9).attr('text-anchor', p => p.left ? 'end' : 'start').attr('y', p => y(p.y) + 4).attr('font-size', 11).attr('fill', 'var(--text)').attr('font-weight', p => bySlug[p.g.slug] ? 600 : 400).text(p => p.g.name);
  $('#wLeg2').innerHTML = WREG.filter(([r]) => W.regs.has(r)).map(([r, c]) => `<span><i style="background:${c};border-radius:50%"></i>${esc(r)}</span>`).join('') + `<span><i style="background:none;border:1.5px solid var(--text);border-radius:50%"></i>Ringed: in this Bible</span><span><i style="background:none;border-top:2px dashed var(--muted);height:0"></i>Medians</span>`;
  const n = pts.length, ax = d3.mean(pts, p => p.x), ay = d3.mean(pts, p => p.y);
  const r = d3.sum(pts, p => (p.x - ax) * (p.y - ay)) / Math.sqrt(d3.sum(pts, p => (p.x - ax) ** 2) * d3.sum(pts, p => (p.y - ay) ** 2) || 1);
  const strength = Math.abs(r) < .2 ? 'almost no' : Math.abs(r) < .45 ? 'a weak' : Math.abs(r) < .7 ? 'a clear' : 'a strong';
  const q = (fx, fy) => pts.filter(p => fx(p.x >= mx) && fy(p.y >= my)).map(p => p.g.name);
  const Q = [['High on both', q(a => a, b => b)], [`High ${px[1].toLowerCase()}, low ${py[1].toLowerCase()}`, q(a => a, b => !b)], [`Low ${px[1].toLowerCase()}, high ${py[1].toLowerCase()}`, q(a => !a, b => b)], ['Low on both', q(a => !a, b => !b)]];
  const pre = INS[kx + '|' + ky] || INS[ky + '|' + kx];
  $('#wScT').innerHTML = `<h3>How to read this pair</h3><p>${esc(pre || `${px[1]}: ${px[5]} ${py[1]}: ${py[5]}`)}</p><p>Across these ${n} markets there is ${strength} ${r >= 0 ? 'positive' : 'negative'} link (correlation ${r.toFixed(2)}): ${Math.abs(r) < .2 ? 'knowing one tells you little about the other, so country specifics dominate.' : r > 0 ? 'markets higher on one tend to be higher on the other.' : 'markets higher on one tend to be lower on the other.'} Markets far from the crowd are the interesting ones: they are where a country-specific story, such as a currency peg, a commodity windfall or home-funded debt, outweighs the general pattern.</p>
    <div class="wquad">${Q.map(([l, a]) => `<div><b>${esc(l)}</b><p>${a.length ? esc(a.join(', ')) : 'None'}</p></div>`).join('')}</div>${miss.length ? `<p class="notefoot">Not shown, because one figure is missing: ${esc(miss.join(', '))}.</p>` : ''}`;
}

/* ---------- Gold and the currency: Thailand, Malaysia, Singapore ---------- */
const GSRC = {
  rt1: ['Reuters, December 2025', 'https://www.reuters.com/world/asia-pacific/thai-central-bank-proposes-controls-gold-trade-ready-cut-rates-further-2025-12-18/'],
  bot: ['Bank of Thailand, 30 January 2026', 'https://www.bot.or.th/th/news-and-media/news/news-20260130-2.html'],
  bbg: ['Bloomberg, 28 August 2026', 'https://www.bloomberg.com/news/articles/2026-08-28/thai-central-bank-says-gold-curbs-working-may-tighten-if-necessary'],
  tpso: ['Trade Policy and Strategy Office', 'https://www.tpso.go.th/news/2603-0000000018'],
  bt: ['The Business Times', 'https://www.businesstimes.com.sg/international/asean/why-thai-baht-defying-economic-gravity'],
  scb: ['SCB', 'https://www.scb.co.th/en/about-us/news/aug-2026/scb-gold-marketplace'],
  gta: ['Gold Traders Association', 'https://gtadmin.goldtraders.or.th/is-the-baht-really-strong-because-of-gold-exports/'],
  amro: ['AMRO, October 2020', 'https://amro-asia.org/wp-content/uploads/2020/10/AMRO-Market-Insights_The-Thai-Baht-and-Gold-v2_Oct-02-2020.pdf'],
  sin: ['Sin Chew, citing the World Gold Council', 'https://mysinchew.sinchew.com.my/news/20260315/mysinchew/7347676'],
  myx: ['UN Comtrade via WITS', 'https://wits.worldbank.org/trade/comtrade/en/country/MYS/year/2025/tradeflow/Exports/partner/ALL/product/7108'],
  oec: ['OEC', 'https://oec.world/en/profile/bilateral-product/gold/reporter/mys'],
  bnm: ['Bank Negara Malaysia', 'https://www.bnm.gov.my/-/bnm-statement-of-assets-liabilities-31-december-2025'],
  bern: ['Bernama', 'https://web11.bernama.com/en/news.php?id=2505143'],
  idn: ['IDN Financials', 'https://www.idnfinancials.com/news/59845/ringgit-is-strongest-in-asia-driven-by-malaysias-economic-fundamental'],
  chx: ['UN Comtrade via WITS', 'https://wits.worldbank.org/trade/comtrade/en/country/All/year/2025/tradeflow/Exports/partner/CHE/product/7108'],
  sun: ['theSun', 'https://thesun.my/business/keen-on-gold-look-beyond-the-weekly-price-swings/'],
  sgx: ['UN Comtrade via WITS', 'https://wits.worldbank.org/trade/comtrade/en/country/SGP/year/2025/tradeflow/Imports/partner/ALL/product/7108'],
  iras: ['IRAS', 'https://www.iras.gov.sg/taxes/goods-services-tax-(gst)/charging-gst-(output-tax)/when-is-gst-not-charged/supplies-exempt-from-gst'],
  gsg: ['gold.com.sg', 'https://gold.com.sg/learn/singapore-gold-market-dynamics'],
  cna: ['CNA, 10 November 2026', 'https://www.channelnewsasia.com/singapore/gold-mas-central-bank-vault-reserves-6537906'],
  mas: ['MAS reserve statistics', 'https://www.mas.gov.sg/statistics/reserve-statistics/international-reserves-and-foreign-currency-liquidity/2025/international-reserves-and-foreign-currency-liquidity-october-2025'],
};
const gs = k => `<a href="${GSRC[k][1]}" target="_blank" rel="noopener">${esc(GSRC[k][0])}</a>`;
const GOLDTXT = {
  thailand: G => ({
    intro: 'Traders often say USD/THB is driven by gold. The link is real and unusual in Asia, but it works mainly through day-to-day flows, and the dollar still does most of the work over months. Read this panel top to bottom: how the flow works, what the data show, and what the Bank of Thailand has done about it.',
    stepsH: 'How a gold rally reaches the baht',
    steps: [
      ['Gold jumps in dollars', `The baht price of gold in Thai shops and apps rises at once. In 2025 the domestic price went from about 42,500 to about 65,000 baht per baht-weight, roughly +53% (${gs('tpso')}).`],
      ['Thai holders sell into the rally', `Gold is a household savings asset in Thailand, and trading in baht is large: daily gold trading volumes exceed 250 billion baht (${gs('scb')}). When prices hit records, households and app traders take profits.`],
      ['Dealers export the metal for dollars', `Dealers ship the gold abroad, mainly to refining and trading hubs, and are paid in dollars. Gold bars rose to 3.8% of Thai exports in 2025 from 2.9% in 2024 (${gs('tpso')}), and gold exports rose about 70% to 254 billion baht in January to July 2025 (${gs('bt')}).`],
      ['Dollars are sold for baht', `To pay the Thai sellers, dealers sell those dollars for baht, which bids the baht up. The Bank of Thailand governor said that on days when the baht strengthens sharply, gold transactions make up about half of the flows (${gs('rt1')}).`],
      ['It runs in reverse', 'When gold falls, Thais buy the dip and dealers import gold, buying dollars to pay for it, so the same channel weakens the baht. This is the mechanism, not a measured split.'],
    ],
    read: `<p>Strip the dollar out of both, and gold's extra link with the baht drops to <b>${f2(G.pcorr, 2)}</b>. It is small, but it is positive, while most neighbours sit near zero or below. So over a month gold is an amplifier on top of the dollar, not the engine. The engine is the balance of payments: tourism, the current account and portfolio flows. AMRO reached the same view in 2020 (${gs('amro')}), and research from the Gold Traders Association calls gold an amplifier of the baht rather than its main driver (${gs('gta')}).</p>
    <p>The link is much tighter at short horizons and during big gold moves. The 30-day correlation of gold and the baht reached 0.88 in June 2025, the highest in almost three years (${gs('bt')}).</p>`,
    peerNote: 'Malaysia shows a similar number, but its panel shows it is weaker and partly borrowed from the baht; Singapore, China, Korea and Taiwan show no link. Thailand\u2019s large baht-priced retail gold market is what sets it apart.',
    policyH: 'What the Bank of Thailand did',
    policy: `<ul><li><b>December 2025:</b> tighter scrutiny of foreign-exchange transactions linked to gold, and closer bank monitoring of foreign-currency inflows. The governor estimated that large dealers' volumes were equivalent to about 50% of GDP (${gs('rt1')}).</li>
    <li><b>From 1 March 2026:</b> a cap of 50 million baht per person, per platform, per side on online gold platforms that settle in baht. Net settlement and short selling are banned, and investors are pushed towards platforms that settle in dollars, which do not touch the baht (${gs('bot')}).</li>
    <li><b>August 2026:</b> the governor said the curbs had weakened gold's influence on the baht, and that the cap could be cut to 30 million baht or less if needed (${gs('bbg')}).</li></ul>`,
    trader: 'Start from the dollar, then ask what gold adds. When gold makes a sharp move and USD/THB moves more than the ringgit, the Singapore dollar or the broad dollar would explain, gold flows are the likely cause, and the gap often fades once dealers finish converting. Watch the daily gold price, Thailand\u2019s monthly gold export figures from the Commerce Ministry, and any change to the Bank of Thailand\u2019s cap. A lower cap, or more trading settled in dollars, would weaken the link further.',
  }),
  malaysia: G => ({
    intro: `The ringgit's monthly link with gold looks almost as strong as the baht's, so it is tempting to assume the same gold-export story. It is not the same. Malaysia's gold trade is a fraction of Thailand's, and Malaysian households are net buyers of gold, which on its own would weaken the ringgit when gold rallies. This panel shows what the number is, why it is mostly not a gold flow, and how to use it.`,
    stepsH: 'Malaysia\u2019s gold flows compared with Thailand\u2019s',
    steps: [
      ['The gold trade is small', `Malaysia exported about US$1.8 billion of gold in 2025, mostly to Hong Kong, the UAE, Switzerland and Singapore (${gs('myx')}). That is the 27th largest export line, about MYR 7.4 billion (${gs('oec')}), or roughly 0.4% of GDP on our estimate. Thailand sent about US$6.2 billion of gold to Switzerland alone (${gs('chx')}).`],
      ['Households mainly buy', `Malaysian demand for gold bars and coins rose 37% to 10.3 tonnes in 2025, fourth in South-East Asia, against Thailand's 51.4 tonnes (${gs('sin')}). Buying gold means selling ringgit for dollar-priced metal, so this flow pushes the ringgit down in a gold rally, the opposite of Thailand's profit-taking export flow.`],
      ['No baht-style dealer conversion', 'There is no evidence of a large dealer channel that sells gold abroad and converts the dollars back into ringgit within days. Without it, the short-term squeeze that shows up in the baht on big gold days should not be expected in the ringgit.'],
      ['The central bank holds little gold', `Gold was about US$5.4 billion of Bank Negara Malaysia's US$125.5 billion reserves at end-2025, around 4% (${gs('bnm')}). Gold rallies lift the value of reserves a little, but that is a valuation change, not a flow through the ringgit market.`],
      ['What does move the ringgit', `The ringgit was Asia's best performer in 2025, up nearly 9% against the dollar, on a softer dollar, a narrower rate gap after Fed cuts, strong exports, and data-centre investment (${gs('bern')}), helped by state-owned companies bringing foreign-currency earnings home (${gs('idn')}). Those drivers happened to coincide with the gold rally, which inflates the correlation.`],
    ],
    read: `<p>Strip the dollar out of both, and gold's extra link with the ringgit is <b>${f2(G.pcorr, 2)}</b>. It survives taking oil out too (<b>${f2(G.rob.oil, 2)}</b>), so it is not just the ringgit acting as an oil currency. But part of it is borrowed from the baht: once the baht's own move is also removed, the link falls to <b>${f2(G.rob.thb, 2)}</b>. The ringgit and the baht are traded together as South-East Asian currencies, so a gold-driven baht rally pulls the ringgit along.</p>
    <p>The data back this up: from December 2025 to ${esc(G.to)} gold fell ${f2(Math.abs(G.g26), 1)}% and the baht gave back ${f2(Math.abs(G.thb_b26), 1)}%, but the ringgit was ${Math.abs(G.b26) < 0.5 ? 'flat' : (G.b26 > 0 ? 'up ' : 'down ') + f2(Math.abs(G.b26), 1) + '%'}. If gold flows drove the ringgit the way they drive the baht, it would have fallen too.</p>`,
    peerNote: 'Malaysia and Thailand top the ranking, but for different reasons: in Thailand gold creates baht flows, in Malaysia much of the link travels through the baht and the shared South-East Asian trade.',
    policyH: 'Other Malaysian factors',
    policy: `<ul><li><b>The retail price is in ringgit:</b> a stronger ringgit lowers what Malaysians pay for gold even when the dollar price does not move, so a ringgit rally can feed more gold buying (${gs('sun')}).</li>
    <li><b>No gold rules in the currency toolkit:</b> Malaysia has no gold-platform cap like Thailand's. Bank Negara leans on its readiness to smooth volatility and on state-owned companies repatriating foreign earnings (${gs('idn')}), not on rules for gold trading.</li>
    <li><b>Household demand is shifting to small bars:</b> buyers have moved towards lighter jewellery, small bars, wafers and coins as prices rose (${gs('sun')}). That keeps the household flow on the buy side.</li></ul>`,
    trader: 'Do not trade the ringgit on gold. Use the dollar, the rate gap with the US, oil and electronics exports, and the renminbi first. If gold makes a sharp move, look at the baht: a gold-driven baht move can drag the ringgit for a day or two, and that spill-over is the trade, usually as a relative-value position between the two currencies rather than a call on the ringgit itself.',
  }),
  singapore: G => ({
    intro: 'Singapore is one of Asia\u2019s biggest gold trading and storage centres, yet the Singapore dollar shows almost no link with gold once the dollar is removed. That contrast is the lesson: gold flows only move a currency when they are converted into it, and Singapore\u2019s are not.',
    stepsH: 'Singapore\u2019s gold trade and the Singapore dollar',
    steps: [
      ['The flows are large but pass through', `Singapore imported about US$20.3 billion of gold in 2025, around 185 tonnes, mainly from Switzerland, Hong Kong, Japan and Australia (${gs('sgx')}). Most of it is refined, stored and re-exported.`],
      ['It is priced and settled in dollars', 'Wholesale gold is quoted and paid for in US dollars between banks, refiners and vault operators. A bar that arrives from Zurich and leaves for Shanghai never needs to be converted into Singapore dollars, so it does not move SGD.'],
      ['The tax rules were built for a hub', `Investment-grade gold, silver and platinum have been exempt from GST since October 2012 to attract refining and trading (${gs('iras')}, ${gs('gsg')}). From April 2027 the waiver extends to wholesale services such as vaulting, refining and broking (${gs('cna')}).`],
      ['MAS steers the exchange rate', 'The Monetary Authority of Singapore manages the Singapore dollar against a basket of trading-partner currencies within an undisclosed band. Against the US dollar, SGD therefore follows the dollar and the basket, leaving little room for any gold effect.'],
      ['Gold reserves are a small slice', `MAS held about 6.6 million ounces of gold, US$5.0 billion at book value, out of about US$392 billion of official reserves in October 2025 (${gs('mas')}).`],
    ],
    read: `<p>Strip the dollar out, and gold's extra link with the Singapore dollar is only <b>${f2(G.pcorr, 2)}</b>, close to zero. Once the baht's own move is also removed, it is <b>${f2(G.rob.thb, 2)}</b>: whatever link remains comes through the region, not through Singapore's gold trade. A 10% gold move has been associated with only about ${f2(G.rob.beta10, 1)}% on SGD after the dollar, against about ${f2(G.thb_beta10, 1)}% for the baht.</p>
    <p>That makes Singapore a useful control. When gold jumps and the baht strengthens more than SGD, the gap is a measure of the Thai gold flow, because both currencies share the same dollar and regional drivers.</p>`,
    peerNote: 'Singapore sits close to zero, next to China, and falls to zero once the baht is removed. Large physical gold trade does not create a currency link if it is settled in dollars.',
    policyH: 'Recent changes to Singapore\u2019s gold market',
    policy: `<ul><li><b>November 2026:</b> MAS opened a gold vaulting service for foreign central banks and sovereign bodies in its national currency vault, with room for 500 tonnes (${gs('cna')}).</li>
    <li><b>Clearing:</b> the Singapore Exchange and six banks are preparing an over-the-counter gold clearing system (${gs('cna')}).</li>
    <li><b>For the currency:</b> none of this is expected to create SGD flows, because the metal and the payments stay in dollars. It deepens Singapore\u2019s role as a trading venue, which matters for the banks and the financial-services surplus more than for the exchange rate.</li></ul>`,
    trader: 'Do not expect SGD to respond to gold. Trade it on the MAS policy band, the dollar and the basket currencies. Use SGD as the regional benchmark when judging whether a baht move on a big gold day is a gold-flow story: the baht\u2019s move beyond SGD\u2019s is the part gold can explain.',
  }),
};
function goldBox(m, X) {
  const G = X.gold, T = (GOLDTXT[m.slug] || GOLDTXT.thailand)(G), f1 = v => f2(v, 1), sg = v => (v > 0 ? '+' : '') + f1(v);
  const cc = G.ccy || 'Baht', lc = cc === 'Singapore dollar' ? 'Singapore dollar' : cc.toLowerCase(), se = (1.96 / Math.sqrt(G.rob ? G.rob.n : 142));
  const own = m.name;
  const pk = G.peers.slice().sort((a, b) => b[2] - a[2]), mx = Math.max(...pk.map(p => Math.abs(p[2])), .2);
  const bars = pk.map(p => `<div class="wr" style="cursor:default"><span class="wn">${p[0] === own ? '<b>' + esc(p[0]) + '</b>' : esc(p[0])}</span><span class="wt"><b class="wz" style="left:50%"></b><i style="left:${p[2] >= 0 ? 50 : 50 - Math.abs(p[2]) / mx * 50}%;width:${Math.abs(p[2]) / mx * 50}%;background:${p[0] === own ? '#8a5a00' : (p[2] >= 0 ? '#b7862a' : 'var(--muted)')}"></i></span><span class="wv">${f2(p[2], 2)}</span></div>`).join('');
  const rob = G.rob ? `<table class="tbl" style="margin-top:.6rem"><thead><tr><th>Link between gold and the ${esc(lc)}, after removing</th><th>Correlation</th></tr></thead><tbody>
    <tr><td>Nothing (raw monthly moves)</td><td>${f2(G.raw, 2)}</td></tr><tr><td>The broad dollar</td><td>${f2(G.pcorr, 2)}</td></tr>
    <tr><td>The dollar and oil</td><td>${f2(G.rob.oil, 2)}</td></tr><tr><td>The dollar and North Asian currencies (won, renminbi, Taiwan dollar)</td><td>${f2(G.rob.asia, 2)}</td></tr>
    ${G.rob.thb != null ? `<tr><td>The dollar and the baht</td><td>${f2(G.rob.thb, 2)}</td></tr>` : ''}</tbody></table>
    <p class="sub">With ${G.rob.n} months of data, a correlation needs to be above about ${f2(se, 2)} to be clearly different from zero, so values near 0.15 are suggestive rather than conclusive. A 10% rise in gold, after the dollar, has gone with about ${sg(G.rob.beta10)}% on the ${esc(lc)}.</p>` : '';
  return card(`<p class="eyebrow">Specific to ${esc(m.name)}</p><h3>Gold and the ${esc(lc)}</h3>
    <p>${T.intro}</p>
    <h4>${esc(T.stepsH)}</h4><ol class="steps">${T.steps.map(([t, d]) => `<li><b>${esc(t)}</b><p>${d}</p></li>`).join('')}</ol>
    <h4>Gold and the ${esc(lc)} since 2015</h4><p class="sub">Both lines are rebased to the 2020 average = 100; gold uses the left scale and the ${esc(lc)} the right scale, because gold moves far more. The ${esc(lc)} line is US dollars per unit of local currency, so up means a stronger ${esc(lc)}. In 2025 gold rose ${sg(G.g25)}% and the ${esc(lc)} moved ${sg(G.b25)}% against the dollar; from December 2025 to ${esc(G.to)} gold ${G.g26 < 0 ? 'fell' : 'rose'} ${f1(Math.abs(G.g26))}% and the ${esc(lc)} ${Math.abs(G.b26) < 0.5 ? 'was broadly flat' : 'moved ' + sg(G.b26) + '%'}. The lines can drift apart for years, because the currency also answers to trade, tourism and interest rates; what matters is how they move together in sharp gold moves.</p>
    <div id="ch-gold"></div>
    <h4>How much is gold, and how much is the dollar?</h4>
    <div class="two"><div><p>Monthly changes in gold and the ${esc(lc)} have a correlation of <b>${f2(G.raw, 2)}</b> over ${esc(G.from.slice(0, 4))} to ${esc(G.to.slice(0, 4))}. Much of that is shared with the dollar: when the dollar weakens, gold and most Asian currencies rise together. The Fed's broad dollar index alone explains about <b>${Math.round(G.r2d * 100)}%</b> of the ${esc(lc)}'s monthly moves.</p>
    ${T.read}${rob}</div>
    <div><p class="sub">Gold's link with each currency after removing the dollar (correlation of the leftover monthly moves, ${esc(G.from.slice(0, 4))}\u2013${esc(G.to.slice(0, 4))}). Right of the centre line means the currency tends to rise with gold. ${esc(m.name)} is shown in bold and darker gold.</p><div class="wrank">${bars}</div>
    <p class="sub">${T.peerNote}</p></div></div>
    <h4>${esc(T.policyH)}</h4>${T.policy}
    <aside class="intu"><h4>What it means for a trader</h4><p>${T.trader}</p></aside>
    <p class="sub">${esc(G.src)}</p>`, 'goldc');
}
function drawGold(X) {
  const G = X.gold, cc = G.ccy || 'Baht', unit = cc === 'Singapore dollar' ? 'Singapore dollar' : cc.toLowerCase();
  tsChart('#ch-gold', { h: 240, unit: '', right: true, aria: `Gold price and the ${unit}, rebased`, lines: [
    { label: 'Gold, US$ per ounce (2020 = 100)', data: G.gold, color: '#b7862a', dp: 1 },
    { label: `${cc}, US$ per ${unit} (2020 = 100, up = stronger), right scale`, data: G.fx || G.baht, color: COL.fx, dp: 1, axis2: true } ] });
}

init();
