/* Country desk: per-market sub-tabs built from the Bible's own files (data.js, m/, h/) and the shared market data (kit c/). */
(function(){
const B = window.B, esc = B.esc, fmt = B.fmt;
const CFG = window.BDCFG;
const SUB = [
  ['glance', 'At a glance'], ['overview', 'Overview'], ['frame', 'Country framework'], ['macro', 'Macro dashboard'], ['econ', 'Economics dashboard'], ['curves', 'Curves and credit'], ['policy', 'Monetary policy'],
  ['bs', 'Balance sheets'], ['bop', 'Balance of payments'], ['bank', 'Banking sector'], ['liq', 'Systemic liquidity'], ['mkts', 'Markets'], ['access', 'Market access'], ['fx', 'Rates and FX dynamics'], ['risk', 'Demographics and risks'], ['geo', 'History, politics and geopolitics'],
  ['play', 'Playbook and scenarios'], ['hist', 'Market history'], ['week', 'This week'], ['learn', 'Deep dives'], ['films', 'Film'], ['read', 'Read and listen'], ['peers', 'Compare with peers']
];
B.SUB = SUB;
B.vEQold = x => vEQ(x);
B.vFilmsCta = x => vFilms(x);
const TE = 'Trading Economics (via finance data feed)';
const snapGet = (C, k) => (C.snap || []).find(x => x.k === k);
const sv = (C, k) => { const x = snapGet(C, k); return x ? x.v : null; };
const snapSrc = (C, k) => { const x = snapGet(C, k); return x ? {n: (x.s || TE) + ', ' + x.d, u: x.su} : null; };
B.snapGet = snapGet; B.sv = sv;
const IBN = C => { const x = (C.fh || {})['Interbank Rate']; const n = x && x.n ? String(x.n) : ''; const t = /(three|3)[- ]month|90-day/i.test(n) ? '3-month' : /28 days/i.test(n) ? '28-day' : /15 days/i.test(n) ? 'up to 15-day' : /overnight|nowa|sora|zaronia|cdi|cash rate/i.test(n) ? 'overnight' : ''; return t ? (/mibor/i.test(n) ? t + ' MIBOR' : 'Interbank rate (' + t + ')') : 'Interbank rate'; };
const IBT = C => /3-month|28-day|15-day/.test(IBN(C));
const fh = (C, k) => { if (!(C.fh && C.fh[k])) return null; const p = C.fh[k].pts.slice(); const sn = (C.snap || []).find(x => x.k === k); p.u = (sn && sn.u) || (k === 'Currency' ? 'local currency per US$' : ''); return p; };
B.fhs = fh;

B.loadCountry = slug => Promise.all([
  B.tryget(CFG.kit + 'c/' + slug + '.json'),
  B.tryget('m/' + slug + '.json'),
  B.tryget('h/' + slug + '.json')
]).then(([C, M, H]) => ({C: C || {}, M: M || {}, H: H || {}, D: (window.DASH.markets || []).find(m => m.slug === slug) || (window.DASH.global || []).find(m => m.slug === slug) || {slug}}));

/* ---------- generic renderer: shows every field so nothing in the original files is lost ---------- */
const KN = {h: 'Households', n: 'Non-financial companies', g: 'Government', p: 'Private non-financial sector', b: 'Banks', c: 'Central bank', f: 'Financial companies', dsr: 'Private sector', dsr_h: 'Households', dsr_n: 'Companies'};
const BST = {debt: 'Debt by borrower, % of GDP', credit: 'Credit by borrower, % of GDP'};
const pk = k => String(k).replace(/_/g, ' ').replace(/\b(gdp|cpi|fx|imf|cb|bop|iip|ca)\b/gi, s => s.toUpperCase()).replace(/^./, c => c.toUpperCase());
const TITLE_KEYS = ['name', 'title', 'label', 'item', 'shock', 'term', 'q', 'who', 'idea', 'pair', 'component', 'sector', 'agency', 'tenor', 'key', 'driver', 'input', 'period', 'year', 'date', 'when', 'start', 'regime', 'event', 'n'];
const isPairs = a => Array.isArray(a) && a.length >= 3 && a.every(x => Array.isArray(x) && x.length >= 2 && (typeof x[1] === 'number' || x[1] == null) && (typeof x[0] === 'number' || /^\d{4}/.test(String(x[0]))));
B.any = function any(o, depth, label) {
  depth = depth || 0;
  if (o == null || o === '') return '';
  if (typeof o === 'string') return /^https?:/i.test(o) ? `<a href="${esc(o)}" target="_blank" rel="noopener">${esc(o.replace(/^https?:\/\//i, '').slice(0, 60))}</a>` : `<div class="mk-prose">${B.prose(o)}</div>`;
  if (typeof o === 'number' || typeof o === 'boolean') return `<p class="num">${typeof o === 'number' ? fmt(o) : o}</p>`;
  if (Array.isArray(o)) {
    if (!o.length) return '';
    if (isPairs(o)) return B.ts([{n: label || 'Series', pts: o}], {h: 180});
    if (o.every(x => typeof x === 'string' || typeof x === 'number')) return B.list(o);
    if (o.every(x => x && typeof x === 'object' && !Array.isArray(x))) {
      return `<div class="bd-grid3">${o.map(x => {
        const tk = TITLE_KEYS.find(k => x[k] != null && typeof x[k] !== 'object');
        const rest = Object.keys(x).filter(k => k !== tk && x[k] != null && x[k] !== '' && !(Array.isArray(x[k]) && !x[k].length));
        return `<div class="bd-mini">${tk ? `<b>${esc(x[tk])}</b>` : ''}${rest.map(k => { const v = x[k]; if (typeof v === 'object') return `<div class="bd-kv"><span>${KN[k] || pk(k)}</span>${any(v, depth + 1, KN[k] || pk(k))}</div>`; if (/url|^u$/.test(k)) return `<div class="bd-kv"><a href="${esc(v)}" target="_blank" rel="noopener">Open source</a></div>`; return `<div class="bd-kv"><span>${pk(k)}</span> ${esc(typeof v === 'number' ? fmt(v) : v)}</div>`; }).join('')}</div>`;
      }).join('')}</div>`;
    }
    return `<pre class="tiny">${esc(JSON.stringify(o).slice(0, 600))}</pre>`;
  }
  if (o.nodes && o.edges) return B.flow(o.nodes, o.edges);
  { const kk = Object.keys(o).filter(k => Array.isArray(o[k]) && o[k].length); if (kk.length >= 2 && kk.length <= 6 && kk.length === Object.keys(o).filter(k => o[k] != null && o[k] !== '').length && kk.every(k => isPairs(o[k]))) return B.ts(kk.map(k => ({n: KN[k] || pk(k), pts: o[k]})), {h: 220, oneaxis: 1}); }
  const ks = Object.keys(o).filter(k => o[k] != null && o[k] !== '' && !(Array.isArray(o[k]) && !o[k].length));
  if (depth > 3) return `<p class="tiny">${esc(JSON.stringify(o).slice(0, 400))}</p>`;
  return ks.map(k => { const v = o[k]; if (typeof v !== 'object') return `<div class="bd-kv"><span>${pk(k)}</span> ${/url/.test(k) ? `<a href="${esc(v)}" target="_blank" rel="noopener">Open</a>` : esc(typeof v === 'number' ? fmt(v) : v)}</div>`; return `<div class="bd-sub"><h4>${pk(k)}</h4>${any(v, depth + 1, KN[k] || pk(k))}</div>`; }).join('');
};

/* ---------- small helpers ---------- */
const kcard = (title, body, o) => B.card(title, body, o);
const two = (...a) => `<div class="bd-2">${a.join('')}</div>`;
const three = (...a) => `<div class="bd-3">${a.join('')}</div>`;
const ch = (S, o) => B.ts(S, o);
const ann = (C, k, from) => (C.ann && C.ann[k] || []).filter(p => p[0] >= (from || 1995));
const fcBand = (C) => [[2026, 2032, 'IMF forecast']];
const SRC = (C, k) => (C.src && C.src[k]) || null;
const MK = s => (window.DASH.markets || []).concat(window.DASH.global || []).find(m => m.slug === s);

function kpis(x) {
  const {C, D} = x; const cd = (C.curve || {}).cds || {};
  const K = [
    [sv(C, 'Interest Rate'), 'Policy rate', '%', snapSrc(C, 'Interest Rate')],
    [sv(C, 'Inflation Rate'), 'Inflation, year on year', '%', snapSrc(C, 'Inflation Rate')],
    [(C.curve || {}).b10 != null ? C.curve.b10 : sv(C, 'Government Bond 10Y'), '10-year government yield', '%', (C.curve || {}).b10 != null ? {n: 'World Government Bonds, ' + (C.curve.asof || ''), u: C.curve.url} : snapSrc(C, 'Government Bond 10Y')],
    [cd.v, '5-year CDS (credit default swap)', ' bp', {n: 'World Government Bonds, ' + ((C.curve || {}).asof || '')}],
    [sv(C, 'GDP Annual Growth Rate'), 'Real GDP growth, year on year', '%', snapSrc(C, 'GDP Annual Growth Rate')],
    [sv(C, 'Unemployment Rate'), 'Unemployment rate', '%', snapSrc(C, 'Unemployment Rate')],
    [sv(C, 'Government Debt to GDP'), 'Government debt', '% of GDP', snapSrc(C, 'Government Debt to GDP')],
    [sv(C, 'Current Account to GDP'), 'Current account', '% of GDP', snapSrc(C, 'Current Account to GDP')]
  ];
  if (C.slug === 'argentina') K[0] = ['NOPOL', 'Policy rate', '%', {n: 'None since 10 July 2025 (BCRA ended the LEFI window). One-day caución, a market rate: 20.1% at end-October 2026. BCRA Informe de Política Monetaria, September 2026'}];
  return `<div class="kpis">${K.map(k => B.kpi(k[0] === 'NOPOL' ? 'None' : k[0] == null ? '–' : fmt(k[0]) + (k[2] === '%' ? '%' : ''), k[1] + (k[2] !== '%' ? ' (' + k[2].trim() + ')' : ''), k[3] ? (k[3].n || '') : 'not available')).join('')}${(C.curve || {}).rating ? B.kpi(esc(C.curve.rating), 'Sovereign rating (S&P scale)', 'World Government Bonds') : ''}</div>`;
}

/* ---------- Overview ---------- */
function vOverview(x) {
  const {C, M, D} = x, st = M.story || {}, eco = (M.deep || {}).eco || {};
  const bp = st.big_picture || {};
  let h = `<div class="bd-hero"><div><p class="eyebrow">${esc(D.vol || '')} · ${esc(C.ccy || '')}</p><h2>${esc(D.name || C.name)}</h2><p class="bd-big">${esc(D.headline || bp.headline || eco.headline || '')}</p>${B.para(D.business_model)}</div><div>${(st.brief && st.brief.one_line) ? `<div class="idea"><b>In one line</b><div class="mk-prose">${B.prose(st.brief.one_line)}</div></div>` : ''}${D.phase ? `<div class="bd-phase"><span>Policy cycle</span><b>${esc(D.phase)}</b><small>${esc(D.next || '')}</small></div>` : ''}</div></div>`;
  h += kpis(x) + `<p class="src">Each tile shows its source and date. Values are the latest observations, not forecasts.</p>`;
  // four mini charts
  const pr = C.cb && C.cb.pol && C.cb.pol.length ? C.cb.pol : fh(C, 'Interest Rate');
  h += `<div class="bd-4">` +
    kcard('Policy rate since 2000', ch([{n: 'Policy rate', pts: pr}], {h: 170, from: 2000, unit: '%'}), {src: SRC(C, 'bis_pol'), how: 'The line shows the central bank’s main policy rate at the end of each month. Flat stretches are holds; steps up are hikes.'}) +
    kcard('Inflation', ch([{n: 'Inflation', pts: fh(C, 'Inflation Rate')}, {n: 'Core', pts: fh(C, 'Core Inflation Rate'), dash: 1}], {h: 170, from: 2000, unit: '%'}), {src: {n: TE}, how: 'Headline inflation includes food and energy; core strips out the most volatile items. Compare both with the inflation target.'}) +
    kcard('10-year government yield', ch([{n: '10-year yield', pts: fh(C, 'Government Bond 10Y')}], {h: 170, from: 2000, unit: '%'}), {src: {n: TE}, how: 'The long-term borrowing cost of the government in its own currency.'}) +
    kcard('Currency', ch([{n: 'Exchange rate', pts: fh(C, 'Currency')}], {h: 170, from: 2000}), {src: {n: TE}, how: 'Quoted in the market convention: for most currencies this is local currency per US dollar, so a rising line means the local currency is weakening. For EUR, GBP, AUD and NZD it is US dollars per unit, so rising means strengthening.'}) + `</div>`;
  if (D.big_picture || bp.summary) h += kcard('The big picture', B.list(D.big_picture || bp.summary), {tag: B.tag('pr')});
  if (bp.must_know) h += kcard('Must know', B.list(bp.must_know), {tag: B.tag('pr')});
  if (st.how_it_works) h += kcard('How the economy works', `<div class="mk-prose">${B.prose(st.how_it_works.intro || '')}</div>${B.flow((st.how_it_works.steps || []).map((s, i) => ({id: 'h' + i, label: s.step || s.title || s.name || ('Step ' + (i + 1)), detail: s.detail || s.explain || s.why || (typeof s === 'string' ? s : '')})), [])}`, {tag: B.tag('pr'), how: 'Read left to right: each box is one link in the chain that carries a shock through the economy.'});
  if (eco.economy_flow) h += kcard('Economic flow map', B.flow(eco.economy_flow.nodes, eco.economy_flow.edges), {tag: B.tag('pr')});
  if (st.where_now) h += kcard('Where we are now', B.any(st.where_now), {tag: B.tag('pr')});
  const grid = [];
  if (D.distinctive) grid.push(kcard('What makes it distinctive', B.list(D.distinctive)));
  if (D.drivers) grid.push(kcard('What moves the market', B.list(D.drivers, d => `<b>${esc(d.driver)}</b> ${esc(d.effect)}`)));
  if (D.risks) grid.push(kcard('Risks', B.list(D.risks)));
  if (D.watch) grid.push(kcard('What to watch', B.list(D.watch)));
  if (grid.length) h += `<div class="bd-2">${grid.join('')}</div>`;
  if (eco.economy) h += econDetail(eco.economy, C.gdpmix);
  if (eco.politics) h += kcard('Politics', B.any(eco.politics), {tag: B.tag('pr')});
  if (eco.insights) h += kcard('Insights', B.list(eco.insights), {tag: B.tag('pr')});
  if (D.struct) h += structCard(D, C.gdpmix);
  if (st.sections) h += kcard('Section digest', st.sections.map(s => `<details class="bd-det"><summary><b>${esc(s.title || s.key)}</b></summary>${B.any(Object.fromEntries(Object.entries(s).filter(([k]) => k !== 'title' && k !== 'key')))}</details>`).join(''), {tag: B.tag('pr')});
  if (D.clues) h += kcard('Recognise it from clues', B.list(D.clues));
  return h;
}
function structCard(D, G) {
  const s = D.struct, meta = window.DASH.smeta || {};
  let r = Object.keys(s).filter(k => meta[k] && /% of GDP|%/.test(meta[k].u || '') && typeof s[k] === 'number' && Math.abs(s[k]) < 300).map(k => [meta[k].l, s[k]]);
  let src = {n: 'World Bank, World Development Indicators', u: 'https://data.worldbank.org/'};
  /* markets the World Bank does not cover (Taiwan): use the official shares carried with the country file */
  if (!r.length && G) {
    const L = {cons: 'Household consumption', gov: 'Government consumption', inv: 'Investment', nx: 'Net exports', agr: 'Agriculture', ind: 'Industry', man: 'Manufacturing', srv: 'Services'};
    r = [...Object.entries(G.spend || {}), ...Object.entries(G.sector || {})].filter(([k]) => L[k]).map(([k, v]) => [L[k] + ' (' + v[0] + ')', v[1]]);
    if (r.length && (G.src || [])[0]) src = {n: G.src.map(x => x.n).join('; '), u: G.src[0].u};
  }
  if (G && (G.src || [])[0]) src = {n: G.src.map(x => x.n).join('; '), u: G.src[0].u};
  if (!r.length) return '';
  return kcard('The shape of the economy', B.hbar(r, {unit: '%', lw: 220}), {src, how: 'Each bar is a share of GDP or of exports, from the latest year published. Spending shares (household, government, investment, exports less imports) roughly add to 100.'});
}

/* ---------- Macro dashboard ---------- */
function vMacro(x) {
  const {C, H} = x; let h = `<p class="lede">Annual history from 1995 with IMF forecasts shaded, then credit and housing from the BIS, then the latest monthly and quarterly releases.</p>`;
  const W = SRC(C, 'weo'), fc = fcBand(C);
  h += `<div class="bd-2">` +
    kcard('Growth and inflation', ch([{n: 'Real GDP growth', pts: ann(C, 'gdp')}, {n: 'Inflation (average CPI)', pts: ann(C, 'cpi')}], {band: fc, unit: '%'}), {src: W, tag: B.tag('fc'), how: 'Shaded years are IMF projections, not outcomes. When inflation sits above growth for long, real incomes are being squeezed.'}) +
    kcard('Jobs', ch([{n: 'Unemployment rate', pts: ann(C, 'unemp')}], {band: fc, unit: '%'}), {src: W, how: 'A rising unemployment rate usually leads central banks to cut; a very low rate can fuel wage-driven inflation. ' + HHOW.unemployment + (UNOTE[x.slug || (x.D || {}).slug] ? ' ' + UNOTE[x.slug || (x.D || {}).slug] : '')}) +
    kcard('Public finances', ch([{n: 'Overall balance', pts: ann(C, 'fisc')}, {n: 'Primary balance (before interest)', pts: ann(C, 'prim'), dash: 1}], {band: fc, unit: '% of GDP'}), {src: W, how: 'Below zero is a deficit. The gap between the two lines is the interest bill. A primary surplus is needed to stabilise debt when interest rates exceed growth.'}) +
    kcard('Government debt', ch([{n: 'Gross debt', pts: ann(C, 'debt')}, {n: 'Net debt', pts: ann(C, 'ndebt'), dash: 1}], {band: fc, unit: '% of GDP', area: 1}), {src: W, how: 'Gross debt is everything owed; net debt subtracts the government’s liquid financial assets.'}) +
    kcard('External balance', ch([{n: 'Current account', pts: ann(C, 'ca')}], {band: fc, unit: '% of GDP', area: 1}), {src: W, how: 'A deficit means the country spends more than it earns abroad and must borrow or sell assets to foreigners to fill the gap.'}) +
    kcard('Saving and investment', ch([{n: 'National saving', pts: ann(C, 'sav')}, {n: 'Investment', pts: ann(C, 'inv')}], {band: fc, unit: '% of GDP'}), {src: W, how: 'Saving minus investment equals the current account. When investment is above saving, foreign money fills the hole.'}) + `</div>`;
  const cr = C.credit || {};
  h += `<h3 class="bd-h">Credit and housing</h3><div class="bd-2">` +
    kcard('Who owes what: credit by borrower', ch([{n: 'Households', pts: cr.h}, {n: 'Companies', pts: cr.n}, {n: 'Government', pts: cr.g}], {unit: '% of GDP'}), {src: SRC(C, 'bis_tc'), how: 'Debt of each sector as a share of GDP. Government debt is measured at nominal value. Fast rises in private debt often come before banking stress.'}) +
    kcard('Credit-to-GDP gap', ch([{n: 'Gap to trend', pts: cr.gap}], {unit: 'pp', area: 1}), {src: SRC(C, 'bis_gap'), how: 'How far private credit sits above its long-run trend. The Basel Committee treats a gap above 10 percentage points as an early-warning sign.'}) +
    kcard('Debt service ratio', ch([{n: 'Private sector', pts: cr.dsr}, {n: 'Households', pts: cr.dsr_h}, {n: 'Companies', pts: cr.dsr_n}], {unit: '% of income'}), {src: SRC(C, 'bis_dsr'), how: 'Interest plus principal repayments as a share of income. When it is high, rate rises bite quickly.'}) +
    kcard('Real house prices', ch([{n: 'Residential property prices (real, 2010 = 100)', pts: cr.house}], {}), {src: SRC(C, 'bis_spp'), how: 'House prices adjusted for inflation. Falls of more than 20% in real terms have often accompanied banking problems.'}) + `</div>`;
  // snapshot by group
  const groups = {}; (C.snap || []).forEach(s => (groups[s.g] = groups[s.g] || []).push(s));
  if (Object.keys(groups).length) h += `<h3 class="bd-h">Latest releases</h3>` + kcard('', `<div class="bd-snap">${Object.keys(groups).sort().map(g => `<div><h4>${esc(g)}</h4><table class="bd-tbl"><tbody>${groups[g].map(s => `<tr><td>${esc(s.k)}</td><td class="n">${fmt(s.v)}</td><td class="tiny muted">${esc(s.u || '')}</td><td class="n tiny ${s.v > s.p ? 'up' : s.v < s.p ? 'down' : ''}">${s.p != null ? 'prev ' + fmt(s.p) : ''}</td><td class="tiny muted">${esc(s.d || '')}</td><td class="tiny">${s.su ? `<a href="${esc(s.su)}" target="_blank" rel="noopener">${esc(s.s || '')}</a>` : esc(s.s || '')}</td></tr>`).join('')}</tbody></table></div>`).join('')}</div>`, {src: {n: TE + '; the issuing agency is named on each row'}, how: '“prev” is the previous release, so you can see the direction of travel. Units vary row by row.'});
  if (H.table) h += `<h3 class="bd-h">Long-run history from 1960</h3>` + histTable(H);
  return h;
}
const UNOTE = {thailand: 'Thailand: about half of workers are informal and 11 to 13 million work on farms, so the National Statistical Office rate was 1.0% in Q3 2026 while youth unemployment was about 5.8%.'};
const HHOW = {unemployment: 'The share of people in the labour force who did no paid work at all in the survey week and were looking for work. Where many people farm or work informally, as in Thailand, Vietnam or India, the rate stays very low even in downturns, because people without a formal job take any work rather than register as unemployed, and there is little unemployment insurance. In those markets watch hours worked, wages, farm employment and youth unemployment instead.', gdp_growth: 'Growth in real (inflation-adjusted) GDP on the year before. Readings below zero mean the economy shrank that year.', cpi_inflation: 'Annual average rise in consumer prices.', current_account_gdp: 'Above zero means the country earns more from the rest of the world than it spends there; below zero means it relies on foreign financing.'};
function histTable(H) {
  const T = H.table || {}, keys = Object.keys(T);
  const lab = {gdp_growth: 'Real GDP growth, %', cpi_inflation: 'Inflation, %', unemployment: 'Unemployment, %', current_account_gdp: 'Current account, % GDP', gov_debt_gdp: 'Government debt, % GDP', fiscal_balance_gdp: 'Fiscal balance, % GDP', gdp_usd_bn: 'GDP, US$ bn', gdp_per_capita_usd: 'GDP per head, US$', reserves_usd_bn: 'FX reserves, US$ bn', fx_lcu_per_usd: 'Local currency per US$', exports_gdp: 'Exports, % GDP', investment_gdp: 'Investment, % GDP', manufacturing_gdp: 'Manufacturing, % GDP', resource_rents_gdp: 'Resource rents, % GDP', population_mn: 'Population, millions', policy_rate_avg: 'Policy rate (annual average), %'};
  return `<div class="bd-3">${keys.map(k => kcard(lab[k] || pk(k), B.ts([{n: lab[k] || pk(k), pts: T[k]}], {h: 160, band: H.forecast_from ? [[+H.forecast_from, 2032, 'forecast']] : null}), {src: {n: 'World Bank, IMF and BIS long-run series, as compiled for the Bible'}, how: HHOW[k] || 'One value a year. The shaded band, where shown, marks IMF forecast years.'})).join('')}</div>`;
}

/* ---------- Curves and credit ---------- */
function vCurves(x) {
  const {C, M, D} = x, cv = C.curve || {}, irs = C.irs || {}, sup = C.sup || {}, hard = C.hardc || {};
  let h = `<p class="lede">Five curves tell you how the market prices this country: the local government bond curve, the interest-rate swap curve, the cross-currency swap curve implied by FX forwards, the hard-currency (US dollar) borrowing curve and the credit-default-swap price of default risk.</p>`;
  h += (B.XMID && B.XMID.curves) ? B.XMID.curves(x) : '';
  // Local curve now with year-end history picker
  const now = (cv.now || []).map(p => ({x: p.x, y: p.y, t: p.t}));
  const hist = cv.hist || [];
  const tx = {'1M': 1/12, '3M': .25, '6M': .5, '9M': .75, '1Y': 1, '2Y': 2, '3Y': 3, '4Y': 4, '5Y': 5, '6Y': 6, '7Y': 7, '8Y': 8, '9Y': 9, '10Y': 10, '15Y': 15, '20Y': 20, '25Y': 25, '30Y': 30, '40Y': 40, '50Y': 50};
  const hc = (p) => ({n: p.p, pts: Object.entries(p.y).map(([t, y]) => ({x: tx[t], y, t})).filter(q => q.x != null)});
  if (now.length) {
    const opts = hist.map((p, i) => `<label><input type="checkbox" data-curvehist="${i}" ${i === 1 || i === 5 ? 'checked' : ''}> ${esc(p.p)}</label>`).join('');
    h += kcard('Local-currency government bond curve', `<div class="ctrls bd-curvectl" data-slug="${esc(C.slug)}">${opts}</div><div class="bd-curvebox">${B.curve([{n: 'Now (' + (cv.asof || '') + ')', pts: now, w: 3}].concat(hist.filter((p, i) => i === 1 || i === 5).map(hc)), {})}</div>` + (cv.drop && cv.drop.length ? `<p class="tiny muted">Left out as a likely bad print: ${cv.drop.map(d => esc(d.t) + ' at ' + fmt(d.y, 2) + '%').join(', ')}. The reading sat far from both neighbouring maturities on the same day.</p>` : ''), {tag: B.tag('obs'), src: {n: 'World Government Bonds, ' + (cv.asof || ''), u: cv.url}, how: 'Each line plots the yield on government bonds against their maturity (square-root scale so the short end is visible). Tick earlier year-ends to see how the curve has shifted. An upward slope is normal; an inverted curve (short above long) usually means the market expects rate cuts.'});
    B.CURVEHIST = B.CURVEHIST || {}; B.CURVEHIST[C.slug] = {now, hist, hc, asof: cv.asof};
    h += `<div class="bd-2">` + kcard('How each maturity moved', B.sbar(now.map(p => p.t), [{n: '1 month', d: (cv.now || []).map(p => p.c1m), c: 'var(--teal)'}], {unit: 'bp', h: 200}) + B.sbar(now.map(p => p.t), [{n: '12 months', d: (cv.now || []).map(p => p.c12m), c: 'var(--gold)'}], {unit: 'bp', h: 200}), {src: {n: 'World Government Bonds'}, how: 'Change in yield at each maturity in basis points (100 bp = 1 percentage point). Bars below zero mean bonds rallied (prices rose).'}) +
      kcard('10-year yield since 2000', ch([{n: '10-year yield', pts: fh(C, 'Government Bond 10Y')}, {n: 'Policy rate', pts: (C.cb || {}).pol, dash: 1}], {from: 2000, unit: '%'}), {src: [{n: TE}, SRC(C, 'bis_pol')], how: 'The gap between the long yield and the policy rate is the term spread. It widens when markets expect higher rates or demand more compensation for holding long bonds.'}) + `</div>`;
  } else h += kcard('Local-currency government bond curve', B.gap('No dated local curve was available for ' + esc(C.name) + '. ' + (C.slug === 'saudi-arabia' || C.slug === 'united-arab-emirates' ? 'Gulf governments issue few local-currency bonds, and no free daily source publishes a full curve. The supplement below describes the local sukuk and bond market from the primer.' : '')));
  // IRS
  if (irs.pts && irs.pts.length) {
    const ip = irs.pts.filter(p => p.x >= 0.25);
    const S = [{n: 'Swap curve, latest', pts: ip.map(p => ({x: p.x, y: p.y, t: p.t})), w: 3}, {n: '1 month ago', pts: ip.map(p => ({x: p.x, y: p.m1, t: p.t})), dash: 1}, {n: '1 year ago', pts: ip.map(p => ({x: p.x, y: p.y1, t: p.t})), dash: 1}];
    if (now.length) S.push({n: 'Government bonds, now', pts: now.filter(p => p.x >= 0.25), c: 'var(--muted)'});
    let ss = '';
    if (now.length) { const sp = ip.map(p => { const g = now.find(q => Math.abs(q.x - p.x) < 0.01); return g ? [p.t, Math.round((p.y - g.y) * 100)] : null; }).filter(Boolean); if (sp.length) ss = `<h4>Swap spread (swap minus government yield) <span class="tag il">Derived</span></h4>` + B.hbar(sp, {unit: ' bp', d: 0, lw: 60}); }
    h += kcard('Interest-rate swap (IRS) curve: ' + esc(irs.title || ''), B.curve(S, {labels: false}) + `<p class="tiny muted">Quote dates: ${esc((irs.dates || []).join(', '))}.</p>` + ss, {tag: B.tag('obs'), src: [{n: irs.src, u: irs.url}], how: 'A swap exchanges a fixed rate for a floating overnight or term rate. The swap curve is the market’s price of the average floating rate over each maturity, so it is the cleanest read of expected policy. Swap spread = swap rate minus the government bond yield at the same maturity; negative spreads usually mean government bonds are cheap because of heavy supply or limited dealer balance sheet.'});
  } else h += kcard('Interest-rate swap (IRS) curve', B.gap(esc(irs.gap || 'No swap quotes were available.')) + (sup.rates && sup.rates.irs && sup.rates.irs.length ? B.curve([{n: 'Swap rates cited in sources', pts: sup.rates.irs.filter(p => p.rate != null).map(p => ({x: tyrs(p.tenor), y: p.rate, t: p.tenor})).filter(p => p.x)}]) : ''), {src: (sup.rates || {}).src});
  h += xccyCard(C);
  // Hard currency + CDS
  const cd = cv.cds || {};
  let hb = '';
  if (hard.note) hb += `<div class="mk-prose">${B.prose(hard.note)}</div>`;
  const hs = [];
  if (hard.obs && hard.obs.length) hs.push({n: 'Dollar bonds, observed', pts: hard.obs.map(p => ({x: tyrs(p.tenor), y: p.yield, t: p.tenor})).filter(p => p.x), w: 3});
  if (hard.derived && hard.derived.length) hs.push({n: 'Derived: US Treasuries + CDS', pts: hard.derived, dash: 1, c: 'var(--gold)'});
  const us = B.CURVEUS; if (us && hs.length) hs.push({n: 'US Treasuries', pts: us, c: 'var(--muted)'});
  if (hs.length) hb += B.curve(hs, {labels: false});
  if (hard.how) hb += `<p class="tiny">${esc(hard.how)}</p>`;
  if (!hs.length && !hard.note) hb += B.gap('No five-year CDS level or dollar-bond yields were available, so a hard-currency curve cannot be shown. The supplement text below summarises the external debt from the primer and sources.');
  if (sup.hard && sup.hard.plain) hb += `<div class="mk-prose">${B.prose(sup.hard.plain)}</div>`;
  if (sup.hard && sup.hard.spread) hb += `<p><b>Spread:</b> ${esc(sup.hard.spread)}</p>`;
  h += `<div class="bd-2">` + kcard('Hard-currency (US dollar) borrowing curve', hb, {tag: hard.obs && hard.obs.length ? B.tag('obs') : B.tag('der'), src: (sup.hard || {}).src, how: 'A hard-currency bond is issued in dollars (or euros), so the investor carries the country’s credit risk but not its exchange-rate risk. Its yield is roughly the US Treasury yield plus a credit spread.'}) +
    kcard('Credit default swap (CDS) and ratings', cd.v != null ? `<div class="kpis">${B.kpi(fmt(cd.v, 1) + ' bp', '5-year CDS', 'World Government Bonds')}${B.kpi(B.sgn(cd.m1) + fmt(cd.m1, 1), 'Change over 1 month, bp')}${B.kpi(B.sgn(cd.y1) + fmt(cd.y1, 1), 'Change over 1 year, bp')}${B.kpi(fmt(cd.pd, 2) + '%', 'Implied default probability', 'as published, 5-year cumulative')}</div><div class="bd-eq">Rough rule: annual default probability ≈ CDS spread ÷ (1 − recovery). With ${fmt(cd.v, 0)} bp and 40% recovery: ${fmt(cd.v / 100 / 0.6, 2)}% a year. <span class="tag il">Derived</span></div>` : B.gap('No five-year CDS quote was available for this sovereign.') + ((sup.hard || {}).ratings || []).length ? `<h4>Ratings</h4><table class="bd-tbl">${sup.hard.ratings.map(r => `<tr><td>${esc(r.agency)}</td><td><b>${esc(r.rating)}</b></td><td>${esc(r.outlook || '')}</td></tr>`).join('')}</table>` : (cv.rating ? `<p>S&amp;P rating: <b>${esc(cv.rating)}</b></p>` : ''), {src: [{n: 'World Government Bonds', u: cv.url}].concat((sup.hard || {}).src || []), how: 'A CDS is insurance against the government defaulting on its foreign-law debt. The price is in basis points a year: 100 bp means paying 1% of the notional each year for protection.'}) + `</div>`;
  if (sup.hard && sup.hard.credit_curve && sup.hard.credit_curve.filter(p => p.bp != null).length > 1) h += kcard('Credit-spread curve', B.curve([{n: 'Spread (bp)', pts: sup.hard.credit_curve.filter(p => p.bp != null).map(p => ({x: tyrs(p.tenor), y: p.bp, t: p.tenor})).filter(p => p.x)}]), {src: sup.hard.src, tag: B.tag('obs')});
  if (cv.spreads && cv.spreads.length) h += kcard('10-year spread against other markets', B.hbar(cv.spreads.slice(0, 24).map(s => [s[0], s[1]]), {unit: ' bp', d: 0, lw: 130}), {src: {n: 'World Government Bonds', u: cv.url}, how: 'This country’s 10-year yield minus the other market’s 10-year yield. It mixes credit risk, inflation and the currency, so a wide spread is not by itself a sign of default risk.'});
  if (sup.rates) h += kcard('The local rates market', `<div class="mk-prose">${B.prose(sup.rates.plain || '')}</div>${(sup.rates.benchmarks || []).length ? '<h4>Benchmarks</h4>' + B.list(sup.rates.benchmarks) : ''}${sup.rates.irs_index ? `<p><b>Swap floating index:</b> ${esc(sup.rates.irs_index)}</p>` : ''}${(sup.rates.holders || []).length ? '<h4>Who holds the bonds</h4>' + B.hbar(sup.rates.holders.filter(r => r.share != null).map(r => [r.holder, r.share]), {unit: '%', lw: 200}) + B.list(sup.rates.holders.filter(r => r.note), r => `<b>${esc(r.holder)}</b>: ${esc(r.note)}`) : ''}${sup.rates.foreign_share ? `<p><b>Foreign ownership:</b> ${esc(sup.rates.foreign_share)}</p>` : ''}${sup.rates.liquidity ? `<p><b>Liquidity:</b> ${esc(sup.rates.liquidity)}</p>` : ''}${sup.rates.linkers ? `<p><b>Inflation-linked bonds:</b> ${esc(sup.rates.linkers)}</p>` : ''}${sup.rates.index_inclusion ? `<p><b>Index inclusion:</b> ${esc(sup.rates.index_inclusion)}</p>` : ''}`, {src: sup.rates.src, tag: B.tag('pr')});
  const mon = (M.deep || {}).mon || {};
  if (mon.curve) h += kcard('The curve in the primer', `${mon.curve.points ? B.curve([{n: 'Primer snapshot, ' + (mon.curve.as_of || ''), pts: mon.curve.points.map(p => ({x: p.years, y: p.yield_pct, t: p.tenor}))}]) : ''}<div class="mk-prose">${B.prose(mon.curve.shape_explained || '')}</div>${B.list(mon.curve.drivers || [])}`, {tag: B.tag('pr')});
  if ((M.story || {}).curve_build) h += kcard('Building the 10-year yield', buildBars(M.story.curve_build), {tag: B.tag('il'), how: 'An illustrative split of the long yield into expected policy and term premium. The parts are arithmetic, not model estimates.'});
  if ((M.story || {}).curve_story) h += kcard('Curve story', B.any(M.story.curve_story), {tag: B.tag('pr')});
  if (mon.market_structure) h += kcard('Bond market structure', B.any(mon.market_structure), {tag: B.tag('pr')});
  return h;
}
function tyrs(t) { if (!t) return null; const m = String(t).match(/(\d+(?:\.\d+)?)\s*-?\s*(d|w|m|y|day|week|month|year)/i); if (!m) return null; const n = +m[1], u = m[2][0].toLowerCase(); return n / ({d: 365, w: 52, m: 12, y: 1}[u]); }
B.tyrs = tyrs;
function buildBars(b) { const parts = b.parts || b.components || b.forces || []; const r = parts.filter(p => p.pp != null || p.value != null).map(p => [p.name, p.pp != null ? p.pp : p.value]); return `<div class="mk-prose">${B.prose(b.intro || '')}</div>${r.length ? B.hbar(r, {unit: ' pp', lw: 220}) : ''}${B.list(parts, p => `<b>${esc(p.name)}</b> ${esc(p.why || p.effect || p.explain || '')}`)}`; }

/* ---------- Monetary policy ---------- */
function vPolicy(x) {
  const {C, M} = x, mon = (M.deep || {}).mon || {}, sp = (C.sup || {}).monpol || {}, st = M.story || {}, cb = mon.central_bank || {};
  let h = `<div class="bd-hero"><div><p class="eyebrow">How monetary policy is run</p><h2>${esc(cb.name || '')}</h2><p class="bd-big">${esc(sp.plain || mon.rates_story || '')}</p></div><div class="bd-facts">${[['Mandate', sp.mandate || cb.mandate], ['Target', sp.target || cb.target], ['Regime', sp.regime], ['Who decides', sp.committee || cb.decision_body], ['Meetings', cb.meetings], ['Operating target', sp.instrument || cb.operating_target], ['Independence', cb.independence], ['Communication', cb.communication]].filter(r => r[1]).map(r => `<div><span>${r[0]}</span><div class="mk-prose">${B.prose(r[1])}</div></div>`).join('')}</div></div>`;
  h += (B.XMID && B.XMID.policy) ? B.XMID.policy(x) : '';
  // corridor
  const cor = mon.corridor || {}; let rows = [];
  ['ceiling', 'policy', 'market_rate', 'floor'].forEach(k => { if (cor[k] && cor[k].rate != null) rows.push({name: cor[k].name, rate: cor[k].rate, role: k === 'market_rate' ? 'market' : k}); });
  (sp.corridor || []).forEach(r => { if (r.rate != null && !rows.some(q => Math.abs(q.rate - r.rate) < 1e-6 && q.role === r.role)) rows.push(r); });
  const asof = cor.as_of ? 'Primer, ' + cor.as_of : 'Sources in the supplement';
  h += `<div class="bd-2">` + kcard('The interest-rate corridor', B.corridor(rows) + `<div class="mk-prose">${B.prose(cor.explain || '')}</div>`, {tag: B.tag('pr'), src: [{n: asof}].concat(sp.src || []), how: 'The central bank lends to banks at the top rate (ceiling) and pays on deposits at the bottom rate (floor). Market overnight rates should trade inside, close to the policy rate. In a floor system with plentiful reserves, the market rate sits near the deposit rate.'}) +
    kcard('Policy rate history', ch([{n: 'Policy rate', pts: (C.cb || {}).pol}, {n: IBN(C), pts: fh(C, 'Interbank Rate'), dash: 1}], {from: 2000, unit: '%'}), {src: [SRC(C, 'bis_pol'), {n: TE}], how: 'The policy rate is set by the central bank; the interbank rate is what banks actually charge each other. When the two drift apart, the plumbing is under strain.' + (IBT(C) ? ' The dashed line is a ' + IBN(C) + ' rate: a term rate, so it carries a term premium and can sit above the overnight corridor ceiling when cash is tight.' : '')}) + `</div>`;
  if ((sp.operations || []).length) h += kcard('Operations: how the rate is delivered', `<div class="bd-ops">${sp.operations.map(o => `<div class="bd-mini"><b>${esc(o.name)}</b><div class="mk-prose">${B.prose(o.what)}</div><div class="bd-kv"><span>How often</span> ${esc(o.freq || '')}</div><div class="bd-kv"><span>Size</span> ${esc(o.size || '')}</div></div>`).join('')}</div>${sp.reserve_req ? `<p><b>Reserve requirements:</b> ${esc(sp.reserve_req)}</p>` : ''}${sp.fx_role ? `<p><b>Role of FX operations:</b> ${esc(sp.fx_role)}</p>` : ''}${sp.balance_sheet ? `<p><b>Balance sheet:</b> ${esc(sp.balance_sheet)}</p>` : ''}`, {src: sp.src});
  if (mon.transmission) h += kcard('Transmission: from the policy decision to the economy', B.flow(mon.transmission.nodes, mon.transmission.edges), {tag: B.tag('pr'), how: 'Follow the numbered boxes: a rate decision moves money-market rates first, then bank lending and bond yields, then spending, the currency and finally inflation. The line at the foot of each box (→ next step number) says how that step passes to the next; each link can weaken or break.'});
  else if ((sp.transmission || []).length) h += kcard('Transmission', B.flow(sp.transmission.map((t, i) => ({id: 't' + i, label: 'Step ' + (i + 1), detail: t})), []));
  if (mon.reaction_function) h += kcard('Reaction function: what makes them move', `<div class="mk-prose">${B.prose(mon.reaction_function.summary || '')}</div><div class="bd-3"><div><h4>Inputs</h4>${B.list(mon.reaction_function.inputs)}</div><div><h4>Hawkish triggers</h4>${B.list(mon.reaction_function.hawkish_triggers)}</div><div><h4>Dovish triggers</h4>${B.list(mon.reaction_function.dovish_triggers)}</div></div>`, {tag: B.tag('pr')});
  if (st.policy_formula) h += kcard('A policy-rule check', B.any(st.policy_formula), {tag: B.tag('fw')});
  if (st.rate_build) h += kcard('Building the policy rate', buildBars(st.rate_build), {tag: B.tag('il')});
  if ((sp.recent || []).length) h += kcard('Recent decisions', `<div class="bd-tl">${sp.recent.map(r => `<div><span>${esc(r.date)}</span><b>${esc(r.move)}</b>${r.rate != null ? `<i>${fmt(r.rate, 2)}%</i>` : ''}</div>`).join('')}</div>`, {src: sp.src, tag: B.tag('obs')});
  if ((mon.rate_cycles || []).length) h += kcard('Rate cycles', B.sbar(mon.rate_cycles.map(r => r.start), [{n: 'Change, percentage points', d: mon.rate_cycles.map(r => r.to_rate != null && r.from_rate != null ? +(r.to_rate - r.from_rate).toFixed(2) : null), c: 'var(--navy)'}], {h: 200, unit: 'percentage points (change in the policy rate over the cycle)', xcap: 'start date of each hiking or cutting cycle'}) + B.any(mon.rate_cycles), {tag: B.tag('pr'), how: 'Each bar is one hiking or cutting cycle: the total change in the policy rate from start to end.'});
  if (mon.framework_history) h += kcard('How the framework evolved', `<div class="bd-tl">${mon.framework_history.map(r => `<div><span>${esc(r.period)}</span><b>${esc(r.regime)}</b><small>${esc(r.detail)}</small></div>`).join('')}</div>`, {tag: B.tag('pr')});
  if (mon.instruments) h += kcard('Instruments', B.any(mon.instruments), {tag: B.tag('pr')});
  if (mon.plumbing) h += kcard('Plumbing', B.any(mon.plumbing), {tag: B.tag('pr')});
  h += `<div class="bd-2">` + kcard('Central bank balance sheet size', ch([{n: 'Total assets, local currency bn', pts: (C.cb || {}).lcu}, {n: 'Total assets, US$ bn', pts: (C.cb || {}).usd, axis: 'r', dash: 1}], {from: 2000}), {src: SRC(C, 'bis_cbta'), how: 'The solid line is in local currency (left axis); the dashed line converts to US dollars (right axis). When they diverge, the exchange rate has moved. Quantitative easing shows as a jump in assets.'}) +
    kcard('Money supply (M2)', ch([{n: 'M2', pts: fh(C, 'Money Supply M2')}], {from: 2000}), {src: {n: TE}, how: 'Broad money held by households and firms, in local currency. Rapid growth well above nominal GDP has preceded inflation in emerging markets.'}) + `</div>`;
  if (mon.key_numbers) h += kcard('Key numbers', `<div class="nums">${mon.key_numbers.map(k => `<div class="num"><b>${esc(k.value)}</b><span>${esc(k.label)}</span><small>${esc(k.date || '')} ${esc(k.why || '')}</small></div>`).join('')}</div>`, {tag: B.tag('pr')});
  if (mon.insights) h += kcard('Insights', B.list(mon.insights), {tag: B.tag('pr')});
  if (st.corridor_story) h += kcard('Corridor story', B.any(st.corridor_story), {tag: B.tag('pr')});
  if (st.rate_story) h += kcard('Rate story', B.any(st.rate_story), {tag: B.tag('pr')});
  if ((sp.watch || []).length) h += kcard('What to watch at the central bank', B.list(sp.watch), {src: sp.src});
  return h;
}

/* ---------- Balance sheets in local currency and US dollars ---------- */
/* Sovereign balance sheet from the latest budget: revenue, spending, balance, financing, debt, assets */
function sovCard(C) {
  const d = C.sov; if (!d) return '';
  const BL = [['revenue', 'Revenue'], ['expenditure', 'Spending'], ['balance', 'Balance'], ['financing', 'How the deficit is financed'], ['debt', 'Debt'], ['assets', 'Assets and buffers']];
  const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return 'source'; } };
  const rows = [];
  /* GDP implied by the budget's own stated ratios (US$ amount / stated % of GDP), used to fill rows the budget gives no ratio for */
  const usdN = it => { const m = String(it.usd || it.usd_eq || '').replace(/,/g, '').match(/([\d.]+)\s*(trillion|billion|million|bn|tn|mn)/i); if (!m) return null; const u = m[2].toLowerCase(); return +m[1] * (u[0] === 't' ? 1000 : u[0] === 'm' ? 0.001 : 1); };
  const has = it => it.pct_gdp != null && it.pct_gdp !== '' && isFinite(+it.pct_gdp);
  const imp = []; BL.forEach(([k]) => (d[k] || []).forEach(it => { const u = usdN(it); if (has(it) && u && Math.abs(+it.pct_gdp) >= 2) imp.push(u / Math.abs(+it.pct_gdp) * 100); }));
  imp.sort((a, b) => a - b); const gI = imp.length >= 2 ? imp[Math.floor(imp.length / 2)] : null;
  const dpct = it => { if (has(it) || !gI || !/^(revenue|expenditure|balance|financing|debt)$/.test(it._k || '')) return null; const u = usdN(it); return u ? u / gI * 100 : null; };
  BL.forEach(([k]) => (d[k] || []).forEach(it => { it._k = k; }));
  let nd = 0;
  BL.forEach(([k, lab]) => (d[k] || []).forEach((it, i) => { const dp = dpct(it); if (dp != null) nd++; rows.push({blk: i === 0 ? lab : '', item: it.label || '', lcu: it.lcu || '–', usd: it.usd || it.usd_eq || '–', dv: dp != null, pct: has(it) ? fmt(+it.pct_gdp, 1) : dp != null ? (Math.abs(dp) < 0.05 ? '&lt;0.1' : '≈' + fmt(dp, 1)) : '–', fy: it.fy || '', kind: it.kind || '', src: it.url ? `<a href="${esc(it.url)}" target="_blank" rel="noopener">${esc(host(it.url))}</a>` : ''}); }));
  if (!rows.length) return '';
  let tb = `<div class="tblw"><table class="bd-tbl bd-sov"><thead><tr><th>Block</th><th>Item</th><th>Local currency</th><th>US dollars</th><th>% of GDP</th><th>Year</th><th>Basis</th><th>Source</th></tr></thead><tbody>` + rows.map(r => `<tr${r.blk ? ' class="bd-sovh"' : ''}><td><b>${esc(r.blk)}</b></td><td>${esc(r.item)}</td><td class="n">${esc(r.lcu)}</td><td class="n">${esc(r.usd)}</td><td class="n${r.dv ? ' dv' : ''}"${r.dv ? ' title="Derived: the amount divided by the GDP implied by the budget’s own stated ratios"' : ''}>${r.pct}</td><td>${esc(r.fy)}</td><td>${esc(r.kind)}</td><td class="small">${r.src}</td></tr>`).join('') + `</tbody></table></div>`;
  const bar = [];
  ['revenue', 'expenditure'].forEach(k => (d[k] || []).forEach(it => { const dp = dpct(it), v = has(it) ? +it.pct_gdp : dp; if (v != null && isFinite(v)) bar.push([(k === 'revenue' ? 'In: ' : 'Out: ') + (it.label || '').slice(0, 40) + (has(it) ? '' : ' (≈)'), k === 'revenue' ? +v : -Math.abs(+v), 0, k === 'revenue' ? 'var(--teal)' : 'var(--bad)', !has(it)]); }));
  const chart = bar.length >= 2 ? B.hbar(bar, {d: 1, lw: 280, unit: '% of GDP (revenue to the right, spending to the left)', rows: nd ? 'one bar per budget line; solid = share of GDP stated in the budget, pale (≈) = derived' : 'one bar per budget line that the budget states as a share of GDP'}) : '';
  const spot = d.spot ? `US dollar column: amounts given by the source in dollars, or (marked ≈) converted at the latest spot rate of ${fmt(+d.spot.rate, 2)} local currency per US$ on ${esc(d.spot.date)}.` : 'US dollar column: amounts given by the source in dollars.';
  const head = `<div class="mk-prose">${B.prose(d.plain || '')}</div><p class="small muted">${esc(d.budget || '')}${d.fy ? ' · fiscal year ' + esc(d.fy) : ''}${d.presented ? ' · presented ' + esc(d.presented) : ''}${d.currency ? ' · ' + esc(d.currency) : ''}</p>`;
  const lists = ((d.changes || []).length ? `<h4>What changed from the previous budget</h4><ul class="bd-bul">${d.changes.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '') + ((d.watch || []).length ? `<h4>What to watch</h4><ul class="bd-bul">${d.watch.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '');
  return kcard('Sovereign balance sheet: ' + (d.budget || 'latest budget'), head + chart + tb + `<p class="small muted">${spot}</p>` + (nd ? `<p class="small muted">% of GDP marked ≈ (${nd} rows): the budget does not state these as a share of GDP, so they are derived by dividing the amount by the GDP implied by its own stated ratios (≈ US$ ${fmt(gI, 0)} billion). Tag: Derived.</p>` : '') + lists, {tag: B.tag('obs'), how: 'The government’s own accounts from its latest budget. Revenue less spending gives the balance; the financing rows show how any deficit is covered (borrowing at home or abroad, drawing on deposits); debt and assets show the stock it leaves. "Basis" says whether a figure is the budget estimate, a revised estimate, an outturn or a projection; compare like with like.'});
}

function vBS(x) {
  const {C, M} = x, cr = C.credit || {}, cbs = C.cb || {}, iip = C.iip || {};
  const gdpUsd = B.last(ann(C, 'gdpusd').filter(p => p[0] <= 2025)) || B.last(ann(C, 'gdpusd'));
  const fxa = (C.fxi || []).length ? B.last(C.fxi) : null;
  const L = B.last, row = (lab, pct, when, src, extra) => { const usd = pct != null && gdpUsd ? pct / 100 * gdpUsd[1] : null, lcu = usd != null && fxa ? usd * fxa[1] : null; return {lab, pct, usd, lcu, when, src, extra}; };
  const rows = [];
  if (L(cr.g)) rows.push(row('Government debt (BIS, nominal value)', L(cr.g)[1], L(cr.g)[0], 'BIS'));
  else if (L(ann(C, 'debt').filter(p => p[0] <= 2025))) { const d = L(ann(C, 'debt').filter(p => p[0] <= 2025)); rows.push(row('Government gross debt (IMF)', d[1], d[0], 'IMF WEO')); }
  if (L(cr.h)) rows.push(row('Household debt', L(cr.h)[1], L(cr.h)[0], 'BIS'));
  if (L(cr.n)) rows.push(row('Company (non-financial) debt', L(cr.n)[1], L(cr.n)[0], 'BIS'));
  if (L(cr.bank)) rows.push(row('Bank credit to the private sector', L(cr.bank)[1], L(cr.bank)[0], 'BIS'));
  const cbL = L(cbs.lcu), cbU = L(cbs.usd), cbG = L(cbs.gdp);
  const ia = L(iip.a), il = L(iip.l);
  let h0 = '<p class="small muted" data-fxnote="1"></p>';
  let tb = `<table class="bd-tbl bd-bs"><thead><tr><th>Balance sheet</th><th>% of GDP</th><th>Local currency</th><th>US dollars</th><th>Date</th><th>Basis</th></tr></thead><tbody>`;
  rows.forEach(r => { tb += `<tr><td>${esc(r.lab)}</td><td class="n">${fmt(r.pct, 1)}</td><td class="n">${r.lcu != null ? B.bn(r.lcu) : '–'}</td><td class="n">${r.usd != null ? B.bn(r.usd) : '–'}</td><td>${esc(r.when)}</td><td><span class="tag ev">Observed % GDP</span><span class="tag il">Derived levels</span></td></tr>`; });
  if (cbL) tb += `<tr><td>Central bank total assets</td><td class="n">${cbG ? fmt(cbG[1], 1) : '–'}</td><td class="n">${B.bn(cbL[1])}</td><td class="n">${cbU ? B.bn(cbU[1]) : '–'}</td><td>${esc(cbL[0])}</td><td><span class="tag ev">Observed</span></td></tr>`;
  if (ia && il) { tb += `<tr><td>External assets (international investment position)</td><td class="n">${gdpUsd ? fmt(ia[1] / gdpUsd[1] * 100, 1) : '–'}</td><td class="n">${fxa ? B.bn(ia[1] * fxa[1]) : '–'}</td><td class="n">${B.bn(ia[1])}</td><td>${esc(ia[0])}</td><td><span class="tag ev">Observed US$</span></td></tr><tr><td>External liabilities</td><td class="n">${gdpUsd ? fmt(il[1] / gdpUsd[1] * 100, 1) : '–'}</td><td class="n">${fxa ? B.bn(il[1] * fxa[1]) : '–'}</td><td class="n">${B.bn(il[1])}</td><td>${esc(il[0])}</td><td><span class="tag ev">Observed US$</span></td></tr><tr class="tot"><td>Net international investment position</td><td class="n">${gdpUsd ? fmt((ia[1] - il[1]) / gdpUsd[1] * 100, 1) : '–'}</td><td class="n">${fxa ? B.bn((ia[1] - il[1]) * fxa[1]) : '–'}</td><td class="n">${B.bn(ia[1] - il[1])}</td><td>${esc(ia[0])}</td><td><span class="tag il">Derived</span></td></tr>`; }
  const fxr = snapGet(C, 'Foreign Exchange Reserves'); if (fxr) { const fu = String(fxr.u || ''), fb = /usd|us\$|dollar/i.test(fu) ? (/million/i.test(fu) ? fxr.v / 1000 : /billion/i.test(fu) ? +fxr.v : /thousand/i.test(fu) ? fxr.v / 1e6 : null) : null;
    tb += fb != null ? `<tr><td>Foreign-exchange reserves</td><td class="n">${gdpUsd ? fmt(fb / gdpUsd[1] * 100, 1) : '–'}</td><td class="n">${fxa ? B.bn(fb * fxa[1]) : '–'}</td><td class="n">${B.bn(fb)}</td><td>${esc(fxr.d)}</td><td><span class="tag ev">Observed US$</span><span class="tag il">Derived % GDP</span></td></tr>`
      : `<tr><td>Foreign-exchange reserves</td><td class="n">–</td><td class="n">–</td><td class="n">${fmt(fxr.v)} ${esc(fxr.u)}</td><td>${esc(fxr.d)}</td><td><span class="tag ev">Observed</span></td></tr>`; }
  tb += `</tbody></table><p class="small muted">Units: local currency and US dollars in bn = billion, tn = trillion. US dollar levels for debt are derived from the % of GDP and nominal GDP in dollars.</p>`;
  let h = `<p class="lede">Every major balance sheet in one place, in local currency and in US dollars, so you can compare across countries. Shares of GDP are observed; levels are converted with nominal GDP in dollars (IMF, ${gdpUsd ? gdpUsd[0] : 'latest'}) and the World Bank average exchange rate (${fxa ? fxa[0] + ': ' + fmt(fxa[1], 3) + ' per US$' : 'not available'}).</p>`;
  h = h0 + h;
  h += sovCard(C);
  h += B.sovbsCard(C);
  h += kcard('The nation’s balance sheets', tb, {src: [SRC(C, 'bis_tc'), SRC(C, 'bis_cbta'), SRC(C, 'iip'), SRC(C, 'weo'), SRC(C, 'wb')], how: 'Read across a row: the same debt in three units. Derived levels use the latest annual GDP and exchange rate, so treat them as approximate. Debts of different sectors overlap only where one lends to another (for example, the central bank holding government bonds).'});
  const supbs = (C.sup || {}).bs; if (supbs && (supbs.items || []).length) h += kcard('More balance-sheet facts', `<div class="mk-prose">${B.prose(supbs.plain || '')}</div><table class="bd-tbl"><thead><tr><th>Item</th><th>Local currency</th><th>US dollars</th><th>Date</th><th>Basis</th></tr></thead><tbody>${supbs.items.map(i => `<tr><td>${esc(i.label)}</td><td>${esc(i.lcu || '–')}</td><td${(!i.usd || !/\d/.test(i.usd)) && i.lcu ? ` data-lcus="${esc(i.lcu)}"` : ''}>${esc(i.usd || '–')}</td><td>${esc(i.date || '')}</td><td>${B.tag(i.kind === 'observed' ? 'obs' : i.kind === 'derived' ? 'der' : 'pr')} <span class="tiny">${esc(i.src || '')}</span></td></tr>`).join('')}</tbody></table>`, {src: supbs.src});
  h += `<div class="bd-2">` + kcard('Debt by sector over time', ch([{n: 'Government', pts: cr.g}, {n: 'Households', pts: cr.h}, {n: 'Companies', pts: cr.n}], {unit: '% of GDP', from: 1995}), {src: SRC(C, 'bis_tc'), how: 'Compare the slope of each line: which sector has been borrowing fastest?'}) +
    kcard('Central bank assets: local currency against US dollars', ch([{n: 'Local currency bn', pts: cbs.lcu}, {n: 'US$ bn', pts: cbs.usd, axis: 'r', dash: 1}], {from: 2000}), {src: SRC(C, 'bis_cbta')}) + `</div>`;
  const bs = M.bs || {};
  if (bs.cb && bs.cb.A) h += kcard('Central bank balance sheet, item by item (' + esc(bs.cb.date || '') + ')', B.tacct(bs.cb.A, bs.cb.L || [], {lcu: 1}), {src: {n: 'IMF monetary statistics, as compiled for the Bible'}, how: 'A T-account: what the central bank owns on the left, what it owes on the right. Box size is proportional to value. Foreign assets are mostly reserves; banknotes and bank reserves are its main liabilities.'});
  if (Array.isArray(bs.cbh) && bs.cbh.length) { const r = bs.cbh; h += kcard('Central bank total assets, local currency and US dollars', ch([{n: 'Local currency bn', pts: r.map(x => [x[0], x[1]]), u: 'local currency bn'}, {n: 'US$ bn', pts: r.map(x => [x[0], x[2]]), axis: 'r', dash: 1, u: 'US$ bn'}], {unit: 'local currency bn', unitR: 'US$ bn'}), {src: SRC(C, 'bis_cbta'), how: 'Solid line, left axis: the central bank’s total assets in local currency. Dashed line, right axis: the same assets in US dollars. When the dashed line falls while the solid line rises, the currency has weakened.'}); }
  if (bs.debt && !bs.debt.A && Object.values(bs.debt).some(Array.isArray)) { const nm = {H: 'Households', N: 'Non-financial companies', G: 'Government', h: 'Households', n: 'Non-financial companies', g: 'Government'}; h += kcard(BST.debt, ch(Object.keys(bs.debt).filter(k => Array.isArray(bs.debt[k])).map(k => ({n: nm[k] || KN[k] || pk(k), pts: bs.debt[k], u: '% of GDP'})), {unit: '% of GDP'}), {src: SRC(C, 'bis_tc'), how: 'Each line is one borrower group’s debt as a share of annual GDP. A rising line means debt is growing faster than the economy.'}); }
  Object.keys(bs).filter(k => !['cb', 'cbh', 'gdp_usd'].includes(k) && !(k === 'debt' && !bs.debt.A)).forEach(k => { const b = bs[k]; if (b && b.A) h += kcard(pk(k) + ' balance sheet (' + esc(b.date || '') + ')', B.tacct(b.A, b.L || [], {lcu: 1}), {src: {n: 'IMF monetary statistics'}}); else if (b) h += kcard(BST[k] || pk(k), B.any(b), {src: k === 'debt' ? SRC(C, 'bis_tc') : undefined, how: k === 'debt' ? 'Each line is one borrower group’s debt as a share of GDP, from BIS total-credit statistics. A rising line means that group’s debt is growing faster than the economy.' : undefined}); });
  const fis = ((M.deep || {}).fx || {}).fiscal; if (fis) h += kcard('Fiscal position and debt structure', B.any(fis), {tag: B.tag('pr')});
  return h;
}

/* ---------- Balance of payments ---------- */
function vBOP(x) {
  const {C, M} = x, b = C.bop || {}, iip = C.iip || {};
  const per = {}; ['goods', 'services', 'pinc', 'sinc', 'ca', 'di', 'pi', 'der', 'oi', 'res', 'kab', 'eo', 'fab'].forEach(k => (b[k] || []).forEach(p => per[p[0]] = 1));
  const P = Object.keys(per).sort().slice(-24);
  const g = k => P.map(p => { const r = (b[k] || []).find(q => q[0] === p); return r ? r[1] : null; });
  let h = `<p class="lede">The balance of payments records every payment between residents and the rest of the world. The current account (trade and income) must be matched by the financial account (net borrowing or asset sales) plus reserves and errors.</p>`;
  if (P.length) {
    h += kcard('Current account and its parts, last 24 quarters (US$ bn)', B.sbar(P, [{n: 'Goods', d: g('goods'), c: 'var(--navy)'}, {n: 'Services', d: g('services'), c: 'var(--teal)'}, {n: 'Primary income (interest, dividends)', d: g('pinc'), c: 'var(--gold)'}, {n: 'Secondary income (remittances, aid)', d: g('sinc'), c: 'var(--good)'}], {line: {n: 'Current account', d: g('ca')}, unit: 'US$ bn'}), {src: SRC(C, 'bop'), tag: B.tag('obs'), how: 'Bars above zero are net earnings from abroad; below zero are net payments. The black line is the total current account. A country with a goods surplus can still run a deficit if it pays out a lot of interest and dividends to foreign owners.'});
    h += kcard('How the gap is financed: financial account (US$ bn, net)', B.sbar(P, [{n: 'Direct investment', d: g('di'), c: 'var(--navy)'}, {n: 'Portfolio investment', d: g('pi'), c: 'var(--teal)'}, {n: 'Derivatives', d: g('der'), c: 'var(--mid)'}, {n: 'Other investment (loans, deposits)', d: g('oi'), c: 'var(--gold)'}, {n: 'Reserve assets', d: g('res'), c: 'var(--bad)'}], {line: {n: 'Financial account balance', d: g('fab')}, unit: 'US$ bn'}), {src: SRC(C, 'bop'), tag: B.tag('obs'), how: 'Positive values are net acquisition of foreign assets (money going out); negative values are net borrowing from abroad (money coming in). IMF sign convention: a current-account deficit is normally matched by a negative financial account.'});
    const ca = g('ca'), fa = g('fab'), ka = g('kab'), eo = g('eo');
    const i = P.length - 1;
    h += kcard('The identity, latest quarter (' + esc(P[i]) + ')', `<div class="bd-eq">Current account (${fmt(ca[i])}) + capital account (${fmt(ka[i])}) − financial account (${fmt(fa[i])}) + errors and omissions (${fmt(eo[i])}) = ${fmt((ca[i] || 0) + (ka[i] || 0) - (fa[i] || 0) + (eo[i] || 0))} <span class="tag il">Derived</span></div><p class="tiny">This should be close to zero. Large errors and omissions often signal unrecorded capital flight.</p>`, {src: SRC(C, 'bop')});
  } else h += kcard('Balance of payments', B.gap('The IMF does not publish quarterly balance-of-payments data for ' + esc(C.name) + ' in its database' + (C.slug === 'taiwan' ? ' because Taiwan is not an IMF member; the central bank (CBC) publishes it separately' : C.slug === 'united-arab-emirates' ? '; the Central Bank of the UAE publishes annual estimates' : '') + '. The annual current account from the IMF World Economic Outlook is shown below.') + ch([{n: 'Current account, % of GDP', pts: ann(C, 'ca')}], {band: fcBand(C)}), {src: SRC(C, 'weo')});
  const IP = {}; ['a', 'l'].forEach(k => (iip[k] || []).forEach(p => IP[p[0]] = 1)); const Q = Object.keys(IP).sort();
  if (Q.length) { const gi = k => Q.map(p => { const r = (iip[k] || []).find(q => q[0] === p); return r ? r[1] : null; });
    h += `<div class="bd-2">` + kcard('International investment position (US$ bn)', ch([{n: 'Foreign assets', pts: iip.a}, {n: 'Foreign liabilities', pts: iip.l}, {n: 'Net position', pts: Q.map((p, i) => [p, gi('a')[i] != null && gi('l')[i] != null ? +(gi('a')[i] - gi('l')[i]).toFixed(1) : null]), dash: 1}], {}), {src: SRC(C, 'iip'), how: 'The stock of everything residents own abroad versus everything foreigners own here. A large negative net position means the country depends on foreigners continuing to hold its assets.'}) +
      kcard('What foreigners own here (latest, US$ bn)', B.hbar([['Direct investment', B.last(iip.l_di || [[0, null]])[1]], ['Portfolio (bonds and equities)', B.last(iip.l_pi || [[0, null]])[1]], ['Other (loans, deposits)', B.last(iip.l_oi || [[0, null]])[1]], ['Derivatives', B.last(iip.l_der || [[0, null]])[1]]], {lw: 200}) + `<h4>What residents own abroad</h4>` + B.hbar([['Direct investment', B.last(iip.a_di || [[0, null]])[1]], ['Portfolio', B.last(iip.a_pi || [[0, null]])[1]], ['Other', B.last(iip.a_oi || [[0, null]])[1]], ['Reserves', B.last(iip.a_res || [[0, null]])[1]], ['Derivatives', B.last(iip.a_der || [[0, null]])[1]]], {lw: 200}), {src: SRC(C, 'iip'), how: 'Portfolio and short-term loans can leave quickly; direct investment is stickier. Reserves are the central bank’s buffer.'}) + `</div>`; }
  h += `<div class="bd-2">` + kcard('Capital flows (monthly or quarterly)', ch([{n: 'Capital flows', pts: fh(C, 'Capital Flows')}], {from: 2005}), {src: {n: TE}, how: 'Net financial inflows as reported by the national source; units follow the source.'}) +
    kcard('Foreign-exchange reserves', ch([{n: 'Reserves', pts: fh(C, 'Foreign Exchange Reserves')}], {from: 2000}), {src: {n: TE}, how: 'Reserves rise when the central bank buys foreign currency (often to stop its own currency rising) and fall when it sells to defend the currency.' + (snapGet(C, 'Foreign Exchange Reserves') ? ' Unit: ' + snapGet(C, 'Foreign Exchange Reserves').u + '.' : '')}) + `</div>`;
  const ext = ((M.deep || {}).fx || {}).external; if (ext) {
    h += kcard('External position in the primer', `<div class="mk-prose">${B.prose(ext.summary || '')}</div>${(ext.bop || []).filter(r => r.pct_gdp != null).length ? B.hbar(ext.bop.filter(r => r.pct_gdp != null).map(r => [r.item, r.pct_gdp]), {unit: '% GDP', lw: 220}) : ''}${(ext.partners || []).filter(r => r.share_pct != null).length ? '<h4>Main trading partners</h4>' + B.hbar(ext.partners.filter(r => r.share_pct != null).map(r => [r.name, r.share_pct]), {unit: '%', lw: 160}) : ''}` + B.any({exports: ext.exports, financing: ext.financing, vulnerabilities: ext.vulnerabilities, notes: (ext.bop || []).map(r => r.note).filter(Boolean)}), {tag: B.tag('pr')});
  }
  return h;
}

/* ---------- Rates and FX dynamics ---------- */
function vFX(x) {
  const {C, M, D} = x, fx = (M.deep || {}).fx || {}, f = fx.fx || {}, sf = (C.sup || {}).fx || {}, sr = (C.sup || {}).rates || {};
  let h = `<div class="bd-hero"><div><p class="eyebrow">Rates and FX dynamics</p><h2>${esc(f.pair || sf.pair || D.fx_pair || '')}</h2><p class="bd-big">${esc(sf.plain || fx.fx_story || D.currency_story || '')}</p></div><div class="bd-facts">${[['Regime', sf.regime || f.regime || D.fx_regime], ['Onshore and offshore', sf.onshore_offshore || f.onshore_offshore], ['Turnover', sf.turnover], ['Carry', sf.carry || f.carry], ['Intervention', sf.intervention], ['Positioning and flows', f.positioning_flows]].filter(r => r[1]).map(r => `<div><span>${r[0]}</span><div class="mk-prose">${B.prose(r[1])}</div></div>`).join('')}</div></div>`;
  h += (B.XMID && B.XMID.fx) ? B.XMID.fx(x) : '';
  const us = B.USPOL;
  const pol = (C.cb || {}).pol || [];
  let carry = null; if (us && pol.length && C.slug !== 'united-states') { const m = {}; us.forEach(p => m[p[0]] = p[1]); carry = pol.filter(p => m[p[0]] != null).map(p => [p[0], +(p[1] - m[p[0]]).toFixed(2)]); }
  h += `<div class="bd-2">` + kcard('Currency since 2000', ch([{n: 'Exchange rate', pts: fh(C, 'Currency')}], {from: 2000}), {src: {n: TE}, how: 'Market quote convention (see Overview). Mark the big moves and look them up on the History tab.'}) +
    kcard('Carry: policy rate gap against the US', carry ? ch([{n: 'Policy rate minus Fed funds', pts: carry}], {from: 2000, unit: 'pp', area: 1}) : B.gap('Not applicable for the United States, the base currency.'), {tag: B.tag('der'), src: SRC(C, 'bis_pol'), how: 'A positive gap means an investor earns more by holding this currency’s deposits than dollars, before any currency move. Carry trades pay this gap but lose if the currency falls by more.'}) + `</div>`;
  h += xccyCard(C);
  if ((M.series || {}).neer) h += kcard('Trade-weighted exchange rate and real yield', ch([{n: 'Nominal effective exchange rate (index)', pts: M.series.neer}, {n: '10-year yield', pts: M.series.y10, axis: 'r', dash: 1}], {from: 2000}), {src: {n: 'BIS effective exchange rates; OECD long-term yields, as compiled for the Bible'}, how: 'The effective exchange rate weights the currency against all trading partners; up means stronger. Compare with the 10-year yield on the right axis.'});
  if ((sf.drivers || []).length) h += kcard('What drives the currency', `<div class="bd-grid3">${sf.drivers.map(d => `<div class="bd-mini"><b>${esc(d.t)}</b><div class="mk-prose">${B.prose(d.plain)}</div></div>`).join('')}</div>`, {src: sf.src});
  if (fx.fx_drivers) h += kcard('FX driver map', B.flow(fx.fx_drivers.nodes, fx.fx_drivers.edges), {tag: B.tag('pr')});
  if ((sr.dynamics || []).length) h += kcard('Rates dynamics', `<div class="bd-grid3">${sr.dynamics.map(d => `<div class="bd-mini"><b>${esc(d.t)}</b><div class="mk-prose">${B.prose(d.plain)}</div></div>`).join('')}</div>`, {src: sr.src});
  if ((M.story || {}).fx_build) h += kcard('What is moving the currency now', buildBars(M.story.fx_build), {tag: B.tag('pr')});
  const tr = [].concat(sr.trades || [], sf.trades || []); if (tr.length) h += kcard('Trade expressions', B.list(tr), {tag: B.tag('fw'), how: 'Ideas from the primer and sources, framed as conditional set-ups. Nothing here is investment advice.'});
  if ((sf.crises || []).length) h += kcard('Currency crises and episodes', `<div class="bd-tl">${sf.crises.map(c => `<div><span>${esc(c.year)}</span><b>${esc(c.event)}</b></div>`).join('')}</div>`, {src: sf.src});
  if (fx.fx_episodes) h += kcard('FX episodes in the primer', B.any(fx.fx_episodes), {tag: B.tag('pr')});
  if (fx.fx_regime_history) h += kcard('Regime history', B.any(fx.fx_regime_history), {tag: B.tag('pr')});
  if (f && Object.keys(f).length) h += kcard('FX facts from the primer', B.any(f), {tag: B.tag('pr')});
  if (fx.insights) h += kcard('Insights', B.list(fx.insights), {tag: B.tag('pr')});
  if ((M.story || {}).fx_story) h += kcard('FX story', B.any(M.story.fx_story), {tag: B.tag('pr')});
  if (D.rates_story) h += kcard('Rates story', B.para(D.rates_story), {tag: B.tag('pr')});
  return h;
}


/* ---------- Cross-currency swap curve and FX forwards ---------- */
function xccyCard(C) {
  const X = C.xccy;
  if (!X) return '';
  if (X.gap || !(X.rows || []).length) return kcard('Cross-currency swap curve and FX forwards', B.gap(esc(X.gap || 'No usable forward quotes.') + ' The rest of the Curves tab still shows the local and dollar curves.'), {});
  const R = X.rows, dp = X.spot < 10 ? 4 : 2, f = v => fmt(v, dp), yr = R.find(r => r.t === '1Y') || R[R.length - 1];
  const loc = X.ref === 'swap' ? 'Local swap curve' : X.ref === 'government bond' ? 'Local government bond curve' : 'Policy rate';
  const big = R.filter(r => r.basis != null && Math.abs(r.basis) > 150).map(r => r.t);
  const S = [{n: 'Implied by FX forwards', pts: R.map(r => ({x: r.x, y: r.rl, t: r.t})), w: 3}, {n: loc, pts: R.map(r => ({x: r.x, y: r.ref, t: r.t})), dash: 1}, {n: 'US dollar SOFR swaps', pts: R.map(r => ({x: r.x, y: r.ru, t: r.t})), c: 'var(--muted)'}];
  const prem = X.inv ? 'A higher forward means the ' + esc(C.ccy) + ' is priced to be worth more dollars later, because its interest rate is lower than the dollar rate.' : 'A forward above spot (positive points) means the ' + esc(C.ccy) + ' is priced to weaken, because its interest rate is higher than the dollar rate. Negative points mean the reverse.';
  const notional = 10e6, Fy = yr.fwd, Sy = X.spot;
  const leg = X.inv ? `Selling ${esc(C.ccy)} 10 million for dollars in ${esc(yr.t)}: you receive ${fmt(notional * Fy / 1e6, 3)} million dollars at the forward, against ${fmt(notional * Sy / 1e6, 3)} million at spot today. The ${fmt(Math.abs(notional * (Fy - Sy)), 0)} dollar difference is the interest-rate gap, not a forecast.` : `A company that must pay US$10 million in ${esc(yr.t)} can fix it today at ${f(Fy)} ${esc(C.ccy)} per dollar, so the cost is ${fmt(notional * Fy / 1e6, 2)} million ${esc(C.ccy)}, against ${fmt(notional * Sy / 1e6, 2)} million at spot. The ${fmt(Math.abs(notional * (Fy - Sy)) / 1e6, 2)} million ${esc(C.ccy)} difference is the interest-rate gap built into the forward, not a forecast of the exchange rate.`;
  let h = `<div class="kpis">${B.kpi(f(X.spot), 'Spot ' + esc(X.pair), esc(X.conv))}${B.kpi(f(yr.fwd), yr.t + ' outright forward', 'spot + points')}${B.kpi(B.sgn(yr.prem) + fmt(yr.prem, 2) + '%', yr.t + ' forward premium', 'a year')}${B.kpi(yr.basis != null ? B.sgn(yr.basis) + fmt(yr.basis, 0) + ' bp' : 'n/a', yr.t + ' cross-currency basis', yr.basis != null ? 'forward-implied minus swap' : 'no local swap curve')}</div>`;
  h += `<h4>Cross-currency swap curve <span class="tag il">Derived from observed forwards</span></h4>` + B.curve(S, {labels: false, label: 'Cross-currency swap curve'});
  const bb = R.filter(r => r.basis != null).map(r => [r.t, r.basis]);
  if (bb.length) h += `<h4>Cross-currency basis by maturity <span class="tag il">Derived</span></h4>` + B.hbar(bb, {unit: ' bp', d: 0, lw: 50});
  h += `<h4>Forward curve <span class="tag ev">Observed points</span></h4><div class="bd-tblwrap"><table class="bd-tbl"><tr><th>Maturity</th><th>Forward points</th><th>Outright forward</th><th>Forward from rate gap</th><th>Premium, % a year</th><th>Implied ${esc(C.ccy)} yield</th><th>USD SOFR</th><th>${esc(loc)}</th><th>Basis, bp</th></tr>${R.map(r => `<tr><td><b>${esc(r.t)}</b></td><td>${fmt(r.pts, 2)}</td><td>${f(r.fwd)}</td><td>${f(r.fth)}</td><td>${B.sgn(r.prem)}${fmt(r.prem, 2)}</td><td>${fmt(r.rl, 2)}%</td><td>${fmt(r.ru, 2)}%</td><td>${fmt(r.ref, 2)}%</td><td>${r.basis != null ? B.sgn(r.basis) + fmt(r.basis, 0) : '–'}</td></tr>`).join('')}</table></div>`;
  h += `<div class="bd-eq"><b>Formula.</b> Outright forward = spot + points × ${X.pip}. Covered interest parity: forward ÷ spot = (1 + local rate)<sup>t</sup> ÷ (1 + dollar rate)<sup>t</sup>${X.inv ? ', inverted because the pair is quoted in dollars per ' + esc(C.ccy) : ''}. Rearranged, the forward gives the implied ${esc(C.ccy)} yield. Cross-currency basis = implied yield minus the local swap rate.</div>`;
  h += `<div class="bd-eq"><b>Worked example.</b> ${leg}</div>`;
  const notes = [];
  if (X.drop && X.drop.length) notes.push('Left out because they sat far from the local rate curve, which points to a stale quote or a different quoting convention: ' + X.drop.map(esc).join(', ') + '.');
  if (big.length) notes.push('Unusually large basis at ' + big.map(esc).join(', ') + '. This can reflect capital controls, onshore and offshore market differences, a thin market or a stale quote, so treat it with care.');
  if (X.ref !== 'swap') notes.push('There is no free local swap curve for this currency, so the basis cannot be measured; the chart compares the forward-implied yield with the ' + esc(X.ref) + ' curve instead.');
  if (notes.length) h += B.gap(notes.join(' '));
  return kcard('Cross-currency swap curve and FX forwards', h, {tag: B.tag('der'), src: [{n: 'Investing.com forward rates, ' + X.asof, u: X.url}, {n: X.usd}].concat(X.ref === 'swap' ? [{n: (C.irs || {}).src, u: (C.irs || {}).url}] : [{n: 'World Government Bonds', u: (C.curve || {}).url}]), how: 'An FX forward fixes today the rate for exchanging currencies later. Forward points are the gap between the forward and spot, quoted in small units. They are set by the interest-rate gap between the two currencies, so they tell you what each currency yields when hedged. ' + prem + ' The thick line is the yield on ' + esc(C.ccy) + ' implied by the forwards: what a dollar investor earns by swapping into ' + esc(C.ccy) + ' and hedging back. That is the cross-currency swap curve. The gap to the local swap curve is the cross-currency basis: negative means dollars are in demand, so borrowing dollars through the FX market costs more than the rate gap alone implies.'});
}

/* ---------- Equities ---------- */
function vEQ(x) {
  const {C} = x, e = (C.sup || {}).eq || {};
  let h = `<div class="bd-hero"><div><p class="eyebrow">Local equity market</p><h2>${esc(e.index || 'Equities')}</h2><p class="bd-big">${esc(e.plain || '')}</p></div><div class="bd-facts">${[['Level', e.level], ['Market capitalisation', e.mcap], ['Listed companies', e.listed], ['Ownership', e.ownership], ['Access for foreigners', e.access], ['Link to the macro story', e.macro_link]].filter(r => r[1]).map(r => `<div><span>${r[0]}</span><div class="mk-prose">${B.prose(r[1])}</div></div>`).join('')}</div></div>`;
  h += `<div class="bd-2">` + kcard('Main index since 2000', ch([{n: 'Stock index', pts: fh(C, 'Stock Market')}], {from: 2000}), {src: {n: TE}, how: 'Index points in local currency. A rising index in a falling currency can still lose money for a dollar investor.'}) +
    kcard('Market size', ch([{n: 'Market capitalisation, % of GDP', pts: (C.wb || {}).mcap}], {from: 1995}) + ch([{n: 'Listed domestic companies', pts: (C.wb || {}).listed}], {from: 1995, h: 150, unit: 'number of companies'}), {src: SRC(C, 'wb'), how: 'Market value of listed companies relative to the economy. Below 50% usually means much of the economy is private, state-owned or foreign-owned.'}) + `</div>`;
  const sec = (e.sectors || []).filter(s => s.weight != null);
  h += `<div class="bd-2">` + kcard('Sector weights', sec.length ? B.hbar(sec.map(s => [s.sector, s.weight]), {unit: '%', lw: 190}) : B.gap('Sector weights for the main index were not available in the sources.'), {src: e.src, tag: B.tag('obs'), how: 'Share of the index in each sector. A concentrated index tells you which global theme you are really buying.'}) +
    kcard('Valuation', (e.valuation || []).length ? `<div class="nums">${e.valuation.map(v => `<div class="num"><b>${v.value != null ? fmt(v.value) : '–'}</b><span>${esc(v.label)}</span><small>${esc(v.text || '')} ${esc(v.date || '')} ${B.tag(v.kind === 'observed' ? 'obs' : v.kind === 'derived' ? 'der' : 'pr')}</small></div>`).join('')}</div>` : B.gap('No valuation figures were available.'), {src: e.src}) + `</div>`;
  if ((e.largest || []).length) h += kcard('Largest companies', `<div class="bd-grid3">${e.largest.map(c => `<div class="bd-mini"><b>${esc(c.name)}</b><div class="mk-prose">${B.prose(c.what)}</div></div>`).join('')}</div>`, {src: e.src});
  if ((e.dynamics || []).length) h += kcard('Equity market dynamics', `<div class="bd-grid3">${e.dynamics.map(d => `<div class="bd-mini"><b>${esc(d.t)}</b><div class="mk-prose">${B.prose(d.plain)}</div></div>`).join('')}</div>`, {src: e.src});
  return h;
}

/* ---------- Playbook ---------- */
function vPlay(x) {
  const {M, D} = x, eco = (M.deep || {}).eco || {}; const sh = ((window.BDX || {}).shocks || {})[D.slug];
  let h = '';
  if (sh) h += kcard('Shock simulator: what happens if…', `<div class="bd-shk">${sh.map((s, i) => `<button class="chip" data-shock="${i}">${esc(s.shock)}</button>`).join('')}</div><div class="bd-shkout" data-slug="${esc(D.slug)}">${shockOut(s0(sh))}</div>`, {tag: B.tag('fw'), how: 'Pick a shock. The arrows show the usual direction for local rates and the currency, with the historical episode that taught the lesson.'});
  if (eco.scenarios) h += kcard('Scenarios', `<div class="bd-grid3">${eco.scenarios.map(s => `<div class="bd-mini bd-sc ${esc(s.likelihood || '')}"><span class="tag">${esc(s.likelihood || '')}</span><b>${esc(s.name)}</b><div class="mk-prose">${B.prose(s.what)}</div><div class="bd-kv"><span>Rates</span> ${esc(s.rates || '')}</div><div class="bd-kv"><span>FX</span> ${esc(s.fx || '')}</div></div>`).join('')}</div>`, {tag: B.tag('pr')});
  if (eco.playbook) h += kcard('Trading playbook', `<div class="bd-grid3">${eco.playbook.map(p => `<div class="bd-mini"><b>${esc(p.name)}</b><div class="mk-prose">${B.prose(p.setup)}</div><div class="bd-kv"><span>Expression</span> ${esc(p.expression)}</div><div class="bd-kv up"><span>Works when</span> ${esc(p.works_when)}</div><div class="bd-kv down"><span>Fails when</span> ${esc(p.fails_when)}</div></div>`).join('')}</div>`, {tag: B.tag('pr'), how: 'Each card is a conditional set-up from the primer, not a recommendation.'});
  if (D.trades) h += kcard('Trade ideas from the primer', B.any(D.trades), {tag: B.tag('pr')});
  if (eco.cross_market) h += kcard('Cross-market links', B.any(eco.cross_market), {tag: B.tag('pr')});
  if (eco.watch) h += kcard('Watch list', B.list(eco.watch));
  return h || B.gap('No playbook content for this market.');
}
const s0 = sh => sh[0];
function shockOut(s) { const ar = d => /up|higher|rise/i.test(d) ? '<b class="down">▲ ' + esc(d) + '</b>' : /down|lower|fall/i.test(d) ? '<b class="up">▼ ' + esc(d) + '</b>' : '<b>' + esc(d) + '</b>'; const fxa = d => /weak/i.test(d) ? '<b class="down">▼ ' + esc(d) + '</b>' : /strong/i.test(d) ? '<b class="up">▲ ' + esc(d) + '</b>' : '<b>' + esc(d) + '</b>'; return `<div class="bd-2"><div class="kpi"><span>Local rates</span>${ar(s.rates)}</div><div class="kpi"><span>Currency</span>${fxa(s.fx)}</div></div><div class="mk-prose">${B.prose(s.why)}</div><p class="tiny"><b>Episode:</b> ${esc(s.episode)}</p>`; }
B.shockOut = shockOut;

/* ---------- Trade partners and products: plain names and bars instead of source codes ---------- */
const TRR = {EAS: 'East Asia and Pacific', SAS: 'South Asia', ECS: 'Europe and Central Asia', LCN: 'Latin America and Caribbean', SSF: 'Sub-Saharan Africa', NAC: 'North America', MEA: 'Middle East and North Africa', UNS: 'Unspecified', SPE: 'Special categories', FRE: 'Free zones'};
const TRP = {Vegetable: 'Crops and vegetable products', FoodProd: 'Food products', Transport: 'Transport equipment', Fuels: 'Fuels', Miscellan: 'Miscellaneous', Animal: 'Animal products', Chemicals: 'Chemicals', StoneGlas: 'Stone and glass', Metals: 'Metals', MachElec: 'Machinery and electrical', PlastiRub: 'Plastic and rubber', Wood: 'Wood', HidesSkin: 'Hides and skins', Minerals: 'Minerals', TextCloth: 'Textiles and clothing', Footwear: 'Footwear'};
const TRG = {AgrRaw: 'Agricultural raw materials', Chemical: 'Chemicals', Food: 'Food', Fuels: 'Fuels', manuf: 'Manufactures', OresMtls: 'Ores and metals', Textiles: 'Textiles', Transp: 'Machinery and transport equipment', 'UNCTAD-SoP1': 'Stage: raw materials', 'UNCTAD-SoP2': 'Stage: intermediate goods', 'UNCTAD-SoP3': 'Stage: consumer goods', 'UNCTAD-SoP4': 'Stage: capital goods'};
/* ---------- Economy in detail: GDP by spending and by sector, official shares beside the primer's ---------- */
const GMS = [['cons', 'Households', /consum|household|private/i], ['gov', 'Government', /govern|public/i], ['inv', 'Investment', /invest|capital formation|fixed/i], ['nx', 'Net exports', /net export|external|trade balance/i]];
const GMI = [['agr', 'Agriculture', /agricult|farm|fish|forest/i], ['ind', 'Industry', /industr/i], ['man', 'of which manufacturing', /manufactur/i], ['srv', 'Services', /servic/i]];
function gmTable(spec, items, key, off, srcName) {
  items = items || []; off = off || {};
  const used = new Set(), rows = [];
  spec.forEach(([k, lab, re]) => {
    let pi = -1;
    items.forEach((it, i) => { if (pi < 0 && !used.has(i) && re.test(it[key] || '') && !(k === 'man' && /industr/i.test(it[key] || '')) && !(k === 'cons' && /govern/i.test(it[key] || ''))) pi = i; });
    if (pi >= 0) used.add(pi);
    const o = off[k], pv = pi >= 0 ? items[pi].share_pct : null;
    if (o || pv != null) rows.push({lab, o, pv, sub: k === 'man'});
  });
  const extra = items.filter((it, i) => !used.has(i));
  const num = extra.filter(it => it.share_pct != null), words = extra.filter(it => it.share_pct == null);
  num.forEach(it => rows.push({lab: it[key], o: null, pv: it.share_pct, ex: 1}));
  if (!rows.length && !words.length) return '';
  const yrs = [...new Set(rows.filter(r => r.o).map(r => r.o[0]))], oneY = yrs.length === 1 ? yrs[0] : null;
  const mx = Math.max(...rows.filter(r => r.o || !rows.some(q => q.o)).map(r => Math.abs(r.o ? r.o[1] : r.pv || 0)), .1);
  const bar = (v, c) => `<span style="display:block;height:5px;margin-top:3px;border-radius:3px;background:${c};opacity:${v < 0 ? .5 : 1};width:${Math.min(100, Math.max(1, Math.abs(v) / mx * 100)).toFixed(1)}%"></span>`;
  const anyP = rows.some(r => r.pv != null);
  let t = `<table class="bd-tbl"><thead><tr><th></th><th class="n">Official${oneY ? ', ' + oneY : ''}</th>${anyP ? '<th class="n">Primer</th>' : ''}</tr></thead><tbody>${rows.map(r => {
    const v = r.o ? r.o[1] : r.pv;
    return `<tr><td style="${r.ex ? '' : 'white-space:nowrap'}${r.sub ? ';padding-left:14px' : ''}" title="${esc(r.lab)}">${esc(r.lab)}${r.ex ? ' <span class="tiny muted">(primer)</span>' : ''}${bar(v, r.o ? 'var(--gold)' : 'var(--muted)')}</td><td class="n">${r.o ? fmt(r.o[1], 1) + '%' + (oneY ? '' : ` <span class="tiny muted">${r.o[0]}</span>`) : '<span class="tiny muted">n/a</span>'}</td>${anyP ? `<td class="n">${r.pv != null ? fmt(r.pv, 1) + '%' : '<span class="tiny muted">–</span>'}</td>` : ''}</tr>`;
  }).join('')}</tbody></table>`;
  if (words.length) t += `<p class="tiny muted" style="margin-top:6px"><b>Also highlighted in the primer, no share given:</b> ${words.map(w => esc(w[key])).join('; ')}</p>`;
  return t;
}
function econDetail(E, G) {
  if (!G) return kcard('Economy in detail', B.any(E), {tag: B.tag('pr')});
  const rest = Object.assign({}, E); delete rest.gdp_composition; delete rest.sectors;
  const srcs = G.src || [], sA = srcs[0] || {}, sB = srcs[srcs.length - 1] || {};
  const nt = t => t ? `<p class="tiny muted">${esc(t)}</p>` : '';
  const a = gmTable(GMS, E.gdp_composition, 'component', G.spend), b = gmTable(GMI, E.sectors, 'sector', G.sector);
  let h = '';
  if (a || b) h += `<div class="bd-2">` +
    (a ? kcard('GDP by spending', a + nt(G.note), {tag: B.tag('obs'), src: sA, how: 'Each row is a share of GDP in the latest year published; the year is in the column heading. Official is the statistics office figure (gold bar); Primer is the rounded share quoted in the primer, where it gives one (grey bars are primer-only items, n/a means the official series does not split them out). Households and Government are consumption spending. The four spending items add up to about 100%; small gaps are the change in inventories and statistical discrepancies. Net exports is exports minus imports, so it can be negative (faded bar). Government is consumption only; public investment sits inside investment.'}) : '') +
    (b ? kcard('GDP by sector', b + nt(G.note_s), {tag: B.tag('obs'), src: sB, how: 'Value added by sector as a share of GDP. Industry includes mining, utilities and construction as well as manufacturing, so manufacturing is shown indented as part of it. Grey bars are items only the primer quotes; n/a means the official series does not split them out.'}) : '') + `</div>`;
  if (Object.keys(rest).length) h += kcard('Economy in detail', B.any(rest), {tag: B.tag('pr')});
  return h;
}
function tradeBars(rows, bn) {
  const mx = Math.max(...rows.map(r => r[2] || 0), .1);
  return `<table class="bd-tbl"><thead><tr><th></th>${bn ? '<th class="n">US$ bn</th>' : ''}<th class="n">Share</th></tr></thead><tbody>${rows.map(r => `<tr><td>${esc(r[0])}<span style="display:block;height:5px;margin-top:3px;border-radius:3px;background:var(--gold);width:${Math.max(1, r[2] / mx * 100).toFixed(1)}%"></span></td>${bn ? `<td class="n">${fmt(r[1], 2)}</td>` : ''}<td class="n">${fmt(r[2], 1)}%</td></tr>`).join('')}</tbody></table>`;
}
function vTrade(T) {
  if (!T.exp_partners && !T.imp_partners) return B.gap('Partner and product figures are not available for this market in the source used.');
  const E = T.exp_partners || {}, I = T.imp_partners || {}, EP = T.exp_products || {}, IP = T.imp_products || {}, HI = T.hist || {}, y = T.year, dollars = v => 'US$' + fmt(v, 1) + 'bn';
  const obj = (o, N) => Object.entries(o || {}).map(([k, v]) => [N[k] || k, null, v]).sort((a, b) => b[2] - a[2]), prod = a => (a || []).map(r => [TRP[r[0]] || r[0], r[1], r[2]]);
  const pair = (t, a, b, bn) => a.length || b.length ? `<h4>${t}</h4>` + two(`<div><p class="tiny muted">Exports</p>${tradeBars(a, bn)}</div>`, `<div><p class="tiny muted">Imports</p>${tradeBars(b, bn)}</div>`) : '';
  let h = `<div class="kpis">${E.total_bn != null ? B.kpi(dollars(E.total_bn), 'Goods exports, ' + y) : ''}${I.total_bn != null ? B.kpi(dollars(I.total_bn), 'Goods imports, ' + y) : ''}${E.eu_share != null ? B.kpi(fmt(E.eu_share, 1) + '%', 'Exports going to the EU') : ''}${I.eu_share != null ? B.kpi(fmt(I.eu_share, 1) + '%', 'Imports coming from the EU') : ''}</div>`;
  h += pair('Largest partners, ' + y, E.top || [], I.top || [], 1);
  h += pair('What is traded, ' + y, prod(EP.sections), prod(IP.sections), 1);
  h += pair('Partners by region, ' + y, obj(E.regions, TRR), obj(I.regions, TRR));
  h += `<details class="bd-det"><summary><b>Broad product groups and stages of production</b></summary><p class="tiny muted">These groupings overlap, so the shares do not add to 100%.</p>${pair('Broad groups, ' + y, obj(EP.groups, TRG), obj(IP.groups, TRG))}</details>`;
  const ys = Object.keys(HI).sort();
  if (ys.length) h += `<h4>How export markets have changed</h4><div class="bd-2">${ys.map(k => `<div><p class="tiny muted">${esc(k)}: ${dollars(HI[k].total_bn)} of exports${HI[k].eu_share != null ? ', ' + fmt(HI[k].eu_share, 1) + '% to the EU' : ''}</p>${tradeBars(HI[k].top || [], 1)}<details class="bd-det"><summary>By region, ${esc(k)}</summary>${tradeBars(obj(HI[k].regions, TRR))}</details></div>`).join('')}</div>`;
  return h;
}

/* ---------- History ---------- */
function vHist(x) {
  const {M, H, D} = x, eco = (M.deep || {}).eco || {};
  let h = '';
  if (eco.timeline) h += kcard('Timeline', `<div class="bd-tl">${eco.timeline.map(t => `<div class="${esc(t.kind || '')}"><span>${esc(t.year)}</span><b>${esc(t.event)}</b><small>${esc(t.market_impact || '')}</small></div>`).join('')}</div>`, {tag: B.tag('pr')});
  if (D.history) h += kcard('History and its lessons', `<div class="bd-tl">${D.history.map(t => `<div><span>${esc(t.when)}</span><b>${esc(t.event)}</b><small>${esc(t.lesson)}</small></div>`).join('')}</div>`, {tag: B.tag('pr')});
  if (eco.crises) h += kcard('Crises', B.any(eco.crises), {tag: B.tag('pr')});
  if (H.monthly) h += kcard('Monthly history', ['policy', 'fx', 'cpi'].filter(k => H.monthly[k]).map(k => `<h4>${({policy: 'Policy rate', fx: 'Exchange rate, local per US$', cpi: 'Inflation'})[k]}</h4>` + B.ts([{n: k, pts: H.monthly[k]}], {h: 170, unit: ({policy: '% a year', fx: 'local currency per US$', cpi: '% change on a year earlier'})[k] || ''})).join('') + (H.policy_note ? `<p class="tiny">${esc(H.policy_note)}</p>` : ''), {src: {n: 'BIS and IMF series, as compiled for the Bible'}});
  if (H.cycles) h += kcard('Cycles and episodes', B.any(H.cycles));
  ['A', 'B', 'C', 'D'].forEach(k => { if (H[k]) h += kcard({A: 'Eras and inheritance', B: 'Business, rates, FX and crises through time', C: 'Present, peers and recall', D: 'Industries and trade'}[k], B.any(H[k]), {tag: B.tag('pr')}); });
  if (H.trade) h += kcard('Trade partners and products', vTrade(H.trade), {tag: B.tag('obs'), how: 'Each bar is a share of the market\'s total goods exports or imports, scaled to the largest row in its own table. Amounts are in US dollars.', src: {n: 'UN Comtrade, as compiled for the Bible'}});
  if (H.gauges) h += kcard('Gauges', B.any(H.gauges));
  return h || B.gap('No history content for this market.');
}

/* ---------- This week ---------- */
function vWeek(x) {
  const W = ((window.BDX || {}).weekly || {}).weeks || []; const slug = x.D.slug; let h = '';
  W.forEach(w => { const m = (w.markets || {})[slug]; if (!m) return; h += kcard(esc(w.label) + ': ' + esc(m.headline || ''), `<p class="bd-big">${esc(m.dek || '')}</p><div class="mk-prose">${B.prose(m.hook || '')}</div>${m.cycle ? `<div class="kpis">${Object.entries(m.cycle).filter(([k]) => k !== 'one_line').map(([k, v]) => B.kpi(esc(v), pk(k))).join('')}</div><div class="mk-prose">${B.prose(m.cycle.one_line || '')}</div>` : ''}${B.list(m.takeaways)}${(m.sections || []).map(s => `<details class="bd-det"><summary><b>${esc(s.title)}</b></summary><div class="mk-prose">${B.prose(s.narrative || '')}</div>${B.any(Object.fromEntries(Object.entries(s).filter(([k]) => !['title', 'narrative', 'key'].includes(k))))}</details>`).join('')}${m.views ? '<h4>Views</h4>' + B.any(m.views) : ''}${m.watch ? '<h4>Watch</h4>' + B.any(m.watch) : ''}${m.page ? `<p><a href="${esc(m.page)}">Open the full weekly page</a></p>` : ''}`, {src: (m.sources || []).map(s => ({n: s.publisher + ': ' + s.title, u: s.url}))}); });
  return h || ((window.BDX || {}).ready ? B.gap('No weekly note covers this market yet.') : '<p class="muted">Loading the weekly notes…</p>');
}

/* ---------- Deep dives, film and reading links ---------- */
function vLearn(x) {
  const chs = (window.BDM.chapters || []).filter(c => c.mk === x.D.slug || (x.D.chapters || []).includes(c.i));
  return `<p class="lede">${chs.length} chapters of the primer cover ${esc(x.D.name)}. Each opens as a visual deep dive with the full chapter beside it.</p><div class="bd-cards">${chs.map(c => B.chCard(c)).join('')}</div>`;
}
function vFilms(x) { return `<div class="bd-filmcta"><p>The ${esc(x.D.name)} film walks through the economy, monetary policy, curves, the currency and the playbook in animated scenes with narration.</p><a class="btn" href="#films/${esc(x.D.slug)}">Play the ${esc(x.D.name)} film</a></div>`; }
function vRead(x) {
  const cards = x.M.cards || [];
  return kcard('Primer chapters, slides and audio', `<div class="bd-cards">${cards.map(c => `<div class="bd-mini"><span class="tag">${esc(c.vol)} · ${esc(c.ci)}</span><b>${esc(c.title)}</b><p class="small">${esc(c.banner || c.q || '')}</p>${B.list(c.points || [])}<div class="bd-links"><a href="#learn/${c.idx}">Deep dive</a> <a href="#read/${c.idx}/primer">Read the chapter</a> <a href="#read/${c.idx}/slides">Slides</a> <a href="${esc(c.listen)}">Listen</a></div></div>`).join('')}</div>`) + (x.M.imf ? kcard('IMF assessment', B.any(x.M.imf), {src: {n: 'IMF', u: (x.M.imf.url || '').replace(/^Https/, 'https')}}) : '');
}
function vPeers(x) {
  const st = x.M.story || {}; let h = '';
  if (st.peers) h += kcard('How it compares with its peers', `<div class="bd-grid3">${st.peers.map(p => `<div class="bd-mini"><b>${esc(p.name)}</b><div class="bd-kv up"><span>Similar</span> ${esc(p.similar || '')}</div><div class="bd-kv down"><span>Different</span> ${esc(p.different || '')}</div>${p.trade ? `<div class="bd-kv"><span>Trade</span> ${esc(p.trade)}</div>` : ''}</div>`).join('')}</div>`, {tag: B.tag('pr')});
  h += `<div class="bd-peerbox" data-slug="${esc(x.D.slug)}"><p class="muted">Loading the peer table…</p></div>`;
  if (x.D.slug && (window.DASH.others || {})[x.D.name]) h += kcard('Also covered in', B.list(window.DASH.others[x.D.name], o => `<a href="${esc(o.url)}">${esc(o.book)}</a>`));
  return h;
}

/* ---------- Country framework: the seven-part country method (after Capital Flows' country primers), with live figures ---------- */
function vFrame(x) {
  const P = x.M.cfp, nm = x.D.name || '', slug = x.D.slug, K = (x.CMP && x.CMP[slug]) || {}, ts = K.ts || {}, k = K.k || {}, C = x.C || {}, cr = C.credit || {};
  const CRED = P ? {n: P.src.n, u: P.src.u} : null, BIS = {n: 'BIS total credit statistics (credit to the non-financial sector, % of GDP)', u: 'https://data.bis.org/topics/TOTAL_CREDIT'};
  const at = (a, m) => { const p = (a || []).filter(q => String(q[0]) <= m); return p.length ? p[p.length - 1] : null; };
  const last = a => a && a.length ? a[a.length - 1] : null;
  const td = v => `<td>${v}</td>`;
  const ml = m => { if (!m) return ''; const s = String(m), M = ['January','February','March','April','May','June','July','August','September','October','November','December']; return /^\d{4}-\d{2}/.test(s) ? M[+s.slice(5, 7) - 1] + ' ' + s.slice(0, 4) : /^\d{4}-Q\d/.test(s) ? s.slice(5) + ' ' + s.slice(0, 4) : s; };
  const tbl = (head, rows) => `<div class="mk-tw"><table class="bd-tbl bd-ltbl"><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
  let h = `<div class="bd-hero"><div><p class="eyebrow">Country framework</p><h2>How to read ${esc(nm)} as a macro trader</h2><p class="bd-big">${P ? esc(P.thesis) : 'The seven-step country method, applied to ' + esc(nm) + '’s latest figures.'}</p></div></div>`;
  h += kcard('The seven steps', tbl(['Step', 'Question it answers', 'Where it sits on this desk'], [
    ['1. Structural story', 'What the country is, in one paragraph', 'This tab; Overview'], ['2. Geography and demographics', 'What limits growth, inflation and policy', 'This tab; Demographics and risks'],
    ['3. Flows and balance sheets', 'Who borrows, who saves, and how the external account is funded', 'This tab; Balance sheets; Balance of payments'], ['4. Asset map', 'How stocks, bonds and the currency connect to steps 1 to 3', 'This tab; Markets'],
    ['5. Crisis history', 'Which past shocks still shape policy reactions', 'This tab; History, politics and geopolitics'], ['6. Regime then and now', 'Growth, inflation and liquidity direction, and what has changed', 'This tab; Monetary policy; This week'],
    ['7. What to watch', 'The few signals that would change the view', 'This tab; Playbook and scenarios']].map(r => `<tr><td><b>${esc(r[0])}</b></td>${td(esc(r[1]))}${td(esc(r[2]))}</tr>`)),
    {tag: B.tag('fw'), src: [{n: 'Seven-part outline used in the Capital Flows country primers', u: 'https://www.capitalflowsresearch.com/p/research-synthesis-direction-of-capital'}], how: 'Work top to bottom. Each step narrows the next: geography limits the flows, the flows decide which assets matter, and the regime says which way they are moving now.'});
  if (P && P.geo) h += kcard('2. Geography and demographics: the constraints', tbl(['Constraint', 'Why it matters for markets'], P.geo.map(g => `<tr><td><b>${esc(g.t)}</b></td>${td(esc(g.why))}</tr>`)), {tag: B.tag('pr'), src: CRED, how: 'Each row is a fixed feature of the country and the market consequence. These change slowly, so they frame everything below.'});
  /* 3. sector balance sheets: BIS credit then and now */
  const tm = P ? P.then_m : null, tq = tm ? tm.slice(0, 4) + '-Q' + Math.ceil(+tm.slice(5, 7) / 3) : null;
  const sec = [['h', 'Households'], ['n', 'Non-financial companies'], ['g', 'Government']];
  const rows = []; sec.forEach(([kk, lab]) => { const L = last(cr[kk]); if (!L) return; if (tq) { const T = at(cr[kk], tq); if (T) rows.push([lab + ', ' + ml(T[0]), T[1], 0, null, 1]); } rows.push([lab + ', ' + ml(L[0]), L[1]]); });
  if (rows.length) h += kcard('3. Who owes what: credit by borrower, % of GDP' + (tq ? ', when the primer was written and now' : ''), B.hbar(rows, {unit: '% of GDP', lw: 230, rows: tq ? 'pale bar = quarter of the primer; solid bar = latest quarter' : 'one bar per borrowing sector, latest quarter'}) + (P && P.flows ? tbl(['Flow or balance-sheet point', 'What it means'], P.flows.map(f => `<tr><td><b>${esc(f.t)}</b></td>${td(esc(f.what))}</tr>`)) : ''),
    {tag: '<span>' + B.tag('obs') + (P ? ' ' + B.tag('pr') : '') + '</span>', src: [BIS].concat(CRED ? [CRED] : []), how: 'Credit to the non-financial sector from the BIS, at market value where available. A sector whose bar has grown fast relative to GDP is where a credit cycle or a funding shock would bite first. The table below the chart paraphrases the primer.'});
  /* external position */
  const ext = [['Current account, % of GDP', k.ca], ['Net international investment position, % of GDP', k.niip], ['Government debt, % of GDP', k.debt], ['Budget balance, % of GDP', k.fisc]].filter(r => r[1] != null);
  if (ext.length) h += kcard('3, continued. How it pays its way: the external and fiscal position now', B.hbar(ext, {unit: '% of GDP', lw: 270}) + (k.resusd != null ? `<p class="small">Foreign-exchange reserves: US$${fmt(k.resusd)}bn.</p>` : ''), {tag: B.tag('obs'), src: [{n: 'IMF World Economic Outlook and BOP/IIP', u: 'https://www.imf.org/external/datamapper/'}, {n: 'Central-bank reserves releases'}], how: 'A current-account deficit has to be funded by foreign capital, so the currency depends on that capital staying. A negative net investment position means the country owes the rest of the world on balance. Bars to the right are surpluses or assets; bars to the left are deficits or liabilities.'});
  if (P && P.assets) h += kcard('4. Asset map: how the markets connect', tbl(['Asset', 'What drives it', 'Link to the framework'], P.assets.map(a => `<tr><td><b>${esc(a.asset)}</b></td>${td(esc(a.driver))}${td(esc(a.link))}</tr>`)), {tag: B.tag('pr'), src: CRED, how: 'Read across each row: the asset, the variable that moves it, and the relationship the primer uses to confirm or reject a view.'});
  if (P && P.hist) h += kcard('5. Crisis history: what still shapes policy', tbl(['When', 'Event', 'Lesson'], P.hist.map(e => `<tr><td><b>${esc(e.when)}</b></td>${td(esc(e.event))}${td(esc(e.lesson))}</tr>`)), {tag: B.tag('pr'), src: CRED, how: 'Policy makers react to the last crisis they lived through. Each row is a shock and the lesson that still conditions the central bank, the treasury or investors.'});
  /* 6. regime then and now, read live from the series */
  const IND = [['policy', 'Policy rate, %', 2], ['cpi', 'Inflation, % on a year earlier', 2], ['y10', '10-year government bond yield, %', 2], ['fx', K.ccy === 'USD' ? 'US dollar index (DXY)' : /^(AUD|NZD|GBP|EUR)$/.test(K.ccy) ? 'Currency, US$ per ' + K.ccy : 'Currency, ' + (K.ccy || 'local currency') + ' per US$', -1], ['stock', 'Main stock index', 0]];
  const rr = IND.map(([kk, lab, d0]) => { const s = ts[kk]; const d = d0 < 0 ? (Math.abs((last(s) || [0, 0])[1]) >= 100 ? 1 : 4) : d0; if (!s || !s.length) return null; const N = last(s), T = tm ? at(s, tm) : null; const stale = N && String(N[0]) < '2026-07'; const ch = T && N && T[1] ? (kk === 'fx' || kk === 'stock' ? fmt((N[1] / T[1] - 1) * 100, 1) + '%' : fmt(N[1] - T[1], 2) + ' pp') : ''; return `<tr><td><b>${esc(lab)}</b></td>${tm ? td(T ? fmt(T[1], d) + ' <small class="muted">' + esc(ml(T[0])) + '</small>' : '–') : ''}${td(fmt(N[1], d) + ' <small class="muted">' + esc(ml(N[0])) + (stale ? ', latest published' : '') + '</small>')}${tm ? td(esc(ch)) : ''}</tr>`; }).filter(Boolean);
  if (rr.length) h += kcard('6. The regime' + (tm ? ': when the primer was written and now' : ' now'), tbl(tm ? ['Indicator', 'At the primer (' + ml(tm) + ')', 'Latest', 'Change'] : ['Indicator', 'Latest'], rr) + (P ? `<div class="bd-grid3"><div class="bd-mini"><b>Then, in the primer</b><p>${esc(P.then)}</p></div><div class="bd-mini"><b>Now, on this desk's figures</b><p>${esc(P.now)}</p></div></div>` : ''),
    {tag: '<span>' + B.tag('obs') + ' ' + B.tag('der') + (P ? ' ' + B.tag('pr') : '') + '</span>', src: [{n: 'Desk series: central banks, national statistics offices, Trading Economics (to March 2026), Federal Reserve H.10, ECB reference rates and national central banks for currencies, exchange index closes', u: 'https://fred.stlouisfed.org/categories/94'}].concat(CRED ? [CRED] : []), how: 'Each row compares the reading in the month the primer was written with the latest reading. Change is in percentage points for rates and in per cent for the currency and the stock index. For a currency quoted per US$, a positive change means the local currency has weakened. The two boxes set the author\'s view at the time against what the figures show now.'});
  if (P && P.watch) h += kcard('7. What to watch', tbl(['Signal', 'Why it matters'], P.watch.map(w => `<tr><td><b>${esc(w.signal)}</b></td>${td(esc(w.why))}</tr>`)), {tag: B.tag('pr'), src: CRED, how: 'The short list of indicators that would confirm or overturn the framework. Most are charted elsewhere on this desk.'});
  if (P && P.read) h += kcard('Reading list from the primer', tbl(['Title', 'Author or publisher', 'Why read it'], P.read.map(r => `<tr><td><b>${r.u ? `<a href="${esc(r.u)}" target="_blank" rel="noopener">${esc(r.title)}</a>` : esc(r.title)}</b></td>${td(esc(r.by))}${td(esc(r.why))}</tr>`)), {tag: B.tag('pr'), src: CRED, how: 'The books and papers the primer recommends, grouped as the author listed them.'});
  if (!P) h += `<p class="small muted">The country-by-country commentary in steps 2, 4, 5 and 7 is written for Japan, Mexico, Brazil, Argentina and India, following the Capital Flows country primers. For ${esc(nm)}, the figures above apply the same method, and the narrative steps are covered in the Overview, Markets, and History, politics and geopolitics tabs.</p>`;
  return h;
}
B.vFrame = vFrame;

const VIEWS = {frame: vFrame, overview: vOverview, macro: vMacro, curves: vCurves, policy: vPolicy, bs: vBS, bop: vBOP, fx: vFX, eq: vEQ, play: vPlay, hist: vHist, week: vWeek, learn: vLearn, films: vFilms, read: vRead, peers: vPeers};
B.XV = B.XV || {}; B.XTOP = B.XTOP || {}; B.XEND = B.XEND || {};
B.countryView = (x, sub) => { try { const f = B.XV[sub] || VIEWS[sub] || B.XV.glance || vOverview; return (B.XTOP[sub] ? B.XTOP[sub](x) : '') + f(x) + (B.XEND[sub] ? B.XEND[sub](x) : ''); } catch (e) { console.error(e); return B.gap('This view could not be drawn: ' + esc(e.message)); } };
B.memCard = x => { const mem = (x.M.story || {}).memory || {}; return mem; };
})();
