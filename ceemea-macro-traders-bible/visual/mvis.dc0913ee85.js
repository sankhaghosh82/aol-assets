/* Visual Dashboard engine for the country macro primers. Reads the Full Depth data files read-only. No browser storage is used. */
(function () {
'use strict';
var C = window.MVCFG || {}, D = window.DASH || {}, BDM = window.BDM || {}, EP = window.EPISODES || [], SUP = (window.BDSUP || {})[C.bible] || null;
var BASE = '../dashboard/', FULL = BASE + 'index.html';
var CH = (BDM.chapters && BDM.chapters.length) ? BDM.chapters : (D.chapters || []);
var MK = D.markets || [], GL = D.global || [];
GL.forEach(function (g) { var l = g.live && g.live.policy; if (g.m && (C.instr || {})[g.slug]) { if (g.m.policy_rate != null) { g.m.policy_latest = g.m.policy_rate; g.m.real_latest = g.m.real_rate; } return; } if (g.m && l && l.v != null && String(l.t) >= '2026') { g.m.policy_latest = l.v; g.mt = l.t; if (g.m.cpi_inflation != null) g.m.real_latest = Math.round((l.v - g.m.cpi_inflation) * 1000) / 1000; } });
var mySlugs = {}; MK.forEach(function (m) { mySlugs[m.slug] = m; });
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
function clean(s) { return esc(s).replace(/-&gt;/g, '→').replace(/\bH([12]) (\d{4})\b/g, function (m, h, y) { return (h === '1' ? 'first half of ' : 'second half of ') + y; }); }
function fmt(v, d) { if (v == null || v === '' || isNaN(v)) return '–'; if (d == null) { var a = Math.abs(v); return (+v).toLocaleString('en-GB', {maximumFractionDigits: a >= 1000 ? 0 : (a >= 100 ? 1 : (a >= 10 ? 2 : 3))}); } return (+v).toLocaleString('en-GB', {minimumFractionDigits: d, maximumFractionDigits: d}); }
var cache = {};
function getJSON(u) { if (!cache[u]) cache[u] = fetch(u).then(function (r) { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); }); return cache[u]; }
var ddWait = {};
window.BDJ = function (k, data) { var key = String(k).replace(/^.*\/dd\//, '').replace(/\.js.*$/, ''); if (ddWait[key]) ddWait[key].res(data); };
function getDD(vk) {
  if (cache['dd:' + vk]) return cache['dd:' + vk];
  var p = new Promise(function (res) {
    var done = false; function fin(d, ok) { if (done) return; done = true; if (!ok) delete cache['dd:' + vk]; res(d); }
    ddWait[vk] = {res: function (d) { fin(d, true); }};
    function load(n) { var s = document.createElement('script');
      s.src = (C.store || '') + 'bd/' + C.bible + '/dd/' + vk + '.js?v=' + (C.sv || '') + (n ? '&r=' + n : '');
      s.onerror = function () { s.remove(); if (n < 2) setTimeout(function () { load(n + 1); }, 2500 * (n + 1)); else if (C.localDD) getJSON(BASE + 'desk/dd/' + vk + '.json').then(function (d) { fin(d, true); }, function () { fin({}, false); }); else fin({}, false); };
      document.head.appendChild(s); }
    load(0);
    setTimeout(function () { fin({}, false); }, 30000);
  });
  cache['dd:' + vk] = p; return p;
}
function chDD(i) { var c = CH[i]; if (!c) return Promise.resolve(null); return getDD(c.b || volKey(c)).then(function (v) { return v[String(i)] || v[i] || null; }); }
function volKey(c) { return 'volume-' + String(c.vol || '').replace(/\D/g, ''); }
function mdata(slug) { return Promise.all([getJSON(BASE + 'm/' + slug + '.json'), getJSON(BASE + 'h/' + slug + '.json')]); }
function kat(tex, disp) { try { return window.katex ? katex.renderToString(String(tex), {throwOnError: false, displayMode: !!disp}) : esc(tex); } catch (e) { return esc(tex); } }
function link(href, txt, cls) { return '<a class="' + (cls || 'btn') + '" href="' + esc(href) + '"' + (/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : '') + '>' + esc(txt) + '</a>'; }

/* ---------- labels ---------- */
var LBL = {policy_latest: 'Latest policy rate (monthly series), %', real_latest: 'Real policy rate on the latest series, %', policy_rate: 'Policy rate, %', cpi_inflation: 'Consumer price inflation, %', inflation_target: 'Inflation target, %', yield_2y: '2-year yield, %', yield_10y: '10-year yield, %', fx_spot: 'Spot exchange rate', gdp_usd_bn: 'GDP, US$ bn', gdp_growth: 'Real GDP growth, %', gdp_per_capita_usd: 'GDP per person, US$', population_mn: 'Population, millions', current_account_gdp: 'Current account, % of GDP', fiscal_balance_gdp: 'Fiscal balance, % of GDP', gov_debt_gdp: 'Government debt, % of GDP', fx_reserves_usd_bn: 'FX reserves, US$ bn', external_debt_gdp: 'External debt, % of GDP', unemployment: 'Unemployment, %', exports_gdp: 'Exports, % of GDP', cds_5y_bp: '5-year CDS, bp', real_rate: 'Real policy rate, %', curve_10s2s: '10s2s curve, bp', policy: 'Policy rate, %', real: 'Real policy rate, %', reserves_usd_bn: 'Reserves, US$ bn', fx10: 'Ten-year currency change, %'};
var ABBR = {fx: 'FX', cb: 'Central bank', iip: 'International investment position', imf: 'IMF', gdp: 'GDP', cpi: 'CPI', neer: 'Nominal effective exchange rate (NEER)', mon: 'Monetary policy', eco: 'Economy', bs: 'Balance sheets', y10: '10-year yield', A: 'History: eras and turning points', B: 'Business cycles and crises', C: 'Present day and trader view', D: 'Industries and exports'};
function hk(k) { if (ABBR[k]) return ABBR[k]; if (LBL[k]) return LBL[k]; if (D.smeta && D.smeta[k]) { var s = D.smeta[k]; return typeof s === 'string' ? s : (s.label || s.l || k) + (s.unit ? ', ' + s.unit : ''); } var t = String(k).replace(/_/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2'); t = t.replace(/\bfx\b/gi, 'FX').replace(/\bgdp\b/gi, 'GDP').replace(/\bcpi\b/gi, 'CPI').replace(/\bimf\b/gi, 'IMF'); return t.charAt(0).toUpperCase() + t.slice(1); }

/* ---------- charts ---------- */
var PAL = ['#12305A', '#D4A129', '#0F4C5C', '#a23b2a', '#6b7fa8', '#2e6b3a', '#8a5a9e', '#c06a2b', '#3d8ea0', '#7a7a7a', '#b8860b', '#5a3e2b', '#225f8c', '#9c4f6f'];
var cid = 0;
function toNum(x) { if (typeof x === 'number') return x; var s = String(x); if (/^\d{4}-\d{2}$/.test(s)) return +s.slice(0, 4) + (+s.slice(5, 7) - 1) / 12; if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return +s.slice(0, 4) + (+s.slice(5, 7) - 1) / 12 + (+s.slice(8, 10)) / 365; return parseFloat(s); }
function line(title, series, unit, note) {
  series = series.filter(function (s) { return s.pts && s.pts.length; });
  if (!series.length) return '';
  var id = 'c' + (++cid), W = 640, H = 250, L = 46, R = 12, T = 12, B = 28, xs = [], ys = [];
  series.forEach(function (s) { s.pts.forEach(function (p) { if (p[1] != null && !isNaN(p[1])) { xs.push(toNum(p[0])); ys.push(+p[1]); } }); });
  if (!ys.length) return '';
  var x0 = Math.min.apply(0, xs), x1 = Math.max.apply(0, xs), y0 = Math.min.apply(0, ys), y1 = Math.max.apply(0, ys);
  if (y0 > 0 && y0 < (y1 - y0) * 0.6) y0 = 0; if (x1 === x0) x1 = x0 + 1; if (y1 === y0) { y1 += 1; y0 -= 1; }
  if (Math.max.apply(0, ys) === Math.min.apply(0, ys)) return '<div class="chart"><div class="t">' + esc(title) + '</div><p class="small">Constant at ' + fmt(ys[0]) + (unit ? ' ' + esc(unit) : '') + ' throughout the period.</p>' + (note ? '<div class="small mute">' + clean(note) + '</div>' : '') + '</div>';
  var pad = (y1 - y0) * 0.04; y0 -= pad; y1 += pad;
  var nice = function (r) { var e = Math.pow(10, Math.floor(Math.log10(r))), f = r / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e; };
  var ys0 = nice((y1 - y0) / 4), yt = []; for (var q = Math.ceil(y0 / ys0) * ys0; q <= y1 + 1e-9; q += ys0) yt.push(q); var ydp = ys0 >= 1 ? 0 : (ys0 >= 0.1 ? 1 : 2);
  var isDate = x0 > 1800 && x1 < 2200, xs0 = isDate ? Math.max(1, nice((x1 - x0) / 5)) : nice((x1 - x0) / 5), xt = []; for (q = Math.ceil(x0 / xs0) * xs0; q <= x1 + 1e-9; q += xs0) xt.push(q); var xdp = isDate || xs0 >= 1 ? 0 : (xs0 >= 0.1 ? 1 : 2);
  var sx = function (x) { return L + (x - x0) / (x1 - x0) * (W - L - R); }, sy = function (y) { return T + (1 - (y - y0) / (y1 - y0)) * (H - T - B); };
  var g = '';
  yt.forEach(function (yv) { g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + sy(yv) + '" y2="' + sy(yv) + '" stroke="#eee"/><text x="' + (L - 4) + '" y="' + (sy(yv) + 4) + '" font-size="11" text-anchor="end" fill="#5b6475">' + fmt(yv, ydp) + '</text>'; });
  xt.forEach(function (xv) { g += '<text x="' + sx(xv) + '" y="' + (H - 8) + '" font-size="11" text-anchor="middle" fill="#5b6475">' + (isDate ? Math.round(xv) : fmt(xv, xdp)) + '</text>'; });
  if (y0 < 0 && y1 > 0) g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + sy(0) + '" y2="' + sy(0) + '" stroke="#999"/>';
  series.forEach(function (s, k) { var d = ''; s.pts.forEach(function (p) { if (p[1] == null || isNaN(p[1])) return; d += (d ? 'L' : 'M') + sx(toNum(p[0])).toFixed(1) + ' ' + sy(+p[1]).toFixed(1); }); g += '<path d="' + d + '" fill="none" stroke="' + (s.c || PAL[k % PAL.length]) + '" stroke-width="' + (s.w || 2) + '"/>'; });
  var leg = series.length > 1 ? '<div class="legend">' + series.map(function (s, k) { return '<span><i style="background:' + (s.c || PAL[k % PAL.length]) + '"></i>' + esc(s.n) + '</span>'; }).join('') + '</div>' : '';
  var last = series.map(function (s) { var p = s.pts[s.pts.length - 1]; return esc(s.n || '') + ' latest ' + fmt(p[1]) + (unit ? ' ' + esc(unit) : '') + ' (' + esc(p[0]) + ')'; }).join('; ');
  setTimeout(function () { var el = document.getElementById(id); if (!el) return; var svg = el.querySelector('svg'), rd = el.querySelector('.rd');
    svg.addEventListener('pointermove', function (e) { var r = svg.getBoundingClientRect(); var x = x0 + ((e.clientX - r.left) / r.width * W - L) / (W - L - R) * (x1 - x0);
      rd.textContent = series.map(function (s) { var best = null, bd = 1e9; s.pts.forEach(function (p) { var dd = Math.abs(toNum(p[0]) - x); if (dd < bd && p[1] != null) { bd = dd; best = p; } }); return best ? (s.n ? s.n + ': ' : '') + best[0] + ' = ' + fmt(best[1]) + (unit ? ' ' + unit : '') : ''; }).join(' · '); });
    svg.addEventListener('pointerleave', function () { rd.textContent = last; }); }, 0);
  return '<div class="chart" id="' + id + '"><div class="t">' + esc(title) + '</div>' + leg + '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(title) + '">' + g + '</svg><div class="rd">' + last + '</div>' + (note ? '<div class="small mute">' + clean(note) + '</div>' : '') + '</div>';
}
function bars(title, items, unit, note, hi) {
  items = items.filter(function (x) { return x.v != null && !isNaN(x.v); });
  if (!items.length) return '';
  var W = 640, rh = 22, L = 170, R = 60, H = items.length * rh + 10;
  var mn = Math.min(0, Math.min.apply(0, items.map(function (x) { return +x.v; }))), mx = Math.max(0, Math.max.apply(0, items.map(function (x) { return +x.v; })));
  if (mx === mn) mx = mn + 1;
  var sx = function (v) { return L + (v - mn) / (mx - mn) * (W - L - R); }, g = '';
  items.forEach(function (x, i) { var y = 5 + i * rh, a = sx(Math.min(0, x.v)), b = sx(Math.max(0, x.v)); var lab = String(x.l); if (lab.length > 26) lab = lab.slice(0, 25) + '…';
    g += '<text x="' + (L - 6) + '" y="' + (y + 15) + '" font-size="12" text-anchor="end" fill="#1d2433">' + esc(lab) + '<title>' + esc(x.l) + '</title></text><rect x="' + a + '" y="' + (y + 3) + '" width="' + Math.max(1, b - a) + '" height="' + (rh - 7) + '" rx="2" fill="' + (x.c || (hi && hi(x) ? '#D4A129' : (x.v < 0 ? '#a23b2a' : '#0F4C5C'))) + '"><title>' + esc(x.l + ': ' + fmt(x.v) + (unit ? ' ' + unit : '')) + '</title></rect><text x="' + (b + 4) + '" y="' + (y + 15) + '" font-size="11" fill="#5b6475">' + fmt(x.v) + '</text>'; });
  if (mn < 0) g += '<line x1="' + sx(0) + '" x2="' + sx(0) + '" y1="0" y2="' + H + '" stroke="#999"/>';
  return '<div class="chart"><div class="t">' + esc(title) + '</div><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(title) + '">' + g + '</svg>' + (unit ? '<div class="rd">Unit: ' + esc(unit) + '</div>' : '') + (note ? '<div class="small mute">' + clean(note) + '</div>' : '') + items.filter(function (x) { return x.n; }).map(function (x) { return '<div class="small"><b>' + esc(x.l) + ':</b> ' + clean(x.n) + '</div>'; }).join('') + '</div>';
}
function flow(nodes, edges, title) {
  var h = title ? '<h4>' + clean(title) + '</h4>' : '';
  h += '<div class="flow">' + nodes.map(function (n, i) { var lab = typeof n === 'string' ? n : (n.label || n.t || n.title || n.step || n.name || n.id || ''); var det = typeof n === 'string' ? '' : (n.detail || n.d || n.text || n.note || n.why || n.desc || '');
    return (i ? '<div class="arr" aria-hidden="true">↓</div>' : '') + '<div class="node"><b>' + clean(lab) + '</b>' + (det ? '<div class="small">' + clean(det) + '</div>' : '') + '</div>'; }).join('') + '</div>';
  if (edges && edges.length) { var nm = {}; nodes.forEach(function (n) { if (n && n.id) nm[n.id] = n.label || n.id; });
    h += '<div class="small"><b>Links in this map:</b><ul>' + edges.map(function (e) { var a = Array.isArray(e) ? e[0] : (e.from || e.a || e.s), b = Array.isArray(e) ? e[1] : (e.to || e.b || e.t), l = Array.isArray(e) ? e[2] : (e.label || e.l || e.why || ''); return '<li>' + clean(nm[a] || a) + ' → ' + clean(nm[b] || b) + (l ? ': ' + clean(l) : '') + '</li>'; }).join('') + '</ul></div>'; }
  return h;
}
function timeline(items) { return '<div class="tl">' + items.map(function (x) { if (typeof x !== 'object') return '<div class="ev">' + clean(x) + '</div>'; var when = x.year || x.date || x.when || x.t || x.period || ((x.from || x.start) ? (x.from || x.start) + '–' + (x.to || x.end || '') : ''); var rest = {}; Object.keys(x).forEach(function (k) { if (['year', 'date', 'when', 't', 'period', 'from', 'to', 'start', 'end'].indexOf(k) < 0) rest[k] = x[k]; }); return '<div class="ev"><b>' + clean(when) + '</b> ' + R(rest, '', 3, true) + '</div>'; }).join('') + '</div>'; }
function gaugeRow(g) { var pct = g.pct != null ? g.pct : 50; var md = g.median != null && g.max !== g.min ? (g.median - g.min) / (g.max - g.min) * 100 : null;
  return '<div class="gauge"><div class="small"><b>' + esc(g.label) + '</b>: ' + fmt(g.value) + (g.unit ? ' ' + esc(g.unit) : '') + (g.asof ? ' (' + esc(g.asof) + ')' : '') + (g.hi ? ' · ' + esc(g.hi) : '') + '</div><div class="bar"><div class="mk" style="left:calc(' + Math.max(0, Math.min(100, pct)) + '% - 2px)"></div>' + (md != null ? '<div class="md" style="left:' + md + '%"></div>' : '') + '</div><div class="lb"><span>low ' + fmt(g.min) + '</span><span>' + (g.since ? 'since ' + esc(g.since) + ', ' : '') + 'percentile ' + fmt(pct, 0) + (g.median != null ? ', median ' + fmt(g.median) : '') + '</span><span>high ' + fmt(g.max) + '</span></div>' + (g.note ? '<div class="small mute">' + clean(g.note) + '</div>' : '') + '</div>'; }
function balance(o, title) { var side = function (x) { return Array.isArray(x) ? x.map(function (r) { return Array.isArray(r) ? {l: r[0], v: +r[1]} : {l: r.label || r.l || r.name, v: +(r.value != null ? r.value : r.v)}; }) : Object.keys(x || {}).map(function (k) { return {l: hk(k), v: +x[k]}; }); };
  var A = side(o.A || o.assets), Lb = side(o.L || o.liabilities); var rest = {}; Object.keys(o).forEach(function (k) { if (['A', 'L', 'assets', 'liabilities'].indexOf(k) < 0) rest[k] = o[k]; });
  return '<div class="two"><div>' + bars((title ? title + ': ' : '') + 'assets', A, o.unit || '') + '</div><div>' + bars((title ? title + ': ' : '') + 'liabilities', Lb, o.unit || '') + '</div></div>' + R(rest, '', 3); }
function qa(list) { return '<div class="grid">' + list.map(function (x) { var q = Array.isArray(x) ? x[0] : (x.q || x.question), a = Array.isArray(x) ? x[1] : (x.a || x.answer); return '<details class="card"><summary><b>' + clean(q) + '</b></summary><p>' + clean(a) + '</p></details>'; }).join('') + '</div>'; }

/* ---------- generic renderer: shows every field ---------- */
var SKIP = {slug: 1, idx: 1, key: 1, id: 1};
function isPairs(a) { return Array.isArray(a) && a.length > 2 && a.every(function (p) { return Array.isArray(p) && p.length === 2 && (typeof p[1] === 'number' || p[1] == null) && (typeof p[0] === 'number' || /^\d{4}/.test(p[0])); }); }
function R(v, k, depth, inline) {
  depth = depth || 0;
  if (v == null || v === '') return '';
  if (typeof v === 'string') { if (/^https?:\/\//.test(v)) return link(v, 'Open the source', 'chip'); if (/\.html(#.*)?$/.test(v) && v.indexOf(' ') < 0) return link(v.indexOf('../') === 0 ? '../' + v : v, 'Open the page', 'chip'); return inline ? clean(v) : '<p>' + clean(v) + '</p>'; }
  if (typeof v === 'number' || typeof v === 'boolean') return '<b>' + (typeof v === 'number' ? fmt(v) : (v ? 'Yes' : 'No')) + '</b>';
  if (Array.isArray(v)) {
    if (!v.length) return '';
    if (isPairs(v)) return line(hk(k || 'Series'), [{n: '', pts: v}], '');
    if ((k === 'ch' || k === 'chapters') && v.every(function (x) { return typeof x === 'number'; })) return v.map(function (i) { return CH[i] ? '<a class="chip" href="#atlas/' + i + '">' + esc(CH[i].title) + '</a>' : ''; }).join('');
    if (v.every(function (x) { return typeof x !== 'object' || x === null; })) return '<ul>' + v.map(function (x) { return '<li>' + clean(x) + '</li>'; }).join('') + '</ul>';
    if (v.every(function (x) { return Array.isArray(x) && x.length === 2 && typeof x[0] === 'string' && typeof x[1] === 'string'; })) return qa(v);
    var o = v[0];
    if (k === 'rows' && v.every(function (x) { return x && typeof x === 'object' && !Array.isArray(x) && Object.keys(x).every(function (q) { return typeof x[q] !== 'object' || x[q] === null; }); })) { var cols = Object.keys(o); return '<div class="tscroll"><table class="t"><tr>' + cols.map(function (c) { return '<th>' + esc(hk(c)) + '</th>'; }).join('') + '</tr>' + v.map(function (x) { return '<tr>' + cols.map(function (c) { return '<td>' + R(x[c], c, 3, true) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>'; }
    if (o && typeof o === 'object' && !Array.isArray(o)) {
      if (('q' in o) && ('a' in o) && !o.options) return qa(v);
      if (('label' in o) && ('value' in o) && typeof o.value === 'number' && ('pct' in o)) return v.map(gaugeRow).join('');
      if (('year' in o) || ('date' in o) || ('when' in o) || (('start' in o) && ('end' in o)) || (('from' in o) && ('to' in o) && typeof o.from === 'string')) return timeline(v);
      if ((('term' in o) || ('t' in o)) && (('def' in o) || ('d' in o)) && Object.keys(o).length <= 3) return '<dl class="kv">' + v.map(function (x) { return '<dt>' + clean(x.term || x.t) + '</dt><dd>' + clean(x.def || x.d) + '</dd>'; }).join('') + '</dl>';
      if (('wrong' in o) && ('right' in o)) return v.map(function (x) { return '<div class="two"><div class="card wrong"><b>Common mistake:</b> ' + clean(x.wrong) + '</div><div class="card right"><b>Better:</b> ' + clean(x.right) + '</div></div>'; }).join('');
      var nums = v.every(function (x) { return x && typeof x === 'object' && (typeof x.value === 'number' || typeof x.v === 'number') && (x.label || x.l || x.name); });
      if (nums && v.length > 1) return bars(hk(k || ''), v.map(function (x) { return {l: x.label || x.l || x.name, v: x.value != null ? x.value : x.v, n: x.note || x.n || ''}; }), '');
      var stepish = v.every(function (x) { return x && typeof x === 'object' && (x.label || x.step || x.title || x.t) && Object.keys(x).length <= 4; });
      if (stepish && /step|chain|flow|how|transmission|path|story|build/i.test(k || '')) return flow(v);
    }
    return '<div class="grid">' + v.map(function (x) { return '<div class="card">' + R(x, '', depth + 1) + '</div>'; }).join('') + '</div>';
  }
  if (v.nodes && v.edges) return flow(v.nodes, v.edges, v.title || '') + R(omit(v, ['nodes', 'edges', 'title']), '', depth + 1);
  if ((v.A && v.L) || (v.assets && v.liabilities)) return balance(v, v.title || hk(k || ''));
  if (v.latex) return formula(v);
  if (Array.isArray(v.cols) && Array.isArray(v.rows)) return (v.title ? '<b>' + clean(v.title) + '</b>' : '') + '<div class="tscroll"><table class="t"><tr>' + v.cols.map(function (c) { return '<th>' + clean(c) + '</th>'; }).join('') + '</tr>' + v.rows.map(function (r) { return '<tr>' + (Array.isArray(r) ? r : [r]).map(function (c) { return '<td>' + R(c, '', 3, true) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>' + R(omit(v, ['cols', 'rows', 'title', 'kind']), '', 3);
  var vk = Object.keys(v);
  if ('v' in v && vk.every(function (q) { return ['v', 'note', 't', 'y1', 'h', 'h0', 'last_move', 'src', 'unit'].indexOf(q) >= 0; })) return '<b>' + (v.v == null ? 'Not available' : fmt(v.v)) + (v.unit ? ' ' + esc(v.unit) : '') + '</b>' + (v.t ? ' <span class="small mute">(' + esc(v.t) + ')</span>' : '') + (v.y1 != null ? ' <span class="small">a year earlier ' + fmt(v.y1) + '</span>' : '') + (v.last_move ? ' <span class="small">last move ' + esc(v.last_move.t) + ', ' + (v.last_move.d > 0 ? '+' : '') + fmt(v.last_move.d) + ' pp</span>' : '') + (v.note ? ' <span class="small">' + clean(v.note) + '</span>' : '') + (v.src ? ' <span class="small mute">Source: ' + clean(v.src) + '</span>' : '') + (isPairs(v.h) ? line(hk(k || ''), [{n: '', pts: v.h}], '') : '');
  var chipH = (typeof v.idx === 'number' && CH[v.idx]) ? '<a class="chip" href="#atlas/' + v.idx + '">' + esc(CH[v.idx].title) + '</a>' : '';
  if (chipH) return chipH + R(omit(v, ['idx']), k, depth, inline);
  var keys = Object.keys(v).filter(function (x) { return !SKIP[x]; });
  if (depth >= 2 || keys.every(function (x) { return typeof v[x] !== 'object' || v[x] === null; })) {
    var simple = keys.filter(function (x) { return typeof v[x] !== 'object' || v[x] === null; }), cx = keys.filter(function (x) { return simple.indexOf(x) < 0; });
    var tt = v.title || v.name || v.label || v.headline;
    return (tt && depth ? '<b>' + clean(tt) + '</b>' : '') + '<dl class="kv">' + simple.filter(function (x) { return !(depth && v[x] === tt); }).map(function (x) { return '<dt>' + esc(hk(x)) + '</dt><dd>' + R(v[x], x, depth + 1, true) + '</dd>'; }).join('') + '</dl>' + cx.map(function (x) { return '<div><b class="small">' + esc(hk(x)) + '</b>' + R(v[x], x, depth + 1) + '</div>'; }).join('');
  }
  return keys.map(function (x) { var inner = R(v[x], x, depth + 1); if (!inner) return ''; return depth === 0 ? '<details class="sec"><summary>' + esc(hk(x)) + '</summary><div>' + inner + '</div></details>' : '<h4>' + esc(hk(x)) + '</h4>' + inner; }).join('');
}
function omit(o, ks) { var r = {}; Object.keys(o).forEach(function (k) { if (ks.indexOf(k) < 0) r[k] = o[k]; }); return r; }
function formula(f) { return '<div class="card"><b>' + clean(f.name || 'Formula') + '</b><div class="math">' + kat(f.latex, true) + '</div>' + (f.symbols ? '<dl class="kv">' + (Array.isArray(f.symbols) ? f.symbols.map(function (s) { return Array.isArray(s) ? '<dt>' + kat(s[0]) + '</dt><dd>' + clean(s[1]) + '</dd>' : '<dt>' + kat(s.sym || s.s || s.symbol || '') + '</dt><dd>' + clean(s.means || s.m || s.meaning || s.d || '') + '</dd>'; }).join('') : Object.keys(f.symbols).map(function (s) { return '<dt>' + kat(s) + '</dt><dd>' + clean(f.symbols[s]) + '</dd>'; }).join('')) + '</dl>' : '') + (f.says ? '<p><b>In words:</b> ' + clean(f.says) + '</p>' : '') + R(omit(f, ['name', 'latex', 'symbols', 'says']), '', 3) + '</div>'; }

/* ---------- pictures for memory aids ---------- */
var ICONS = {
  bank: '<path d="M6 22h44L28 8z" fill="#12305A"/><rect x="10" y="24" width="5" height="18" fill="#0F4C5C"/><rect x="21" y="24" width="5" height="18" fill="#0F4C5C"/><rect x="32" y="24" width="5" height="18" fill="#0F4C5C"/><rect x="42" y="24" width="5" height="18" fill="#0F4C5C"/><rect x="6" y="44" width="44" height="5" fill="#D4A129"/>',
  curve: '<path d="M6 46 C16 24 30 16 50 12" stroke="#12305A" stroke-width="4" fill="none"/><circle cx="6" cy="46" r="4" fill="#D4A129"/><circle cx="50" cy="12" r="4" fill="#D4A129"/><path d="M4 50h48M4 50V6" stroke="#0F4C5C" stroke-width="2"/>',
  coin: '<circle cx="28" cy="28" r="20" fill="#D4A129"/><circle cx="28" cy="28" r="14" fill="none" stroke="#12305A" stroke-width="3"/><path d="M22 28h12M28 20v16" stroke="#12305A" stroke-width="3"/>',
  globe: '<circle cx="28" cy="28" r="20" fill="#0F4C5C"/><path d="M8 28h40M28 8c-10 10-10 30 0 40M28 8c10 10 10 30 0 40" stroke="#FBF9F2" stroke-width="2" fill="none"/>',
  scales: '<path d="M28 8v40M14 48h28M10 18h36" stroke="#12305A" stroke-width="3"/><path d="M10 18l-6 14h12zM46 18l-6 14h12z" fill="#D4A129"/>',
  ship: '<path d="M6 34h44l-8 12H14z" fill="#12305A"/><rect x="16" y="22" width="10" height="12" fill="#D4A129"/><rect x="28" y="16" width="10" height="18" fill="#0F4C5C"/>',
  fire: '<path d="M28 6c6 10 16 14 12 28a12 12 0 0 1-24 0c0-8 6-10 6-18 4 4 6 6 6 10z" fill="#a23b2a"/><path d="M28 30c3 4 6 6 4 12a6 6 0 0 1-10-2c0-4 4-6 6-10z" fill="#D4A129"/>',
  clock: '<circle cx="28" cy="28" r="20" fill="#FBF9F2" stroke="#12305A" stroke-width="4"/><path d="M28 16v12l9 6" stroke="#D4A129" stroke-width="4" fill="none"/>',
  bars: '<rect x="8" y="30" width="8" height="18" fill="#0F4C5C"/><rect x="20" y="20" width="8" height="28" fill="#12305A"/><rect x="32" y="12" width="8" height="36" fill="#D4A129"/><rect x="44" y="24" width="6" height="24" fill="#0F4C5C"/>',
  key: '<circle cx="18" cy="28" r="10" fill="none" stroke="#D4A129" stroke-width="5"/><path d="M28 28h22M42 28v8M48 28v6" stroke="#12305A" stroke-width="5"/>'
};
var ICK = Object.keys(ICONS);
function pickIcon(t) { t = String(t || '').toLowerCase(); var m = [['bank', /central bank|bank|policy|reserve|money/], ['curve', /curve|yield|bond|duration|rates?\b|swap/], ['coin', /currency|fx|dollar|yen|euro|exchange|carry/], ['scales', /fiscal|debt|budget|balance|tax/], ['ship', /trade|export|import|commodit|oil|industr/], ['fire', /crisis|shock|default|crash|panic|war/], ['clock', /history|era|cycle|time|week/], ['bars', /growth|inflation|data|gdp|labour|price/], ['globe', /world|global|region|countr/]]; for (var i = 0; i < m.length; i++) if (m[i][1].test(t)) return m[i][0]; return 'key'; }
var ICD = {bank: 'a central-bank building with columns', curve: 'a yield curve rising from short to long maturities', coin: 'a gold coin for the currency', globe: 'a globe of connected markets', scales: 'a pair of scales for the budget', ship: 'a cargo ship carrying trade', fire: 'a flame for a crisis', clock: 'a clock for history and cycles', bars: 'a bar chart of economic data', key: 'a key that unlocks the idea'};
function pic(t) { return '<svg viewBox="0 0 56 56" aria-hidden="true">' + ICONS[pickIcon(t)] + '</svg>'; }
function picCard(picture, idea, cue, extra, explicit) { var ic = pickIcon(picture + ' ' + idea); return '<div class="card pic">' + pic(picture + ' ' + idea) + '<div><div class="small mute">Picture: ' + clean(explicit || ICD[ic]) + '</div><b>' + clean(idea) + '</b>' + (cue ? '<div class="small"><span class="tag">Cue</span>' + clean(cue) + '</div>' : '') + (extra || '') + '</div></div>'; }

/* ---------- map ---------- */
var TILE = {'canada': [1, 1, 'CA'], 'united-states': [1, 2, 'US'], 'mexico': [1, 3, 'MX'], 'colombia': [2, 4, 'CO'], 'peru': [2, 5, 'PE'], 'brazil': [3, 5, 'BR'], 'chile': [2, 6, 'CL'], 'argentina': [3, 6, 'AR'], 'united-kingdom': [5, 1, 'UK'], 'norway': [6, 0, 'NO'], 'sweden': [7, 0, 'SE'], 'netherlands': [6, 1, 'NL'], 'poland': [7, 1, 'PL'], 'switzerland': [5, 2, 'CH'], 'euro-area': [6, 2, 'EA'], 'czech-republic': [7, 2, 'CZ'], 'hungary': [8, 2, 'HU'], 'romania': [8, 3, 'RO'], 'turkey': [9, 3, 'TR'], 'egypt': [8, 4, 'EG'], 'israel': [9, 4, 'IL'], 'saudi-arabia': [10, 4, 'SA'], 'united-arab-emirates': [11, 4, 'AE'], 'nigeria': [7, 5, 'NG'], 'south-africa': [8, 6, 'ZA'], 'china': [13, 2, 'CN'], 'korea': [14, 2, 'KR'], 'japan': [15, 2, 'JP'], 'hong-kong': [13, 3, 'HK'], 'taiwan': [14, 3, 'TW'], 'india': [12, 4, 'IN'], 'thailand': [13, 4, 'TH'], 'vietnam': [14, 4, 'VN'], 'philippines': [15, 4, 'PH'], 'malaysia': [13, 5, 'MY'], 'singapore': [14, 5, 'SG'], 'indonesia': [14, 6, 'ID'], 'australia': [15, 7, 'AU'], 'new-zealand': [16, 8, 'NZ']};
function gval(slug, metric) { var g = GL.find(function (x) { return x.slug === slug; }); if (!g) return null; if (metric === 'phase') return g.phase; return g.m ? g.m[metric] : null; }
function colour(v, lo, hi) { if (v == null || isNaN(v)) return '#e8e4d6'; var t = hi === lo ? 0.5 : (v - lo) / (hi - lo); t = Math.max(0, Math.min(1, t)); var a = [15, 76, 92], b = [212, 161, 41], c = [162, 59, 42]; var f = t < 0.5 ? a.map(function (x, i) { return Math.round(x + (b[i] - x) * t * 2); }) : b.map(function (x, i) { return Math.round(x + (c[i] - x) * (t - 0.5) * 2); }); return 'rgb(' + f.join(',') + ')'; }
function mapSVG(metric, sel) {
  var vals = GL.map(function (g) { return gval(g.slug, metric); }).filter(function (v) { return v != null && !isNaN(v); });
  var lo = Math.min.apply(0, vals), hi = Math.max.apply(0, vals), s = 36, g = '', sorted = vals.slice().sort(function (a, b) { return a - b; });
  var rank = function (v) { if (v == null || isNaN(v)) return null; var k = 0; while (k < sorted.length && sorted[k] < v) k++; return sorted.length > 1 ? k / (sorted.length - 1) : 0.5; };
  [['Americas', 1, 0], ['Europe', 5, 0], ['Middle East and Africa', 8, 7], ['Asia-Pacific', 12, 1]].forEach(function (r) { g += '<text x="' + (r[1] * s + 2) + '" y="' + (r[2] * s + 24) + '" font-size="10" fill="#5b6475" font-family="Arial">' + r[0] + '</text>'; });
  GL.forEach(function (c) { var t = TILE[c.slug]; if (!t) return; var v = gval(c.slug, metric), mine = !!mySlugs[c.slug];
    g += '<g class="tile" data-slug="' + c.slug + '" tabindex="0"><rect x="' + (t[0] * s + 2) + '" y="' + (t[1] * s + 2) + '" width="' + (s - 4) + '" height="' + (s - 4) + '" rx="4" fill="' + colour(rank(v), 0, 1) + '" opacity="' + (mine ? 1 : 0.35) + '" stroke="' + (sel === c.slug ? '#12305A' : (mine ? '#fff' : 'none')) + '" stroke-width="' + (sel === c.slug ? 3 : 1) + '"/><text x="' + (t[0] * s + s / 2) + '" y="' + (t[1] * s + 17) + '" font-size="11" font-weight="700" text-anchor="middle" fill="#fff" font-family="Arial">' + t[2] + '</text><text x="' + (t[0] * s + s / 2) + '" y="' + (t[1] * s + 29) + '" font-size="8.5" text-anchor="middle" fill="#fff" font-family="Arial">' + (v == null ? '' : fmt(v, Math.abs(v) >= 100 ? 0 : 1)) + '</text><title>' + esc(c.name + ': ' + hk(metric) + ' ' + fmt(v)) + '</title></g>'; });
  return '<svg viewBox="0 0 ' + (17 * s) + ' ' + (9 * s + 4) + '" role="img" aria-label="Tile map of markets coloured by ' + esc(hk(metric)) + '">' + g + '</svg><div class="small mute">Each tile is one market, placed roughly where it sits on a world map. Bright tiles are the markets in this primer; faded tiles are the other markets in the cross-primer comparison. Colour shows each market\'s rank on ' + esc(hk(metric)) + ', from lowest (teal) through gold to highest (red); range ' + fmt(lo) + ' to ' + fmt(hi) + '. Observed data, from the Full Depth country files.</div>';
}

/* ---------- shell ---------- */
var TABS = [['overview', 'Overview'], ['deep', 'Deep dives'], ['jargon', 'Jargon trainer'], ['flows', 'Flowcharts'], ['charts', 'Charts'], ['remember', 'Remember'], ['mlab', 'Memory lab'], ['atlas', 'Chapter atlas'], ['labs', 'Labs'], ['glossary', 'Glossary A–Z'], ['gym', 'Memory gym'], ['audio', 'Chapters and audio'], ['how', 'How to use'], ['search', 'Search']];
var main;
var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function ym(t) { t = String(t || ''); return /^\d{4}-\d{2}$/.test(t) ? MON[+t.slice(5) - 1] + ' ' + t.slice(0, 4) : t; }
function pr(v) { return (Math.abs(Math.round(v * 100) - v * 100) < 1e-6 ? fmt(v, 2) : fmt(v, 3)) + "%"; }
function staleNote(text, what) { text = String(text || '').toLowerCase();
  var hits = MK.filter(function (m) { var g = GL.find(function (x) { return x.slug === m.slug; }); var u = (C.updates || []).find(function (x) { return x.slug === m.slug && x.after; }); return g && g.m && g.m.policy_rate != null && ((g.m.policy_latest != null && g.m.policy_latest !== g.m.policy_rate) || u) && text.indexOf(m.name.toLowerCase()) >= 0; });
  if (!hits.length) return '';
  return '<div class="note upd"><b>Updated since this ' + what + ':</b> ' + hits.map(function (m) { var g = GL.find(function (x) { return x.slug === m.slug; }); var u = (C.updates || []).find(function (x) { return x.slug === m.slug && x.after; });
    return m.name + ': ' + (g.m.policy_latest != null && g.m.policy_latest !== g.m.policy_rate ? 'the primer quotes a policy rate of ' + pr(g.m.policy_rate) + '; the latest monthly series shows ' + pr(g.m.policy_latest) + ' (' + ym(g.mt) + ')' : (g.mt ? 'the policy rate was ' + pr(g.m.policy_rate) + ' in ' + ym(g.mt) : 'the primer quotes a policy rate of ' + pr(g.m.policy_rate))) + (u ? '. ' + u.after : ''); }).join('; ') + '.</div>'; }
function updNotes(slug) { return (C.updates || []).filter(function (u) { return !slug || !u.slug || u.slug === slug; }).map(function (u) { return '<div class="note upd"><b>' + esc(u.title || 'Updated since the data were compiled') + ':</b> ' + u.html + '</div>'; }).join(''); }
function shell() {
  document.title = (C.title || 'Primer') + ': Visual Dashboard';
  document.body.innerHTML = '<header class="top"><div class="wrap"><div class="crumbs"><a href="../index.html">← Primer, audio and book</a><a href="../../index.html">The Art of Learning</a><a href="' + FULL + '">Open the Full Depth Dashboard</a></div><div class="eyebrow">Visual Dashboard</div><h1>' + esc(C.title || '') + '</h1><p class="lede">' + esc(C.lede || 'The same information as the Full Depth Dashboard, drawn as maps, charts, flowcharts and memory cards.') + '</p></div></header><nav class="tabs" aria-label="Sections"><div class="wrap">' + TABS.map(function (t) { return '<button data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div></nav><main class="wrap" id="main"></main><footer class="wrap">Built from the Full Depth Dashboard data files (read-only). Observed data are labelled with their sources; worked examples and lab defaults are illustrative. Nothing is saved in your browser.</footer>';
  main = $('#main');
  $$('nav.tabs button').forEach(function (b) { b.onclick = function () { location.hash = b.dataset.t; }; });
  window.addEventListener('hashchange', route); route();
}
function route() {
  var h = decodeURIComponent(location.hash.slice(1)), p = h.split('/'), t = p[0] || 'overview';
  if (!V[t]) t = 'overview';
  $$('nav.tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.t === t); });
  main.innerHTML = ''; window.scrollTo(0, 0);
  try { V[t](p.slice(1)); } catch (e) { main.innerHTML = '<p>Sorry, this section could not be drawn.</p>'; if (window.console) console.warn(e); }
}
function howNote() { return '<div class="note"><b>How to use this page.</b> This Visual Dashboard carries the same information as the Full Depth Dashboard, redrawn as a country map, charts, flowcharts and memory aids. Start with the map, open a market in Deep dives, then test yourself in the Memory gym. ' + link(FULL, 'Open the Full Depth Dashboard', 'btn gold') + '</div>'; }
function sel(id, opts, cur) { return '<select id="' + id + '">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === cur ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'; }
function mkOpts() { return MK.map(function (m) { return [m.slug, m.name]; }); }
var V = {};

/* Overview */
var MAPM = ['policy_latest', 'real_latest', 'policy_rate', 'cpi_inflation', 'real_rate', 'yield_10y', 'gdp_growth', 'current_account_gdp', 'fiscal_balance_gdp', 'gov_debt_gdp', 'unemployment', 'gdp_per_capita_usd', 'population_mn', 'gdp_usd_bn'];
V.overview = function (p) {
  var rg = D.region || {}, metric = p[0] || 'policy_latest', s = p[1] || (MK[0] && MK[0].slug);
  var k = '<div class="grid sm">' + [[MK.length, 'markets in this primer'], [CH.length, 'chapters'], [(BDM.vols || D.vols || []).length || D.vols, 'volumes'], [D.pages, 'pages in the primer'], [D.slides, 'slides'], [D.hours, 'hours of audio'], [GL.length, 'markets in the comparison']].map(function (x) { return '<div class="kpi"><b>' + esc(typeof x[0] === 'number' ? fmt(x[0], 0) : x[0]) + '</b><span>' + x[1] + '</span></div>'; }).join('') + '</div>';
  main.innerHTML = howNote() + updNotes('') + '<div class="hero"><h2>' + clean(rg.headline || C.title) + '</h2></div>' + k +
    '<h2 style="margin-top:18px">Country map</h2><p class="small">Two kinds of policy-rate figure appear in this dashboard: the figure quoted in the primer (with its date in the source note) and the latest value of the monthly policy-rate series. Where they differ, the monthly series is the more recent.</p><div class="ctl"><label class="small">Colour by ' + sel('mapm', MAPM.map(function (x) { return [x, hk(x)]; }), metric) + '</label></div><div class="mapwrap" id="map">' + mapSVG(metric, s) + '</div><div id="mapcard" style="margin-top:10px"></div>' +
    '<h2 style="margin-top:18px">The region at a glance</h2><div class="openall">' + R({themes: rg.themes, clusters: rg.clusters, shocks: rg.shocks, global_drivers: rg.global_drivers, how_to_read: rg.how_to_read}) + '</div>' +
    (D.imfch ? '<h2>What the IMF chapters say</h2><p>' + (D.imfch.primer ? link(D.imfch.primer, 'IMF chapter primer (PDF)') : '') + (D.imfch.slides ? link(D.imfch.slides, 'IMF chapter slides (PDF)', 'btn ghost') : '') + '</p><div class="openall">' + R(omit(D.imfch, ['primer', 'slides'])) + '</div>' : '') +
    '<h2>Market headlines</h2><div class="grid">' + MK.map(function (m) { return '<a class="card" style="text-decoration:none;color:inherit" href="#deep/' + m.slug + '"><h4>' + esc(m.name) + '</h4><div class="small"><span class="tag">' + esc(m.phase || '') + '</span>' + clean(m.headline || '') + '</div></a>'; }).join('') + '</div>' +
    '<h2>This week</h2><div id="week" class="small mute">Loading the weekly briefings…</div>';
  $$('.openall > details').forEach(function (d) { d.open = true; });
  $('#mapm').onchange = function () { location.hash = 'overview/' + this.value + '/' + s; };
  var showCard = function (slug) { var m = mySlugs[slug], g = GL.find(function (x) { return x.slug === slug; }) || {}; $('#mapcard').innerHTML = '<div class="card"><h3>' + esc(g.name || slug) + '</h3>' + (m ? '<p>' + clean(m.headline) + '</p>' : '<p class="small mute">Covered in its own primer (' + esc(g.short || g.book || '') + '); shown here for comparison.</p>') + '<dl class="kv">' + Object.keys(g.m || {}).filter(function (x) { return g.m[x] != null; }).map(function (x) { return '<dt>' + esc(hk(x)) + '</dt><dd>' + fmt(g.m[x]) + '</dd>'; }).join('') + '</dl>' + (g.phase ? '<p><span class="tag">Phase</span>' + esc(g.phase) + '</p>' : '') + (m ? link('#deep/' + slug, 'Open the visual deep dive') + link(FULL + '#countries/' + slug, 'Open in Full Depth', 'btn ghost') : '') + '</div>'; };
  showCard(s);
  $$('#map .tile').forEach(function (t) { var f = function () { s = t.dataset.slug; $('#map').innerHTML = mapSVG(metric, s); showCard(s); V._bindMap(); }; t.onclick = f; t.onkeydown = function (e) { if (e.key === 'Enter') f(); }; });
  V._bindMap = function () { $$('#map .tile').forEach(function (t) { t.onclick = function () { s = t.dataset.slug; $('#map').innerHTML = mapSVG(metric, s); showCard(s); V._bindMap(); }; }); };
  getJSON(BASE + 'weekly.json').then(function (w) { var el = $('#week'); if (!el) return; var wi = 0, ms = MK[0].slug;
    var draw = function () { var wk = w.weeks[wi], m = wk.markets[ms]; el.className = ''; el.innerHTML = '<div class="ctl">' + sel('wkw', w.weeks.map(function (x, i) { return [String(i), x.label]; }), String(wi)) + sel('wkm', mkOpts(), ms) + '</div>' + (m ? '<div class="card"><h3>' + clean(m.headline) + '</h3><p><b>' + clean(m.dek || '') + '</b></p>' + R(omit(m, ['headline', 'dek', 'page'])) + (m.page ? link(m.page.indexOf('../') === 0 ? '../' + m.page : m.page, 'Read the full weekly briefing', 'btn ghost') : '') + '</div>' : '<p>No briefing for this market this week.</p>');
      $('#wkw').onchange = function () { wi = +this.value; draw(); }; $('#wkm').onchange = function () { ms = this.value; draw(); }; };
    draw(); }, function () { var el = $('#week'); if (el) el.textContent = 'The weekly briefings could not be loaded.'; });
};

/* Deep dives */
V.deep = function (p) {
  var slug = p[0] || MK[0].slug;
  main.innerHTML = '<div class="ctl"><b>Market</b> ' + sel('dsel', mkOpts().concat([['_history', 'Region history (all markets)']]), slug) + link(FULL + '#countries/' + (slug === '_history' ? '' : slug), 'Open in Full Depth', 'btn ghost') + '</div><div id="dd">Loading…</div>';
  $('#dsel').onchange = function () { location.hash = 'deep/' + this.value; };
  if (slug === '_history') return regionHistory();
  var mk = mySlugs[slug] || {}, g = GL.find(function (x) { return x.slug === slug; }) || {};
  mdata(slug).then(function (r) { var m = r[0], h = r[1]; getJSON(BASE + 'world.json').catch(function () { return {}; }).then(function (w) {
    var src = Object.assign({}, w[slug] || {}); if (g.mt) { src.policy_latest = 'Monthly policy-rate series in the Full Depth market file, ' + g.mt; src.real_latest = 'Latest policy-rate series minus consumer price inflation (both as shown here)'; }
    var html = updNotes(slug) + '<div class="hero"><h2>' + esc(mk.name) + '</h2><p>' + clean(mk.headline || '') + '</p><p class="small">' + [['Currency', mk.currency], ['Central bank', mk.central_bank], ['Policy regime', mk.policy_regime], ['Phase', mk.phase], ['Next', mk.next]].filter(function (x) { return x[1]; }).map(function (x) { return '<b>' + x[0] + ':</b> ' + clean(typeof x[1] === 'object' ? JSON.stringify(x[1]) : x[1]); }).join(' · ') + '</p></div>';
    html += '<h3>Snapshot</h3><div class="grid sm">' + Object.keys(g.m || {}).filter(function (x) { return g.m[x] != null; }).map(function (x) { return '<div class="kpi"><b>' + fmt(g.m[x]) + '</b><span>' + esc(hk(x)) + '</span>' + (src[x] ? '<small>Source: ' + clean(src[x]) + '</small>' : '') + '</div>'; }).join('') + '</div>';
    html += '<details class="sec" open><summary>Everything else in the market file</summary><div>' + R(omit(mk, ['name', 'slug', 'headline', 'currency', 'central_bank', 'policy_regime', 'phase', 'next', 'vol']), '', 1) + '</div></details>';
    if (h.gauges) html += '<details class="sec" open><summary>Where today sits in its own history</summary><div>' + h.gauges.map(gaugeRow).join('') + '</div></details>';
    var mo = h.monthly || {}, ch = '';
    ch += line('Policy rate, % (monthly)', [{n: 'Policy rate', pts: mo.policy || []}], '%', h.policy_note);
    ch += line('Consumer price inflation, % (monthly)', [{n: 'CPI inflation', pts: mo.cpi || []}], '%');
    ch += line('Exchange rate' + (h.fx_ccy ? ' (' + h.fx_ccy + ')' : '') + ' (monthly)', [{n: 'FX', pts: mo.fx || []}], '');
    Object.keys(m.series || {}).forEach(function (k2) { var sv = m.series[k2]; if (Array.isArray(sv) && sv.length && ['policy', 'cpi', 'fx'].indexOf(k2) < 0) ch += line(hk(k2), [{n: hk(k2), pts: sv}], ''); else if (sv && !Array.isArray(sv) && typeof sv === 'object') Object.keys(sv).forEach(function (k3) { if (isPairs(sv[k3] || [])) ch += line(hk(k2) + ': ' + hk(k3), [{n: hk(k3), pts: sv[k3]}], ''); }); });
    html += '<details class="sec" open><summary>Charts: rates, inflation and the currency</summary><div>' + ch + (h.forecast_from ? '<p class="small"><span class="tag ill">Forecast</span>Values from ' + esc(h.forecast_from) + ' onwards are projections.</p>' : '') + '</div></details>';
    if (h.table) html += '<details class="sec"><summary>Annual data, chart by chart</summary><div>' + Object.keys(h.table).map(function (k2) { var t = h.table[k2]; return Array.isArray(t) && isPairs(t) ? line(hk(k2), [{n: hk(k2), pts: t}], '') : '<h4>' + esc(hk(k2)) + '</h4>' + R(t, k2, 2); }).join('') + '</div></details>';
    if (m.struct) html += '<details class="sec"><summary>Economic structure</summary><div>' + bars('Structure of the economy', Object.keys(m.struct).filter(function (x) { return typeof m.struct[x] === 'number' && Math.abs(m.struct[x]) < 1000; }).map(function (x) { return {l: hk(x), v: m.struct[x]}; }), '') + R(Object.keys(m.struct).filter(function (x) { return !(typeof m.struct[x] === 'number' && Math.abs(m.struct[x]) < 1000); }).reduce(function (o, x) { o[x] = m.struct[x]; return o; }, {}), '', 2) + '</div></details>';
    if (m.bs) html += '<details class="sec"><summary>Balance sheets</summary><div>' + R(m.bs, 'bs', 1) + '</div></details>';
    var done = {slug: 1, series: 1, struct: 1, bs: 1};
    Object.keys(m).filter(function (x) { return !done[x]; }).forEach(function (x) { html += '<details class="sec"><summary>' + esc(hk(x)) + '</summary><div>' + R(m[x], x, 1) + '</div></details>'; });
    ['A', 'B', 'C', 'D', 'trade', 'cycles'].concat(Object.keys(h).filter(function (x) { return ['slug', 'fx_ccy', 'policy_note', 'forecast_from', 'table', 'monthly', 'cycles', 'gauges', 'A', 'B', 'C', 'D', 'trade'].indexOf(x) < 0; })).forEach(function (x) { if (!h[x]) return; var body = x === 'cycles' && h.cycles.rates_cycles ? bars('Rate cycles: change in percentage points', h.cycles.rates_cycles.map(function (c) { return {l: c.start + ' to ' + c.end, v: c.change_pp}; }), 'pp') + R(omit(h.cycles, []), 'cycles', 2) : R(h[x], x, 1); html += '<details class="sec"><summary>' + esc(hk(x)) + '</summary><div>' + body + '</div></details>'; });
    $('#dd').innerHTML = html;
  }); }, function () { $('#dd').textContent = 'This market file could not be loaded.'; });
};
function regionHistory() {
  Promise.all(MK.map(function (m) { return getJSON(BASE + 'h/' + m.slug + '.json').catch(function () { return {}; }); })).then(function (hs) {
    var ev = [];
    hs.forEach(function (h, i) { ((h.A || {}).junctures || []).forEach(function (j) { ev.push({m: MK[i].name, j: j}); }); });
    ev.sort(function (a, b) { return String(a.j.year || a.j.date || a.j.when || '').localeCompare(String(b.j.year || b.j.date || b.j.when || '')); });
    getJSON(BASE + 'shocks.json').then(function (sh) {
      var html = '<h2>Region history</h2><p>Every turning point from each market\'s history, in date order.</p><div class="tl">' + ev.map(function (e) { var w = e.j.year || e.j.date || e.j.when || ''; return '<div class="ev"><b>' + clean(w) + ' · ' + esc(e.m) + '</b> ' + R(omit(e.j, ['year', 'date', 'when']), '', 3, true) + '</div>'; }).join('') + '</div>';
      html += '<h2>Same shock, different reactions</h2>' + MK.map(function (m) { var l = (sh.shocks || {})[m.slug]; return l ? '<details class="sec"><summary>' + esc(m.name) + '</summary><div><div class="tscroll"><table class="t"><tr><th>Shock</th><th>Rates</th><th>Currency</th><th>Episode</th><th>Why</th></tr>' + l.map(function (x) { return '<tr><td>' + clean(x.shock) + '</td><td>' + (x.rates === 'up' ? '↑ ' : x.rates === 'down' ? '↓ ' : '') + clean(x.rates) + '</td><td>' + clean(x.fx) + '</td><td>' + clean(x.episode) + '</td><td>' + clean(x.why) + R(omit(x, ['shock', 'rates', 'fx', 'episode', 'why']), '', 3) + '</td></tr>'; }).join('') + '</table></div></div></details>' : ''; }).join('');
      html += '<h2>Gauges across the region</h2>' + R(MK.reduce(function (o, m) { if (sh.gauges && sh.gauges[m.slug]) o[m.name] = sh.gauges[m.slug]; return o; }, {}), '', 2);
      $('#dd').innerHTML = html;
    });
  });
}

/* Jargon trainer */
var GLOS = null;
function gloss() { return GLOS ? Promise.resolve(GLOS) : getJSON(BASE + 'desk/gloss.json').then(function (g) { GLOS = (Array.isArray(g) ? g : (g.terms || [])).filter(function (x) { return x && x.t; }); return GLOS; }); }
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
V.jargon = function () {
  main.innerHTML = '<h2>Jargon trainer</h2><p>Three drills on the ' + 'primer\'s glossary terms: pick the meaning, match terms to meanings, and flip cards. Scores are kept only while this page is open.</p><div class="ctl"><button class="btn" data-m="pick">Pick the meaning</button><button class="btn" data-m="match">Match five</button><button class="btn" data-m="flip">Flip cards</button></div><div id="jg">Loading…</div>';
  gloss().then(function (G) { var score = [0, 0];
    var modes = {
      pick: function () { var q = shuffle(G).slice(0, 4), a = q[0]; $('#jg').innerHTML = '<div class="card"><div class="small mute">Score ' + score[0] + ' of ' + score[1] + '</div><h3>' + esc(a.t) + '</h3><div class="mcq">' + shuffle(q).map(function (x) { return '<button data-ok="' + (x === a ? 1 : 0) + '">' + clean(x.d) + '</button>'; }).join('') + '</div><div id="jw"></div></div>';
        $$('#jg .mcq button').forEach(function (b) { b.onclick = function () { score[1]++; if (b.dataset.ok === '1') score[0]++; $$('#jg .mcq button').forEach(function (x) { x.classList.add(x.dataset.ok === '1' ? 'ok' : (x === b ? 'no' : '')); x.disabled = true; }); $('#jw').innerHTML = (CH[a.c] ? '<p class="small"><span class="tag">Chapter</span><a href="#atlas/' + a.c + '">' + esc(CH[a.c].title) + '</a></p>' : '') + '<button class="btn" id="jn">Next term</button>'; $('#jn').onclick = modes.pick; }; }); },
      match: function () { var q = shuffle(G).slice(0, 5), pickT = null; $('#jg').innerHTML = '<div class="two"><div>' + q.map(function (x, i) { return '<button class="chip" data-t="' + i + '">' + esc(x.t) + '</button>'; }).join('<br>') + '</div><div>' + shuffle(q.map(function (x, i) { return [i, x.d]; })).map(function (x) { return '<div class="card small" data-d="' + x[0] + '" style="cursor:pointer;margin:4px 0">' + clean(x[1]) + '</div>'; }).join('') + '</div></div><p class="small">Tap a term, then its meaning.</p><button class="btn" id="jn">New set</button>';
        $$('#jg [data-t]').forEach(function (b) { b.onclick = function () { $$('#jg [data-t]').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); pickT = b.dataset.t; }; });
        $$('#jg [data-d]').forEach(function (d) { d.onclick = function () { if (pickT == null) return; if (d.dataset.d === pickT) { d.classList.add('right'); d.insertAdjacentHTML('afterbegin', '<b>' + esc(q[+pickT].t) + ': </b>'); $('#jg [data-t="' + pickT + '"]').disabled = true; } else { d.classList.add('wrong'); setTimeout(function () { d.classList.remove('wrong'); }, 600); } pickT = null; }; });
        $('#jn').onclick = modes.match; },
      flip: function () { var deck = shuffle(G), i = 0; var draw = function () { var x = deck[i]; $('#jg').innerHTML = '<div class="flash" id="fc"><div class="q">' + esc(x.t) + '</div><div class="a hide">' + clean(x.d) + '</div></div><div class="ctl"><button class="btn" id="fn">Next</button><span class="small mute">Card ' + (i + 1) + ' of ' + deck.length + '. Tap the card to reveal.</span></div>'; $('#fc').onclick = function () { $('#fc .a').classList.toggle('hide'); }; $('#fn').onclick = function () { i = (i + 1) % deck.length; draw(); }; }; draw(); }
    };
    $$('[data-m]').forEach(function (b) { b.onclick = function () { modes[b.dataset.m](); }; }); modes.pick();
  });
};

/* Flowcharts */
function findFlows(o, path, out) { if (!o || typeof o !== 'object') return out; if (o.nodes && o.edges) { out.push({p: path, nodes: o.nodes, edges: o.edges, title: o.title}); return out; } if (Array.isArray(o)) { if (o.length > 1 && /steps|chain|flow|transmission/i.test(path[path.length - 1] || '') && o.every(function (x) { return typeof x === 'string' || (x && (x.label || x.step || x.t || x.title)); })) out.push({p: path, nodes: o}); else o.forEach(function (x, i) { findFlows(x, path.concat(String(i)), out); }); return out; } Object.keys(o).forEach(function (k) { findFlows(o[k], path.concat(k), out); }); return out; }
V.flows = function (p) {
  var slug = p[0] || MK[0].slug;
  main.innerHTML = '<h2>Flowcharts</h2><p>Each market\'s cause-and-effect maps, read from top to bottom, plus the chapter chains from the cross-market chapters.</p><div class="ctl">' + sel('fsel', mkOpts().concat([['_ideas', 'Cross-market chapters']]), slug) + '</div><div id="fl">Loading…</div>';
  $('#fsel').onchange = function () { location.hash = 'flows/' + this.value; };
  if (slug === '_ideas') { getJSON(BASE + 'ideas.json').then(function (I) { var it = I.items || I; $('#fl').innerHTML = Object.keys(it).map(function (k) { var x = it[k], fl = x.flow || x.chain || x.steps; return '<details class="sec"><summary>' + clean((CH[k] && CH[k].title) || x.title || ('Chapter ' + k)) + '</summary><div>' + (x.one_line ? '<p><b>' + clean(x.one_line) + '</b></p>' : '') + (Array.isArray(fl) ? flow(fl) : '') + '<p><a class="chip" href="#atlas/' + k + '">Open the chapter, with all its desk notes</a></p></div></details>'; }).join('') + (I.vols ? '<h3>Volumes</h3>' + R(I.vols, 'vols', 1) : ''); }); return; }
  mdata(slug).then(function (r) { var f = findFlows(r[0], [], []).concat(findFlows(r[1], [], [])); $('#fl').innerHTML = f.length ? f.map(function (x) { return '<details class="sec" open><summary>' + esc(x.title || x.p.filter(function (s) { return !/^\d+$/.test(s); }).map(hk).join(': ')) + '</summary><div>' + flow(x.nodes, x.edges) + '</div></details>'; }).join('') : '<p>No flow maps in this market file.</p>'; });
};

/* Charts */
V.charts = function (p) {
  var metric = p[0] || 'policy_latest', scope = p[1] || 'mine';
  var ms = Object.keys((GL[0] || {}).m || {});
  main.innerHTML = '<h2>Charts</h2><h3>Compare markets</h3><div class="ctl">' + sel('cm', ms.map(function (x) { return [x, hk(x)]; }), metric) + sel('cs', [['mine', 'Markets in this primer'], ['all', 'All ' + GL.length + ' markets']], scope) + '</div><div id="cmp"></div><h3>Policy rates since 2015</h3><div id="pol"></div><h3>One market, any series</h3><div class="ctl">' + sel('hm', mkOpts(), MK[0].slug) + '</div><div id="hs"></div><h3>Long-run annual data</h3><div class="ctl">' + sel('am', [], '') + '</div><div id="ann"></div><h3>Open the full interactive charts</h3><p>' + link(FULL + '#compare', 'Compare countries in Full Depth', 'btn ghost') + link(FULL + '#bench', 'Workbench and chat', 'btn ghost') + link(FULL + '#atlas', 'Market dashboards', 'btn ghost') + '</p>';
  var go = function () { location.hash = 'charts/' + $('#cm').value + '/' + $('#cs').value; }; $('#cm').onchange = go; $('#cs').onchange = go;
  var rows = GL.filter(function (g) { return scope === 'all' || mySlugs[g.slug]; }).map(function (g) { return {l: g.name, v: g.m ? g.m[metric] : null, slug: g.slug}; }).filter(function (x) { return x.v != null; }).sort(function (a, b) { return b.v - a.v; });
  getJSON(BASE + 'world.json').catch(function () { return {}; }).then(function (w) { var notes = {}; rows.forEach(function (r) { if (w[r.slug] && w[r.slug][metric]) notes[w[r.slug][metric]] = (notes[w[r.slug][metric]] || []).concat(r.l); });
    $('#cmp').innerHTML = bars(hk(metric) + ', ranked', rows, '', '', function (x) { return mySlugs[x.slug] && scope === 'all'; }) + '<details class="small"><summary>Sources for each market</summary><ul>' + Object.keys(notes).map(function (n) { return '<li>' + clean(n) + ' (' + esc(notes[n].join(', ')) + ')</li>'; }).join('') + '</ul></details>'; });
  $('#pol').innerHTML = line('Policy rates, % (monthly, observed)', GL.filter(function (g) { return mySlugs[g.slug] && g.live && g.live.policy && g.live.policy.h; }).map(function (g) { return {n: g.name, pts: g.live.policy.h}; }), '%', 'Move across the chart to read each market\'s rate month by month.');
  var drawH = function (slug) { mdata(slug).then(function (r) { var h = r[1], m = r[0], mo = h.monthly || {}, o = ''; Object.keys(mo).forEach(function (k) { o += line(hk(k) + ' (monthly)', [{n: hk(k), pts: mo[k]}], ''); }); Object.keys(m.series || {}).forEach(function (k) { if (isPairs(m.series[k] || [])) o += line(hk(k), [{n: hk(k), pts: m.series[k]}], ''); }); $('#hs').innerHTML = o; }); };
  $('#hm').onchange = function () { drawH(this.value); }; drawH(MK[0].slug);
  getJSON(BASE + 'annual.json').then(function (A) { var first = A[Object.keys(A)[0]], keys = Object.keys(first).filter(function (k) { return Array.isArray(first[k]); }); $('#am').innerHTML = keys.map(function (k) { return '<option value="' + k + '">' + esc(hk(k)) + '</option>'; }).join('');
    var dr = function (k) { $('#ann').innerHTML = line(hk(k) + ', annual (observed)', MK.filter(function (m) { return A[m.slug]; }).map(function (m) { return {n: m.name, pts: A[m.slug][k] || []}; }), ''); }; $('#am').onchange = function () { dr(this.value); }; if (keys.length) dr(keys[0]); });
};

/* Remember */
V.remember = function (p) {
  var slug = p[0] || MK[0].slug;
  main.innerHTML = '<h2>Remember</h2><p>Each memory aid has a picture, an idea and a cue. Market memory first, then one cue for every chapter.</p><div class="ctl">' + sel('rsel', mkOpts(), slug) + '</div><div id="rm">Loading…</div><h3>Chapter cues</h3>' + vols().map(function (v) { return '<details class="sec"><summary>' + esc(v.name) + '</summary><div class="grid">' + v.ch.map(function (i) { var c = CH[i]; return picCard(c.mk || c.title, c.big || c.title, c.cue, '<div><a class="small" href="#atlas/' + i + '">' + esc(c.title) + '</a></div>'); }).join('') + '</div></details>'; }).join('');
  $('#rsel').onchange = function () { location.hash = 'remember/' + this.value; };
  mdata(slug).then(function (r) { var mem = ((r[0].story || {}).memory) || {}, A = r[1].A || {};
    var five = (mem.five || []).map(function (x) { return typeof x === 'string' ? picCard(x, x, '') : picCard(x.label || x.k || '', (x.label ? x.label + ': ' : '') + (x.idea || x.remember_as || x.text || x.v || ''), x.cue || x.hook || '', R(omit(x, ['picture', 'image', 'label', 'k', 'idea', 'remember_as', 'text', 'v', 'cue', 'hook']), '', 3), x.picture || x.image); }).join('');
    $('#rm').innerHTML = updNotes(slug) + (five ? '<h3>Five things to remember</h3><div class="grid">' + five + '</div>' : '') + R(omit(mem, ['five']), '', 1) + (A.era_mnemonic ? '<h3>Era mnemonic</h3>' + R(A.era_mnemonic, 'era_mnemonic', 1) : ''); });
};
function vols() { var out = [], idx = {}; CH.forEach(function (c, i) { var k = c.vol + ''; if (!(k in idx)) { idx[k] = out.length; out.push({key: c.b || volKey(c), name: c.vol + (c.volname ? ': ' + c.volname : ''), ch: []}); } out[idx[k]].ch.push(i); }); return out; }

/* Memory lab */
V.mlab = function (p) {
  var mode = p[0] || 'path';
  main.innerHTML = '<h2>Memory lab</h2><div class="ctl">' + [['path', 'Learning path'], ['cards', 'Picture cards'], ['flash', 'Flashcards'], ['quiz', 'Chapter quiz']].map(function (x) { return '<a class="chip' + (x[0] === mode ? ' on' : '') + '" href="#mlab/' + x[0] + '">' + x[1] + '</a>'; }).join('') + '</div><div id="ml"></div>';
  var el = $('#ml');
  if (mode === 'path') { el.innerHTML = '<p>Work through the volumes in order. Each ends with a Checkpoint: five questions from that volume\'s chapters.</p>' + vols().map(function (v, n) { return '<details class="sec"' + (n ? '' : ' open') + '><summary>Step ' + (n + 1) + '. ' + esc(v.name) + '</summary><div><ol>' + v.ch.map(function (i) { return '<li><a href="#atlas/' + i + '">' + esc(CH[i].title) + '</a></li>'; }).join('') + '</ol><a class="btn gold" href="#mlab/quiz/' + v.key + '">Checkpoint: ' + esc(v.name) + '</a></div></details>'; }).join(''); return; }
  if (mode === 'cards') { var ix = 0; var draw = function () { var c = CH[ix]; el.innerHTML = '<div class="ctl">' + sel('pcv', CH.map(function (c2, i) { return [String(i), c2.title]; }), String(ix)) + '</div>' + picCard(c.mk || c.title, c.big || c.title, c.cue, '<div class="small">' + esc(c.vol) + '</div>') + '<div class="ctl"><button class="btn" id="pp">Previous</button><button class="btn" id="pn">Next</button></div>'; $('#pcv').onchange = function () { ix = +this.value; draw(); }; $('#pp').onclick = function () { ix = (ix + CH.length - 1) % CH.length; draw(); }; $('#pn').onclick = function () { ix = (ix + 1) % CH.length; draw(); }; }; draw(); return; }
  var vk = p[1] || vols()[0].key;
  var vsel = '<div class="ctl">' + sel('mv', vols().map(function (v) { return [v.key, v.name]; }), vk) + '</div>';
  el.innerHTML = vsel + '<div id="mlx">Loading this volume…</div>';
  $('#mv').onchange = function () { location.hash = 'mlab/' + mode + '/' + this.value; };
  getDD(vk).then(function (dd) { var x = $('#mlx'); if (!x) return; var chs = Object.keys(dd).map(function (k) { return [+k, dd[k]]; });
    if (!chs.length) { x.textContent = 'This volume could not be loaded. Try again later or open it in Full Depth.'; return; }
    if (mode === 'flash') { var cards = []; chs.forEach(function (c) { (c[1].flash || []).forEach(function (f) { cards.push({q: f.q, a: f.a, i: c[0]}); }); }); cards = shuffle(cards); var j = 0; var dr = function () { var f = cards[j]; x.innerHTML = '<div class="flash" id="fc"><div class="small mute">' + esc(CH[f.i] ? CH[f.i].title : '') + '</div><div class="q">' + clean(f.q) + '</div><div class="a hide">' + clean(f.a) + '</div></div><div class="ctl"><button class="btn" id="fn">Next</button><span class="small mute">' + (j + 1) + ' of ' + cards.length + '</span></div>'; $('#fc').onclick = function () { $('#fc .a').classList.toggle('hide'); }; $('#fn').onclick = function () { j = (j + 1) % cards.length; dr(); }; }; if (cards.length) dr(); else x.textContent = 'No flashcards in this volume.'; return; }
    var qs = []; chs.forEach(function (c) { (c[1].quiz || []).forEach(function (q) { qs.push({q: q, i: c[0]}); }); }); qs = shuffle(qs).slice(0, mode === 'quiz' && p[1] ? 5 : 10);
    x.innerHTML = '<h3>' + (p[1] ? 'Checkpoint' : 'Chapter quiz') + '</h3>' + qs.map(function (o, n) { return mcq(o.q, n, o.i); }).join('') + '<div id="qs" class="note teal"></div>'; bindMcq(x);
  });
};
function mcq(q, n, i) { var opts = q.options || [], ans = q.answer; var ai = typeof ans === 'number' ? ans : opts.indexOf(ans); return '<div class="card mcq" style="margin:8px 0"><b>' + (n + 1) + '. ' + clean(q.q) + '</b>' + (i != null && CH[i] ? '<div class="small mute">' + esc(CH[i].title) + '</div>' : '') + opts.map(function (o, k) { return '<button data-ok="' + (k === ai ? 1 : 0) + '">' + clean(o) + '</button>'; }).join('') + '<div class="why hide small"><b>Why:</b> ' + clean(q.why || '') + '</div></div>'; }
function bindMcq(root) { var right = 0, done = 0; $$('.mcq', root).forEach(function (c) { $$('button', c).forEach(function (b) { b.onclick = function () { if (c.dataset.done) return; c.dataset.done = 1; done++; if (b.dataset.ok === '1') right++; $$('button', c).forEach(function (x) { if (x.dataset.ok === '1') x.classList.add('ok'); else if (x === b) x.classList.add('no'); }); $('.why', c).classList.remove('hide'); var s = $('#qs', root); if (s) s.textContent = 'Score: ' + right + ' of ' + done + ' answered.'; }; }); }); }

/* Chapter atlas */
V.atlas = function (p) {
  if (p[0] != null && p[0] !== '' && CH[+p[0]]) return chapter(+p[0]);
  main.innerHTML = '<h2>Chapter atlas</h2><p>All ' + CH.length + ' chapters by volume. Open a chapter for its big idea, picture, key numbers, flowcharts, formula, worked example, quiz and flashcards.</p><div class="ctl"><input type="search" id="af" placeholder="Filter chapters"></div><div id="al">' + vols().map(function (v) { return '<details class="sec" open><summary>' + esc(v.name) + ' (' + v.ch.length + ')</summary><div class="grid">' + v.ch.map(function (i) { var c = CH[i]; return '<a class="card" data-f="' + esc((c.title + ' ' + (c.big || '')).toLowerCase()) + '" style="text-decoration:none;color:inherit" href="#atlas/' + i + '"><b>' + esc(c.title) + '</b><div class="small">' + clean(c.big || '') + '</div></a>'; }).join('') + '</div></details>'; }).join('') + '</div>';
  $('#af').oninput = function () { var q = this.value.toLowerCase(); $$('#al [data-f]').forEach(function (a) { a.classList.toggle('hide', q && a.dataset.f.indexOf(q) < 0); }); };
};
function chapter(i) {
  var c = CH[i];
  var hdr = '<div class="ctl"><a class="chip" href="#atlas">← All chapters</a>' + (CH[i - 1] ? '<a class="chip" href="#atlas/' + (i - 1) + '">Previous</a>' : '') + (CH[i + 1] ? '<a class="chip" href="#atlas/' + (i + 1) + '">Next</a>' : '') + '</div><div class="hero"><div class="eyebrow">' + esc(c.vol + (c.volname ? ': ' + c.volname : '')) + '</div><h2>' + esc(c.title) + '</h2><p>' + clean(c.big || '') + '</p>' + (c.cue ? '<p class="small"><b>Cue:</b> ' + clean(c.cue) + '</p>' : '') + '</div><p>' + (c.primer ? link(c.primer, 'Chapter primer (PDF)') : '') + (c.slides ? link(c.slides, 'Chapter slides (PDF)', 'btn ghost') : '') + (c.listen ? link(c.listen, 'Listen to this chapter', 'btn ghost') : '') + link(FULL + '#learn/' + i, 'Open in Full Depth', 'btn ghost') + link(FULL + '#films/ch/' + i, 'Watch the chapter film', 'btn ghost') + '</p>' + (C.chNotes && C.chNotes[i] ? '<div class="note upd">' + C.chNotes[i] + '</div>' : '') + staleNote((c.volname || '') + ' ' + c.vol, 'chapter was written') + '<div id="cx">Loading the deep dive…</div>';
  main.innerHTML = hdr;
  chDD(i).then(function (d) { var x = $('#cx'); if (!x) return; if (!d) { x.innerHTML = '<p>This chapter\'s deep dive could not be loaded. ' + link(FULL + '#learn/' + i, 'Open it in Full Depth', 'btn ghost') + '</p>'; return; }
    var h = '';
    if (d.analogy || d.big_idea) h += '<div class="two">' + picCard(c.title, d.big_idea || c.big || '', d.cue || c.cue, '', d.analogy) + (d.key_numbers ? '<div class="grid sm">' + d.key_numbers.map(function (k) { return '<div class="kpi"><b>' + clean(k.v) + '</b><span>' + clean(k.l) + '</span>' + (k.src ? '<small>Source: ' + clean(k.src) + '</small>' : '') + '</div>'; }).join('') + '</div>' : '') + '</div>';
    (d.sections || []).forEach(function (s) { h += '<details class="sec" open><summary>' + clean(s.t) + (s.page ? ' <span class="mute small">(primer page ' + esc(s.page) + ')</span>' : '') + '</summary><div>' + (s.plain ? '<p>' + clean(s.plain) + '</p>' : '') + (s.points ? '<ul>' + s.points.map(function (pt) { return '<li>' + clean(pt) + '</li>'; }).join('') + '</ul>' : '') + (s.chain && s.chain.length ? flow(s.chain) : '') + R(omit(s, ['t', 'page', 'plain', 'points', 'chain']), '', 2) + '</div></details>'; });
    (d.visuals || []).forEach(function (v) { h += '<details class="sec" open><summary>' + clean(v.title) + '</summary><div>' + visual(v) + '</div></details>'; });
    if (d.formula) h += '<h3>Formula</h3>' + formula(d.formula);
    if (d.worked) h += '<h3>Worked example <span class="tag ill">Illustrative</span></h3><div class="card">' + R(d.worked, 'worked', 2) + '</div>';
    if (d.desk_rules) h += '<h3>Desk rules</h3>' + R(d.desk_rules, 'desk_rules', 1);
    if (d.confusions) h += '<h3>Common confusions</h3>' + R(d.confusions, 'confusions', 1);
    if (d.history) h += '<h3>History</h3>' + timeline(d.history);
    if (d.quiz) { h += '<h3>Quiz</h3><div id="cq">' + d.quiz.map(function (q, n) { return mcq(q, n); }).join('') + '<div id="qs" class="note teal"></div></div>'; }
    if (d.flash) h += '<h3>Flashcards</h3>' + qa(d.flash);
    if (d.glossary) h += '<h3>Glossary</h3>' + R(d.glossary, 'glossary', 1);
    if (d.film) h += '<details class="sec"><summary>Film script and scenes</summary><div>' + (C.filmNote ? '<div class="note upd">' + C.filmNote + '</div>' : '') + R(d.film, 'film', 2) + '</div></details>';
    var shown = ['big_idea', 'analogy', 'cue', 'key_numbers', 'sections', 'visuals', 'formula', 'worked', 'desk_rules', 'confusions', 'history', 'quiz', 'flash', 'glossary', 'film'];
    var rest = omit(d, shown); if (Object.keys(rest).length) h += R(rest, '', 0);
    x.innerHTML = h; if ($('#cq')) bindMcq($('#cq'));
    getJSON(BASE + 'ideas.json').then(function (I) { var it = (I.items || {})[i]; var y = $('#cx'); if (!it || !y) return; y.insertAdjacentHTML('beforeend', '<h3>Desk notes for this chapter</h3>' + (it.memory_hook ? picCard(c.title, it.one_line || '', it.memory_hook, '', '') : '') + R(omit(it, ['memory_hook', 'links']), '', 0) + (it.links ? '<p class="small"><b>Linked chapters:</b> ' + R(it.links, 'ch', 1) + '</p>' : '')); }).catch(function () {});
  });
}
function visual(v) {
  var it = v.items || [], how = v.how_to_read ? '<p class="small"><b>How to read:</b> ' + clean(v.how_to_read) + '</p>' : '';
  var rest = R(omit(v, ['kind', 'title', 'how_to_read', 'items']), '', 2);
  var lab = function (x) { return x.label + (x.note ? ' (' + x.note + ')' : ''); };
  if (v.kind === 'chain' || v.kind === 'cycle' || v.kind === 'flows') return how + flow(it.map(function (x) { return {label: x.label, detail: [x.note, x.value ? fmt(x.value) : ''].filter(Boolean).join(' · ')}; })) + (v.kind === 'cycle' ? '<div class="arr small mute" style="text-align:center">↺ back to the first step</div>' : '') + rest;
  if (v.kind === 'timeline') return how + timeline(it.map(function (x) { return {when: x.note || '', event: x.label + (x.value ? ' (' + fmt(x.value) + ')' : '')}; })) + rest;
  if (v.kind === 'curve') return how + line(v.title, [{n: '', pts: it.map(function (x, k) { return [k + 1, x.value]; })}], '') + '<ol class="small">' + it.map(function (x) { return '<li>' + clean(lab(x)) + ': ' + fmt(x.value) + '</li>'; }).join('') + '</ol>' + rest;
  if (v.kind === 'tacct') { var A = it.filter(function (x) { return /asset/i.test(x.note || ''); }), L = it.filter(function (x) { return !/asset/i.test(x.note || ''); }); return how + '<div class="two"><div>' + bars('Assets', A.map(function (x) { return {l: x.label, v: x.value}; }), '') + '</div><div>' + bars('Liabilities and capital', L.map(function (x) { return {l: x.label, v: x.value}; }), '') + '</div></div>' + rest; }
  if (v.kind === 'quad') return how + '<div class="grid">' + it.map(function (x) { return '<div class="card"><b>' + clean(x.label) + '</b><div class="small">' + clean(x.note || '') + (x.value ? ' · ' + fmt(x.value) : '') + '</div></div>'; }).join('') + '</div>' + rest;
  if (it.some(function (x) { return x.value; })) return how + bars(v.title, it.map(function (x) { return {l: x.label, v: x.value, n: x.note}; }), '') + rest;
  return how + R(it, 'items', 2) + rest;
}

/* Labs */
V.labs = function (p) {
  var LABS = window.MVLABS || [], L = LABS.find(function (l) { return l.id === p[0]; }) || LABS[0];
  if (!L) { main.innerHTML = '<p>No labs.</p>'; return; }
  main.innerHTML = '<h2>Labs</h2><p>Move a slider, watch the number and the chart, then read why. Inputs are illustrative defaults; the formulas match the Full Depth labs.</p><div class="ctl">' + LABS.map(function (l) { return '<a class="chip' + (l === L ? ' on' : '') + '" href="#labs/' + l.id + '">' + esc(l.t) + '</a>'; }).join('') + '</div><div class="card"><h3>' + esc(L.t) + '</h3><p><b>' + esc(L.q) + '</b></p><div class="two"><div>' + L.in.map(function (x) { return '<label class="small" style="display:block;margin:6px 0">' + esc(x[1]) + ': <output>' + x[5] + '</output><input style="width:100%" type="range" min="' + x[2] + '" max="' + x[3] + '" step="' + x[4] + '" value="' + x[5] + '" data-k="' + x[0] + '"></label>'; }).join('') + '</div><div id="lo"></div></div><div class="ctl small">Chart against ' + sel('lx', L.in.map(function (x, i) { return [String(i), x[1]]; }), String(L.id === 'dv01' ? 1 : 0)) + '</div><div id="lc"></div><p>' + link(FULL + '#labs/' + L.id, 'Open this lab in Full Depth', 'btn ghost') + '</p></div>';
  var run = function () { var v = {}; $$('[data-k]').forEach(function (i) { v[i.dataset.k] = +i.value; i.previousElementSibling.textContent = i.value; }); var r = L.f(v);
    $('#lo').innerHTML = '<div class="grid sm">' + r.o.map(function (o) { return '<div class="kpi"><b>' + esc(o[1]) + '</b><span>' + esc(o[0]) + '</span></div>'; }).join('') + '</div><div class="note teal">' + esc(r.v) + '</div><p class="small"><b>How it works:</b> ' + esc(r.how) + '</p>';
    var x0 = L.in[+($('#lx') ? $('#lx').value : 0)], pts = []; for (var k = 0; k <= 40; k++) { var xv = x0[2] + (x0[3] - x0[2]) * k / 40, vv = Object.assign({}, v); vv[x0[0]] = xv; var o = L.f(vv).o[0][1]; pts.push([xv, parseFloat(String(o).replace(/,/g, '').replace('−', '-'))]); }
    $('#lc').innerHTML = line(L.f(v).o[0][0] + ' as ' + x0[1].toLowerCase() + ' changes', [{n: '', pts: pts}], ''); };
  $$('[data-k]').forEach(function (i) { i.oninput = run; }); $('#lx').onchange = run; run();
};

/* Glossary */
V.glossary = function (p) {
  main.innerHTML = '<h2>Glossary A–Z</h2><div class="ctl"><input type="search" id="gf" placeholder="Filter terms"></div><div id="gl">Loading…</div>';
  gloss().then(function (G) { var letters = {}; G.slice().sort(function (a, b) { return a.t.localeCompare(b.t); }).forEach(function (g) { var L = g.t.charAt(0).toUpperCase(); if (!/[A-Z]/.test(L)) L = '#'; (letters[L] = letters[L] || []).push(g); });
    var ks = Object.keys(letters).sort();
    $('#gl').innerHTML = '<p class="small">' + G.length + ' terms. ' + ks.map(function (L) { return '<a class="chip" href="#glossary" data-j="' + L + '">' + L + '</a>'; }).join('') + '</p>' + ks.map(function (L) { return '<h3 id="g-' + (L === '#' ? 'num' : L) + '">' + L + '</h3><dl class="kv">' + letters[L].map(function (g) { return '<dt data-f="' + esc((g.t + ' ' + g.d).toLowerCase()) + '">' + esc(g.t) + '</dt><dd data-f="' + esc((g.t + ' ' + g.d).toLowerCase()) + '">' + clean(g.d) + (CH[g.c] ? ' <a class="chip" href="#atlas/' + g.c + '">' + esc(CH[g.c].title) + '</a>' : '') + '</dd>'; }).join('') + '</dl>'; }).join('');
    $$('[data-j]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); var t = document.getElementById('g-' + (a.dataset.j === '#' ? 'num' : a.dataset.j)); if (t) t.scrollIntoView(); }; });
    $('#gf').oninput = function () { var q = this.value.toLowerCase(); $$('#gl [data-f]').forEach(function (a) { a.classList.toggle('hide', q && a.dataset.f.indexOf(q) < 0); }); };
    if (p[0]) { $('#gf').value = p[0]; $('#gf').oninput.call($('#gf')); } });
};

/* Memory gym */
V.gym = function () {
  main.innerHTML = '<h2>Memory gym</h2><p>Spaced practice for this visit only: cards you miss come back sooner. Nothing is saved when you close the page.</p><div class="ctl">' + sel('gd', [['cues', 'Chapter cues (cue to big idea)'], ['terms', 'Glossary terms'], ['market', 'Market recall questions']], 'cues') + '<button class="btn" id="gs">Start</button></div><div id="gy"></div>';
  $('#gs').onclick = function () { var d = $('#gd').value; var load = d === 'cues' ? Promise.resolve(CH.map(function (c, i) { return {q: (c.cue || c.title), a: (c.big || '') + ' (' + c.title + ')', i: i}; })) : d === 'terms' ? gloss().then(function (G) { return G.map(function (g) { return {q: g.t, a: g.d}; }); }) : Promise.all(MK.map(function (m) { return mdata(m.slug).then(function (r) { var out = []; (((r[1].C || {}).recall) || []).concat(((r[0].story || {}).quiz) || []).forEach(function (x) { out.push({q: m.name + ': ' + (Array.isArray(x) ? x[0] : x.q), a: Array.isArray(x) ? x[1] : x.a}); }); return out; }, function () { return []; }); })).then(function (a) { return [].concat.apply([], a); });
    load.then(function (cards) { var q = shuffle(cards).slice(0, 30), got = 0, seen = 0; var nx = function () { if (!q.length) { $('#gy').innerHTML = '<div class="note teal">Session complete: ' + got + ' remembered first time out of ' + seen + ' reviews.</div>'; return; } var c = q[0]; $('#gy').innerHTML = '<div class="flash" id="fc"><div class="q">' + clean(c.q) + '</div><div class="a hide">' + clean(c.a) + '</div></div><div class="ctl"><button class="btn" id="g1">I knew it</button><button class="btn ghost" id="g0">Not yet</button><span class="small mute">' + q.length + ' cards left</span></div>'; $('#fc').onclick = function () { $('#fc .a').classList.toggle('hide'); }; $('#g1').onclick = function () { seen++; if (!c.miss) got++; q.shift(); nx(); }; $('#g0').onclick = function () { seen++; c.miss = 1; q.shift(); q.splice(Math.min(3, q.length), 0, c); nx(); }; }; nx(); }); };
};

/* Chapters and audio */
function tm(s) { s = Math.round(s); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (x < 10 ? '0' : '') + x; }
V.audio = function () {
  var groups = {}; EP.forEach(function (e) { (groups[e.group || ''] = groups[e.group || ''] || []).push(e); });
  main.innerHTML = '<h2>Chapters and audio</h2>' + (C.audioNote ? '<div class="note upd">' + C.audioNote + '</div>' : '') + '<p>' + EP.length + ' episodes. Press a chapter marker to jump to it. Each chapter has its own primer and slides as PDFs.</p>' + Object.keys(groups).map(function (g) { return '<h3>' + esc(g) + '</h3>' + groups[g].map(function (e) { return '<details class="sec"><summary>Episode ' + e.n + ': ' + esc(e.vol + ', ' + e.name) + ' <span class="mute small">(' + tm(e.dur) + ')</span></summary><div>' + staleNote(e.name, 'episode was recorded') + '<audio controls preload="none" src="' + esc(e.src) + '" data-ep="' + e.n + '"></audio><ol>' + (e.ch || []).map(function (c, k) { var docs = (window.CH_DOCS || {})[e.n + '-' + k] || null; return '<li><a href="#audio" data-s="' + c.s + '" data-ep="' + e.n + '">' + esc(tm(c.s)) + ' ' + esc(c.t) + '</a>' + (docs ? ' · ' + link(docs[0], 'primer (PDF)', 'small') + ' · ' + link(docs[1], 'slides (PDF)', 'small') : '') + '</li>'; }).join('') + '</ol></div></details>'; }).join(''); }).join('') +
    (SUP ? '<h3>Country markets supplement</h3><div class="card">' + (SUP.pdf ? link(SUP.pdf, 'Supplement (PDF)') : '') + (SUP.pptx && /\.pdf/.test(SUP.pptx) ? link(SUP.pptx, 'Supplement slides (PDF)', 'btn ghost') : '') + '<p class="small">' + [SUP.pages ? SUP.pages + ' pages' : '', SUP.slides ? SUP.slides + ' slides' : '', SUP.dur ? tm(SUP.dur) + ' of audio' : ''].filter(Boolean).join(' · ') + '</p>' + (SUP.audio || []).map(function (a) { return '<audio controls preload="none" src="' + esc(a.url) + '"></audio>' + (a.label ? '<div class="small">' + esc(a.label) + '</div>' + staleNote(a.label, 'part was recorded') : ''); }).join('') + R(omit(SUP, ['pdf', 'pptx', 'audio', 'pages', 'slides', 'dur']), '', 2) + '</div>' : '') +
    (C.extraDocs || '') + '<h3>Films</h3><p>Country story films and a film for every chapter play in the Full Depth Dashboard. ' + link(FULL + '#films', 'Open the films', 'btn ghost') + '</p>' + (C.filmNote ? '<div class="note upd">' + C.filmNote + '</div>' : '');
  $$('a[data-s]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); var au = $('audio[data-ep="' + a.dataset.ep + '"]'); au.currentTime = +a.dataset.s; au.play().catch(function () {}); }; });
};

/* How to use */
V.how = function () {
  main.innerHTML = howNote() + '<h2>How to use</h2><div class="grid">' + [['Overview', 'Start with the country map. Colour it by any measure and press a tile.'], ['Deep dives', 'Every field in a market\'s Full Depth files, drawn as charts, gauges, flowcharts and timelines. Region history joins all markets on one timeline.'], ['Jargon trainer', 'Pick-the-meaning, matching and flip-card drills on the glossary.'], ['Flowcharts', 'Cause-and-effect maps for each market and for the cross-market chapters.'], ['Charts', 'Rank markets on any measure, overlay policy rates, and plot any series.'], ['Remember', 'Picture, idea and cue for each market and each chapter.'], ['Memory lab', 'A learning path with a Checkpoint per volume, picture cards, flashcards and quizzes.'], ['Chapter atlas', 'All chapters with their deep dives, formulas, worked examples and PDFs.'], ['Labs', 'Slider calculators with charts.'], ['Glossary A–Z', 'Every term, searchable.'], ['Memory gym', 'Spaced practice for this visit.'], ['Chapters and audio', 'Episodes with chapter markers, chapter PDFs and the films.'], ['Search', 'One box across chapters, terms and markets.']].map(function (x) { return '<div class="card"><h4>' + x[0] + '</h4><p class="small">' + x[1] + '</p></div>'; }).join('') + '</div><div class="note teal">Labels: <span class="tag">Observed</span> data come from the sources named beside them; <span class="tag ill">Illustrative</span> numbers are teaching examples. Nothing is stored in your browser.</div>';
};

/* Search */
V.search = function (p) {
  main.innerHTML = '<h2>Search</h2><div class="ctl"><input type="search" id="sq" placeholder="Search chapters, terms and markets" value="' + esc(p[0] || '') + '"></div><div id="sr"></div>';
  Promise.all([getJSON(BASE + 'desk/search.json').catch(function () { return []; }), gloss().catch(function () { return []; })]).then(function (r) { var S = r[0], G = r[1];
    var go = function () { var q = $('#sq').value.trim().toLowerCase(); if (q.length < 2) { $('#sr').innerHTML = '<p class="small mute">Type at least two letters.</p>'; return; } var out = [];
      MK.forEach(function (m) { if ((m.name + ' ' + (m.headline || '')).toLowerCase().indexOf(q) >= 0) out.push('<div class="res"><span class="tag">Market</span><a href="#deep/' + m.slug + '">' + esc(m.name) + '</a></div>'); });
      CH.forEach(function (c, i) { if ((c.title + ' ' + (c.big || '') + ' ' + (c.cue || '')).toLowerCase().indexOf(q) >= 0) out.push('<div class="res"><span class="tag">Chapter</span><a href="#atlas/' + i + '">' + esc(c.title) + '</a> <span class="small mute">' + clean(c.big || '') + '</span></div>'); });
      (Array.isArray(S) ? S : []).forEach(function (s) { if (String(s.s || '').toLowerCase().indexOf(q) >= 0 && CH[s.i]) { var k = String(s.s).toLowerCase().indexOf(q); out.push('<div class="res"><span class="tag ill">Text</span><a href="#atlas/' + s.i + '">' + esc(CH[s.i].title) + '</a> <span class="small">…' + clean(String(s.s).slice(Math.max(0, k - 60), k + 100)) + '…</span></div>'); } });
      G.forEach(function (g) { if ((g.t + ' ' + g.d).toLowerCase().indexOf(q) >= 0) out.push('<div class="res"><span class="tag">Term</span><a href="#glossary/' + encodeURIComponent(g.t) + '">' + esc(g.t) + '</a> <span class="small">' + clean(g.d) + '</span></div>'); });
      $('#sr').innerHTML = '<p class="small">' + out.length + ' results' + (out.length > 200 ? ', showing the first 200' : '') + '.</p>' + out.slice(0, 200).join(''); };
    $('#sq').oninput = go; go(); });
};

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', shell); else shell();
})();
