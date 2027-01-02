/* Bible desk engine: tabs, routing, country pages, comparison, learning modules, films, labs, atlas, history, memory, glossary and search. */
(function(){
const B = window.B, esc = B.esc, fmt = B.fmt, $ = B.$, $$ = B.$$;
const CFG = window.BDCFG, D = window.DASH, M = window.BDM;
const main = $('#main');
const TABS = [
  ['start', 'Start here'], ['countries', 'Countries'], ['summary', 'Country summary'], ['compare', 'Compare countries'], ['mdash', 'Market dashboards'], ['bench', 'Workbench and chat'], ['learn', 'Learn: ' + M.chapters.length + ' deep dives'],
  ['films', 'Films'], ['labs', 'Labs'], ['atlas', 'Primer, slides and audio'], ['history', 'History'], ['week', 'This week'],
  ['remember', 'Remember'], ['glossary', 'Glossary'], ['search', 'Search'], ['classic', 'Previous dashboard']
];
window.BDX = {};
Promise.all(['shocks.json', 'weekly.json', 'ideas.json'].map(u => B.tryget(u))).then(([s, w, i]) => { BDX.shocks = (s || {}).shocks || {}; BDX.weekly = w || {}; BDX.ideas = i || {}; BDX.ready = true;
  /* redraw a view that was opened directly and drawn before these files arrived */
  if (/^#(week|history|learn)\/?$|^#countries\/[^/]+\/(week|play)\b/.test(decodeURIComponent(location.hash))) route(); });
B.get(CFG.kit + 'cmp.json').then(c => { B.CMP = c; const us = c['united-states']; if (us) { B.CURVEUS = (us.curve || []).filter(p => p.x >= 1); B.USPOL = (us.ts || {}).policy; } }).catch(() => {});
const MKS = D.markets;
const REGKEY = /^g10/.test(CFG.bible) ? 'g10' : /^asia/.test(CFG.bible) ? 'asia' : /^ceemea/.test(CFG.bible) ? 'ceemea' : 'latam';
B.REGKEY = REGKEY;
const mk = s => MKS.find(m => m.slug === s);
const chap = i => M.chapters.find(c => c.i === +i);

/* ---------- header ---------- */
function header() {
  $('#eyebrow').textContent = 'The Art of Learning · ' + D.title;
  $('#title').textContent = D.short + ' macro desk';
  $('#lede').textContent = 'Every market in ' + D.title + ' as a visual desk: country dashboards with curves, monetary policy, balance sheets in local currency and US dollars, the balance of payments, FX and equities; side-by-side comparison; ' + M.chapters.length + ' chapter deep dives with the full primer beside each one; films, labs, history and memory aids.';
  $('#kpis').innerHTML = [
    B.kpi(MKS.length, 'markets with full country dashboards'), B.kpi(M.chapters.length, 'chapters, each a visual deep dive'), B.kpi(fmt(D.pages, 0), 'primer pages'), B.kpi(fmt(D.slides, 0), 'slides'), B.kpi(D.hours || '–', 'hours of audio'), B.kpi(D.nGlobal || 39, 'markets to compare across all four Bibles')
  ].join('');
  $('#asof').innerHTML = 'Market data as at 19 December 2026 unless dated otherwise. Every chart names its source and is tagged Observed, Derived, From the primer, Framework or Illustrative.';
  $('#tabs').innerHTML = TABS.map(t => `<button role="tab" data-tab="${t[0]}" aria-selected="false">${esc(t[1])}</button>`).join('');
  $('#tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) location.hash = b.dataset.tab; });
}

/* ---------- routing ---------- */
function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'start'; const p = h.split('/');
  let tab = p[0]; if (/^m-/.test(tab)) { location.hash = 'countries/' + tab.slice(2); return; }
  if (tab === 'read') tab = 'atlas';
  if (!TABS.some(t => t[0] === tab)) tab = 'start';
  $$('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === tab ? 'true' : 'false'));
  if (window.speechSynthesis) speechSynthesis.cancel();
  const fn = {start: vStart, summary: vSummary, countries: vCountries, compare: vCompare, learn: vLearn, films: vFilms, labs: vLabs, atlas: vAtlas, history: vHistory, week: vWeek, remember: vRemember, glossary: vGloss, search: vSearch, classic: vClassic, mdash: p => B.vMdash(p), bench: () => B.vBench()}[tab];
  try { const r = fn(p.slice(1), p[0]); if (r && typeof r.then === 'function') r.catch(err); } catch (e) { err(e); }
}
function err(e) { console.error(e); main.innerHTML = B.gap('Something went wrong drawing this view: ' + esc(e.message)); }
window.addEventListener('hashchange', () => { route(); const t = $('#tabs'); if (t) window.scrollTo({top: Math.min(window.scrollY, t.offsetTop), behavior: 'instant'}); });

/* ---------- Start ---------- */
function mcard(m) {
  const lv = m.live || {}, pol = lv.policy || {}, cpi = lv.cpi || {}, y10 = lv.y10 || {};
  return `<a class="bd-mcard" href="#countries/${esc(m.slug)}"><div class="bd-mh"><b>${esc(m.name)}</b><span class="tag">${esc(m.vol)}</span></div><p class="small">${esc((m.brief || {}).one_line || m.headline || '')}</p><div class="bd-mk"><div><span>Policy</span><b title="${esc(pol.note || '')}">${pol.v != null ? fmt(pol.v, 2) + '%' : (pol.none ? 'None' : '–')}</b></div><div><span>Inflation</span><b>${cpi.v != null ? fmt(cpi.v, 1) + '%' : '–'}</b></div><div><span>10-year</span><b>${y10.v != null ? fmt(y10.v, 2) + '%' : '–'}</b></div></div>${B.spark((pol.h || []).slice(-60))}<p class="tiny muted">${esc(m.phase || '')}</p></a>`;
}
function vStart() {
  const R = D.region || {};
  let h = `<section class="bd-intro"><div><p class="eyebrow">The question this desk answers</p><h2>${esc(R.headline || '')}</h2><p class="lede">Start with a country, compare it with its neighbours, then learn the mechanics chapter by chapter. Every number carries its source and date.</p></div><div class="bd-ways">${[['countries', '1', 'Open a country', 'Macro, curves, policy, balance sheets, BoP, FX and equities on one page.'], ['compare', '2', 'Compare countries', 'Rankings, heatmaps, overlays, scatter plots and curves side by side.'], ['learn', '3', 'Learn the mechanics', M.chapters.length + ' deep dives with diagrams, maths, worked numbers and the full chapter.'], ['films', '4', 'Watch the films', 'Animated scenes with narration for every market and volume.']].map(w => `<a href="#${w[0]}" class="bd-way"><span class="qn">${w[1]}</span><b>${w[2]}</b><small>${w[3]}</small></a>`).join('')}</div></section>`;
  h += `<div id="st-map"></div>` + primerMap() + `<div id="st-sum"></div>`;
  if (R.themes) h += `<h3 class="bd-h">The themes that connect the region</h3><div class="bd-grid3">${R.themes.map(t => `<div class="bd-mini bd-theme"><b>${esc(t.title)}</b><div class="mk-prose">${B.prose(t.body)}</div></div>`).join('')}</div>`;
  h += `<h3 class="bd-h">Pick a market</h3><div class="bd-mgrid">${MKS.map(mcard).join('')}</div><p class="src">Policy, inflation and 10-year yields are the latest observations compiled for the Bible (BIS policy rates, national CPI, OECD and national long-term yields); the sparkline is the policy rate over five years.</p>`;
  const pr = MKS.map(m => [m.name, ((m.live || {}).policy || {}).v]).filter(r => r[1] != null).sort((a, b) => b[1] - a[1]);
  const rr = MKS.map(m => [m.name, (m.metrics || {}).real_rate && (m.metrics.real_rate.v != null ? m.metrics.real_rate.v : m.metrics.real_rate)]).filter(r => typeof r[1] === 'number').sort((a, b) => b[1] - a[1]);
  h += `<div class="bd-2">` + B.card('Policy rates across the region', B.hbar(pr, {unit: '%', d: 2}), {src: {n: 'BIS central bank policy rates, latest month'}, how: 'Longer bars mean tighter money in nominal terms. Compare with inflation before calling a policy tight or loose.'}) + B.card('Real policy rates (policy rate minus inflation)', B.hbar(rr, {unit: ' pp', d: 1}), {tag: B.tag('der'), src: {n: 'Derived from BIS policy rates and national CPI'}, how: 'A positive real rate means money costs more than prices are rising: policy is restrictive. Negative means it is still stimulating.'}) + `</div>`;
  if (D.imfch) h += B.card('What the IMF sees across the region', `<div class="mk-prose">${B.prose(D.imfch.intro || '')}</div><p><a href="#read/imf/primer">Read the IMF chapter</a> · <a href="${esc(D.imfch.slides)}" target="_blank" rel="noopener">Slides</a></p>`, {tag: B.tag('pr')});
  main.innerHTML = h; startAsync();
}

const SMET = [['policy', 'Policy rate', '%', 2, 1], ['real', 'Real policy rate', ' pp', 1, 1], ['cpi', 'Inflation', '%', 1, 1], ['y10', '10-year yield', '%', 2, 1], ['cds', '5-year CDS', ' bp', 0, 1], ['gdpg', 'Real GDP growth', '%', 1, -1], ['ca', 'Current account, % GDP', '%', 1, -1], ['debt', 'Government debt, % GDP', '%', 0, 1], ['aswl5', '5-year asset swap spread', ' bp', 0, 1]];
let SM = 'policy';
function startAsync() {
  Promise.all([cmpReady(), B.maps()]).then(([C, MP]) => {
    const el = $('#st-map'); if (!el) return; const R = MP.regions[REGKEY];
    const draw = () => { const m = SMET.find(z => z[0] === SM), vals = {}; MKS.forEach(k => { const c = C[k.slug]; if (c && c.k[SM] != null) vals[k.slug] = c.k[SM]; });
      const rk = Object.entries(vals).sort((a, b) => b[1] - a[1]);
      el.innerHTML = B.card('The region on one map', `<div class="bd-toggles">${SMET.map(z => `<button data-m="${z[0]}" class="${z[0] === SM ? 'on' : ''}" style="--c:var(--navy)">${esc(z[1])}</button>`).join('')}</div><div class="st-map"><div>${B.mapSvg(R, vals, {link: 1, unit: m[2], d: m[3], dir: m[4], labels: 1, label: m[1] + ' across the region'})}${B.mapLegend(vals, {unit: m[2], d: m[3], dir: m[4]})}</div><div class="st-rank">${rk.map((r, i) => `<a href="#countries/${r[0]}"><span>${i + 1}</span><span>${esc(C[r[0]].n)}</span><b>${fmt(r[1], m[3])}${m[2]}</b></a>`).join('')}</div></div>`, {how: 'Pick a measure with the buttons. Darker red is the high end of the range for this region and teal the low end (reversed where a high reading is good, such as growth or the current account). Click any country to open its page; small markets appear as dots.', src: CMPSRC});
      $$('#st-map [data-m]').forEach(b => b.onclick = () => { SM = b.dataset.m; draw(); }); };
    draw();
    const sm = $('#st-sum'); if (sm) sm.innerHTML = B.card('The markets side by side', summaryTable(MKS.map(m => m.slug).filter(s => C[s]), C, 'mini'), {how: 'One row per market: the six scorecard pillars as bars (0 to 100 across all 39 markets, taller is stronger), then the regime and access facts. Open Country summary for the full qualitative and numeric comparison.', src: CMPSRC}) + `<p><a class="btn" href="#summary">Open the full country summary</a></p>`;
  }).catch(e => console.warn(e));
}
function primerMap() {
  const V = M.vols, isC = v => M.chapters.some(c => c.b === v.key && c.mk);
  const F = V.filter(v => /foundation/i.test(v.volname)), Dk = V.filter(v => /desk|playbook|toolkit/i.test(v.volname) && !isC(v)), Cn = V.filter(v => isC(v) && !F.includes(v)), Hw = V.filter(v => !F.includes(v) && !Dk.includes(v) && !Cn.includes(v));
  const first = v => (M.chapters.find(c => c.b === v.key) || {}).i;
  const tile = v => `<a class="st-vol" href="#learn/${first(v)}"><b>${esc(v.volname)}</b><span>${esc(v.vol)} · ${v.n} chapter${v.n === 1 ? '' : 's'}</span></a>`;
  const col = (t, a) => a.length ? `<div class="st-col"><h4>${t}</h4>${a.map(tile).join('')}</div>` : '';
  const half = Math.ceil(Cn.length / 2);
  return B.card('The whole primer on one page', `<div class="st-primer">${col('Foundations', F)}${col('Countries', Cn.slice(0, half))}${col('Countries, continued', Cn.slice(half))}${col('How it connects', Hw)}${col('The desk', Dk)}</div><details class="bd-more"><summary>Every chapter, by volume</summary><div class="st-chap">${V.map(v => `<div><h5>${esc(v.vol)}: ${esc(v.volname)}</h5>${M.chapters.filter(c => c.b === v.key).map(c => `<a href="#learn/${c.i}"><span>${c.ci}</span>${esc(c.title)}</a>`).join('')}</div>`).join('')}</div></details>`, {how: 'Read left to right: the foundations first, then each country volume, then the volumes that connect the markets, then the desk. Each tile opens the first deep dive of that volume; the list underneath opens any chapter directly, with the full primer text, slides and audio beside it.'});
}
const SC6 = [['room', 'Room'], ['infl', 'Inflation'], ['ext', 'External'], ['fisc', 'Fiscal'], ['grow', 'Growth'], ['cred', 'Credit']];
const scCol = v => v == null ? 'var(--surface2)' : v >= 66 ? 'var(--good)' : v >= 33 ? 'var(--gold)' : 'var(--bad)';
function summaryTable(slugs, C, mode) {
  const q = s => C[s].q || {}, k = s => C[s].k || {};
  const bars = s => `<div class="sm-bars" title="${SC6.map(z => z[1] + ' ' + (C[s].sc && C[s].sc[z[0]] != null ? Math.round(C[s].sc[z[0]]) : '–')).join(', ')}">${SC6.map(z => { const v = (C[s].sc || {})[z[0]]; return `<i style="height:${v == null ? 2 : Math.max(2, v * 0.22)}px;background:${scCol(v)}"></i>`; }).join('')}</div>`;
  const n = (v, d, u) => v == null ? '–' : fmt(v, d) + (u || '');
  if (mode === 'mini') return `<div class="sm-wrap"><table class="sm-tbl"><thead><tr><th>Market</th><th>Scorecard</th><th>Policy</th><th>Inflation</th><th>10-year</th><th>CDS</th><th>Currency regime</th><th>Capital account</th><th>Political risk</th></tr></thead><tbody>${slugs.map(s => `<tr><td><a href="#countries/${s}">${esc(C[s].n)}</a></td><td>${bars(s)}</td><td class="n">${n(k(s).policy, 2, '%')}</td><td class="n">${n(k(s).cpi, 1, '%')}</td><td class="n">${n(k(s).y10, 2, '%')}</td><td class="n">${n(k(s).cds, 0)}</td><td class="small">${esc(q(s).fx || C[s].regime || '')}</td><td>${B.chip(q(s).cap)}</td><td>${B.chip(q(s).prisk)}</td></tr>`).join('')}</tbody></table></div>`;
  if (mode === 'score') return `<div class="sm-wrap"><table class="sm-tbl" id="sm-sc"><thead><tr><th data-s="n">Market</th>${SC6.map(z => `<th data-s="${z[0]}">${z[1]}</th>`).join('')}<th data-s="avg">Average</th></tr></thead><tbody>${slugs.map(s => { const sc = C[s].sc || {}, vv = SC6.map(z => sc[z[0]]).filter(v => v != null), av = vv.length ? vv.reduce((a, b) => a + b, 0) / vv.length : null; return `<tr data-row='${JSON.stringify(Object.assign({n: C[s].n, avg: av}, sc))}'><td><a href="#countries/${s}">${esc(C[s].n)}</a></td>${SC6.map(z => `<td class="n"><span class="sm-sc" style="background:color-mix(in srgb, ${scCol(sc[z[0]])} 28%, var(--surface))">${sc[z[0]] != null ? Math.round(sc[z[0]]) : '–'}</span></td>`).join('')}<td class="n"><b>${av != null ? Math.round(av) : '–'}</b></td></tr>`; }).join('')}</tbody></table></div>`;
  // qualitative
  const QC = [['fx', 'Currency regime'], ['cap', 'Capital account', 1], ['pol', 'Monetary framework'], ['tidx', 'Inflation index targeted'], ['tgt', 'Target'], ['drv', 'Primary drivers of policy'], ['growth', 'Growth model'], ['str', 'Strengths'], ['vul', 'Vulnerabilities'], ['swing', 'Swing factor'], ['prisk', 'Political risk', 1], ['head', 'Head of government'], ['nxt', 'Next election'], ['geo', 'Geopolitical exposure', 1], ['rep', 'Repatriation', 1], ['whtb', 'Withholding tax, bond interest'], ['whtd', 'Withholding tax, dividends'], ['routes', 'Main access routes']];
  const cell = (v, chip) => { if (v == null || v === '') return '–'; if (Array.isArray(v)) return v.slice(0, 3).map(z => `<span class="bd-chipx">${esc(z)}</span>`).join(' '); if (typeof v === 'number') return fmt(v, 1) + '%'; return chip ? B.chip(v) : esc(v); };
  return `<div class="sm-wrap"><table class="sm-tbl"><thead><tr><th>Market</th>${QC.map(c => `<th>${c[1]}</th>`).join('')}</tr></thead><tbody>${slugs.map(s => `<tr><td><a href="#countries/${s}">${esc(C[s].n)}</a></td>${QC.map(c => `<td class="small" style="min-width:${c[2] ? 90 : 160}px">${cell(q(s)[c[0]], c[2])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
let SS = {scope: 'bible', view: 'side'};
function vSummary(p) {
  if (p[0]) SS.view = p[0];
  main.innerHTML = `<h2>Country summary</h2><p class="lede">Every market compared at once: the numbers, the qualities that do not fit in a number, and a scorecard that ranks each one against all 39 markets in the four Bibles.</p><div class="ctrls"><div class="bd-seg" id="ss-s">${[['bible', D.short + ' markets'], ['all', 'All 39 markets']].map(z => `<button data-v="${z[0]}" class="${SS.scope === z[0] ? 'on' : ''}">${z[1]}</button>`).join('')}</div><div class="bd-seg" id="ss-v">${[['side', 'Side by side'], ['num', 'Numbers'], ['qual', 'Qualities'], ['score', 'Scorecard']].map(z => `<button data-v="${z[0]}" class="${SS.view === z[0] ? 'on' : ''}">${z[1]}</button>`).join('')}</div></div><div id="ss-b"><p class="muted">Loading…</p></div>`;
  $$('#ss-s button').forEach(b => b.onclick = () => { SS.scope = b.dataset.v; vSummary([]); });
  $$('#ss-v button').forEach(b => b.onclick = () => { location.hash = 'summary/' + b.dataset.v; });
  return cmpReady().then(C => {
    const L = scopeList(C, SS.scope), body = $('#ss-b');
    const how = {side: 'One row per market. The bars are the six scorecard pillars (taller and greener is stronger); then the latest numbers and the regime, access and politics facts.', num: 'Read down a column to compare markets on one measure: warm (red) is the high end of the range, cool (teal) the low end. Click a market to open it.', qual: 'The qualities that decide how a market trades: the currency regime, the capital account, the monetary framework and what the central bank watches, the growth model, politics and access. Scroll sideways for more columns.', score: 'Each pillar is a percentile from 0 to 100 across all 39 markets: 100 is the strongest reading. Room to cut is the real policy rate; inflation is the distance from target; external averages the current account, the net international investment position and reserves; fiscal averages debt and the budget balance; credit is the five-year CDS. Click a column heading to sort.'}[SS.view];
    const inner = SS.view === 'num' ? heatFor(L, C) : summaryTable(L, C, SS.view === 'side' ? 'mini' : SS.view);
    body.innerHTML = B.card({side: 'All markets side by side', num: 'Numbers heatmap', qual: 'Qualitative comparison', score: 'Scorecard against all 39 markets'}[SS.view], inner, {tag: SS.view === 'score' ? B.tag('der') : SS.view === 'qual' ? B.tag('pr') : B.tag('obs'), how, src: CMPSRC});
    const T = $('#sm-sc'); if (T) $$('th', T).forEach(th => th.onclick = () => { const k = th.dataset.s, tb = $('tbody', T), rows = $$('tr', tb); rows.sort((a, b) => { const x = JSON.parse(a.dataset.row)[k], y = JSON.parse(b.dataset.row)[k]; return k === 'n' ? String(x).localeCompare(y) : (y == null ? -1e9 : y) - (x == null ? -1e9 : x); }); rows.forEach(r => tb.appendChild(r)); });
  });
}

/* ---------- Countries ---------- */
function vCountries(p) {
  const slug = p[0];
  if (!slug || !mk(slug)) {
    main.innerHTML = `<h2>Countries</h2><p class="lede">Choose a market. Each has ${B.SUB.length} views, from the macro picture to the yield curve, central-bank operations and the balance of payments.</p><div class="bd-mgrid">${MKS.map(mcard).join('')}</div>`; return;
  }
  if (p[1] === 'eq') { location.replace('#countries/' + slug + '/mkts/eq'); return; }
  const sub = B.SUB.some(s => s[0] === p[1]) ? p[1] : 'glance';
  main.innerHTML = `<div class="bd-cnav"><div class="bd-cpick"><label>Market <select id="cpick">${MKS.map(m => `<option value="${esc(m.slug)}"${m.slug === slug ? ' selected' : ''}>${esc(m.name)}</option>`).join('')}</select></label></div><nav class="bd-subtabs">${B.SUB.map(s => `<a href="#countries/${slug}/${s[0]}" class="${s[0] === sub ? 'on' : ''}">${esc(s[1])}</a>`).join('')}</nav></div><div id="cview"><p class="muted">Loading ${esc(mk(slug).name)}…</p></div>`;
  $('#cpick').onchange = e => location.hash = 'countries/' + e.target.value + '/' + sub;
  return Promise.all([B.loadCountry(slug), cmpReady().catch(() => null), B.maps().catch(() => null)]).then(([x, c, mp]) => { if (!location.hash.includes(slug)) return; x.CMP = c; x.MAPS = mp; x.REG = REGKEY; x.BIBLE = MKS.map(m => m.slug); $('#cview').innerHTML = B.countryView(x, sub); hooks(x, sub); if (B.afterView) B.afterView(x, sub); tex(); });
}
function hooks(x, sub) {
  $$('.bd-curvectl input').forEach(inp => inp.onchange = () => { const box = inp.closest('.bd-card').querySelector('.bd-curvebox'); const H = B.CURVEHIST[x.C.slug]; const on = $$('.bd-curvectl input', inp.closest('.bd-card')).filter(i => i.checked).map(i => +i.dataset.curvehist); box.innerHTML = B.curve([{n: 'Now (' + (H.asof || '') + ')', pts: H.now, w: 3}].concat(on.map(i => H.hc(H.hist[i]))), {labels: on.length === 0}); });
  $$('[data-shock]').forEach(b => b.onclick = () => { const sh = BDX.shocks[x.D.slug]; b.closest('.bd-card').querySelector('.bd-shkout').innerHTML = B.shockOut(sh[+b.dataset.shock]); $$('[data-shock]', b.parentNode).forEach(z => z.classList.toggle('on', z === b)); });
  const pb = $('.bd-peerbox'); if (pb) cmpReady().then(C => { const peers = MKS.map(m => m.slug); pb.innerHTML = B.card('Peer table: ' + esc(D.short) + ' markets', heatFor(peers, C, x.D.slug), {src: CMPSRC, how: 'Each column is coloured from cool (low) to warm (high) across the markets shown. The selected market is highlighted. Open Compare countries for rankings, overlays and scatter plots.'}); });
  if (sub === 'curves' && !B.CURVEUS) cmpReady().then(() => {});
}

/* ---------- Compare ---------- */
let cmpP = null; const cmpReady = () => cmpP || (cmpP = B.get(CFG.kit + 'cmp.json').then(c => { B.CMP = c; return c; }));
const CMPSRC = [{n: 'Trading Economics latest releases'}, {n: 'IMF World Economic Outlook', u: 'https://www.imf.org/external/datamapper/'}, {n: 'BIS statistics', u: 'https://data.bis.org/'}, {n: 'World Government Bonds', u: 'https://www.worldgovernmentbonds.com/'}, {n: 'IMF BOP/IIP', u: 'https://data.imf.org/'}, {n: 'Federal Reserve H.10 exchange rates (FRED), April to December 2026 month-ends', u: 'https://fred.stlouisfed.org/categories/94'}, {n: 'ECB euro reference rates (USD crosses for CZK, HUF, PLN, RON, TRY, IDR, ILS, PHP)', u: 'https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html'}, {n: 'BCRA, BCRP, Superfinanciera TRM, Banco Central de Chile dólar observado, Central Bank of Nigeria, Vietcombank, SAMA and CBUAE pegs (other currencies)', u: 'https://www.bcra.gob.ar/'}, {n: 'Exchange index closes for April to December 2026 stock-index extensions; S&P 500 from FRED', u: 'https://fred.stlouisfed.org/series/SP500'}, {n: 'Federal Reserve H.10 (FRED DEXCHUS), USD/CNY month-ends', u: 'https://fred.stlouisfed.org/series/DEXCHUS'}, {n: 'CFETS USD/CNY central parity', u: 'https://www.chinamoney.com.cn/ags/ms/cm-u-bk-ccpr/CcprHisNew'}, {n: 'PBoC open market operations (policy rate)', u: 'https://www.pbc.gov.cn/zhengcehuobisi/125207/125213/125431/125475/2026121708493232826/index.html'}];
const MET = [
  ['policy', 'Policy rate', '%', 1, 'Monetary policy'], ['real', 'Real policy rate (policy minus inflation)', 'pp', 1, 'Monetary policy'], ['cpi', 'Inflation, year on year', '%', 1, 'Prices'], ['core', 'Core inflation', '%', 1, 'Prices'],
  ['y10', '10-year government yield', '%', 1, 'Rates'], ['s2s10', 'Curve slope: 10-year minus 2-year', 'bp', 1, 'Rates'], ['irs5', '5-year swap rate', '%', 1, 'Rates'], ['cds', '5-year CDS', 'bp', 1, 'Credit'],
  ['gdpg', 'Real GDP growth, year on year', '%', -1, 'Growth'], ['unemp', 'Unemployment rate', '%', 1, 'Growth'], ['gdppc', 'GDP per head (US$, IMF)', 'US$', -1, 'Growth'], ['gdpusd', 'GDP (US$ bn, IMF)', 'US$ bn', -1, 'Growth'],
  ['debt', 'Government debt', '% GDP', 1, 'Balance sheets'], ['fisc', 'Fiscal balance (IMF, this year)', '% GDP', -1, 'Balance sheets'], ['hh', 'Household debt (BIS)', '% GDP', 1, 'Balance sheets'], ['nfc', 'Company debt (BIS)', '% GDP', 1, 'Balance sheets'], ['gap', 'Credit-to-GDP gap (BIS)', 'pp', 1, 'Balance sheets'], ['dsr', 'Private debt service ratio (BIS)', '% income', 1, 'Balance sheets'], ['cbgdp', 'Central bank assets', '% GDP', 1, 'Balance sheets'], ['cbusd', 'Central bank assets', 'US$ bn', 1, 'Balance sheets'],
  ['ca', 'Current account', '% GDP', -1, 'External'], ['niip', 'Net international investment position', '% GDP', -1, 'External'], ['niipusd', 'Net international investment position', 'US$ bn', -1, 'External'], ['resusd', 'FX reserves', 'US$ bn', -1, 'External'], ['mcap', 'Stock market capitalisation (World Bank)', '% GDP', -1, 'Equities'], ['aswl5', '5-year asset swap spread, bond minus swap', 'bp', 1, 'Rates'], ['aswl10', '10-year asset swap spread, bond minus swap', 'bp', 1, 'Rates'], ['aswu5', '5-year asset swap spread over SOFR (US dollar basis)', 'bp', 1, 'Rates'], ['nds5', '5-year non-deliverable swap rate', '%', 1, 'Rates']
];
const metN = k => (MET.find(m => m[0] === k) || [k, k, ''])[1], metU = k => (MET.find(m => m[0] === k) || ['', '', ''])[2];
function scopeList(C, sc) { const all = Object.keys(C); return sc === 'all' ? all : MKS.map(m => m.slug).filter(s => C[s]); }
function heatFor(slugs, C, hi) {
  const cols = ['policy', 'real', 'cpi', 'y10', 's2s10', 'cds', 'gdpg', 'unemp', 'debt', 'fisc', 'ca', 'niip', 'hh', 'nfc', 'cbgdp'];
  return B.heat(slugs.filter(s => C[s]).map(s => ({n: C[s].n, slug: s, hi: s === hi, v: cols.map(k => C[s].k[k])})), cols.map(k => ({n: metN(k).replace(/\s*\(.*\)/, '').replace('Real policy rate', 'Real rate').replace('Curve slope: 10-year minus 2-year', '10s2s'), t: metN(k) + ' (' + metU(k) + ')', d: ['cds', 's2s10'].includes(k) ? 0 : 1, dir: MET.find(m => m[0] === k)[3]})), {link: 1});
}
let CS = {scope: 'bible', view: 'rank', m: 'policy', x: 'debt', y: 'y10', sel: null, ts: 'policy', cv: 'local'};
function vCompare(p) {
  if (p[0]) CS.view = p[0];
  main.innerHTML = '<p class="muted">Loading the comparison data for all markets…</p>';
  return cmpReady().then(C => drawCompare(C));
}
function drawCompare(C) {
  const list = scopeList(C, CS.scope);
  if (!CS.sel) CS.sel = list.slice(0, 5);
  const views = [['rank', 'Rankings'], ['heat', 'Heatmap'], ['overlay', 'Overlay history'], ['scatter', 'Scatter'], ['curves', 'Curves side by side'], ['fwd', 'FX forwards and basis'], ['bs', 'Balance sheets'], ['ext', 'External position'], ['policy', 'Monetary policy']];
  const metOpts = sel => MET.map(m => `<option value="${m[0]}"${m[0] === sel ? ' selected' : ''}>${esc(m[4] + ': ' + m[1] + ' (' + m[2] + ')')}</option>`).join('');
  let h = `<h2>Compare countries</h2><p class="lede">Put markets side by side on one measure, many measures, or over time. Switch between the ${MKS.length} markets in this Bible and all ${Object.keys(C).length} markets across the four Bibles. Policy rates here are the latest announced rate as each central bank reports it (for the US the top of the federal funds range, for the euro area the main refinancing rate), so they can differ from the monthly BIS series on the Start page, which uses the range midpoint or the deposit rate and ends in November.</p>
  <div class="ctrls bd-cctl"><div class="bd-seg">${[['bible', D.short + ' markets'], ['all', 'All ' + Object.keys(C).length + ' markets']].map(s => `<button data-scope="${s[0]}" class="${CS.scope === s[0] ? 'on' : ''}">${s[1]}</button>`).join('')}</div><div class="bd-seg">${views.map(v => `<button data-view="${v[0]}" class="${CS.view === v[0] ? 'on' : ''}">${v[1]}</button>`).join('')}</div></div><div id="cmpbody"></div>`;
  main.innerHTML = h;
  $$('[data-scope]').forEach(b => b.onclick = () => { CS.scope = b.dataset.scope; CS.sel = null; drawCompare(C); });
  $$('[data-view]').forEach(b => b.onclick = () => { CS.view = b.dataset.view; history.replaceState(null, '', '#compare/' + CS.view); drawCompare(C); });
  const body = $('#cmpbody'); const hiSet = new Set(MKS.map(m => m.slug));
  const pick = () => `<div class="bd-pick">${list.map(s => `<label class="${CS.sel.includes(s) ? 'on' : ''}"><input type="checkbox" data-sel="${s}" ${CS.sel.includes(s) ? 'checked' : ''}> ${esc(C[s].n)}</label>`).join('')}</div>`;
  const bindPick = () => $$('[data-sel]').forEach(i => i.onchange = () => { const s = i.dataset.sel; CS.sel = i.checked ? CS.sel.concat(s).slice(-8) : CS.sel.filter(z => z !== s); drawCompare(C); });
  if (CS.view === 'rank') {
    const r = list.map(s => [C[s].n, C[s].k[CS.m], CS.scope === 'all' && hiSet.has(s)]).filter(x => x[1] != null).sort((a, b) => b[1] - a[1]);
    body.innerHTML = `<div class="ctrls"><label>Measure <select id="cm">${metOpts(CS.m)}</select></label></div>` + B.card(esc(metN(CS.m)) + ' (' + esc(metU(CS.m)) + ')', B.hbar(r, {d: ['cds', 's2s10', 'gdppc', 'cbusd', 'niipusd', 'resusd', 'gdpusd'].includes(CS.m) ? 0 : 1, lw: 160}) + `<p class="tiny muted">${list.length - r.length ? (list.length - r.length) + ' markets have no value for this measure: ' + list.filter(s => C[s].k[CS.m] == null).map(s => C[s].n).join(', ') + '.' : ''}</p>`, {src: CMPSRC, how: 'Markets are sorted from highest to lowest. ' + (CS.scope === 'all' ? 'Gold bars are the markets in this Bible.' : '') + ' Dates differ a little between countries because each releases data on its own calendar.'});
    $('#cm').onchange = e => { CS.m = e.target.value; drawCompare(C); };
  } else if (CS.view === 'heat') {
    body.innerHTML = B.card('Heatmap of the key measures', heatFor(list, C), {src: CMPSRC, how: 'Read down a column to compare markets on one measure: warm (red) is the high end of the range, cool (teal) the low end. For growth, the fiscal balance, the current account and the net external position the colours are reversed, so warm always means more stretched. Click a market to open its dashboard.'});
  } else if (CS.view === 'overlay') {
    const TS = [['policy', 'Policy rate, %'], ['cpi', 'Inflation, %'], ['y10', '10-year yield, %'], ['fx', 'Currency, rebased to 100 in Jan 2015 (higher = local currency weaker for most pairs)'], ['stock', 'Stock index, rebased to 100 in Jan 2015'], ['res', 'FX reserves, rebased to 100 in Jan 2015'], ['cbusd', 'Central bank assets, US$ bn'], ['debt', 'Government debt, % of GDP (IMF, with forecasts)'], ['ca', 'Current account, % of GDP (IMF, with forecasts)'], ['gdp', 'Real GDP growth, % (IMF, with forecasts)'], ['hh', 'Household debt, % of GDP (BIS)'], ['nfc', 'Company debt, % of GDP (BIS)']];
    const reb = ['fx', 'stock', 'res'].includes(CS.ts);
    const S = CS.sel.filter(s => C[s] && C[s].ts[CS.ts]).map(s => { let pts = C[s].ts[CS.ts]; if (reb) { const b = pts.find(q => q[0] >= '2015'); if (b && b[1]) pts = pts.filter(q => q[0] >= '2015').map(q => [q[0], +(q[1] / b[1] * 100).toFixed(2)]); } return {n: C[s].n, pts}; });
    body.innerHTML = `<div class="ctrls"><label>Series <select id="cts">${TS.map(t => `<option value="${t[0]}"${t[0] === CS.ts ? ' selected' : ''}>${esc(t[1])}</option>`).join('')}</select></label></div>${pick()}` + B.card(esc(TS.find(t => t[0] === CS.ts)[1]), B.ts(S, {from: ['debt', 'ca', 'gdp'].includes(CS.ts) ? 1995 : 2005, band: ['debt', 'ca', 'gdp'].includes(CS.ts) ? [[2026, 2032, 'IMF forecast']] : null, h: 320}), {src: CMPSRC, how: 'Tick up to eight markets. Hover over the chart to read every line at one date. Rebased series start at 100 so you can compare percentage moves.'});
    $('#cts').onchange = e => { CS.ts = e.target.value; drawCompare(C); }; bindPick();
  } else if (CS.view === 'scatter') {
    const pts = list.map(s => ({n: C[s].n, x: C[s].k[CS.x], y: C[s].k[CS.y], hi: CS.scope === 'all' && hiSet.has(s)}));
    body.innerHTML = `<div class="ctrls"><label>Across <select id="cx">${metOpts(CS.x)}</select></label><label>Up <select id="cy">${metOpts(CS.y)}</select></label></div>` + B.card(esc(metN(CS.y)) + ' against ' + esc(metN(CS.x)), B.scatter(pts, {xl: metN(CS.x) + ' (' + metU(CS.x) + ')', yl: metN(CS.y) + ' (' + metU(CS.y) + ')', fit: 1}), {src: CMPSRC, how: 'Each dot is a market. The dashed line is the simple best fit: markets above it have a higher ' + metN(CS.y).toLowerCase() + ' than their ' + metN(CS.x).toLowerCase() + ' alone would suggest. Try government debt against the 10-year yield, or the current account against CDS.'});
    $('#cx').onchange = e => { CS.x = e.target.value; drawCompare(C); }; $('#cy').onchange = e => { CS.y = e.target.value; drawCompare(C); };
  } else if (CS.view === 'curves') {
    const kind = CS.cv; const S = CS.sel.filter(s => C[s]).map(s => ({n: C[s].n, pts: (kind === 'irs' ? C[s].irs : kind === 'xc' ? (C[s].xc || {}).rl : kind === 'nds' ? C[s].nds : kind === 'aswl' ? (C[s].asw || {}).l : kind === 'aswu' ? (C[s].asw || {}).u : C[s].curve) || []})).filter(s => s.pts.length);
    body.innerHTML = `<div class="ctrls bd-seg">${[['local', 'Government bond curves'], ['irs', 'Swap curves'], ['nds', 'Non-deliverable swap curves'], ['xc', 'Cross-currency curves'], ['aswl', 'Asset swap spreads against local swaps'], ['aswu', 'Asset swap spreads over SOFR']].map(k => `<button data-cv="${k[0]}" class="${kind === k[0] ? 'on' : ''}">${k[1]}</button>`).join('')}</div>${pick()}` + B.card(kind === 'nds' ? 'Non-deliverable swap curves (offshore, settled in US dollars)' : kind === 'aswl' ? 'Asset swap spreads: government yield minus swap rate, bp' : kind === 'aswu' ? 'Asset swap spreads over SOFR after swapping into US dollars, bp' : kind === 'irs' ? 'Interest-rate swap curves' : kind === 'xc' ? 'Cross-currency swap curves: local yields implied by FX forwards' : 'Local-currency government bond curves', B.curve(S, {labels: false, h: 320, unit: /^asw/.test(kind) ? 'bp' : undefined}), {tag: /^asw/.test(kind) ? B.tag('der') : kind === 'xc' ? B.tag('der') : '', src: kind === 'nds' ? [{n: 'DTCC public swap data (CFTC swap data repository), 4–18 December 2026', u: 'https://pddata.dtcc.com/ppd/cftcdashboard'}] : /^asw/.test(kind) ? [{n: 'Derived from World Government Bonds, BlueGamma, DTCC and Investing.com forwards'}] : kind === 'irs' ? [{n: 'BlueGamma swap rates', u: 'https://www.bluegamma.io/swap-rates'}] : kind === 'xc' ? [{n: 'Investing.com forward rates, 19 December 2026', u: 'https://www.investing.com/currencies/forward-rates'}, {n: 'BlueGamma USD SOFR swaps', u: 'https://www.bluegamma.io/swap-rates'}] : [{n: 'World Government Bonds', u: 'https://www.worldgovernmentbonds.com/'}], how: 'Level tells you the cost of money in each currency; slope tells you what the market expects next. A curve that slopes down is pricing rate cuts.'}) +
      B.card('Curve summary', `<table class="bd-tbl"><thead><tr><th>Market</th><th>2-year</th><th>10-year</th><th>10s2s, bp</th><th>5-year swap</th><th>5-year CDS, bp</th><th>Rating</th></tr></thead><tbody>${list.map(s => `<tr class="${CS.sel.includes(s) ? 'hi' : ''}"><td><a href="#countries/${s}/curves">${esc(C[s].n)}</a></td><td class="n">${fmt(C[s].k.y2, 2)}</td><td class="n">${fmt(C[s].k.y10, 2)}</td><td class="n">${fmt(C[s].k.s2s10, 0)}</td><td class="n">${fmt(C[s].k.irs5, 2)}</td><td class="n">${fmt(C[s].k.cds, 0)}</td><td>${esc(C[s].k.rating || '–')}</td></tr>`).join('')}</tbody></table>`, {src: [{n: 'World Government Bonds'}, {n: 'BlueGamma'}]});
    $$('[data-cv]').forEach(b => b.onclick = () => { CS.cv = b.dataset.cv; drawCompare(C); }); bindPick();
  } else if (CS.view === 'fwd') {
    const L2 = list.filter(s => C[s].xc), miss = list.filter(s => !C[s].xc && s !== 'united-states').map(s => C[s].n);
    const bar = (k, d) => B.hbar(L2.map(s => [C[s].n, C[s].xc[k]]).filter(r => r[1] != null).sort((a, b) => b[1] - a[1]), {d, lw: 150, unit: k[0] === 'b' ? ' bp' : '%'});
    body.innerHTML = `<p class="lede">What it costs to hedge each currency against the US dollar, and whether dollars are scarce in its FX market. The forward premium is set by the interest-rate gap; the basis is what is left over.</p><div class="bd-2">${B.card('1-year forward premium against the dollar, % a year', bar('p1', 2), {tag: B.tag('der'), src: [{n: 'Investing.com forward rates, 19 December 2026', u: 'https://www.investing.com/currencies/forward-rates'}], how: 'Shown for every market as local currency per dollar (pairs such as EUR/USD are flipped). A positive number means the forward is above spot, so a dollar investor who hedges back earns roughly this much extra a year (and a local borrower pays it to hedge dollar debt). It mostly mirrors the interest-rate gap with the US.'})}${B.card('1-year cross-currency basis, bp', bar('b1', 0), {tag: B.tag('der'), src: [{n: 'Investing.com forward rates'}, {n: 'BlueGamma swap rates', u: 'https://www.bluegamma.io/swap-rates'}], how: 'Forward-implied local yield minus the local swap rate. Negative means borrowing dollars through the FX market costs more than the rate gap implies: dollars are in demand. Markets without a free local swap curve are left out.'})}</div>` +
      B.card('Forwards and basis, market by market', `<div class="bd-tblwrap"><table class="bd-tbl"><thead><tr><th>Market</th><th>Pair</th><th>Spot</th><th>1-year forward</th><th>3-month premium, % a year</th><th>1-year premium, % a year</th><th>1-year implied yield</th><th>1-year basis, bp</th><th>5-year basis, bp</th></tr></thead><tbody>${L2.map(s => { const x = C[s].xc, d = x.spot < 10 ? 4 : 2; return `<tr class="${CS.sel.includes(s) ? 'hi' : ''}"><td><a href="#countries/${s}/curves">${esc(C[s].n)}</a></td><td>${esc(x.pair)}</td><td class="n">${fmt(x.spot, d)}</td><td class="n">${fmt(x.f1, d)}</td><td class="n">${fmt(x.p3, 2)}</td><td class="n">${fmt(x.p1, 2)}</td><td class="n">${fmt(x.r1, 2)}</td><td class="n">${fmt(x.b1, 0)}</td><td class="n">${fmt(x.b5, 0)}</td></tr>`; }).join('')}</tbody></table></div>` + (miss.length ? B.gap('No usable forward quotes for ' + miss.map(esc).join(', ') + '.') : ''), {tag: B.tag('der'), src: [{n: 'Investing.com forward rates, 19 December 2026', u: 'https://www.investing.com/currencies/forward-rates'}, {n: 'BlueGamma swap rates'}, {n: 'World Government Bonds'}], how: 'Each row turns observed forward points into an outright forward, an annual premium and the local yield implied by covered interest parity. Open a market for the full forward curve and a worked hedge.'});
  } else if (CS.view === 'bs') {
    const rows = list.map(s => { const k = C[s].k; return [C[s].n, k.debt, k.hh, k.nfc, k.cbgdp, k.gdpusd]; });
    const sb = B.sbar(rows.map(r => r[0]), [{n: 'Government', d: rows.map(r => r[1]), c: 'var(--navy)'}, {n: 'Households', d: rows.map(r => r[2]), c: 'var(--gold)'}, {n: 'Companies', d: rows.map(r => r[3]), c: 'var(--teal)'}], {unit: '% GDP', h: 300});
    body.innerHTML = B.card('Debt by sector, % of GDP', sb, {src: CMPSRC, how: 'Each column stacks government, household and company debt. Total non-financial debt above about 250% of GDP is high by international standards.'}) +
      B.card('Balance sheets in US dollars and local currency', `<table class="bd-tbl"><thead><tr><th>Market</th><th>GDP, US$ bn</th><th>Government debt, US$ bn</th><th>Household debt, US$ bn</th><th>Company debt, US$ bn</th><th>Central bank assets, US$ bn</th><th>Central bank assets, local bn</th><th>Net external position, US$ bn</th></tr></thead><tbody>${list.map(s => { const k = C[s].k, g = k.gdpusd; const u = v => v != null && g ? B.bn(v / 100 * g) : '–'; return `<tr><td><a href="#countries/${s}/bs">${esc(C[s].n)}</a></td><td class="n">${B.bn(g)}</td><td class="n">${u(k.debt)}</td><td class="n">${u(k.hh)}</td><td class="n">${u(k.nfc)}</td><td class="n">${B.bn(k.cbusd)}</td><td class="n">${B.bn(k.cblcu)} ${esc(C[s].ccy || '')}</td><td class="n">${B.bn(k.niipusd)}</td></tr>`; }).join('')}</tbody></table>`, {tag: B.tag('der'), src: CMPSRC, how: 'Dollar levels for debt are derived from shares of GDP and IMF nominal GDP in dollars; central-bank assets and the external position are observed in dollars.'});
  } else if (CS.view === 'ext') {
    const pts = list.map(s => ({n: C[s].n, x: C[s].k.ca, y: C[s].k.niip, hi: CS.scope === 'all' && hiSet.has(s)}));
    body.innerHTML = B.card('Flow against stock: current account and net external position', B.scatter(pts, {xl: 'Current account, % GDP', yl: 'Net international investment position, % GDP', fit: 0}), {src: CMPSRC, how: 'Bottom left is the vulnerable corner: a country still running deficits while already owing the world a lot. Top right are the creditors.'}) +
      `<div class="bd-2">${B.card('FX reserves, US$ bn', B.hbar(list.map(s => [C[s].n, C[s].k.resusd]).filter(r => r[1] != null).sort((a, b) => b[1] - a[1]), {d: 0, lw: 150}), {src: CMPSRC})}${B.card('Current account, % of GDP', B.hbar(list.map(s => [C[s].n, C[s].k.ca]).filter(r => r[1] != null).sort((a, b) => b[1] - a[1]), {d: 1, lw: 150}), {src: CMPSRC})}</div>`;
  } else if (CS.view === 'policy') {
    body.innerHTML = B.card('How policy is run, market by market', `<table class="bd-tbl"><thead><tr><th>Market</th><th>Central bank and regime</th><th>Policy rate</th><th>Inflation</th><th>Real rate</th><th>Main instrument</th></tr></thead><tbody>${list.map(s => `<tr><td><a href="#countries/${s}/policy">${esc(C[s].n)}</a></td><td class="small">${esc(C[s].regime || '')}</td><td class="n">${C[s].k.policy == null && C[s].k.policy_note ? `<span title="${esc(C[s].k.policy_note)}">None since Jul 2025</span>` : fmt(C[s].k.policy, 2)}</td><td class="n">${fmt(C[s].k.cpi, 1)}</td><td class="n">${fmt(C[s].k.real, 1)}</td><td class="small">${esc(C[s].instr || '')}</td></tr>`).join('')}</tbody></table>`, {src: CMPSRC, how: 'Regime and instrument come from each market’s monetary-policy supplement; rates are the latest observations.'}) +
      `${pick()}` + B.card('Policy rates over time', B.ts(CS.sel.filter(s => C[s]).map(s => ({n: C[s].n, pts: C[s].ts.policy})), {from: 2005, h: 300, unit: '%'}), {src: [{n: 'BIS central bank policy rates', u: 'https://data.bis.org/topics/CBPOL'}]});
    bindPick();
  }
}

/* ---------- Learn ---------- */
function bundle(c) { return B.get('desk/dd/' + c.b + '.json').then(d => d[c.i]); }
B.featCard = x => { const cs = (x.ch || []).map(chap).filter(Boolean); if (!cs.length) return ''; const ext = (u, t) => u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${t}</a>` : ''; return `<div class="bd-feat" style="background:var(--surface);border:1px solid var(--rule);border-left:4px solid var(--gold);border-radius:.6rem;padding:.8rem .9rem;margin:.4rem 0 .9rem"><span class="tag">${esc(x.tag || 'Featured')}</span><b style="display:block;margin:.3rem 0;font-size:1.05rem;line-height:1.3">${esc(x.title)}</b><p class="small" style="margin:0 0 .6rem">${esc(x.blurb || '')}</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr));gap:.6rem">${cs.map(c => `<div style="border:1px solid var(--rule);border-radius:.5rem;padding:.55rem .65rem"><span class="tag">${esc(c.vol)} · ${esc(c.ci)}</span><b style="display:block;margin:.25rem 0;line-height:1.3">${esc(c.title)}</b>${c.cue ? `<p class="small muted" style="margin:0 0 .4rem">${esc(c.cue)}</p>` : ''}<div class="bd-links" style="display:flex;flex-wrap:wrap;gap:.25rem .2rem"><a href="#learn/${c.i}">Deep dive</a>${ext(c.primer, 'Primer (PDF)')}${ext(c.slides, 'Slides (PDF)')}${ext(c.pptx, 'Slides (PowerPoint)')}</div></div>`).join('')}</div></div>`; };
B.chCard = c => `<a class="bd-ccard" href="#learn/${c.i}"><span class="tag">${esc(c.vol)} · ${esc(c.ci)}</span><b>${esc(c.title)}</b><p class="small">${esc(c.big || '')}</p>${c.cue ? `<span class="cue">${esc(c.cue)}</span>` : ''}</a>`;
let LF = '';
function vLearn(p) {
  if (p[0] != null && p[0] !== '' && chap(p[0])) return vModule(chap(p[0]), p[1]);
  const vols = M.vols;
  main.innerHTML = `<h2>Learn: ${M.chapters.length} deep dives</h2><p class="lede">Every chapter of the primer as a visual module: the picture, how it works, the maths, a worked example, desk rules, history, a quiz, flashcards, and the full chapter with audio beside it.</p><div class="ctrls"><input id="lf" type="search" placeholder="Filter chapters, for example: swap, Brazil, balance of payments" value="${esc(LF)}" style="min-width:min(520px,100%)"></div><div id="lv">${vols.map(v => `<section class="bd-vol" data-vol="${esc(v.vol)}"><h3 class="bd-h">${esc(v.vol)}: ${esc(v.volname)} <span class="muted small">${v.n} chapters</span></h3>${(BDX.ideas && BDX.ideas.vols || []).filter(x => x.vol === v.vol).map(x => `<p class="small muted">${esc(x.blurb)}</p>`).join('')}${(M.feats || []).filter(x => x.vol === v.vol).map(B.featCard).join('')}<div class="bd-cards">${M.chapters.filter(c => c.vol === v.vol).map(B.chCard).join('')}</div></section>`).join('')}</div>`;
  const f = () => { LF = $('#lf').value.toLowerCase(); $$('.bd-ccard').forEach(a => a.hidden = LF && !a.textContent.toLowerCase().includes(LF)); $$('.bd-feat').forEach(a => a.hidden = LF && !a.textContent.toLowerCase().includes(LF)); $$('.bd-vol').forEach(s => s.hidden = LF && !$$('.bd-ccard', s).some(a => !a.hidden) && !s.querySelector('h3').textContent.toLowerCase().includes(LF)); };
  $('#lf').oninput = f; if (LF) f();
}
const STEPS = [['pic', 'The picture'], ['how', 'How it works'], ['maths', 'The maths'], ['work', 'Worked example'], ['desk', 'On the desk'], ['hist', 'History'], ['check', 'Check yourself'], ['terms', 'Terms'], ['full', 'Full chapter']];
function vModule(c, step) {
  main.innerHTML = `<p class="muted">Loading ${esc(c.title)}…</p>`;
  return bundle(c).then(d => {
    if (!d) { main.innerHTML = B.gap('This deep dive is not available yet. The full chapter is below.') + reader(c, 'primer'); mountReader(); return; }
    const i = M.chapters.indexOf(c), prev = M.chapters[i - 1], next = M.chapters[i + 1];
    const m = c.mk && mk(c.mk);
    let h = `<div class="bd-mhead"><a href="#learn" class="crumb">← All deep dives</a>${m ? ` · <a class="crumb" href="#countries/${m.slug}">${esc(m.name)} dashboard</a>` : ''}<p class="eyebrow">${esc(c.vol)}: ${esc(c.volname)} · Chapter ${esc(c.ci)}</p><h2>${esc(c.title)}</h2><p class="bd-big">${esc(d.big_idea || '')}</p></div>`;
    h += `<nav class="qsteps">${STEPS.map((s, k) => `<button data-go="${s[0]}"><span class="qn">${k + 1}</span>${s[1]}</button>`).join('')}<button data-film="${c.i}"><span class="qn">▶</span>Film</button></nav>`;
    // 1 picture
    h += `<section class="bd-step" id="st-pic"><h3 class="bd-h"><span class="qn">1</span> The picture</h3><div class="bd-2"><div class="idea"><b>The idea</b><div class="mk-prose">${B.prose(d.big_idea || '')}</div></div><div class="idea bd-an"><b>Think of it like this</b><div class="mk-prose">${B.prose(d.analogy || '')}</div>${d.cue ? `<p class="cue">Recall cue: ${esc(d.cue)}</p>` : ''}</div></div>`;
    if ((d.key_numbers || []).length) h += `<div class="nums bd-nums">${d.key_numbers.map(k => `<div class="num"><b>${esc(k.v)}</b><span>${esc(k.l)}</span><small>${esc(k.src || '')}</small></div>`).join('')}</div>`;
    h += `<div class="bd-2">${(d.visuals || []).map(v => B.dvis(v)).join('')}</div></section>`;
    // 2 how
    h += `<section class="bd-step" id="st-how"><h3 class="bd-h"><span class="qn">2</span> How it works</h3>${(d.sections || []).map((s, k) => `<div class="bd-sec"><div class="bd-sech"><b>${esc(s.t)}</b>${s.page ? `<a class="chip" href="#learn/${c.i}/full" data-page="${s.page}">page ${s.page}</a>` : ''}</div><div class="mk-prose">${B.prose(s.plain)}</div>${(s.chain || []).length ? B.flow(s.chain.map((x, j) => ({id: 'c' + j, label: x, detail: ''})), s.chain.slice(1).map((x, j) => ({from: 'c' + j, to: 'c' + (j + 1)}))) : ''}${B.list(s.points)}</div>`).join('')}</section>`;
    // 3 maths
    const f = d.formula || {};
    h += `<section class="bd-step" id="st-maths"><h3 class="bd-h"><span class="qn">3</span> The maths</h3>${f.latex ? `<div class="qmath"><p class="eyebrow">${esc(f.name || '')}</p><div class="bd-tex">\\[${f.latex.replace(/\\\\/g, '\\')}\\]</div>${(f.symbols || []).length ? `<table class="bd-tbl">${f.symbols.map(s => `<tr><td><b>${esc(s[0])}</b></td><td>${esc(s[1])}</td></tr>`).join('')}</table>` : ''}<div class="mk-prose">${B.prose(f.says || '')}</div></div>` : '<p class="muted">This chapter is descriptive and has no central formula.</p>'}</section>`;
    const w = d.worked || {};
    h += `<section class="bd-step" id="st-work"><h3 class="bd-h"><span class="qn">4</span> Worked example</h3>${w.title ? `<div class="work"><b>${esc(w.title)}</b><ol>${(w.steps || []).map(s => `<li>${esc(s)}</li>`).join('')}</ol><div class="verdict">${esc(w.result || '')}</div></div>` : ''}</section>`;
    h += `<section class="bd-step" id="st-desk"><h3 class="bd-h"><span class="qn">5</span> On the desk</h3><div class="bd-2"><div class="bd-card"><h4>Desk rules</h4>${B.list(d.desk_rules)}</div><div class="bd-card"><h4>Common confusions</h4>${(d.confusions || []).map(x => `<div class="bd-conf"><p class="down">✗ ${esc(x.wrong)}</p><p class="up">✓ ${esc(x.right)}</p></div>`).join('')}</div></div></section>`;
    h += `<section class="bd-step" id="st-hist"><h3 class="bd-h"><span class="qn">6</span> History</h3><div class="bd-tl">${(d.history || []).map(x => `<div><span>${esc(x.year)}</span><b>${esc(x.event)}</b><small>${esc(x.lesson)}</small></div>`).join('')}</div></section>`;
    h += `<section class="bd-step" id="st-check"><h3 class="bd-h"><span class="qn">7</span> Check yourself</h3><div class="bd-quiz">${(d.quiz || []).map((q, k) => `<div class="bd-q" data-ans="${q.answer}"><b>${k + 1}. ${esc(q.q)}</b>${q.options.map((o, j) => `<button data-opt="${j}">${esc(o)}</button>`).join('')}<p class="bd-why" hidden>${esc(q.why)}</p></div>`).join('')}</div><h4>Flashcards: tap to turn over</h4><div class="bd-flash">${(d.flash || []).map(x => `<button class="bd-fc"><span>${esc(x.q)}</span><span hidden>${esc(x.a)}</span></button>`).join('')}</div></section>`;
    h += `<section class="bd-step" id="st-terms"><h3 class="bd-h"><span class="qn">8</span> Terms</h3><dl class="bd-dl">${(d.glossary || []).map(g => `<dt>${esc(g.term)}</dt><dd>${esc(g.def)}</dd>`).join('')}</dl></section>`;
    h += `<section class="bd-step" id="st-full"><h3 class="bd-h"><span class="qn">9</span> The full chapter</h3>${reader(c, 'primer')}</section>`;
    h += `<div class="pager">${prev ? `<a class="btn" href="#learn/${prev.i}">← ${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a class="btn" href="#learn/${next.i}">${esc(next.title)} →</a>` : ''}</div>`;
    main.innerHTML = h;
    $$('[data-go]').forEach(b => b.onclick = () => document.getElementById('st-' + b.dataset.go).scrollIntoView({behavior: 'smooth'}));
    $$('[data-film]').forEach(b => b.onclick = () => location.hash = 'films/ch/' + c.i);
    $$('.bd-q button').forEach(b => b.onclick = () => { const q = b.closest('.bd-q'), a = +q.dataset.ans; $$('button', q).forEach((z, j) => { z.disabled = true; z.classList.toggle('ok', j === a); z.classList.toggle('no', z === b && j !== a); }); q.querySelector('.bd-why').hidden = false; });
    $$('.bd-fc').forEach(b => b.onclick = () => { const s = b.querySelectorAll('span'); s[0].hidden = !s[0].hidden; s[1].hidden = !s[1].hidden; b.classList.toggle('on'); });
    $$('[data-page]').forEach(a => a.onclick = e => { e.preventDefault(); document.getElementById('st-full').scrollIntoView({behavior: 'smooth'}); RD.goto && RD.goto(+a.dataset.page); });
    tex(); mountReader();
    if (step) { const el = document.getElementById('st-' + step); if (el) setTimeout(() => el.scrollIntoView(), 50); }
  });
}
function tex() { if (window.renderMathInElement) renderMathInElement(main, {delimiters: [{left: '\\[', right: '\\]', display: true}, {left: '\\(', right: '\\)', display: false}], throwOnError: false}); }

/* ---------- In-page reader (PDF.js) ---------- */
const RD = {};
function reader(c, kind) {
  const url = kind === 'slides' ? c.slides : c.primer;
  return `<div class="bd-reader" data-url="${esc(url)}" data-p="${esc(c.primer)}" data-s="${esc(c.slides)}"><div class="bd-rbar"><div class="bd-seg"><button data-rk="primer" class="${kind !== 'slides' ? 'on' : ''}">Chapter text</button><button data-rk="slides" class="${kind === 'slides' ? 'on' : ''}">Slides</button></div><button data-rp="-1" class="btn">‹ Previous page</button><span class="bd-rpg">Page – of –</span><button data-rp="1" class="btn">Next page ›</button><a class="btn" href="${esc(c.listen)}">${/^#films/.test(c.listen || '') ? 'Watch the narrated film' : 'Listen to this chapter'}</a><a class="btn" href="${esc(c.primer)}" target="_blank" rel="noopener">Open the primer PDF</a>${c.slides ? `<a class="btn" href="${esc(c.slides)}" target="_blank" rel="noopener">Open the slides PDF</a>` : ''}${c.pptx ? `<a class="btn" href="${esc(c.pptx)}" download>Download the PowerPoint</a>` : ''}</div><div class="bd-rcan"><p class="muted">Loading the chapter…</p></div></div>`;
}
let PDFJS = null;
function mountReader() {
  const el = $('.bd-reader'); if (!el) return;
  const load = url => {
    el.dataset.url = url; const can = el.querySelector('.bd-rcan'); can.innerHTML = '<p class="muted">Loading the chapter…</p>';
    (PDFJS ? Promise.resolve(PDFJS) : import(new URL(CFG.kit + 'pdfjs/pdf.min.mjs', location.href).href).then(m => { m.GlobalWorkerOptions.workerSrc = new URL(CFG.kit + 'pdfjs/pdf.worker.min.mjs', location.href).href; PDFJS = m; return m; }))
      .then(pdfjs => pdfjs.getDocument({url}).promise).then(doc => {
        let pg = 1; const n = doc.numPages;
        const draw = () => { el.querySelector('.bd-rpg').textContent = 'Page ' + pg + ' of ' + n; doc.getPage(pg).then(page => { const w = Math.min(can.clientWidth || 800, 980); const v0 = page.getViewport({scale: 1}); const sc = w / v0.width * (window.devicePixelRatio || 1); const vp = page.getViewport({scale: sc}); const cv = document.createElement('canvas'); cv.width = vp.width; cv.height = vp.height; cv.style.width = '100%'; page.render({canvasContext: cv.getContext('2d'), viewport: vp}).promise.then(() => { can.innerHTML = ''; can.appendChild(cv); }); }); };
        RD.goto = p => { pg = Math.max(1, Math.min(n, p)); draw(); };
        $$('[data-rp]', el).forEach(b => b.onclick = () => RD.goto(pg + +b.dataset.rp)); draw();
      }).catch(e => { can.innerHTML = B.gap('The chapter could not be shown here (' + esc(e.message) + '). Use “Open the primer PDF” or “Open the slides PDF”.'); });
  };
  $$('[data-rk]', el).forEach(b => b.onclick = () => { $$('[data-rk]', el).forEach(z => z.classList.toggle('on', z === b)); load(b.dataset.rk === 'slides' ? el.dataset.s : el.dataset.p); });
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); load(el.dataset.url); } }, {rootMargin: '400px'}); io.observe(el);
}

/* ---------- Films ---------- */
function filmList() {
  const F = [];
  MKS.forEach(m => { const chs = M.chapters.filter(c => c.mk === m.slug); if (chs.length) F.push({id: m.slug, name: m.name, sub: chs.length + ' chapters', chs}); });
  M.vols.forEach(v => { const chs = M.chapters.filter(c => c.vol === v.vol && !c.mk); if (chs.length) F.push({id: 'vol-' + v.key, name: v.vol + ': ' + v.volname, sub: chs.length + ' chapters', chs}); });
  return F;
}
const FILMS = (window.BDFILMS || {});
/* recorded chapter narration (warm voice), with device speech as fallback */
const CHB = {'asia-macro-traders-bible': 'asia', 'g10-rates-traders-bible': 'g10', 'ceemea-macro-traders-bible': 'ceemea', 'latin-america-macro-traders-bible': 'latam'};
const CHAPA_HOST = b => 'https://art-of-learning-chap-' + b + '.pplx.app/chap/'; const CHAPA_BASE = '';
let CHAPA = null; const chapAud = () => CHAPA || (CHAPA = (() => { const b = CHB[location.pathname.split('/').filter(Boolean)[0]]; return b ? new Promise(res => { const t = document.createElement('script'); t.src = CHAPA_HOST(b) + b + '.chap.js'; t.onload = () => res(window.BDCHAPA || null); t.onerror = () => res(null); document.head.appendChild(t); setTimeout(() => res(window.BDCHAPA || null), 6000); }) : Promise.resolve(null); })());
const chapKey = (c, k) => { const b = CHB[location.pathname.split('/').filter(Boolean)[0]]; return b + '-' + String(c.i).padStart(3, '0') + '-' + k; };
let FAUD = null;
function vFilms(p) {
  const F = filmList();
  if (p[0] === 'ch' && chap(p[1])) return player({id: 'ch' + p[1], name: chap(p[1]).title, chs: [chap(p[1])]});
  const f = F.find(x => x.id === p[0]); if (f) return player(f);
  if (p[0] === 'story' && p[1]) { main.innerHTML = `<a href="#films" class="crumb">← All films</a><div id="fm-main"></div>`; return B.storyFilm(document.getElementById('fm-main'), p[1]); }
  main.innerHTML = `<h2>Films</h2><p class="lede">${F.length} films: one for every market and one for each volume of foundations and cross-market chapters. Each film is a sequence of animated diagrams with narration, three scenes per chapter, with a scene list and full transcript.</p><h3>Country story films</h3><p class="small">One narrated film per market: the country's story from its history to what a trader watches today, with charts drawn from the desk's data.</p><div class="bd-filmgrid" id="fm-cards"></div><h3>Chapter and market films</h3><div class="bd-filmgrid">${F.map(x => `<a class="bd-film" href="#films/${esc(x.id)}"><span class="bd-play">▶</span><b>${esc(x.name)}</b><small>${esc(x.sub)} · about ${Math.round(x.chs.length * 3 * 0.6)} minutes${FILMS[x.id] ? ' · video with narration' : ''}</small></a>`).join('')}</div>`;
  B.storyCards(MKS.map(m => m.slug)).then(h => { const el = document.getElementById('fm-cards'); if (el) el.innerHTML = h || '<p class="muted">Country films are being prepared.</p>'; });
}
function player(f) {
  main.innerHTML = `<p class="muted">Loading the film…</p>`;
  return Promise.all(f.chs.map(c => bundle(c).then(d => ({c, d})).catch(() => ({c, d: null})))).then(rs => {
    const sc = []; rs.forEach(({c, d}) => { if (!d) return; (d.film || []).forEach((s, k) => sc.push({c, d, k, v: (d.visuals || [])[(s.visual || 1) - 1] || (d.visuals || [])[0], say: s.say})); });
    return chapAud().then(CA => {
    sc.forEach(x => { const a = CA && CA.a && CA.a[chapKey(x.c, x.k)]; if (a) { x.aud = (CA.base || CHAPA_BASE) + chapKey(x.c, x.k) + '.m4a'; x.say = a[1] || x.say; x.dur = a[0]; } });
    if (!sc.length) { main.innerHTML = B.gap('No scenes are available for this film yet.'); return; }
    const vid = FILMS[f.id];
    main.innerHTML = `<a href="#films" class="crumb">← All films</a><h2>${esc(f.name)}</h2>${vid ? `<div class="bd-video"><video controls preload="metadata" src="${esc(vid.video)}" ${vid.poster ? `poster="${esc(vid.poster)}"` : ''}></video><p class="src">Narrated video version. The animated scenes below follow the same script.</p></div>` : ''}<div class="bd-player"><div class="bd-stage"><div class="bd-scene"></div><div class="bd-cap"></div><div class="bd-pctl"><button class="btn" data-pp="prev">‹</button><button class="btn bd-pbtn" data-pp="play">▶ Play with narration</button><button class="btn" data-pp="next">›</button><label class="tiny"><input type="checkbox" id="voice" checked> Spoken narration</label><label class="tiny">Speed <select id="spd"><option>0.9</option><option selected>1</option><option>1.15</option><option>1.3</option></select></label><span class="bd-pc tiny"></span></div><div class="bd-prog"><i></i></div></div><ol class="bd-slist">${sc.map((s, i) => `<li><button data-sc="${i}"><span class="tiny muted">${esc(s.c.vol)} · ${esc(s.c.ci)}</span> ${esc(s.c.title)} · ${esc((s.v || {}).title || 'Scene ' + (s.k + 1))}</button></li>`).join('')}</ol></div><details class="bd-det"><summary><b>Full transcript</b></summary>${sc.map((s, i) => `<p><b>${i + 1}.</b> ${esc(s.say)}</p>`).join('')}</details>`;
    let cur = 0, playing = false, timer = null;
    const show = i => { cur = Math.max(0, Math.min(sc.length - 1, i)); const s = sc[cur]; const st = $('.bd-scene'); st.innerHTML = `<p class="eyebrow">${esc(s.c.vol)} · ${esc(s.c.title)}</p>` + (s.v ? B.dvis(s.v, {nohow: 1}) : `<div class="idea"><b>${esc(s.d.big_idea)}</b></div>`); st.classList.remove('anim'); void st.offsetWidth; st.classList.add('anim'); $$('.bd-scene .bd-fn, .bd-scene .bd-tl > div, .bd-scene rect, .bd-scene circle, .bd-scene path, .bd-scene .bd-mini, .bd-scene li').forEach((e, k) => e.style.animationDelay = Math.min(k * 0.18, 6) + 's'); $('.bd-cap').textContent = s.say; $('.bd-pc').textContent = 'Scene ' + (cur + 1) + ' of ' + sc.length; $$('.bd-slist button').forEach((b, k) => b.classList.toggle('on', k === cur)); $('.bd-prog i').style.width = ((cur + 1) / sc.length * 100) + '%'; };
    const stop = () => { playing = false; clearTimeout(timer); if (FAUD) FAUD.pause(); if (window.speechSynthesis) speechSynthesis.cancel(); $('.bd-pbtn').textContent = '▶ Play with narration'; };
    const speak = () => { if (!playing) return; show(cur); const s = sc[cur], rate = +$('#spd').value; const nextUp = () => { if (!playing) return; if (cur < sc.length - 1) { cur++; speak(); } else stop(); };
      if ($('#voice').checked && s.aud) { FAUD = FAUD || new Audio(); FAUD.src = s.aud; FAUD.playbackRate = rate; FAUD.onended = () => { timer = setTimeout(nextUp, 500); }; FAUD.play().catch(() => { timer = setTimeout(nextUp, Math.max(6000, s.say.split(' ').length / 2.6 / rate * 1000)); }); }
      else if ($('#voice').checked && window.speechSynthesis) { const u = new SpeechSynthesisUtterance(s.say); u.lang = 'en-GB'; u.rate = rate; const vs = speechSynthesis.getVoices().filter(v => /en-GB/i.test(v.lang)); if (vs.length) u.voice = vs[0]; u.onend = () => { timer = setTimeout(nextUp, 600); }; speechSynthesis.speak(u); }
      else timer = setTimeout(nextUp, Math.max(6000, s.say.split(' ').length / 2.6 / rate * 1000)); };
    $$('[data-pp]').forEach(b => b.onclick = () => { const a = b.dataset.pp; if (a === 'play') { if (playing) stop(); else { playing = true; b.textContent = '❚❚ Pause'; speak(); } } else { const was = playing; stop(); show(cur + (a === 'next' ? 1 : -1)); if (was) { playing = true; $('.bd-pbtn').textContent = '❚❚ Pause'; speak(); } } });
    $$('[data-sc]').forEach(b => b.onclick = () => { const was = playing; stop(); show(+b.dataset.sc); if (was) { playing = true; $('.bd-pbtn').textContent = '❚❚ Pause'; speak(); } });
    show(0);
    });
  });
}

/* ---------- Labs ---------- */
const LABS = [
  {id: 'carry', t: 'FX carry: what you earn and what can wipe it out', q: 'If I borrow dollars to hold a higher-yielding currency for a year, how far can that currency fall before I lose money?', in: [['r1', 'Local interest rate, %', 0, 50, 0.25, 10], ['r2', 'US dollar interest rate, %', 0, 10, 0.25, 4], ['fx', 'Currency move over the year, % (negative = local currency weakens)', -40, 20, 0.5, -3]],
    f: v => { const carry = v.r1 - v.r2, tot = (1 + v.r1 / 100) * (1 + v.fx / 100) - (1 + v.r2 / 100); const be = ((1 + v.r2 / 100) / (1 + v.r1 / 100) - 1) * 100; return {o: [['Carry (interest gap)', fmt(carry, 2) + ' pp'], ['Total return in dollars', fmt(tot * 100, 2) + '%'], ['Break-even currency fall', fmt(be, 2) + '%']], v: tot >= 0 ? 'The carry covers the currency move: the trade makes money.' : 'The currency fell by more than the carry: the trade loses.', how: 'Return = (1 + local rate) × (1 + currency move) − (1 + dollar rate). The break-even fall is (1 + dollar rate) ÷ (1 + local rate) − 1.'}; }},
  {id: 'cip', t: 'Covered interest parity: the FX forward', q: 'What forward exchange rate makes hedged deposits in two currencies pay the same?', in: [['s', 'Spot, local currency per US$', 0.5, 200, 0.01, 5.5], ['rl', 'Local interest rate, %', 0, 50, 0.25, 13.75], ['ru', 'US dollar interest rate, %', 0, 10, 0.25, 3.9], ['t', 'Tenor, years', 0.08, 5, 0.08, 1]],
    f: v => { const F = v.s * Math.pow((1 + v.rl / 100) / (1 + v.ru / 100), v.t); const pts = (F - v.s); return {o: [['Forward rate', fmt(F, 4)], ['Forward points', fmt(pts, 4)], ['Implied annual depreciation', fmt((Math.pow(F / v.s, 1 / v.t) - 1) * 100, 2) + '%']], v: 'A higher local rate puts the forward above spot: the forward “prices in” depreciation equal to the rate gap. This is arithmetic, not a forecast.', how: 'F = S × ((1 + r local) ÷ (1 + r dollar))^T. If the market forward differs, the gap is the cross-currency basis.'}; }},
  {id: 'dv01', t: 'Bond price sensitivity: duration and DV01', q: 'How much does a bond’s price move when its yield moves?', in: [['c', 'Coupon, % a year', 0, 15, 0.25, 5], ['y', 'Yield, %', 0, 30, 0.05, 5], ['n', 'Maturity, years', 1, 30, 1, 10], ['dy', 'Yield change, bp', -300, 300, 5, 100]],
    f: v => { const pr = y => { let p = 0; for (let k = 1; k <= v.n; k++) p += v.c / Math.pow(1 + y / 100, k); return p + 100 / Math.pow(1 + y / 100, v.n); }; const p0 = pr(v.y), p1 = pr(v.y + v.dy / 100), up = pr(v.y + 0.01), dn = pr(v.y - 0.01); const dv = (dn - up) / 2; const md = dv / p0 * 10000; return {o: [['Price now', fmt(p0, 2)], ['Price after the move', fmt(p1, 2)], ['Change', fmt((p1 / p0 - 1) * 100, 2) + '%'], ['Modified duration', fmt(md, 2) + ' years'], ['DV01 per 100 nominal', fmt(dv, 4)]], v: 'Price falls when yields rise. Longer maturities and lower coupons mean bigger moves.', how: 'Price = Σ coupon ÷ (1 + y)^t + 100 ÷ (1 + y)^n. DV01 is the price change for a 1 bp move; modified duration is DV01 ÷ price × 10,000.'}; }},
  {id: 'steep', t: 'Curve steepener: DV01-neutral 2s10s', q: 'How much 2-year do I need against 10-year so a parallel move does not matter?', in: [['n10', '10-year notional, millions', 1, 500, 1, 100], ['d2', '2-year duration, years', 1, 2, 0.05, 1.9], ['d10', '10-year duration, years', 5, 10, 0.1, 8.2], ['ch', 'Slope change, bp (positive = steeper)', -100, 100, 1, 20]],
    f: v => { const dv10 = v.n10 * 1e6 * v.d10 / 10000, n2 = dv10 / (v.d2 / 10000) / 1e6; const pnl = dv10 * v.ch; return {o: [['2-year notional to receive', fmt(n2, 1) + 'm'], ['DV01 each leg', fmt(dv10, 0)], ['Profit or loss for the slope move', fmt(pnl, 0)]], v: 'Receive the 2-year and pay the 10-year in DV01-equal sizes: you profit if the curve steepens, whatever the level does.', how: '2-year notional = 10-year notional × 10-year duration ÷ 2-year duration. P&L ≈ DV01 × change in slope (bp).'}; }},
  {id: 'cds', t: 'CDS: what default probability is priced?', q: 'What annual default probability does a CDS spread imply?', in: [['s', '5-year CDS spread, bp', 5, 3000, 5, 150], ['rr', 'Recovery rate, %', 0, 80, 5, 40], ['t', 'Horizon, years', 1, 10, 1, 5]],
    f: v => { const lam = v.s / 10000 / (1 - v.rr / 100); const cum = 1 - Math.exp(-lam * v.t); return {o: [['Annual default intensity', fmt(lam * 100, 2) + '%'], ['Cumulative default probability over horizon', fmt(cum * 100, 1) + '%'], ['Survival probability', fmt((1 - cum) * 100, 1) + '%']], v: 'These are market-implied (risk-neutral) probabilities: they include a premium for bearing default risk, so they overstate the real-world chance.', how: 'λ ≈ spread ÷ (1 − recovery). Cumulative probability = 1 − e^(−λT).'}; }},
  {id: 'taylor', t: 'Taylor rule: where “should” the policy rate be?', q: 'Given inflation and slack, what does a simple rule say about the policy rate?', in: [['n', 'Neutral real rate, %', -1, 5, 0.25, 1], ['pi', 'Inflation, %', -2, 60, 0.1, 4], ['tg', 'Inflation target, %', 0, 10, 0.25, 3], ['gap', 'Output gap, % of potential', -8, 8, 0.25, 0], ['act', 'Actual policy rate, %', 0, 60, 0.25, 6]],
    f: v => { const r = v.n + v.pi + 0.5 * (v.pi - v.tg) + 0.5 * v.gap; return {o: [['Rule rate', fmt(r, 2) + '%'], ['Actual minus rule', fmt(v.act - r, 2) + ' pp']], v: v.act > r ? 'Policy is tighter than the rule suggests.' : 'Policy is looser than the rule suggests.', how: 'i = r* + π + 0.5 × (π − π target) + 0.5 × output gap. It is a cross-check, not what any central bank mechanically follows.'}; }},
  {id: 'bop', t: 'Balance of payments identity', q: 'If the current account is in deficit, what must happen in the financial account?', in: [['ca', 'Current account, US$ bn', -200, 200, 1, -40], ['fdi', 'Net direct investment inflow, US$ bn', -100, 150, 1, 25], ['port', 'Net portfolio inflow, US$ bn', -150, 150, 1, 5], ['oth', 'Net other inflows (loans), US$ bn', -150, 150, 1, 0]],
    f: v => { const fin = v.fdi + v.port + v.oth, res = v.ca + fin; return {o: [['Private financing', fmt(fin, 0) + ' bn'], ['Change in reserves (balancing item)', fmt(res, 0) + ' bn']], v: res < 0 ? 'Private money does not cover the gap: the central bank must sell reserves (or the currency falls).' : 'Inflows exceed the deficit: reserves rise (or the currency strengthens).', how: 'Current account + net private inflows = change in reserves (ignoring the capital account and errors).'}; }},
  {id: 'real', t: 'Real interest rate and the Fisher equation', q: 'What is the real return after inflation?', in: [['i', 'Nominal rate, %', 0, 60, 0.25, 10], ['pi', 'Expected inflation, %', -2, 60, 0.25, 5]],
    f: v => { const r = ((1 + v.i / 100) / (1 + v.pi / 100) - 1) * 100; return {o: [['Exact real rate', fmt(r, 2) + '%'], ['Approximation i − π', fmt(v.i - v.pi, 2) + '%']], v: r > 0 ? 'Savers are rewarded after inflation: policy is restrictive if this is above neutral.' : 'Inflation eats the interest: money is cheap in real terms.', how: '1 + r = (1 + i) ÷ (1 + π). The simple subtraction is close when rates are low.'}; }}
];
function vLabs(p) {
  const L = LABS.find(l => l.id === p[0]) || LABS[0];
  main.innerHTML = `<h2>Labs</h2><p class="lede">Move a slider, watch the number and read why. Each lab is one desk calculation from the primer.</p><div class="bd-labnav">${LABS.map(l => `<a href="#labs/${l.id}" class="${l === L ? 'on' : ''}">${esc(l.t)}</a>`).join('')}</div><div class="bd-lab"><h3>${esc(L.t)}</h3><p class="idea">${esc(L.q)}</p><div class="bd-2"><div class="ctrls bd-sl">${L.in.map(x => `<label>${esc(x[1])}<input type="range" min="${x[2]}" max="${x[3]}" step="${x[4]}" value="${x[5]}" data-k="${x[0]}"><output>${x[5]}</output></label>`).join('')}</div><div class="bd-lout"></div></div></div>`;
  const run = () => { const v = {}; $$('[data-k]').forEach(i => { v[i.dataset.k] = +i.value; i.nextElementSibling.textContent = i.value; }); const r = L.f(v); $('.bd-lout').innerHTML = `<div class="kpis">${r.o.map(o => B.kpi(o[1], o[0])).join('')}</div><div class="verdict">${esc(r.v)}</div><p class="small"><b>How it works:</b> ${esc(r.how)}</p><span class="tag">Framework</span>`; };
  $$('[data-k]').forEach(i => i.oninput = run); run();
}

/* ---------- Atlas ---------- */
function vAtlas(p) {
  if (location.hash.startsWith('#read/')) { const q = decodeURIComponent(location.hash.slice(6)).split('/'); const c = q[0] === 'imf' ? {i: 'imf', title: 'The IMF view', vol: '', ci: '', primer: D.imfch.primer, slides: D.imfch.slides, listen: '../index.html'} : chap(q[0]); if (c) { main.innerHTML = `<a class="crumb" href="#atlas">← Primer, slides and audio</a><h2>${esc(c.title)}</h2>${c.i !== 'imf' ? `<p><a href="#learn/${c.i}">Open the visual deep dive</a></p>` : ''}${reader(c, q[1])}`; mountReader(); return; } }
  main.innerHTML = `<h2>Primer, slides and audio</h2><p class="lede">Every chapter of ${esc(D.title)}: read it in the page, flip through the slides, listen, or open the visual deep dive.</p>${B.supCard ? B.supCard() : ''}${M.vols.map(v => `<details class="bd-det bd-avol" ${v === M.vols[0] ? 'open' : ''}><summary><b>${esc(v.vol)}: ${esc(v.volname)}</b> <span class="muted small">${v.n} chapters</span></summary><table class="bd-tbl"><tbody>${M.chapters.filter(c => c.vol === v.vol).map(c => `<tr><td class="n">${esc(c.ci)}</td><td><b>${esc(c.title)}</b><br><span class="tiny muted">${esc(c.big || '')}</span></td><td><a href="#learn/${c.i}">Deep dive</a></td><td><a href="#read/${c.i}/primer">Read</a></td><td><a href="#read/${c.i}/slides">Slides</a>${c.pptx ? ` · <a href="${esc(c.pptx)}" download>PowerPoint</a>` : ''}</td><td><a href="${esc(c.listen)}">Listen</a></td></tr>`).join('')}</tbody></table></details>`).join('')}`;
}

/* ---------- History ---------- */
function yr(s) { const m = String(s).match(/(1[6-9]\d\d|20\d\d)/); return m ? +m[1] : null; }
let HF = 'all';
function vHistory() {
  const ev = []; MKS.forEach(m => (m.history || []).forEach(h => ev.push({m, y: yr(h.when), when: h.when, e: h.event, l: h.lesson})));
  ev.sort((a, b) => (a.y || 0) - (b.y || 0));
  const S = BDX.shocks || {}; const shocks = []; MKS.forEach(m => (S[m.slug] || []).forEach(s => { if (!shocks.includes(s.shock)) shocks.push(s.shock); }));
  const cell = (m, sh) => { const s = (S[m.slug] || []).find(x => x.shock === sh); if (!s) return '<td class="na">–</td>'; const r = /up|higher/i.test(s.rates) ? '▲' : /down|lower/i.test(s.rates) ? '▼' : '•', f = /weak/i.test(s.fx) ? '▼' : /strong/i.test(s.fx) ? '▲' : '•'; return `<td title="${esc(s.why)}"><span class="${r === '▲' ? 'down' : 'up'}">rates ${r}</span><br><span class="${f === '▼' ? 'down' : 'up'}">FX ${f}</span></td>`; };
  main.innerHTML = `<h2>History</h2><p class="lede">The events that shaped each market, on one timeline, and how each market tends to react to the same global shock.</p><div class="ctrls"><label>Market <select id="hf"><option value="all">All markets</option>${MKS.map(m => `<option value="${m.slug}"${HF === m.slug ? ' selected' : ''}>${esc(m.name)}</option>`).join('')}</select></label></div>` +
    B.card('Timeline of turning points', `<div class="bd-tl bd-tlv">${ev.filter(e => HF === 'all' || e.m.slug === HF).map(e => `<div><span>${esc(e.when)}</span><b><a href="#countries/${e.m.slug}/hist">${esc(e.m.name)}</a>: ${esc(e.e)}</b><small>Lesson: ${esc(e.l)}</small></div>`).join('')}</div>`, {tag: B.tag('pr')}) +
    (shocks.length ? B.card('Same shock, different reactions', `<div class="tblwrap"><table class="bd-heat bd-shm"><thead><tr><th>Shock</th>${MKS.map(m => `<th>${esc(m.name)}</th>`).join('')}</tr></thead><tbody>${shocks.map(sh => `<tr><th>${esc(sh)}</th>${MKS.map(m => cell(m, sh)).join('')}</tr>`).join('')}</tbody></table></div>`, {tag: B.tag('fw'), how: 'Each cell shows the usual direction of local yields and the currency after the shock. Red marks the painful direction (yields up or currency weaker). Hover over a cell for the reasoning and the historical episode; open a country’s Playbook tab for the full simulator.'}) : '');
  $('#hf').onchange = e => { HF = e.target.value; vHistory(); };
}

/* ---------- This week ---------- */
function vWeek() {
  const W = (BDX.weekly || {}).weeks || [];
  if (!W.length) { main.innerHTML = BDX.ready ? B.gap('No weekly notes yet.') : '<p class="muted">Loading the weekly notes…</p>'; return; }
  main.innerHTML = `<h2>This week</h2><p class="lede">The latest weekly reading of every market, from the Global Economy weekly.</p>${W.slice(0, 3).map(w => `<h3 class="bd-h">${esc(w.label)}</h3><div class="bd-grid3">${Object.entries(w.markets || {}).map(([s, m]) => `<a class="bd-mini bd-wk" href="#countries/${s}/week"><span class="tag">${esc((mk(s) || {}).name || s)}</span><b>${esc(m.headline)}</b><p class="small">${esc(m.dek || '')}</p>${m.cycle ? `<small>${esc(m.cycle.business_phase || '')} · ${esc(m.cycle.rates_stance || '')}</small>` : ''}</a>`).join('')}</div>`).join('')}`;
}

/* ---------- Remember ---------- */
function vRemember() {
  main.innerHTML = `<h2>Remember</h2><p class="lede">The five numbers to carry for each market, with a hook to remember them, then the recall cue for every chapter.</p>${MKS.map(m => (m.mem || []).length ? `<h3 class="bd-h"><a href="#countries/${m.slug}">${esc(m.name)}</a></h3><div class="bd-grid3">${m.mem.map(x => `<div class="bd-mini bd-mem"><span class="tag">${esc(x.label)}</span><b>${esc(x.remember_as)}</b><p class="small">${esc(x.exact)}</p><small>${esc(x.hook)}</small></div>`).join('')}</div>` : '').join('')}<h3 class="bd-h">Chapter recall cues</h3><div class="bd-cues">${M.chapters.filter(c => c.cue).map(c => `<a href="#learn/${c.i}"><b>${esc(c.cue)}</b><small>${esc(c.title)}</small></a>`).join('')}</div>`;
}

/* ---------- Glossary and search ---------- */
let GL = null; const glossP = () => GL || (GL = B.get('desk/gloss.json'));
function vGloss() {
  main.innerHTML = '<p class="muted">Loading the glossary…</p>';
  return glossP().then(G => {
    const letters = [...new Set(G.map(g => g.t[0].toUpperCase()))].sort();
    main.innerHTML = `<h2>Glossary: ${G.length} terms</h2><p class="lede">Plain-English definitions from every chapter, each linked to the deep dive where it is used.</p><div class="ctrls"><input id="gf" type="search" placeholder="Find a term"></div><div class="letters">${letters.map(l => `<a href="#" data-l="${esc(l)}">${esc(l)}</a>`).join(' ')}</div><dl class="bd-dl" id="gl">${G.map(g => `<dt data-t="${esc(g.t.toLowerCase())}">${esc(g.t)}</dt><dd data-t="${esc(g.t.toLowerCase())}">${esc(g.d)} <a class="chip" href="#learn/${g.c}">${esc((chap(g.c) || {}).title || '')}</a></dd>`).join('')}</dl>`;
    $('#gf').oninput = e => { const q = e.target.value.toLowerCase(); $$('#gl [data-t]').forEach(x => x.hidden = q && !x.dataset.t.includes(q) && !x.textContent.toLowerCase().includes(q)); };
    $$('[data-l]').forEach(a => a.onclick = e => { e.preventDefault(); const t = $$('#gl dt').find(d => d.textContent.toUpperCase().startsWith(a.dataset.l)); if (t) t.scrollIntoView({behavior: 'smooth'}); });
  });
}
let SI = null;
function vSearch() {
  main.innerHTML = `<h2>Search everything</h2><div class="ctrls"><input id="sq" type="search" placeholder="Try: Selic, swap spread, current account, Taylor rule" style="min-width:min(560px,100%)" autofocus></div><div id="sr"></div>`;
  const go = () => { const q = $('#sq').value.trim().toLowerCase(); if (q.length < 2) { $('#sr').innerHTML = ''; return; } (SI || (SI = B.get('desk/search.json'))).then(I => glossP().then(G => {
    const toks = q.split(/\s+/); const hit = s => toks.every(t => s.includes(t));
    const mm = MKS.filter(m => hit((m.name + ' ' + (m.alias || []).join(' ') + ' ' + (m.headline || '')).toLowerCase()));
    const cc = I.filter(x => hit(x.s)).slice(0, 60); const gg = G.filter(g => hit((g.t + ' ' + g.d).toLowerCase())).slice(0, 40);
    $('#sr').innerHTML = (mm.length ? `<h3 class="bd-h">Markets</h3><div class="bd-mgrid">${mm.map(mcard).join('')}</div>` : '') + (cc.length ? `<h3 class="bd-h">Chapters and sections (${cc.length})</h3><div class="bd-cards">${cc.map(x => { const c = chap(x.i); return `<a class="bd-ccard" href="#learn/${x.i}"><span class="tag">${esc(c.vol)} · ${esc(c.ci)}</span><b>${esc(c.title)}</b><p class="small">${esc(x.h || c.big || '')}</p></a>`; }).join('')}</div>` : '') + (gg.length ? `<h3 class="bd-h">Glossary</h3><dl class="bd-dl">${gg.map(g => `<dt>${esc(g.t)}</dt><dd>${esc(g.d)} <a class="chip" href="#learn/${g.c}">open</a></dd>`).join('')}</dl>` : '') || '<p class="muted">Nothing found. Try a shorter word.</p>';
  })); };
  $('#sq').oninput = go;
}
function vClassic() {
  main.innerHTML = B.card('The previous dashboard', `<p>The earlier version of this dashboard is kept in full, with all its original views: the map of markets, the regional picture, country pages, the heat tables, shock simulator, history tables, the weekly view and the memory cards. Everything in it has also been carried into this desk.</p><p><a class="btn" href="classic.html">Open the previous dashboard</a></p>`);
}

header(); route();
})();
