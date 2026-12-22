/* Country deep dives for The Banking Story (Bank Balance Sheet Module, Volume 11).
   One page per banking system, laid out like the Trader's Bible macro desk country pages.
   Data: ../data/summary.json (31 systems, 145 banks, medians) and the per-system story files on GitHub Pages.
   No web storage. */
(function () {
  'use strict';
  var CDATA = 'https://sankhaghosh82.github.io/aol-media/bank-balance-sheet-module/bbsdata/c/';
  var SUMMARY = ['../data/summary.json', 'https://sankhaghosh82.github.io/aol-assets/bank-balance-sheet-module/data/summary.006e668a0b.json'];
  var WORLD = ['../vendor/countries-50m.json', 'https://sankhaghosh82.github.io/aol-assets/bank-balance-sheet-module/vendor/countries-50m.239ced89da.json'];
  var S = null, WORLDJ = null, CACHE = {}, CUR = null, SRC = {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var view = $('#cview'), pick = $('#cpick'), sub = $('#subtabs');

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function cite(s) {
    return esc(s).replace(/\[(\d+(?:\s*[,–-]\s*\d+)*)\]/g, function (m, g) {
      var parts = g.split(/\s*,\s*/).map(function (n) {
        var k = parseInt(n, 10), src = SRC[k];
        return src ? '<a href="' + esc(src.url) + '" target="_blank" rel="noopener" title="' + esc(src.t || src.url) + '">' + n + '</a>' : n;
      });
      return '<sup class="cd-ref">[' + parts.join(', ') + ']</sup>';
    });
  }
  function P(s) { if (!s) return ''; return String(s).split(/\n\s*\n/).map(function (p) { return '<p>' + cite(p.trim()) + '</p>'; }).join(''); }
  function has(x) { return x != null && x !== '' && !(Array.isArray(x) && !x.length); }
  function card(title, body, cls) { if (!body) return ''; return '<section class="bd-card ' + (cls || '') + '">' + (title ? '<h3 class="cd-ct">' + esc(title) + '</h3>' : '') + body + '</section>'; }
  function how(t) { return t ? '<p class="cd-how"><b>How to read this:</b> ' + esc(t) + '</p>' : ''; }
  function rem(t) { return t ? '<div class="cd-rem"><span>Remember</span>' + cite(t) + '</div>' : ''; }
  function list(a, tag) { if (!has(a)) return ''; tag = tag || 'ul'; return '<' + tag + ' class="cd-list">' + a.map(function (x) { return '<li>' + cite(x) + '</li>'; }).join('') + '</' + tag + '>'; }
  function det(sum, body, open) { return '<details class="cd-det"' + (open ? ' open' : '') + '><summary>' + sum + '</summary><div>' + body + '</div></details>'; }
  function kv(rows) { return '<dl class="cd-kv">' + rows.filter(function (r) { return has(r[1]); }).map(function (r) { return '<dt>' + esc(r[0]) + '</dt><dd>' + cite(r[1]) + '</dd>'; }).join('') + '</dl>'; }
  function table(head, rows) { if (!rows.length) return ''; return '<div class="bd-tblwrap"><table class="bd-tbl"><thead><tr>' + head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + (c == null ? '–' : c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'; }
  function fmt(v, d) { if (v == null || isNaN(v)) return '–'; d = d == null ? 1 : d; return Number(v).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function lvl(s) { s = String(s || '').toLowerCase(); if (/high|weak|elevated|severe|rising|tight/.test(s)) return 'bad'; if (/strong|low|ample|good|improv|easing/.test(s)) return 'good'; return 'gold'; }
  function chip(t, c) { return '<span class="bd-chipx ' + (c || lvl(t)) + '">' + esc(t) + '</span>'; }
  function getJSON(urls) {
    var i = 0;
    return new Promise(function (res, rej) {
      (function next() {
        if (i >= urls.length) return rej(new Error('load failed'));
        fetch(urls[i++]).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(res).catch(next);
      })();
    });
  }

  /* ---------- metrics ---------- */
  var MET = [
    ['nim_pct', 'Net interest margin', '%', 2, 'Median of the profiled banks', 1],
    ['roe_pct', 'Return on equity', '%', 1, 'Median, latest reported', 1],
    ['cost_income_pct', 'Cost to income', '%', 1, 'Lower is more efficient', -1],
    ['nii_growth_pct', 'Net interest income growth', '%', 1, 'Year on year', 1],
    ['cet1_pct', 'CET1 ratio', '%', 1, 'Common equity tier 1 to risk-weighted assets', 1],
    ['leverage_ratio_pct', 'Leverage ratio', '%', 1, 'Tier 1 to exposure measure', 1],
    ['lcr_pct', 'Liquidity coverage ratio', '%', 0, 'HQLA to 30-day stressed outflows', 1],
    ['nsfr_pct', 'Net stable funding ratio', '%', 0, 'Available to required stable funding', 1],
    ['ldr_pct', 'Loan to deposit ratio', '%', 0, 'Loans as a share of deposits', 0],
    ['casa_or_nib_pct', 'Current and savings deposits', '%', 0, 'CASA or non-interest-bearing share of deposits', 1],
    ['securities_pct_assets', 'Securities', '% of assets', 1, 'Investment securities to total assets', 0],
    ['hedge_pct_assets', 'Structural hedge', '% of assets', 1, 'Hedge notional to total assets', 0],
    ['structural_hedge_duration_yrs', 'Hedge duration', 'years', 1, 'Duration of the structural hedge', 0],
    ['npl_pct', 'Non-performing loans', '% of loans', 2, 'Lower is better', -1],
    ['cost_of_risk_bp', 'Cost of risk', 'bp', 0, 'Loan-loss charge to loans', -1],
    ['rwa_density_pct', 'RWA density', '%', 1, 'Risk-weighted to total assets', 0],
    ['pb_implied', 'Price to book', 'x', 2, 'Market value to book equity', 1],
    ['pe', 'Price to earnings', 'x', 1, 'Market value to earnings', 0],
    ['total_assets_usd_bn', 'Bank size', 'US$ bn', 0, 'Median total assets', 0]
  ];
  function unitStr(u, v, d) { if (v == null || isNaN(v)) return '–'; if (u === '%' || u.charAt(0) === '%') return fmt(v, d) + '<small>' + (u === '%' ? '%' : ' ' + u) + '</small>'; if (u === 'x') return fmt(v, d) + '<small>x</small>'; if (u === 'US$ bn') return 'US$' + fmt(v, 0) + '<small>bn</small>'; return fmt(v, d) + '<small> ' + u + '</small>'; }
  /* ranked bars against every system: highest on the left, gold = this system, dashed = median */
  function rankBar(key, cc, d) {
    var rows = S.countries.filter(function (c) { return c.med && c.med[key] != null; }).map(function (c) { return { cc: c.cc, v: c.med[key] }; });
    if (rows.length < 3) return '';
    rows.sort(function (a, b) { return b.v - a.v; });
    var me = rows.findIndex(function (r) { return r.cc === cc; });
    var vals = rows.map(function (r) { return r.v; }), max = Math.max.apply(null, vals), min = Math.min(0, Math.min.apply(null, vals));
    var sorted = vals.slice().sort(function (a, b) { return a - b; }), med = sorted[Math.floor(sorted.length / 2)];
    var W = 200, H = 34, bw = W / rows.length, span = (max - min) || 1, y0 = H - ((0 - min) / span) * H;
    var bars = rows.map(function (r, i) {
      var h = Math.abs(r.v) / span * H, y = r.v >= 0 ? y0 - h : y0;
      return '<rect x="' + (i * bw + 0.3).toFixed(2) + '" y="' + y.toFixed(2) + '" width="' + Math.max(bw - 0.6, 0.5).toFixed(2) + '" height="' + Math.max(h, 0.6).toFixed(2) + '" fill="' + (r.cc === cc ? 'var(--gold)' : 'color-mix(in srgb, var(--muted) 35%, transparent)') + '"><title>' + esc(nameOf(r.cc)) + ': ' + fmt(r.v, d) + '</title></rect>';
    }).join('');
    var my = y0 - (med - 0) / span * H;
    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="Ranking of all systems">' + bars + '<line x1="0" x2="' + W + '" y1="' + my.toFixed(2) + '" y2="' + my.toFixed(2) + '" stroke="var(--text)" stroke-dasharray="3 2" stroke-width=".7" vector-effect="non-scaling-stroke"/></svg>';
    var pinLeft = me < 0 ? '' : '<span class="vr-pin" style="left:' + ((me + 0.5) / rows.length * 100).toFixed(1) + '%"></span>';
    return '<div class="vr"><div class="vr-cap">Ranked against ' + rows.length + ' systems</div><div class="vr-p">' + svg + pinLeft + '</div><div class="vr-x"><span>High ' + fmt(max, d) + '</span><span>Median ' + fmt(med, d) + '</span><span>Low ' + fmt(Math.min.apply(null, vals), d) + '</span></div><div class="vr-n"><b>' + (me < 0 ? 'No reading' : 'Rank ' + (me + 1) + ' of ' + rows.length) + '</b><span>gold = this system · dashed = median · highest on the left</span></div></div>';
  }
  function vitals(c, keys) {
    var m = c.med || {}, reg = (S.med.region || {})[c.region] || {}, glob = S.med.glob || {};
    return '<div class="gl-vitals">' + MET.filter(function (x) { return !keys || keys.indexOf(x[0]) >= 0; }).map(function (x) {
      var v = m[x[0]];
      return '<div class="gl-v"><span class="gl-vl">' + esc(x[1]) + '</span><b>' + unitStr(x[2], v, x[3]) + '</b><span class="tiny muted">' + esc(x[4]) + '</span>' +
        '<span class="tiny muted">Region ' + fmt(reg[x[0]], x[3]) + ' · Global ' + fmt(glob[x[0]], x[3]) + '</span>' + (v == null ? '<p class="tiny muted">No reading for this system in the comparison set.</p>' : rankBar(x[0], c.cc, x[3])) + '</div>';
    }).join('') + '</div>';
  }
  function nameOf(cc) { var c = S.countries.find(function (x) { return x.cc === cc; }); return c ? c.name : cc; }

  /* ---------- charts ---------- */
  function lineChart(series, opt) {
    opt = opt || {};
    var W = 640, H = opt.h || 220, L = 44, R = 12, T = 14, B = 28;
    var all = []; series.forEach(function (s) { s.pts.forEach(function (p) { all.push(p); }); });
    if (all.length < 2) return '';
    var xs = all.map(function (p) { return p[0]; }), ys = all.map(function (p) { return p[1]; });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min(0, Math.min.apply(null, ys)), y1 = Math.max.apply(null, ys);
    if (y1 === y0) y1 = y0 + 1; var pad = (y1 - y0) * 0.08; y1 += pad; if (y0 < 0) y0 -= pad;
    var sx = function (v) { return L + (v - x0) / ((x1 - x0) || 1) * (W - L - R); }, sy = function (v) { return T + (1 - (v - y0) / (y1 - y0)) * (H - T - B); };
    var ticks = d3.ticks(y0, y1, 5), g = '';
    ticks.forEach(function (t) { g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + sy(t) + '" y2="' + sy(t) + '" stroke="var(--rule)" stroke-width="1"' + (t === 0 ? '' : ' stroke-dasharray="2 3"') + '/><text x="' + (L - 6) + '" y="' + (sy(t) + 4) + '" text-anchor="end" class="cd-ax">' + fmt(t, Math.abs(t) < 10 && t % 1 ? 1 : 0) + '</text>'; });
    var xt = opt.xticks || d3.ticks(x0, x1, 6);
    xt.forEach(function (t) { g += '<text x="' + sx(t) + '" y="' + (H - 8) + '" text-anchor="middle" class="cd-ax">' + (opt.xfmt ? opt.xfmt(t) : t) + '</text>'; });
    var cols = ['var(--gold)', 'var(--teal)', 'var(--bad)', 'var(--good)', 'var(--muted)'];
    var lines = series.map(function (s, i) {
      var d = s.pts.map(function (p, j) { return (j ? 'L' : 'M') + sx(p[0]).toFixed(1) + ',' + sy(p[1]).toFixed(1); }).join('');
      var dots = s.pts.length < 16 ? s.pts.map(function (p) { return '<circle cx="' + sx(p[0]).toFixed(1) + '" cy="' + sy(p[1]).toFixed(1) + '" r="3" fill="' + cols[i % 5] + '"><title>' + esc(s.name) + ' ' + (opt.xfmt ? opt.xfmt(p[0]) : p[0]) + ': ' + fmt(p[1], 1) + '</title></circle>'; }).join('') : '';
      return '<path d="' + d + '" fill="none" stroke="' + cols[i % 5] + '" stroke-width="2"/>' + dots;
    }).join('');
    var leg = series.length > 1 ? '<div class="cd-leg">' + series.map(function (s, i) { return '<span><i style="background:' + cols[i % 5] + '"></i>' + esc(s.name) + '</span>'; }).join('') + '</div>' : '';
    return '<svg class="cd-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(opt.label || 'Chart') + '">' + g + lines + '</svg>' + leg;
  }
  function hbars(rows, opt) {
    opt = opt || {};
    rows = rows.filter(function (r) { return r.v != null && !isNaN(r.v); });
    if (!rows.length) return '';
    var max = Math.max.apply(null, rows.map(function (r) { return Math.abs(r.v); }).concat(opt.refs ? opt.refs.map(function (x) { return Math.abs(x.v || 0); }) : []));
    max = max || 1;
    var refs = (opt.refs || []).filter(function (x) { return x.v != null; });
    return '<div class="cd-hb">' + rows.map(function (r) {
      var w = Math.abs(r.v) / max * 100;
      return '<div class="cd-hbr"><span class="cd-hbl">' + esc(r.k) + '</span><span class="cd-hbt"><i style="width:' + w.toFixed(1) + '%;' + (r.c ? 'background:' + r.c : '') + '"></i>' + refs.map(function (x) { return '<em style="left:' + (Math.abs(x.v) / max * 100).toFixed(1) + '%" title="' + esc(x.k) + ' ' + fmt(x.v, opt.d) + '"></em>'; }).join('') + '</span><b>' + fmt(r.v, opt.d) + (opt.u || '') + '</b></div>';
    }).join('') + (refs.length ? '<p class="tiny muted">Dashed markers: ' + refs.map(function (x) { return esc(x.k) + ' ' + fmt(x.v, opt.d) + (opt.u || ''); }).join(' · ') + '</p>' : '') + '</div>';
  }
  var BCOL = { cash: '#5b8fa8', govt: '#8aa05a', corp: '#a87a12', priv: '#c9894b', hh: '#b3654b', mort: '#9a5a7a', sec: '#6b7fb0', interbank: '#4f9d8f', rrepo: '#7a8f9a', other: '#b8ad99', fx: '#57749c', trading: '#8c6bb0', cons: '#c06b6b', foreign: '#4b7c9a' };
  function bcol(k, i) { return BCOL[k] || ['#a87a12', '#5b8fa8', '#8aa05a', '#b3654b', '#6b7fb0', '#4f9d8f', '#9a5a7a', '#c9894b', '#7a8f9a', '#b8ad99'][i % 10]; }
  function stack(items, title) {
    if (!has(items)) return '';
    var g = {}, order = [];
    items.forEach(function (x) { var k = x.bucket || x.label; if (!g[k]) { g[k] = { k: k, lab: x.bucket_label || x.label, s: 0 }; order.push(k); } g[k].s += x.share || 0; });
    var tot = order.reduce(function (a, k) { return a + g[k].s; }, 0) || 100;
    var segs = order.map(function (k, i) { var w = g[k].s / tot * 100; return '<span style="width:' + w.toFixed(2) + '%;background:' + bcol(k, i) + '" title="' + esc(g[k].lab) + ': ' + fmt(g[k].s, 1) + '%">' + (w > 9 ? fmt(g[k].s, 0) + '%' : '') + '</span>'; }).join('');
    var leg = '<div class="cd-leg">' + order.map(function (k, i) { return '<span><i style="background:' + bcol(k, i) + '"></i>' + esc(g[k].lab) + ' ' + fmt(g[k].s, 1) + '%</span>'; }).join('') + '</div>';
    return (title ? '<p class="cd-sth">' + esc(title) + '</p>' : '') + '<div class="cd-stack">' + segs + '</div>' + leg;
  }

  /* ---------- locator map ---------- */
  function locMap(c) {
    var el = $('#cd-loc'); if (!el || !WORLDJ || !window.topojson) return;
    var fc = topojson.feature(WORLDJ, WORLDJ.objects.countries);
    var names = (c.mapnames || [c.name]).map(function (n) { return n.toLowerCase(); });
    var mine = fc.features.filter(function (f) { return names.indexOf(String(f.properties.name).toLowerCase()) >= 0; });
    var W = 420, H = 300, proj = d3.geoNaturalEarth1();
    var focus = mine.length ? { type: 'FeatureCollection', features: mine } : null;
    if (focus) {
      var b = d3.geoBounds(focus), cx = (b[0][0] + b[1][0]) / 2, cy = (b[0][1] + b[1][1]) / 2;
      if (b[1][0] < b[0][0]) cx = 0;
      var w = Math.max(b[1][0] - b[0][0], 14), h = Math.max(b[1][1] - b[0][1], 10);
      var box = { type: 'Polygon', coordinates: [[[cx - w * 1.6, cy - h * 1.6], [cx + w * 1.6, cy - h * 1.6], [cx + w * 1.6, cy + h * 1.6], [cx - w * 1.6, cy + h * 1.6], [cx - w * 1.6, cy - h * 1.6]]] };
      if (c.cc === 'us') box = { type: 'Polygon', coordinates: [[[-130, 20], [-60, 20], [-60, 55], [-130, 55], [-130, 20]]] };
      proj.fitExtent([[8, 8], [W - 8, H - 8]], box);
    } else if (c.marker) { proj.center([c.marker[0], c.marker[1]]).scale(900).translate([W / 2, H / 2]); }
    var path = d3.geoPath(proj);
    var ps = fc.features.map(function (f) { var me = mine.indexOf(f) >= 0; return '<path d="' + (path(f) || '') + '" fill="' + (me ? 'var(--gold)' : 'color-mix(in srgb, var(--muted) 18%, var(--surface))') + '" stroke="var(--surface)" stroke-width=".6"><title>' + esc(f.properties.name) + '</title></path>'; }).join('');
    var mk = '';
    if (c.marker && proj(c.marker)) { var p = proj(c.marker); mk = '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="7" fill="var(--gold)" stroke="#fff" stroke-width="2"/>'; }
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Locator map of ' + esc(c.name) + '">' + ps + mk + '</svg>';
  }

  /* ---------- sections ---------- */
  var SECS = [
    ['glance', 'At a glance'], ['overview', 'Overview'], ['macro', 'Economy and policy'], ['structure', 'System structure'],
    ['bs', 'Balance-sheet mix'], ['banks', 'The banks'], ['profit', 'Profitability'], ['capital', 'Capital'],
    ['fund', 'Funding and liquidity'], ['rates', 'Rates, IRRBB and hedging'], ['fx', 'FX and capital'], ['credit', 'Asset quality'],
    ['systemic', 'Systemic risk'], ['diff', 'What makes it different'], ['nexus', 'State and bank nexus'], ['gov', 'Regulation and resolution'],
    ['history', 'History'], ['crises', 'Crises, then and now'], ['stories', 'Case stories'], ['money', 'Money and payments'],
    ['debates', 'Debates and research'], ['structurer', 'Structurer’s view'], ['memory', 'Memory gym'], ['peers', 'Compare with peers'], ['sources', 'Sources']
  ];

  function hero(c, D) {
    var h2 = D.h2 || {}, st = D.story || {}, br = h2.brief || {};
    var banks = S.banks.filter(function (b) { return b.cc === c.cc; });
    var gs = banks.filter(function (b) { return b.gsib; }).length;
    var tot = banks.reduce(function (a, b) { return a + ((b.m || {}).total_assets_usd_bn || 0); }, 0);
    var liq = c.liq || {};
    return '<section class="gl-hero"><div class="gl-id"><p class="eyebrow">' + esc(c.region) + ' · ' + c.n + ' profiled banks</p><h2>' + esc(c.name) + '</h2><p class="gl-one">' + cite(br.headline || c.headline || st.headline || '') + '</p>' +
      '<div class="gl-chips">' +
      '<div><span>Regime</span>' + chip(c.regime || st.one_word_regime || '–', 'gold') + '</div>' +
      '<div><span>Profiled banks</span><b>' + c.n + (gs ? ' · ' + gs + ' G-SIB' + (gs > 1 ? 's' : '') : '') + '</b></div>' +
      '<div><span>Assets of profiled banks</span><b>US$' + fmt(tot / 1000, 2) + ' tn</b></div>' +
      '<div><span>Median CET1</span><b>' + fmt((c.med || {}).cet1_pct, 1) + '%</b></div>' +
      '<div><span>Median NIM</span><b>' + fmt((c.med || {}).nim_pct, 2) + '%</b></div>' +
      '<div><span>Liquidity reading</span>' + chip(liq.reading || '–', /tight/i.test(liq.reading) ? 'bad' : /ample|loose/i.test(liq.reading) ? 'good' : 'gold') + '</div>' +
      '</div></div><div class="gl-loc" id="cd-loc"></div></section>';
  }
  function goDeeper(cc) {
    var L = [['overview', 'Overview', 'The briefing, themes and ten things to know'], ['bs', 'Balance-sheet mix', 'What the system and each bank holds and owes'], ['banks', 'The banks', 'Every profiled bank against the medians'], ['rates', 'Rates and hedging', 'The rates cycle, IRRBB and structural hedges'], ['crises', 'Crises', 'Then versus now, with the scars they left'], ['memory', 'Memory gym', 'Flip cards, mnemonic and common errors']];
    return '<h3 class="bd-h">Go deeper</h3><div class="gl-go">' + L.map(function (l) { return '<a class="bd-card cd-go" href="#' + cc + '/' + l[0] + '"><b>' + esc(l[1]) + '</b><span class="tiny muted">' + esc(l[2]) + '</span></a>'; }).join('') + '</div>';
  }

  var R = {};
  R.glance = function (c, D) {
    var h2 = D.h2 || {}, br = h2.brief || {}, big = h2.big || {};
    var sc = (br.scorecard || []).map(function (x) { return '<div class="cd-sc"><span class="tiny muted">' + esc(x.dimension) + '</span>' + chip(x.rating) + '<p>' + cite(x.one_line) + '</p></div>'; }).join('');
    var ff = (big.five_facts || []).map(function (f, i) { return '<li><b>' + cite(f.fact) + '</b><span>' + cite(f.why_it_matters) + '</span></li>'; }).join('');
    return hero(c, D) + '<h3 class="bd-h">Scorecard against all 31 systems</h3>' + vitals(c, ['nim_pct', 'roe_pct', 'cost_income_pct', 'cet1_pct', 'leverage_ratio_pct', 'lcr_pct', 'nsfr_pct', 'ldr_pct', 'npl_pct', 'pb_implied']) +
      '<p class="src">Source: system medians of the banks profiled in the Banking Story, third quarter of 2026, against the medians of all 31 systems. Region and global are medians across banks.</p>' +
      '<div class="bd-2">' + card('Strengths, vulnerabilities and the swing factor', sc ? '<div class="cd-scg">' + sc + '</div>' : '') + card('Five facts that explain the system', ff ? '<ol class="cd-ff">' + ff + '</ol>' : '') + '</div>' +
      (big.the_one_chart ? card('The one chart: ' + (big.the_one_chart.title || ''), P(big.the_one_chart.description) + npl(D)) : '') +
      goDeeper(c.cc);
  };
  function npl(D) {
    var s = ((D.h2 || {}).npa || {}).series || [];
    var pts = s.map(function (x) { return [+x.year, +(x.gross_npl_pct != null ? x.gross_npl_pct : x.value)]; }).filter(function (p) { return !isNaN(p[0]) && !isNaN(p[1]); });
    return pts.length > 1 ? lineChart([{ name: 'Gross NPL ratio, % of loans', pts: pts }], { label: 'Gross non-performing loan ratio', xfmt: function (t) { return String(t); }, xticks: pts.length < 10 ? pts.map(function (p) { return p[0]; }) : null }) + how('Gross non-performing loans as a share of all loans, by year. Peaks mark the credit busts described on the Asset quality tab.') : '';
  }
  R.overview = function (c, D) {
    var br = (D.h2 || {}).brief || {}, hist = D.hist || {};
    var th = (br.key_themes || []).map(function (t) { return det(esc(t.theme), kv([['What is going on', t.what_is_going_on], ['Why it matters', t.why_it_matters], ['The debate', t.the_debate]])); }).join('');
    var snap = (hist.snapshot || []).map(function (s) { return '<div class="cd-snap"><span class="tiny muted">' + esc(s.label) + '</span><b>' + cite(s.value) + '</b></div>'; }).join('');
    return card('The briefing', '<p class="cd-lead">' + cite(br.headline) + '</p>' + P(br.big_picture)) +
      (snap ? card('Snapshot', '<div class="cd-snaps">' + snap + '</div>') : '') +
      '<div class="bd-2">' + card('Key themes', th) + card('Ten things to know', list(br.ten_things, 'ol')) + '</div>' +
      '<div class="bd-2">' + card('How it compares', P(br.how_it_compares) + P(((D.h2 || {}).big || {}).compared_with_peers)) + card('Watchlist for 2027', list(br.watchlist)) + '</div>';
  };
  R.macro = function (c, D) {
    var m = (D.h2 || {}).macro || {};
    var snap = table(['Indicator', 'Reading', 'Why it matters for banks'], (m.economy_snapshot || []).map(function (x) { return [esc(x.indicator), cite(x.value), cite(x.why_it_matters_for_banks)]; }));
    var imp = (m.imperatives || []).map(function (x) { return det(esc(x.imperative), kv([['What it is', x.what_is_it || x.what_it_is], ['Policy response', x.policy_response], ['How it reaches banks', x.how_it_reaches_banks], ['Winners and losers', x.winners_and_losers]])); }).join('');
    var forces = (m.forces_now || []).map(function (x) { return '<div class="cd-chain"><b>' + esc(x.force) + '</b><span>' + cite(x.explanation) + '</span><span class="cd-arrow">→ ' + cite(x.channel) + '</span><span class="cd-dir">' + cite(x.direction) + '</span></div>'; }).join('');
    var scen = (m.scenarios || []).map(function (x) { var p = parseFloat(x.probability) || 0; return '<div class="cd-scen"><div class="cd-scenh"><b>' + esc(x.scenario) + '</b><span>' + esc(x.probability) + '</span></div><div class="cd-pbar"><i style="width:' + Math.min(p, 100) + '%"></i></div><p>' + cite(x.what_happens_to_banks) + '</p></div>'; }).join('');
    return card('The economy the banks live in', P(m.overview) + rem(m.remember)) + card('Economy snapshot', snap) +
      card('Forces at work now', forces ? '<div class="cd-chains">' + forces + '</div>' + how('Each row is a cause-and-effect chain: the force, how it works, the channel into bank balance sheets and the direction of the effect.') : '') +
      '<div class="bd-2">' + card('Policy imperatives', imp) + card('The policy agenda', P(m.policy_agenda)) + '</div>' +
      '<div class="bd-2">' + card('Scenarios', scen ? scen + how('Bars show the stated probability of each scenario.') : '') + card('What to watch', list(m.what_to_watch)) + '</div>';
  };
  R.structure = function (c, D) {
    var h = D.hist || {}, sg = (D.h2 || {}).segments || {}, gv = (D.h2 || {}).gov || {};
    var lines = (sg.lines || []).map(function (x) { return det(esc(x.line), kv([['What it is', x.what_it_is], ['Size and profit pool', x.size_and_profit_pool], ['Leaders', x.leaders], ['Economics', x.economics], ['Risks', x.risks], ['Trends', x.trends]])); }).join('');
    return '<div class="bd-2">' + card('Structure of the system', P(h.structure)) + card('How banks make money', P(h.how_banks_make_money)) + '</div>' +
      card('Business lines', P(sg.overview) + lines + rem(sg.remember)) +
      '<div class="bd-2">' + card('Ownership', P(gv.ownership)) + card('Consolidation', P(gv.consolidation)) + '</div>' +
      card('Foreign and non-bank competition', P(sg.foreign_and_nonbank_competition));
  };
  R.bs = function (c, D) {
    var mx = (D.h2 || {}).mix || {}, out = '';
    (mx.systems || []).forEach(function (s) {
      out += card('The system: ' + (s.system || c.name), '<p class="tiny muted">Total ' + fmt(s.total, 0) + ' ' + esc(s.unit || '') + ((s.unit || '').indexOf(s.currency || '#') < 0 ? ' ' + esc(s.currency || '') : '') + (s.total_usd_bn ? ' (about US$' + fmt(s.total_usd_bn, 0) + ' bn)' : '') + ', ' + esc(s.date || '') + ' · ' + (s.url ? '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.source || 'source') + '</a>' : esc(s.source || '')) + '</p>' +
        stack(s.assets, 'Assets: what the banks own') + stack(s.liabilities, 'Liabilities and equity: how they fund it') + list(s.notes) +
        how('Each bar is 100% of the balance sheet. Segments are grouped into the categories used throughout the module: cash and reserves, government, corporate and household lending, securities and other.'));
    });
    var bk = mx.banks || {}, ids = Object.keys(bk);
    if (ids.length) {
      out += '<h3 class="bd-h">Bank by bank</h3><div class="bd-2">' + ids.map(function (id) {
        var b = bk[id];
        return card(b.name + ' · ' + (b.period || ''), '<p class="tiny muted">Total ' + fmt(b.total, 0) + ' ' + esc(b.currency || '') + (b.total_usd_bn ? ' (US$' + fmt(b.total_usd_bn, 0) + ' bn)' : '') + (b.url ? ' · <a href="' + esc(b.url) + '" target="_blank" rel="noopener">filing</a>' : '') + '</p>' + stack(b.assets, 'Assets') + stack(b.liabilities, 'Liabilities and equity') + list(b.notes));
      }).join('') + '</div>';
    }
    return out || card('Balance-sheet mix', '<p class="muted">No balance-sheet breakdown is compiled for this system yet.</p>');
  };
  var BK = [['total_assets_usd_bn', 'Total assets, US$ bn', 0, ''], ['nim_pct', 'Net interest margin', 2, '%'], ['roe_pct', 'Return on equity', 1, '%'], ['cost_income_pct', 'Cost to income', 1, '%'], ['cet1_pct', 'CET1 ratio', 1, '%'], ['lcr_pct', 'LCR', 0, '%'], ['ldr_pct', 'Loan to deposit', 0, '%'], ['npl_pct', 'NPL ratio', 2, '%'], ['pb_implied', 'Price to book', 2, 'x']];
  R.banks = function (c, D) {
    var banks = S.banks.filter(function (b) { return b.cc === c.cc; });
    var reg = (S.med.region || {})[c.region] || {}, glob = S.med.glob || {};
    var rows = banks.map(function (b) { var m = b.m || {}; return ['<a href="../banking-story/index.html#' + c.cc + '"><b>' + esc(b.name) + '</b></a><br><span class="tiny muted">' + esc(b.archetype || '') + (b.gsib ? ' · G-SIB bucket ' + b.gsib : '') + '</span>'].concat(BK.slice(0, 8).map(function (k) { return fmt(m[k[0]], k[2]); })); });
    var tbl = table(['Bank'].concat(BK.slice(0, 8).map(function (k) { return k[1]; })), rows.concat([['<b>System median</b>'].concat(BK.slice(0, 8).map(function (k) { return '<b>' + fmt((c.med || {})[k[0]], k[2]) + '</b>'; }))]));
    var charts = BK.slice(1).map(function (k) {
      return card(k[1], hbars(banks.map(function (b) { return { k: b.name, v: (b.m || {})[k[0]] }; }), { d: k[2], u: k[3], refs: [{ k: 'Region', v: reg[k[0]] }, { k: 'Global', v: glob[k[0]] }] }));
    }).join('');
    var heads = banks.map(function (b) {
      var g = b.gauges || {}, gl = Object.keys(g).map(function (k) { return '<div class="cd-g"><span>' + esc(k.replace(/_/g, ' ')) + '</span>' + chip(g[k].level) + '<p class="tiny">' + cite(g[k].reason) + '</p></div>'; }).join('');
      return det('<b>' + esc(b.name) + '</b> · ' + esc(b.headline || ''), (gl ? '<div class="cd-gg">' + gl + '</div>' : '') + '<p><a href="../banking-story/index.html#' + c.cc + '">Open the full bank card in the Banking Story →</a></p>');
    }).join('');
    return card('The profiled banks', tbl + '<p class="src">Source: bank filings for the third quarter of 2026 as compiled in the Banking Story.</p>') +
      card('Pressure gauges, bank by bank', heads + how('Gauges rate net-interest-income pressure, deposit constraint, liquidity constraint and capital volatility as Low, Medium or High, with the reason taken from each bank’s disclosures.')) +
      '<h3 class="bd-h">Each bank against the medians</h3><div class="bd-2">' + charts + '</div>';
  };
  R.profit = function (c, D) {
    var p = (D.h2 || {}).profit || {}, v = (D.h2 || {}).val || {};
    var hist = table(['Period', 'ROE', 'ROA', 'NIM', 'What drove it'], (p.history || []).map(function (x) { return [esc(x.period), cite(x.roe), cite(x.roa), cite(x.nim), cite(x.what_drove_it)]; }));
    var dec = (p.decomposition || []).map(function (x) { return '<div class="cd-dec"><b>' + esc(x.component) + '</b><span>' + cite(x.level) + '</span><span class="tiny muted">' + cite(x.trend) + '</span><p class="tiny">' + cite(x.explanation) + '</p></div>'; }).join('');
    var dr = (p.drivers || []).map(function (x) { return det(esc(x.driver) + ' <span class="tiny muted">· ' + esc(x.direction || '') + '</span>', kv([['How it works', x.explanation], ['Numbers', x.numbers]])); }).join('');
    var br = table(['Bank', 'ROE', 'NIM', 'Cost to income', 'Notes'], (p.bank_returns || []).map(function (x) { return [esc(x.bank), cite(x.roe), cite(x.nim), cite(x.cost_income), cite(x.notes)]; }));
    return card('Profitability', P(p.overview) + rem(p.remember)) + '<h3 class="bd-h">Medians against all 31 systems</h3>' + vitals(c, ['nim_pct', 'roe_pct', 'cost_income_pct', 'nii_growth_pct', 'cost_of_risk_bp', 'pb_implied', 'pe']) +
      card('Return on equity, decomposed', dec ? '<div class="cd-decs">' + dec + '</div>' + how('Return on equity is built from margin, fees, costs, credit costs and leverage; each tile shows the level and the trend.') : '') +
      card('Profitability through time', hist) + '<div class="bd-2">' + card('Drivers', dr) + card('Bank returns', br) + '</div>' +
      '<div class="bd-2">' + card('Revenue mix', P(p.revenue_mix)) + card('Costs and efficiency', P(p.costs_and_efficiency)) + card('Credit costs', P(p.credit_costs)) + card('Cost of equity and valuation', P(p.cost_of_equity_and_valuation)) + '</div>' +
      card('Valuation', (v.prose ? P(v.prose.market) + P(v.prose.dispersion) : '') + (v.median_pb != null ? '<p><b>Median price to book ' + fmt(v.median_pb, 2) + 'x · median price to earnings ' + fmt(v.median_pe, 1) + 'x</b></p>' : '')) +
      '<div class="bd-2">' + card('Outlook', P(p.outlook)) + card('Compared with elsewhere', P(p.compared_with_elsewhere)) + '</div>';
  };
  function capStack(stk) {
    var rows = (stk || []).map(function (x) { var m = String(x.requirement || '').match(/(\d+(?:\.\d+)?)\s*%/); return { l: x.layer, v: m ? parseFloat(m[1]) : null, r: x.requirement, n: x.notes }; });
    var num = rows.filter(function (r) { return r.v != null && r.v < 20; });
    var bar = '';
    if (num.length >= 2) {
      var tot = num.reduce(function (a, r) { return a + r.v; }, 0);
      bar = '<div class="cd-capbar">' + num.map(function (r, i) { return '<span style="flex:' + r.v + ';background:' + bcol('', i) + '" title="' + esc(r.l) + ': ' + r.v + '%">' + (r.v / tot > 0.1 ? r.v + '%' : '') + '</span>'; }).join('') + '</div><div class="cd-leg">' + num.map(function (r, i) { return '<span><i style="background:' + bcol('', i) + '"></i>' + esc(r.l) + ' ' + r.v + '%</span>'; }).join('') + '</div>' + how('The first percentage stated for each layer, stacked from the minimum up. Read the table for ranges and bank-specific add-ons.');
    }
    return bar + table(['Layer', 'Requirement', 'Notes'], rows.map(function (r) { return [esc(r.l), cite(r.r), cite(r.n)]; }));
  }
  R.capital = function (c, D) {
    var k = (D.h2 || {}).capital || {}, st = D.story || {};
    return card('Capital', P(k.overview) + P(st.capital) + rem(k.remember)) + vitals(c, ['cet1_pct', 'leverage_ratio_pct', 'rwa_density_pct']) +
      card('The capital stack', capStack(k.stack)) + card('The regime', P(k.regime)) +
      card('Bank by bank', table(['Bank', 'CET1', 'Requirement or target', 'Leverage', 'Notes'], (k.bank_capital || []).map(function (x) { return [esc(x.bank), cite(x.cet1_ratio), cite(x.requirement_or_target), cite(x.leverage_ratio), cite(x.notes)]; }))) +
      '<div class="bd-2">' + card('Risk weights', P(k.risk_weights)) + card('Drivers', (k.drivers || []).map(function (x) { return det(esc(x.driver), kv([['How it works', x.explanation], ['Direction', x.direction]])); }).join('')) + '</div>' +
      card('How the rules changed', timeline((k.history || []).map(function (x) { return { y: x.period, t: x.what_changed, d: x.why }; }))) +
      '<div class="bd-2">' + card('Payouts and capital generation', P(k.payouts_and_generation)) + card('Stress tests', P(k.stress_tests)) + '</div>' +
      '<div class="bd-2">' + card('Binding constraints', (k.constraints || []).map(function (x) { return '<p><b>' + esc(x.constraint) + '.</b> ' + cite(x.how_it_binds_here) + '</p>'; }).join('')) + card('Compared with elsewhere', P(k.compared_with_elsewhere)) + '</div>';
  };
  function timeline(ev) { if (!has(ev)) return ''; return '<ol class="cd-tl">' + ev.map(function (e) { return '<li><span class="cd-ty">' + esc(e.y) + '</span><div><b>' + cite(e.t) + '</b>' + (e.d ? '<p class="tiny">' + cite(e.d) + '</p>' : '') + '</div></li>'; }).join('') + '</ol>'; }
  function moneyChart(sys) {
    var h = sys.history || {}, nm = { cb: 'Central-bank balance sheet', m0: 'M0', m1: 'M1', broad: 'Broad money', loans: sys.loans_label || 'Bank loans' };
    var ser = Object.keys(nm).filter(function (k) { return has(h[k]); }).map(function (k) { return { name: nm[k], pts: h[k].map(function (p) { var d = String(p[0]).split('-'); return [+d[0] + (+(d[1] || 1) - 1) / 12, +p[1]]; }).filter(function (p) { return !isNaN(p[1]); }) }; });
    return lineChart(ser, { label: 'Money and credit growth, % year on year', xfmt: function (t) { return String(Math.floor(t)); }, h: 240 });
  }
  R.fund = function (c, D) {
    var f = (D.h2 || {}).fundliq || {}, l = (D.h2 || {}).liq || {}, l2 = (D.h2 || {}).liq2 || {}, st = D.story || {};
    var sys = (l2.systems || [])[0], pr = l2.prose || {};
    var mc = '';
    if (sys) {
      var sc = sys.score || {};
      mc = card('Money and credit growth', moneyChart(sys) + how('Year-on-year growth of the central-bank balance sheet, narrow and broad money and bank loans. Broad money growing faster than loans means deposits are piling up; the reverse means banks must fund loans elsewhere.') +
        '<div class="cd-snaps">' + [['Broad money', sys.broad_yoy, sys.broad_date], ['M1', sys.m1_yoy, sys.m1_date], ['Loans', sys.loans_yoy, sys.loans_date], ['Central-bank assets', sys.cb_yoy, sys.cb_date]].map(function (x) { return '<div class="cd-snap"><span class="tiny muted">' + x[0] + ', % y/y</span><b>' + fmt(x[1], 1) + '</b><span class="tiny muted">' + esc(x[2] || '') + '</span></div>'; }).join('') + '</div>' +
        (sc.parts ? '<p><b>Liquidity score ' + (sc.total > 0 ? '+' : '') + sc.total + ' · ' + esc(sc.reading || '') + '</b> — ' + sc.parts.map(function (p) { return esc(p[0]) + ' ' + (p[1] > 0 ? '+' : '') + p[1]; }).join(' · ') + '</p>' : '') + P(pr.reading));
    }
    var bl = table(['Bank', 'LCR', 'NSFR', 'Loan to deposit', 'Notes'], (f.bank_liquidity || []).map(function (x) { return [esc(x.bank), cite(x.lcr || '–'), cite(x.nsfr || '–'), cite(x.loan_to_deposit), cite(x.notes)]; }));
    var tools = (l.tools || []).map(function (x) { return det(esc(x.tool) + ' <span class="tiny muted">· ' + esc(String(x.injects_or_absorbs || '').slice(0, 60)) + '</span>', kv([['What it is', x.what_it_is], ['Mechanics', x.mechanics], ['Injects or absorbs', x.injects_or_absorbs], ['How it is used', x.how_used], ['Notable episodes', x.notable_episodes]])); }).join('');
    var eps = timeline((l.episodes || []).map(function (x) { return { y: x.when, t: x.situation, d: [x.what_was_done, x.size, x.effect].filter(Boolean).join(' · ') }; }));
    return card('Funding and liquidity', P(f.overview) + P(st.liquidity_funding) + rem(f.remember)) + vitals(c, ['lcr_pct', 'nsfr_pct', 'ldr_pct', 'casa_or_nib_pct']) +
      '<div class="bd-2">' + card('Funding mix', P(f.funding_mix) + P(f.deposits)) + card('Wholesale and external funding', P(f.wholesale_and_external) + P(f.hqla)) + '</div>' +
      card('Bank by bank', bl) + mc +
      '<div class="bd-2">' + card('Structure of system liquidity', P(pr.structure) + P(pr.drivers)) + card('Implications', P(pr.implications)) + '</div>' +
      card('The central bank’s toolkit', P(l.framework) + tools) + card('Liquidity episodes', eps) +
      '<div class="bd-2">' + card('Central-bank backstops', P(f.central_bank_backstops)) + card('Compared with elsewhere', P(f.compared_with_elsewhere)) + '</div>';
  };
  R.rates = function (c, D) {
    var h = (D.h2 || {}).hedge || {}, st = D.story || {}, ms = (D.h2 || {}).meas || {};
    var cyc = (h.cycle_story || []).map(function (x) { return '<div class="cd-step"><span class="cd-ty">' + esc(x.period) + '</span><b>' + cite(x.rates) + '</b><p class="tiny">Margins: ' + cite(x.what_happened_to_margins) + '</p><p class="tiny muted">' + cite(x.why) + '</p></div>'; }).join('');
    var bh = table(['Bank', 'What is hedged', 'Size', 'Tenor', 'Yield or income', 'Notes'], (h.bank_hedges || []).map(function (x) { return [esc(x.bank), cite(x.what_is_hedged), cite(x.size), cite(x.tenor), cite(x.yield_or_income), cite(x.notes)]; }));
    var dr = (ms.drivers || []).map(function (x) { return '<div class="cd-chain"><b>' + esc(x.driver) + '</b><span class="cd-dir">' + esc(x.direction) + '</span><span>' + cite(x.explanation) + '</span></div>'; }).join('');
    return card('The rates cycle in one paragraph', P(st.rates_cycle) + (st.rates_source ? '<p class="src">Source: <a href="' + esc(st.rates_source.url) + '" target="_blank" rel="noopener">' + esc(st.rates_source.label) + '</a></p>' : '')) +
      vitals(c, ['nim_pct', 'nii_growth_pct', 'securities_pct_assets', 'hedge_pct_assets', 'structural_hedge_duration_yrs']) +
      card('Rates and margins through the cycle', cyc ? '<div class="cd-steps">' + cyc + '</div>' + how('Read left to right: each step is a phase of the rates cycle and what it did to bank margins.') : '') +
      card('Structural hedging here', P(h.overview) + P(h.how_it_works_here) + rem(h.remember)) + card('Bank hedges', bh) +
      '<div class="bd-2">' + card('Sensitivity', P(h.sensitivity)) + card('Tailwind outlook', P(h.tailwind_outlook)) + '</div>' +
      card('Accounting and capital', P(h.accounting_and_capital)) +
      card('Constraints on hedging', table(['Constraint', 'What it requires', 'How it binds here', 'Effect on hedging'], (h.constraints || []).map(function (x) { return [esc(x.constraint), cite(x.what_it_requires), cite(x.how_it_binds_here), cite(x.effect_on_hedging)]; }))) +
      '<div class="bd-2">' + card('Measuring deposit and rate behaviour', P(ms.measuring) + (dr ? '<div class="cd-chains">' + dr + '</div>' : '') + P(ms.latest_reading)) + card('Indicators', table(['Indicator', 'What it tells you', 'How to read it'], (ms.indicators || []).map(function (x) { return [esc(x.indicator), cite(x.what_it_tells_you), cite(x.how_to_read)]; }))) + '</div>' +
      card('Compared with elsewhere', P(h.compared_with_elsewhere));
  };
  R.fx = function (c, D) {
    var f = (D.h2 || {}).fxh || {};
    return card('FX and the currency of capital', P(f.overview) + P(f.currency_of_capital) + rem(f.remember)) +
      card('Bank positions', table(['Bank', 'Foreign operations', 'Structural FX position', 'Hedging policy', 'CET1 sensitivity'], (f.bank_positions || []).map(function (x) { return [esc(x.bank), cite(x.foreign_operations), cite(x.structural_fx_position), cite(x.hedging_policy), cite(x.cet1_sensitivity)]; }))) +
      '<div class="bd-2">' + card('FX funding', P(f.fx_funding)) + card('Accounting and capital', P(f.accounting_and_capital)) + '</div>' +
      card('Currency episodes', timeline((f.episodes || []).map(function (x) { return { y: x.period, t: x.currency_move, d: x.effect_on_banks }; }))) + card('Compared with elsewhere', P(f.compared_with_elsewhere));
  };
  R.credit = function (c, D) {
    var n = (D.h2 || {}).npa || {};
    var cyc = (n.cycles || []).map(function (x) { return det('<b>' + esc(x.period) + '</b> · peak ' + esc(String(x.peak_ratio || '').slice(0, 70)), kv([['Peak', x.peak_ratio], ['Drivers', x.drivers], ['Sectors', x.sectors], ['How it was resolved', x.how_resolved]])); }).join('');
    var tk = table(['Tool', 'How it works', 'Track record'], (n.resolution_toolkit || []).map(function (x) { return [esc(x.tool), cite(x.how_it_works), cite(x.track_record)]; }));
    return vitals(c, ['npl_pct', 'cost_of_risk_bp']) + card('Bad loans through time', npl(D)) + '<div class="bd-2">' + card('Asset quality today', P(n.today)) + card('Definitions', P(n.definitions)) + '</div>' +
      card('Credit cycles', cyc) + card('The resolution toolkit', tk);
  };
  function heat(rows) {
    if (!has(rows)) return '';
    return '<div class="bd-tblwrap"><table class="bd-heat cd-heat"><thead><tr><th>Risk</th><th>Level</th><th>Trend</th><th>Why</th></tr></thead><tbody>' + rows.map(function (r) { return '<tr><td><b>' + esc(r.risk) + '</b></td><td>' + chip(r.level) + '</td><td>' + chip(r.trend, /rising|up|wors/i.test(r.trend) ? 'bad' : /fall|down|improv|eas/i.test(r.trend) ? 'good' : 'gold') + '</td><td>' + cite(r.reason) + '</td></tr>'; }).join('') + '</tbody></table></div>';
  }
  function matrix(items) {
    if (!has(items)) return '';
    var L = ['low', 'medium', 'high'], cell = {};
    items.forEach(function (x, i) { var a = L.indexOf(String(x.likelihood || '').toLowerCase()), b = L.indexOf(String(x.impact || '').toLowerCase()); if (a < 0) a = 1; if (b < 0) b = 1; var k = a + '_' + b; (cell[k] = cell[k] || []).push(i + 1); });
    var g = '<div class="cd-mx"><span class="cd-mxy">Impact →</span>';
    for (var b = 2; b >= 0; b--) { g += '<span class="cd-mxl">' + L[b] + '</span>'; for (var a = 0; a < 3; a++) { var k = a + '_' + b, sev = a + b; g += '<span class="cd-mxc s' + sev + '">' + (cell[k] || []).map(function (n) { return '<b title="' + esc(items[n - 1].risk) + '">' + n + '</b>'; }).join('') + '</span>'; } }
    g += '<span></span>' + L.map(function (l) { return '<span class="cd-mxl">' + l + '</span>'; }).join('') + '<span class="cd-mxx">Likelihood →</span></div>';
    return g + '<ol class="cd-list">' + items.map(function (x) { return '<li><b>' + esc(x.risk) + '</b> <span class="tiny muted">likelihood ' + esc(x.likelihood) + ', impact ' + esc(x.impact) + '</span></li>'; }).join('') + '</ol>';
  }
  R.systemic = function (c, D) {
    var s = (D.h2 || {}).systemic || {}, rk = (D.h2 || {}).risks || {};
    var risks = (rk.items || []).map(function (x) { return det(esc(x.risk), kv([['What it is', x.what_it_is], ['How it hits banks', x.how_it_hits_banks], ['Evidence and numbers', x.evidence_and_numbers], ['What banks and regulators do', x.what_banks_and_regulators_do]])); }).join('');
    return card('Systemic risk', P(s.overview) + rem(s.remember)) + card('Risk heatmap', heat(s.heatmap)) +
      '<div class="bd-2">' + card('Risk matrix', matrix(rk.items) + how('Numbers place each risk by stated likelihood and impact; darker cells are more severe.')) + card('The risks in detail', P(rk.overview) + risks + rem(rk.remember)) + '</div>' +
      card('Domestic systemically important banks', table(['Bank', 'Designation', 'Buffer', 'Why systemic'], (s.dsibs || []).map(function (x) { return [esc(x.bank), cite(x.designation), cite(x.buffer), cite(x.why_systemic)]; }))) +
      card('Drivers', table(['Driver', 'What it is', 'Numbers', 'Why it matters', 'Direction'], (s.drivers || []).map(function (x) { return [esc(x.driver), cite(x.what_it_is), cite(x.numbers), cite(x.why_it_matters), cite(x.direction)]; }))) +
      card('Macroprudential settings', table(['Tool', 'Setting', 'Purpose', 'History'], (s.macroprudential || []).map(function (x) { return [esc(x.tool), cite(x.setting), cite(x.purpose), cite(x.history)]; }))) +
      '<div class="bd-2">' + card('Stress tests and the IMF', P(s.stress_and_imf)) + card('Non-banks and contagion', P(s.nonbanks_and_contagion)) + card('What could go wrong', P(s.what_could_go_wrong)) + card('Compared with elsewhere', P(s.compared_with_elsewhere)) + '</div>';
  };
  function knums(a) { if (!has(a)) return ''; return '<div class="cd-snaps">' + a.map(function (k) { return '<div class="cd-snap"><span class="tiny muted">' + esc(k.metric || k.label || '') + '</span><b>' + cite(k.value || '') + '</b></div>'; }).join('') + '</div>'; }
  R.diff = function (c, D) {
    var d = (D.h2 || {}).diff || {};
    var f = (d.features || []).map(function (x, i) { return det('<b>' + esc(x.feature) + '</b>', knums(x.key_numbers) + kv([['What it is', x.what_it_is], ['How it works', x.how_it_works], ['Why it exists', x.why_it_exists], ['Effect on banks', x.effect_on_banks], ['Compared with elsewhere', x.compared_with_elsewhere]]), i === 0); }).join('');
    return card('What makes it different', P(d.overview)) + card('Distinctive features', f) +
      card('Regulatory quirks', table(['Rule', 'What it does', 'Why it matters'], (d.regulatory_quirks || []).map(function (x) { return [cite(x.rule), cite(x.what_it_does), cite(x.why_it_matters)]; }))) + card('The investor’s lens', P(d.investor_lens));
  };
  R.nexus = function (c, D) {
    var n = (D.h2 || {}).nexus || {};
    return (n.items || []).map(function (x) { return card(x.theme, knums(x.key_numbers) + P(x.explanation) + kv([['Risk today', x.risk_today], ['What to watch', x.what_to_watch]])); }).join('') || card('State and bank nexus', '<p class="muted">Not compiled for this system.</p>');
  };
  R.gov = function (c, D) {
    var g = (D.h2 || {}).gov || {}, h = D.hist || {};
    return card('Regulation', P(g.regulation) + P(h.regulation)) + card('Resolution and deposit insurance', P(g.resolution_and_deposit_insurance)) + card('Governance lessons', P(g.governance_lessons));
  };
  R.history = function (c, D) {
    var h = D.hist || {}, e = (D.h2 || {}).eras || {}, sc = (D.h2 || {}).scars || {};
    var eras = (e.eras || []).map(function (x) { return '<div class="cd-era"><span class="cd-ty">' + esc(x.period) + '</span><b>' + esc(x.title) + '</b><p class="tiny">' + cite(x.narrative) + '</p><p class="tiny muted"><b>Legacy:</b> ' + cite(x.legacy) + '</p></div>'; }).join('');
    var tl = (sc.timeline && sc.timeline.length ? sc.timeline : h.timeline || []);
    var strip = tlStrip(tl);
    return card('The story in one line', '<p class="cd-lead">' + cite(e.one_line_story) + '</p>') +
      card('Eras', eras ? '<div class="cd-eras">' + eras + '</div>' + how('Each column is an era of the banking system; scroll sideways on a phone.') : '') +
      card('Turning points', strip + timeline(tl.map(function (x) { return { y: x.year, t: x.event, d: x.kind ? '' : '' }; }))) +
      card('Shaping forces', (e.shaping_forces || []).map(function (x) { return '<p><b>' + esc(x.force) + '.</b> ' + cite(x.explanation) + '</p>'; }).join('')) +
      card('The history in full', P(h.history_narrative)) +
      '<div class="bd-2">' + card('Legacy today', list(h.legacy_today)) + card('What it means', list(h.what_it_means)) + '</div>';
  };
  function tlStrip(tl) {
    var pts = (tl || []).map(function (x) { return { y: parseInt(x.year, 10), t: x.event, k: x.kind }; }).filter(function (p) { return !isNaN(p.y); });
    if (pts.length < 2) return '';
    var y0 = Math.min.apply(null, pts.map(function (p) { return p.y; })), y1 = Math.max.apply(null, pts.map(function (p) { return p.y; })), W = 640, H = 70;
    var sx = function (y) { return 20 + (y - y0) / ((y1 - y0) || 1) * (W - 40); };
    var col = { crisis: 'var(--bad)', reform: 'var(--teal)', policy: 'var(--gold)' };
    var dots = pts.map(function (p, i) { return '<circle cx="' + sx(p.y).toFixed(1) + '" cy="' + (30 + (i % 3) * 9) + '" r="5" fill="' + (col[p.k] || 'var(--gold)') + '" opacity=".85"><title>' + p.y + ': ' + esc(p.t) + '</title></circle>'; }).join('');
    var ticks = d3.ticks(y0, y1, 8).map(function (t) { return '<text x="' + sx(t) + '" y="66" text-anchor="middle" class="cd-ax">' + t + '</text>'; }).join('');
    var kinds = {}; pts.forEach(function (p) { if (p.k) kinds[p.k] = 1; });
    return '<svg class="cd-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Timeline"><line x1="20" x2="' + (W - 20) + '" y1="50" y2="50" stroke="var(--rule)"/>' + dots + ticks + '</svg>' + (Object.keys(kinds).length ? '<div class="cd-leg">' + Object.keys(kinds).map(function (k) { return '<span><i style="background:' + (col[k] || 'var(--gold)') + '"></i>' + esc(k) + '</span>'; }).join('') + '</div>' : '');
  }
  R.crises = function (c, D) {
    var cr = ((D.h2 || {}).crises || {}).crises || [], sc = (D.h2 || {}).scars || {}, ex = (D.h2 || {}).excess || {};
    var sev = cr.length ? (function () {
      var W = 640, H = 120, pts = cr.map(function (x) { return { y: parseInt(x.years, 10), s: x.severity || 1, n: x.name }; }).filter(function (p) { return !isNaN(p.y); });
      if (!pts.length) return '';
      var y0 = Math.min.apply(null, pts.map(function (p) { return p.y; })) - 2, y1 = Math.max.apply(null, pts.map(function (p) { return p.y; })) + 2;
      var sx = function (y) { return 24 + (y - y0) / (y1 - y0) * (W - 48); };
      return '<svg class="cd-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Crises by year and severity"><line x1="20" x2="' + (W - 20) + '" y1="96" y2="96" stroke="var(--rule)"/>' + pts.map(function (p) { var h = p.s * 16; return '<rect x="' + (sx(p.y) - 7) + '" y="' + (96 - h) + '" width="14" height="' + h + '" rx="3" fill="var(--bad)" opacity="' + (0.35 + p.s * 0.12) + '"><title>' + esc(p.n) + ' · severity ' + p.s + ' of 5</title></rect>'; }).join('') + d3.ticks(y0, y1, 8).map(function (t) { return '<text x="' + sx(t) + '" y="114" text-anchor="middle" class="cd-ax">' + t + '</text>'; }).join('') + '</svg>' + how('Each bar is a crisis, placed at the year it began; height is severity on a 1 to 5 scale.');
    })() : '';
    var cards = cr.map(function (x, i) {
      return det('<b>' + esc(x.name) + '</b> <span class="tiny muted">· ' + esc(x.years) + ' · ' + esc(x.type) + ' · severity ' + (x.severity || '–') + ' of 5</span>', knums(x.numbers) +
        '<div class="cd-chain cd-crchain">' + [['Background', x.background], ['Trigger', x.trigger], ['Mechanism', x.mechanism], ['Response', x.response], ['Liquidity tools used', x.liquidity_tools_used], ['Resolution', x.resolution]].filter(function (r) { return r[1]; }).map(function (r, j) { return '<div><span class="cd-n">' + (j + 1) + '</span><b>' + r[0] + '</b><p class="tiny">' + cite(r[1]) + '</p></div>'; }).join('') + '</div>' +
        ((x.scars || []).length ? '<p class="tiny"><b>Scars:</b> ' + x.scars.map(function (s) { return cite(typeof s === 'string' ? s : (s.scar || s.text || JSON.stringify(s))); }).join(' · ') + '</p>' : '') + rem(x.remember), i === 0);
    }).join('');
    var tvn = (sc.then_vs_now || []).map(function (x) { return '<div class="cd-tvn"><b>' + esc(x.metric) + '</b><div class="cd-tvnr"><div><span class="tiny muted">Then</span>' + cite(x.then) + '</div><div><span class="tiny muted">Now</span>' + cite(x.now) + '</div></div><p class="tiny muted">' + cite(x.why_it_changed) + '</p></div>'; }).join('');
    var sm = table(['Scar', 'Origin', 'Visible in', 'Balance-sheet effect'], (sc.scar_map || []).map(function (x) { return [cite(x.scar), cite(x.origin), cite(x.visible_in), cite(x.balance_sheet_effect)]; }));
    var exe = (ex.episodes || []).map(function (x) { return det('<b>' + esc(x.title) + '</b> <span class="tiny muted">· ' + esc(x.period) + '</span>', kv([['What drove it', x.what_drove_it], ['Who pushed', x.who_pushed], ['How it ended', x.how_it_ended], ['Cost', x.cost], ['Lesson', x.lesson]])); }).join('');
    return card('Crises at a glance', sev) + card('Crises and their lessons', cards) + card('Then versus now', tvn ? '<div class="cd-tvns">' + tvn + '</div>' : '') + card('The scar map', sm) +
      '<div class="bd-2">' + card('Exuberance and government-led excess', P(ex.overview) + exe) + card('Warning signs', list(ex.warning_signs)) + '</div>';
  };
  R.stories = function (c, D) {
    var s = (D.h2 || {}).stories || {};
    return card('Case stories', P(s.intro)) + (s.stories || []).map(function (x, i) {
      return det('<b>' + esc(x.title) + '</b> <span class="tiny muted">· ' + esc(x.years) + '</span><br><span class="tiny">' + esc(x.hook) + '</span>', P(x.narrative) + kv([['Cast', x.cast]]) + (has(x.turning_points) ? '<p><b>Turning points</b></p>' + list(x.turning_points, 'ol') : '') + kv([['What it explains today', x.what_it_explains_today]]) + rem(x.lesson), i === 0);
    }).join('');
  };
  R.money = function (c, D) {
    var m = (D.h2 || {}).money || {}, p = (D.h2 || {}).priorities || {};
    var pr = (p.items || []).map(function (x) { return det(esc(x.priority), kv([['Why', x.why], ['Status in 2026', x.status_2026], ['Key numbers', x.key_numbers], ['Implications for banks', x.implications_for_banks]])); }).join('');
    var db = table(['Question', 'For', 'Against', 'Where it stands'], (m.debates || []).map(function (x) { return [cite(x.question), cite(x.for_view), cite(x.against_view), cite(x.where_it_stands)]; }));
    return card('The changing forms of money', P(m.overview)) + '<div class="bd-2">' + card('Stablecoins', P(m.stablecoins)) + card('Tokenised deposits and money', P(m.tokenised_deposits_and_money)) + card('CBDC and cross-border', P(m.cbdc_and_cross_border)) + card('Impact on deposits and funding', P(m.impact_on_bank_deposits_and_funding)) + '</div>' +
      card('Debates on money', db) + card('Policy priorities', P(p.overview) + pr) + card('Payments', P(p.payments) + P(((D.h2 || {}).risks || {}).payment_innovation));
  };
  R.debates = function (c, D) {
    var d = (D.h2 || {}).debates || {}, r = (D.h2 || {}).research || {};
    var items = (d.items || []).map(function (x, i) { return det('<b>' + esc(x.debate) + '</b> <span class="tiny muted">· ' + esc(x.theme) + '</span>', '<p class="cd-lead">' + cite(x.the_question) + '</p><div class="cd-vs"><div class="cd-for"><span>The case for</span>' + cite(x.case_for) + '</div><div class="cd-against"><span>The case against</span>' + cite(x.case_against) + '</div></div>' + kv([['Who argues what', x.who_argues_what], ['Where the evidence points', x.where_evidence_points], ['What would settle it', x.what_would_settle_it]]), i === 0); }).join('');
    var th = (r.themes || []).map(function (x) { return det(esc(x.theme), kv([['Consensus', x.consensus], ['Bull case', x.bull_case], ['Bear case', x.bear_case], ['Who says it', x.who_says_it]])); }).join('');
    var iv = (r.independent_views || []).concat(((D.h2 || {}).meas || {}).independent_views || []).map(function (x) { return '<p><b>' + (x.url ? '<a href="' + esc(x.url) + '" target="_blank" rel="noopener">' + esc(x.who) + '</a>' : esc(x.who)) + '.</b> ' + cite(x.view) + '</p>'; }).join('');
    return card('The live debates', P(d.overview) + items + rem(d.remember)) + '<div class="bd-2">' + card('Research themes', th) + card('Independent views', iv) + '</div>' +
      card('Valuation history', P(r.valuation_history)) + card('Data calendar', table(['Release', 'Frequency', 'Why watch'], (r.data_calendar || []).map(function (x) { return [esc(x.release), esc(x.frequency), cite(x.why_watch)]; })));
  };
  R.structurer = function (c, D) {
    var s = D.story || {};
    var opp = (s.structurer_opportunities || []).map(function (x, i) { return '<div class="cd-opp"><span class="cd-n">' + (i + 1) + '</span><b>' + esc(x.title) + '</b><p class="tiny">' + cite(x.detail) + '</p></div>'; }).join('');
    return card('Where a structurer can help', opp ? '<div class="cd-opps">' + opp + '</div>' : '') +
      '<div class="bd-2">' + card('Positioning', P(s.positioning)) + card('Profitability', P(s.profitability)) + card('Liquidity and funding', P(s.liquidity_funding)) + card('Capital', P(s.capital)) + '</div>' +
      '<div class="bd-2">' + card('What analysts debate', list(s.analyst_debates)) + card('Takeaways', list(s.takeaways, 'ol')) + '</div>';
  };
  R.memory = function (c, D) {
    var m = (D.h2 || {}).mem || {};
    var cards = (m.cards || []).map(function (x) { return '<button class="cd-flip" type="button" aria-pressed="false"><span class="cd-fq">' + cite(x.q) + '</span><span class="cd-fa">' + cite(x.a) + '</span></button>'; }).join('');
    return '<div class="bd-2">' + card('The big picture', P(m.big_picture)) + card('Memory hooks', (m.analogy ? '<p><b>Analogy.</b> ' + cite(m.analogy) + '</p>' : '') + (m.mnemonic ? '<div class="cd-rem"><span>Mnemonic</span>' + cite(m.mnemonic) + '</div>' : '')) + '</div>' +
      card('Flip cards', cards ? '<p class="tiny muted">Tap a card to see the answer; tap again to hide it.</p><div class="cd-flips">' + cards + '</div>' : '') +
      '<div class="bd-2">' + card('What to watch', list(m.what_to_watch)) + card('Common errors', list(m.common_errors)) + '</div>';
  };
  var PAIRS = [['cet1_pct', 'nim_pct'], ['roe_pct', 'pb_implied'], ['ldr_pct', 'lcr_pct'], ['npl_pct', 'cost_of_risk_bp'], ['hedge_pct_assets', 'nim_pct'], ['cost_income_pct', 'roe_pct']];
  function metName(k) { var m = MET.find(function (x) { return x[0] === k; }); return m ? m[1] : k; }
  function scatter(cc, xk, yk) {
    var pts = S.countries.filter(function (c) { return c.med && c.med[xk] != null && c.med[yk] != null; });
    if (pts.length < 3) return '<p class="muted">Too few systems report both measures.</p>';
    var W = 640, H = 340, L = 50, Rr = 16, T = 14, B = 40;
    var xs = pts.map(function (p) { return p.med[xk]; }), ys = pts.map(function (p) { return p.med[yk]; });
    var sx = d3.scaleLinear().domain(d3.extent(xs)).nice().range([L, W - Rr]), sy = d3.scaleLinear().domain(d3.extent(ys)).nice().range([H - B, T]);
    var me = S.countries.find(function (c) { return c.cc === cc; }), reg = me.region;
    var g = sx.ticks(6).map(function (t) { return '<line x1="' + sx(t) + '" x2="' + sx(t) + '" y1="' + T + '" y2="' + (H - B) + '" stroke="var(--rule)" stroke-dasharray="2 3"/><text x="' + sx(t) + '" y="' + (H - B + 16) + '" text-anchor="middle" class="cd-ax">' + t + '</text>'; }).join('') + sy.ticks(6).map(function (t) { return '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + sy(t) + '" y2="' + sy(t) + '" stroke="var(--rule)" stroke-dasharray="2 3"/><text x="' + (L - 6) + '" y="' + (sy(t) + 4) + '" text-anchor="end" class="cd-ax">' + t + '</text>'; }).join('');
    var dots = pts.map(function (p) { var mine = p.cc === cc, same = p.region === reg; return '<g><circle cx="' + sx(p.med[xk]).toFixed(1) + '" cy="' + sy(p.med[yk]).toFixed(1) + '" r="' + (mine ? 8 : 5) + '" fill="' + (mine ? 'var(--gold)' : same ? 'var(--teal)' : 'color-mix(in srgb, var(--muted) 40%, transparent)') + '" stroke="var(--surface)"><title>' + esc(p.name) + ': ' + fmt(p.med[xk], 2) + ', ' + fmt(p.med[yk], 2) + '</title></circle>' + (mine || same ? '<text x="' + (sx(p.med[xk]) > W - 110 ? sx(p.med[xk]) - 9 : sx(p.med[xk]) + 9).toFixed(1) + '" y="' + (sy(p.med[yk]) + 4).toFixed(1) + '"' + (sx(p.med[xk]) > W - 110 ? ' text-anchor="end"' : '') + ' class="cd-lab' + (mine ? ' me' : '') + '">' + esc(p.name) + '</text>' : '') + '</g>'; }).join('');
    return '<svg class="cd-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Scatter of ' + esc(metName(xk)) + ' against ' + esc(metName(yk)) + '">' + g + dots + '<text x="' + ((L + W - Rr) / 2) + '" y="' + (H - 6) + '" text-anchor="middle" class="cd-axt">' + esc(metName(xk)) + '</text><text transform="translate(12,' + ((T + H - B) / 2) + ') rotate(-90)" text-anchor="middle" class="cd-axt">' + esc(metName(yk)) + '</text></svg><div class="cd-leg"><span><i style="background:var(--gold)"></i>' + esc(me.name) + '</span><span><i style="background:var(--teal)"></i>Same region</span><span><i style="background:color-mix(in srgb, var(--muted) 40%, transparent)"></i>Other systems</span></div>';
  }
  R.peers = function (c) {
    var peers = S.countries.filter(function (x) { return x.region === c.region; });
    var keys = ['nim_pct', 'roe_pct', 'cost_income_pct', 'cet1_pct', 'lcr_pct', 'ldr_pct', 'npl_pct', 'pb_implied'];
    var tbl = table(['System', 'Regime'].concat(keys.map(metName)), peers.map(function (p) { var me = p.cc === c.cc; return ['<a href="#' + p.cc + '/peers">' + (me ? '<b>' + esc(p.name) + '</b>' : esc(p.name)) + '</a>', esc(p.regime || '')].concat(keys.map(function (k) { var m = MET.find(function (x) { return x[0] === k; }); return fmt((p.med || {})[k], m[3]); })); }).concat([['<b>Region median</b>', ''].concat(keys.map(function (k) { var m = MET.find(function (x) { return x[0] === k; }); return '<b>' + fmt(((S.med.region || {})[c.region] || {})[k], m[3]) + '</b>'; })), ['<b>Global median</b>', ''].concat(keys.map(function (k) { var m = MET.find(function (x) { return x[0] === k; }); return '<b>' + fmt((S.med.glob || {})[k], m[3]) + '</b>'; }))]));
    var btns = PAIRS.map(function (p, i) { return '<button type="button" data-p="' + i + '"' + (i === 0 ? ' class="on"' : '') + '>' + esc(metName(p[0])) + ' × ' + esc(metName(p[1])) + '</button>'; }).join('');
    return card('Against its region: ' + c.region, tbl) + card('All 31 systems on two measures', '<div class="bd-seg cd-pairs">' + btns + '</div><div id="cd-sc">' + scatter(c.cc, PAIRS[0][0], PAIRS[0][1]) + '</div>' + how('Each dot is a banking system’s median. Gold is this system; teal marks its regional peers. Pick a pair of measures above.')) +
      '<h3 class="bd-h">Every measure, ranked</h3>' + vitals(c);
  };
  R.sources = function (c, D) {
    var s = (D.h2 || {}).sources || [], h = (D.hist || {}).sources || [];
    return card('Sources for this system', '<p class="tiny muted">Numbered as cited in the text; ' + s.length + ' sources.</p><ol class="cd-srcs">' + s.map(function (x) { return '<li value="' + x.n + '"><a href="' + esc(x.url) + '" target="_blank" rel="noopener">' + esc(x.t || x.url) + '</a></li>'; }).join('') + '</ol>') +
      (h.length ? card('History sources', '<ul class="cd-list">' + h.map(function (x) { return '<li><a href="' + esc(x.url) + '" target="_blank" rel="noopener">' + esc(x.label || x.url) + '</a></li>'; }).join('') + '</ul>') : '');
  };

  /* ---------- routing ---------- */
  function parse() { var h = location.hash.replace(/^#/, '').split('/'); return { cc: h[0] || 'us', sec: h[1] || 'glance' }; }
  function render() {
    var r = parse(), c = S.countries.find(function (x) { return x.cc === r.cc; }) || S.countries[0];
    if (!SECS.some(function (s) { return s[0] === r.sec; })) r.sec = 'glance';
    pick.value = c.cc;
    sub.innerHTML = SECS.map(function (s) { return '<a href="#' + c.cc + '/' + s[0] + '"' + (s[0] === r.sec ? ' class="on" aria-current="page"' : '') + '>' + esc(s[1]) + '</a>'; }).join('');
    var on = sub.querySelector('.on'); if (on && on.scrollIntoView) { var L = on.offsetLeft - sub.clientWidth / 2 + on.clientWidth / 2; sub.scrollLeft = Math.max(0, L); }
    document.title = c.name + ' · Country deep dives · The Bank Balance Sheet Module';
    var go = function (D) {
      SRC = {}; ((D.h2 || {}).sources || []).forEach(function (s) { SRC[s.n] = s; });
      var html = '';
      try { html = R[r.sec](c, D); } catch (e) { html = card('This section', '<p class="muted">This section could not be drawn for ' + esc(c.name) + '.</p>'); if (window.console) console.error(e); }
      view.innerHTML = (r.sec === 'glance' ? '' : '<div class="cd-mini"><b>' + esc(c.name) + '</b> · ' + esc(c.region) + ' · ' + chip(c.regime || '', 'gold') + '</div><h2 class="cd-sech">' + esc(SECS.find(function (s) { return s[0] === r.sec; })[1]) + '</h2>') + html;
      if (r.sec === 'glance') locMap(c);
    };
    if (CACHE[c.cc]) { go(CACHE[c.cc]); return; }
    view.innerHTML = '<p class="muted">Loading ' + esc(c.name) + '…</p>';
    getJSON([CDATA + c.cc + '.json?v=1']).then(function (D) { CACHE[c.cc] = D; if (parse().cc === c.cc) go(D); }).catch(function () { view.innerHTML = '<p class="muted">The ' + esc(c.name) + ' file could not be loaded. Check the connection and reload.</p>'; });
  }
  view.addEventListener('click', function (e) {
    var f = e.target.closest('.cd-flip'); if (f) { var o = f.classList.toggle('on'); f.setAttribute('aria-pressed', o ? 'true' : 'false'); return; }
    var b = e.target.closest('.cd-pairs button');
    if (b) { var p = PAIRS[+b.dataset.p]; view.querySelectorAll('.cd-pairs button').forEach(function (x) { x.classList.toggle('on', x === b); }); $('#cd-sc').innerHTML = scatter(parse().cc, p[0], p[1]); }
  });
  pick.addEventListener('change', function () { var r = parse(); location.hash = pick.value + '/' + r.sec; });
  window.addEventListener('hashchange', function () { render(); var top = $('.bd-cnav'); if (top && window.scrollY > top.offsetTop) window.scrollTo(0, top.offsetTop - 4); });

  Promise.all([getJSON(SUMMARY), getJSON(WORLD).catch(function () { return null; })]).then(function (a) {
    S = a[0]; WORLDJ = a[1];
    var regs = {}; S.countries.forEach(function (c) { (regs[c.region] = regs[c.region] || []).push(c); });
    pick.innerHTML = Object.keys(regs).sort().map(function (r) { return '<optgroup label="' + esc(r) + '">' + regs[r].sort(function (a, b) { return a.name.localeCompare(b.name); }).map(function (c) { return '<option value="' + c.cc + '">' + esc(c.name) + '</option>'; }).join('') + '</optgroup>'; }).join('');
    var tot = S.banks.reduce(function (s, b) { return s + ((b.m || {}).total_assets_usd_bn || 0); }, 0);
    $('#kpis').innerHTML = [[S.countries.length, 'banking systems, each with a full deep-dive page'], [SECS.length, 'sections per country'], [S.banks.length, 'systemically important banks profiled'], ['US$' + fmt(tot / 1000, 1) + 'tn', 'total assets of the profiled banks'], [Object.keys(regs).length, 'regions to compare across']].map(function (k) { return '<div class="kpi"><b>' + k[0] + '</b><span>' + k[1] + '</span></div>'; }).join('');
    if (!location.hash) history.replaceState(null, '', '#us/glance');
    render();
  }).catch(function () { view.innerHTML = '<p class="muted">The banking systems could not be loaded. Check the connection and reload.</p>'; });
})();
