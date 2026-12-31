/* Country deep dives (banking, liquidity, economics, risks, markets with six sub-sections), cross-market dashboards,
   a history chart with country comparison, and the workbench with a chart-and-ask box. No browser storage is used:
   layouts live in the address bar or in an exported JSON file. */
(function(){
const B = window.B, esc = B.esc, fmt = B.fmt, $ = B.$, $$ = B.$$, card = B.card, CFG = window.BDCFG;
const two = (...a) => `<div class="bd-2">${a.filter(Boolean).join('')}</div>`;
const P = t => t ? `<div class="mk-prose">${B.prose(t)}</div>` : '';
const has = a => Array.isArray(a) && a.length > 0;
const S = a => (a || []).filter(x => x && x.url && /^https?:/.test(x.url)).slice(0, 12).map(x => ({n: x.label || x.title || x.url.replace(/^https?:\/\//, '').slice(0, 40), u: x.url}));
const NA = 'This part of the deep dive is still being researched.';

/* ---------- data loading ---------- */
let CATP = null;
B.mkCat = () => CATP || (CATP = B.get(CFG.kit + 'mkcat.json'));
B.mkDD = slug => B.tryget(CFG.kit + 'mk/' + slug + '.json');
B.mkH = slug => B.tryget(CFG.kit + 'hh/' + slug + '.json');
B.mkP = file => B.get(CFG.kit + 'p/' + file + '.json');
const L0 = B.loadCountry;
B.loadCountry = slug => Promise.all([L0(slug), B.mkDD(slug), B.mkH(slug), B.mkCat().catch(() => null)]).then(([x, K, HH, CAT]) => Object.assign(x, {K: K || {}, HH: HH || {}, CAT}));
const cname = (CAT, s) => ((CAT && CAT.ctry || []).find(c => c.slug === s) || {name: s}).name;

/* ---------- building blocks ---------- */
const tblFit = (rows, cols) => { const av = cols.map(c => rows.reduce((s, r) => s + String(r[c[0]] == null ? '' : r[c[0]]).length, 0) / rows.length); if (!av.some(v => v > 60)) return null; const wt = av.map((v, i) => i === 0 ? Math.min(Math.max(v, 14), 40) * 1.1 : Math.min(Math.max(v, 8), 160)); const T = wt.reduce((a, b) => a + b, 0); return wt.map(w => Math.max(9, Math.round(w / T * 100))); };
const tbl = (rows, cols, o) => { if (!has(rows)) return ''; const fw = tblFit(rows, cols); return `<div class="mk-tw"><table class="bd-tbl mk-t${fw ? ' mk-fit' : ''}">${fw ? `<colgroup>${fw.map(w => `<col style="width:${w}%">`).join('')}</colgroup>` : ''}<thead><tr>${cols.map(c => `<th>${esc(c[1])}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${cols.map((c, i) => `<td>${i === 0 ? '<b>' + esc(r[c[0]] == null ? '' : r[c[0]]) + '</b>' : (r[c[0]] == null ? '' : (typeof r[c[0]] === 'boolean' ? (r[c[0]] ? 'Yes' : 'No') : B.fmlCell(r[c[0]])))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; };
const REGC = [['rule', 'Rule'], ['what_it_does', 'What it does'], ['why_it_matters', 'Why it matters']];
const ACCC = [['channel', 'Channel'], ['who', 'Who can use it'], ['how', 'How it works'], ['limits', 'Limits'], ['pros_cons', 'Pros and cons']];
const TAXC = [['item', 'Item'], ['rate', 'Rate'], ['applies_to', 'Applies to'], ['note', 'Note']];
const WCHC = [['indicator', 'Indicator'], ['why', 'Why it matters'], ['signal', 'What a move signals']];
const kv = f => { const v = String(f.value || (f.num != null ? fmt(f.num) + (f.unit ? ' ' + f.unit : '') : '–')); if (v.length <= 20) return [v, '']; const m = v.match(/^[^\s,;(]*\d[\d.,]*[^\s,;]*(\s(trillion|billion|million|bn|tn|pp|bp|basis points|percentage points))?/) || v.match(/(?:[A-Z]{1,3}\$|S\/\s?|[$€£¥₹₩₱฿])?\d[\d.,]*(–\d[\d.,]*)?%?(\s(trillion|billion|million|bn|tn|bp|basis points|crore|lakh crore))?/); const big = m && m[0].length <= 20 ? m[0] : (f.num != null ? fmt(f.num) : v.split(/[,;(]/)[0].length <= 28 ? v.split(/[,;(]/)[0].trim() : v.split(' ').slice(0, 3).join(' ').replace(/[,;:]$/, '')); return [big, v]; };
const facts = a => has(a) ? `<div class="kpis mk-kpis">${a.slice(0, 12).map(f => { const [big, full] = kv(f); return B.kpi(esc(big), esc(f.label) + (full ? `<span class="mk-kfull">${esc(full)}</span>` : ''), esc([f.as_of, f.src].filter(Boolean).join(' · '))); }).join('')}</div>` : '';
const hero = (eye, title, one, chips) => `<section class="gl-hero mk-hero"><div class="gl-id"><p class="eyebrow">${esc(eye)}</p><h2>${esc(title)}</h2>${one ? `<p class="gl-one">${esc(one)}</p>` : ''}${chips ? `<div class="gl-chips">${chips.filter(c => c[1]).map(c => `<div${String(c[1]).length > 40 ? ' class="gl-wide"' : ''}><span>${esc(c[0])}</span>${B.chip(c[1])}</div>`).join('')}</div>` : ''}</div></section>`;
const txt = (title, t, o) => t ? card(title, `<div class="mk-prose">${B.prose(t)}</div>`, Object.assign({tag: B.tag('pr')}, o || {})) : '';
const mix = (rows, lab, how) => { const r = (rows || []).filter(x => x.share_pct != null).map(x => [x[lab], x.share_pct]); return r.length ? B.hbar(r, {unit: '%', d: 1, lw: 220}) + (how ? '' : '') : ''; };
B.mkTbl = tbl;

/* Episodes: a dated strip plus expandable cards */
const ETC = {der: 'var(--navy)', liq: 'var(--teal)', fx: 'var(--gold)', gb: 'var(--blue)', bank: 'var(--bad)', eq: 'var(--good)', cso: 'var(--muted)'};
const ym2n = s => { const m = String(s || '').match(/(\d{4})(?:-(\d{1,2}))?/); return m ? +m[1] + ((+m[2] || 6) - 0.5) / 12 : null; };
function strip(eps) {
  const e = eps.map((x, i) => Object.assign({i: i + 1, t: ym2n(x.ym)}, x)).filter(x => x.t != null); if (!e.length) return '';
  const W = 640, H = 70, L = 16, R = 624; const y0 = Math.min(1990, Math.floor(Math.min(...e.map(x => x.t)))), y1 = Math.max(2027, Math.ceil(Math.max(...e.map(x => x.t))));
  const X = t => L + (t - y0) / (y1 - y0) * (R - L); let g = `<line x1="${L}" x2="${R}" y1="40" y2="40" class="bd-grid"/>`;
  for (let y = Math.ceil(y0 / 5) * 5; y <= y1; y += 5) g += `<line x1="${X(y)}" x2="${X(y)}" y1="37" y2="43" class="bd-grid"/><text x="${X(y)}" y="60" text-anchor="middle" class="bd-ax">${y}</text>`;
  const lv = []; e.forEach(x => { let k = 0; while (lv.some(z => z[0] === k && Math.abs(z[1] - X(x.t)) < 15)) k++; lv.push([k, X(x.t)]); const cy = 40 - k * 0; const ty = 30 - k * 11;
    g += `<circle cx="${X(x.t)}" cy="${cy}" r="4.5" style="fill:${x.c || 'var(--navy)'}"/><text x="${X(x.t)}" y="${ty}" text-anchor="middle" class="bd-ax" style="font-weight:600">${x.i}</text>`; });
  return `<div class="bd-chart">${false ? '' : `<div class="bd-axcap"><span><b>Rows:</b> ${esc('one row per market; each dot is a dated episode, coloured by market')}</span><span><b>Horizontal axis:</b> ${esc('year in which the episode happened')}</span></div>`}<svg viewBox="0 0 ${W} ${H}" class="bd-svg" role="img" aria-label="Dated episodes">${g}</svg></div>`;
}
const ekOf = c => Object.keys(ETC).find(k => ETC[k] === c) || 'der';
const epiList = eps => `<div class="mk-eps">${eps.map((x, i) => `<details class="mk-ep" data-ek="${ekOf(x.c)}" data-ym="${esc(x.ym || '')}" data-drv="${esc((x.drv || []).join(','))}"><summary><span class="mk-n" style="background:${x.c || 'var(--navy)'}">${i + 1}</span><span class="mk-ym">${esc(x.ym || '')}</span><b>${esc(x.title || '')}</b>${x.peak ? `<span class="mk-pk${x.peak.length > 40 ? ' mk-pkl' : ''}">${esc(x.peak)}</span>` : ''}</summary>${B.PRINT ? '' : '<div class="mk-epc"></div>'}<dl>${[['Which rate', x.rate], ['What moved', x.rate ? '' : x.moved], [x.rate ? 'Before the spike' : 'Before the episode', x.before], ['What happened', x.what_happened], ['The mechanics, step by step', x.mechanics], ['How it spread along the curve', x.spread], ['How it spread to other markets', x.spillover], ['How long it lasted and how it ended', x.resolution], ['Compared with earlier episodes', x.comparison], ['Worked number', x.worked], ['What drove it', Array.isArray(x.drivers) && x.drivers.length && typeof x.drivers[0] === 'string' ? x.drivers.join('; ') : ''], ['Cause', x.cause], ['Market impact', x.impact], ['Lesson for a trader', x.lesson], ['From the primer', x.primer]].filter(r => r[1]).map(r => `<dt>${r[0]}</dt><dd>${B.prose(r[1])}</dd>`).join('')}${(x.urls || []).length ? `<dt>Sources</dt><dd class="small">${x.urls.map(u => `<a href="${esc(u.url)}" target="_blank" rel="noopener">${esc(u.label)}</a>`).join(' · ')}</dd>` : ''}</dl></details>`).join('')}</div>`;
B.mkEpisodes = (title, eps, o) => { eps = (eps || []).filter(Boolean).slice().sort((a, b) => (ym2n(a.ym) || 0) - (ym2n(b.ym) || 0)); if (!eps.length) return ''; return card(title, strip(eps) + epiList(eps), Object.assign({tag: B.tag('pr'), how: 'Each numbered dot is a dated episode on the timeline; the list below opens each one to show what happened, the cause, the market impact and the lesson. The peak column gives the extreme level reached where the sources record it.'}, o || {})); };

/* How high each episode took rates: before and peak, one row per episode */
B.mkPeaks = (title, eps, how) => { const r = (eps || []).filter(e => Number.isFinite(+e.peak_pct) && e.peak_pct !== null && e.peak_pct !== '').sort((a, b) => (ym2n(a.ym) || 0) - (ym2n(b.ym) || 0)); if (r.length < 2) return '';
  const lab = e => (e.ym || '').slice(0, 7) + ' ' + (e.short || e.rate || '');
  const bars = B.hbar(r.map(e => [lab(e), +e.peak_pct]), {unit: '%', d: 1, lw: 230, label: 'Peak level'});
  const bis = e => e.lv_src === 'bis', anyB = r.some(bis), anyP = r.some(e => !bis(e) && Number.isFinite(+e.pol_before) && e.pol_before !== null);
  const rows = r.map(e => ({ep: lab(e), rate: bis(e) ? 'Policy rate (BIS)' : (e.rate_kind || e.rate || ''), b: Number.isFinite(+e.before_pct) && e.before_pct !== null ? fmt(+e.before_pct, 2) + '%' : '–', p: fmt(+e.peak_pct, 2) + '%', d: Number.isFinite(+e.before_pct) && e.before_pct !== null ? Math.round((+e.peak_pct - +e.before_pct) * 100).toLocaleString('en-GB') + ' bp' : '–', pol: !bis(e) && Number.isFinite(+e.pol_before) && e.pol_before !== null ? fmt(+e.pol_before, 2) + '% → ' + fmt(+e.pol_peak, 2) + '%' : '', src: bis(e) ? 'BIS policy rates, daily' : 'Episode sources'}));
  const cols = [['ep', 'Episode'], ['rate', 'Rate'], ['b', 'Before'], ['p', 'Peak'], ['d', 'Rise']].concat(anyP ? [['pol', 'Policy rate (BIS), before → peak']] : []).concat(anyB ? [['src', 'Level from']] : []);
  const note = anyB || anyP ? ' Where the episode’s own sources do not state a level, the row uses the central-bank policy rate from the BIS daily series: the rate the day before the episode month, and the highest rate in that month and the next two. Those rows are marked “Policy rate (BIS)”; a policy rate moves less than overnight market rates, so its rise understates the squeeze.' : '';
  return card(title, bars + tbl(rows, cols), {tag: B.tag('obs'), src: anyB || anyP ? 'Episode sources; BIS central bank policy rates (WS_CBPOL, daily)' : undefined, how: (how || 'Each bar is the highest level the named rate reached in the episode. The table puts it beside the level just before the spike, so the rise in basis points shows how violent each squeeze was. Levels come from the sources in each episode below; compare episodes on the same rate first.') + note}); };

/* Worked examples */
const worked = ws => has(ws) ? card('Worked examples', ws.map(w => `<div class="mk-wk"><h4>${esc(w.title)}</h4>${P(w.setup)}${tbl(w.steps, [['step', 'Step'], ['formula', 'Formula'], ['numbers', 'With numbers'], ['result', 'Result']])}${w.takeaway ? `<p class="bd-verdict"><b>Takeaway.</b> ${esc(w.takeaway)}</p>` : ''}</div>`).join(''), {tag: B.tag('il'), how: 'Each example walks through the calculation one line at a time: the formula, the same formula with numbers, and the result. Numbers are illustrative unless dated.'}) : '';
const cards3 = (a, t, b) => has(a) ? `<div class="bd-grid3">${a.map(x => `<div class="bd-mini"><b>${esc(x[t])}</b>${b.map(k => x[k[0]] ? `<p class="small">${k[1] ? `<b>${esc(k[1])}</b> ` : ''}${B.fmlText(x[k[0]])}</p>` : '').join('')}</div>`).join('')}</div>` : '';
const triple = (o, pre) => { let h = ''; if (has(o.regulation)) h += card((pre || '') + 'Regulation', tbl(o.regulation, REGC), {tag: B.tag('pr')}); if (has(o.access)) h += card((pre || '') + 'Access channels for foreign investors', tbl(o.access, ACCC), {tag: B.tag('pr'), how: 'One row per route. Limits include quotas, registration, holding periods and hedging rules.'}); if (has(o.taxes)) h += card((pre || '') + 'Taxes', tbl(o.taxes, TAXC), {tag: B.tag('pr'), how: 'Rates are headline statutory rates for a foreign investor without treaty relief unless the note says otherwise. Check the current rate with a tax adviser before trading.'}); return h; };
const watch = (a, t) => has(a) ? card(t || 'What a trader watches', tbl(a, WCHC), {tag: B.tag('pr')}) : '';

/* ---------- history chart with country comparison ---------- */
let HBID = 0; const HB = {};
B.histBox = (slug, o) => { const id = 'hb' + (++HBID); HB[id] = Object.assign({slug, g: [], k: null, k2: '', cmp: [], from: 2000, marks: [], em: true, rb: PRICE(o.k) && (o.cmp || []).length > 0}, o); return `<div class="mk-hb" data-hb="${id}"><div class="mk-hbc"><p class="muted small">Loading history controls…</p></div><div class="mk-hbchart"></div></div>`; };
const GL = {econ: 'Economy and inflation', gb: 'Government bonds', rates: 'Rates and money markets', fx: 'FX and flows', eq: 'Equities', bank: 'Banking and money', demo: 'Demographics'};
B.GL = GL;
function serOpts(CAT, slug, groups, sel) { const L = CAT.cat.filter(m => !slug || m.cs.includes(slug)); const gs = (groups && groups.length ? groups : []).concat(Object.keys(GL).filter(g => !(groups || []).includes(g))); return gs.map(g => { const r = L.filter(m => m.g === g); return r.length ? `<optgroup label="${esc(GL[g])}">${r.map(m => `<option value="${esc(m.k)}"${m.k === sel ? ' selected' : ''}>${esc(m.n)}</option>`).join('')}</optgroup>` : ''; }).join(''); }
const meta = (CAT, k) => CAT.cat.find(m => m.k === k);
const peersOf = (CAT, slug) => { const c = CAT.ctry.find(z => z.slug === slug); return c ? CAT.ctry.filter(z => z.reg === c.reg && z.slug !== slug).map(z => z.slug) : []; };
function drawHB(el, st, CAT) {
  const m = meta(CAT, st.k); const box = $('.mk-hbchart', el); if (!m) { box.innerHTML = B.gap('No history is available for this choice.'); return; }
  const m2 = st.k2 ? meta(CAT, st.k2) : null;
  Promise.all([B.mkP(m.file), m2 ? B.mkP(m2.file) : null]).then(([pf, pf2]) => {
    const rb = pts => { if (!st.rb) return pts; const a = pts.filter(p => +String(p[0]).slice(0, 4) >= st.from && p[1]); if (!a.length) return pts; const b = a[0][1]; return a.map(p => [p[0], p[1] / b * 100]); };
    const S2 = []; [st.slug].concat(st.cmp).forEach((s, i) => { const d = pf.d[s]; if (d) S2.push({n: cname(CAT, s), u: d.u || (m && m.u) || '', pts: rb(d.pts), w: i === 0 ? 2.4 : 1.6}); });
    if (m2 && pf2 && pf2.d[st.slug]) S2.push({n: cname(CAT, st.slug) + ': ' + m2.n, u: pf2.d[st.slug].u || m2.u || '', pts: pf2.d[st.slug].pts, axis: 'r', dash: 1});
    const missing = st.cmp.filter(s => !pf.d[s]).map(s => cname(CAT, s));
    const mk = st.em ? (st.marks || []).filter(x => ym2n(x[0]) >= st.from).map(x => [String(x[0]).slice(0, 7) + (String(x[0]).length === 4 ? '-06' : ''), x[1]]) : [];
    const src = [m.s].concat(m2 ? [m2.s] : []).filter(Boolean).join(' · ');
    box.innerHTML = `<p class="mk-hbt"><b>${esc(m.n)}</b>${st.rb ? ' (start year = 100)' : (m.u ? ' (' + esc(m.u) + ')' : '')}${m2 ? ` · right axis: ${esc(m2.n)}` : ''} <span class="tag ev">${esc(m.tag || 'Observed')}</span></p>` + B.ts(S2, {h: 280, from: st.from, unit: st.rb ? '' : m.u, marks: mk.slice(-14), oneaxis: st.sx === false}) + (missing.length ? `<p class="small muted">No ${esc(m.n.toLowerCase())} history for ${esc(missing.join(', '))}.</p>` : '') + `<p class="src">Source: ${esc(src)}. Monthly, last observation in each month.${mk.length ? ' Dotted lines mark dated episodes from the deep dive.' : ''}</p>`;
    st.last = {S: S2, n: m.n};
  });
}
function bindHB() {
  $$('[data-hb]').forEach(el => { if (el.dataset.bound) return; el.dataset.bound = 1; const st = HB[el.dataset.hb]; B.mkCat().then(CAT => {
    if (!st.k || !meta(CAT, st.k) || !meta(CAT, st.k).cs.includes(st.slug)) { const f = CAT.cat.find(m => m.cs.includes(st.slug) && (st.g || []).includes(m.g)); st.k = f ? f.k : (CAT.cat.find(m => m.cs.includes(st.slug)) || {}).k; }
    const ctl = () => { $('.mk-hbc', el).innerHTML = `<div class="mk-ctl"><label>Series <select data-a="k">${serOpts(CAT, st.slug, st.g, st.k)}</select></label><label>Second series (right axis) <select data-a="k2"><option value="">None</option>${serOpts(CAT, st.slug, st.g, st.k2)}</select></label><label>Compare with <select data-a="add"><option value="">Add a market…</option>${CAT.ctry.filter(c => c.slug !== st.slug).map(c => `<option value="${c.slug}">${esc(c.name)} (${esc(c.reg)})</option>`).join('')}</select></label></div><div class="mk-ctl2"><span class="mk-chips">${st.cmp.map(s => `<button data-rm="${s}" title="Remove">${esc(cname(CAT, s))} ×</button>`).join('')}</span><button data-a="peers">Add regional peers</button>${st.cmp.length ? '<button data-a="clr">Clear comparison</button>' : ''}<span class="mk-rng">${[[1990, 'From 1990'], [2000, '2000'], [2010, '2010'], [2016, '10 years'], [2021, '5 years']].map(r => `<button data-from="${r[0]}" class="${st.from === r[0] ? 'on' : ''}">${r[1]}</button>`).join('')}</span><label class="mk-ck"><input type="checkbox" data-a="rb"${st.rb ? ' checked' : ''}> Rebase to 100</label><label class="mk-ck" title="Moves a series with a much smaller range onto the right axis so its moves stay visible"><input type="checkbox" data-a="sx"${st.sx !== false ? ' checked' : ''}> Right axis for smaller series</label>${(st.marks || []).length ? `<label class="mk-ck"><input type="checkbox" data-a="em"${st.em ? ' checked' : ''}> Episodes</label>` : ''}<button data-a="csv">Download CSV</button></div>`;
      $('[data-a=k]', el).onchange = e => { st.k = e.target.value; drawHB(el, st, CAT); };
      $('[data-a=k2]', el).onchange = e => { st.k2 = e.target.value; drawHB(el, st, CAT); };
      $('[data-a=add]', el).onchange = e => { if (e.target.value && !st.cmp.includes(e.target.value)) st.cmp.push(e.target.value); ctl(); drawHB(el, st, CAT); };
      $('[data-a=peers]', el).onclick = () => { peersOf(CAT, st.slug).slice(0, 6).forEach(s => { if (!st.cmp.includes(s)) st.cmp.push(s); }); ctl(); drawHB(el, st, CAT); };
      const c = $('[data-a=clr]', el); if (c) c.onclick = () => { st.cmp = []; ctl(); drawHB(el, st, CAT); };
      $$('[data-rm]', el).forEach(b => b.onclick = () => { st.cmp = st.cmp.filter(s => s !== b.dataset.rm); ctl(); drawHB(el, st, CAT); });
      $$('[data-from]', el).forEach(b => b.onclick = () => { st.from = +b.dataset.from; ctl(); drawHB(el, st, CAT); });
      $('[data-a=rb]', el).onchange = e => { st.rb = e.target.checked; drawHB(el, st, CAT); }; $('[data-a=sx]', el).onchange = e => { st.sx = e.target.checked; drawHB(el, st, CAT); }; const em = $('[data-a=em]', el); if (em) em.onchange = () => { st.em = em.checked; drawHB(el, st, CAT); };
      $('[data-a=csv]', el).onclick = () => { if (st.last) B.csv(st.last.S, st.last.n); };
    };
    ctl(); drawHB(el, st, CAT);
  }); });
}
B.csv = (S, name) => { const dates = [...new Set([].concat(...S.map(s => s.pts.map(p => String(p[0])))))].sort(); const mp = S.map(s => Object.fromEntries(s.pts.map(p => [String(p[0]), p[1]]))); const rows = [['Date'].concat(S.map(s => s.n))].concat(dates.map(d => [d].concat(mp.map(m => m[d] == null ? '' : m[d])))); const blob = new Blob([rows.map(r => r.map(v => /[",]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : v).join(',')).join('\n')], {type: 'text/csv'}); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = String(name || 'series').replace(/[^A-Za-z0-9]+/g, '-').slice(0, 60) + '.csv'; document.body.appendChild(a); a.click(); a.remove(); };
const hbCard = (x, title, o, how) => B.PRINT ? '' : card(title, B.histBox(x.C.slug, o), {tag: B.tag('obs'), how: how || 'Pick any series from the menu; the list covers every history collected for this market. Add other markets to compare them on the same chart, put a second series on the right axis, change the start year, or download the data as CSV. When one line has a much smaller range than another, it moves to the right axis automatically and the legend marks it (right); untick Right axis for smaller series to put every line back on one scale.'});
const epMarks = (eps) => (eps || []).filter(e => e && e.ym).map(e => [String(e.ym).slice(0, 7), String(e.ym).slice(0, 4)]);

/* local quick chart from a market's own history file */
const hs = (x, k) => (x.HH[k] && x.HH[k].pts) || null;
const hser = (x, k, n, o) => { const v = x.HH[k]; return v && v.pts ? Object.assign({n: n || v.n, pts: v.pts}, o || {}) : null; };
const srcOf = (x, ...ks) => [...new Set(ks.map(k => x.HH[k] && x.HH[k].s).filter(Boolean))].map(n => ({n}));
const gapCard = (x, title, what) => card(title, B.gap(what));

/* market-does-not-exist notices */
const noMkt = (x, rx) => { const a = ((x.CAT || {}).nomkt || {})[x.C.slug] || []; const r = a.filter(z => rx.test(z.what)); return r.length ? `<div class="mk-nomkt">${r.map(z => `<p><b>Market does not exist: ${esc(z.what)}.</b> ${esc(z.gap || '')}${z.note ? ' ' + esc(z.note) : ''}</p>`).join('')}</div>` : ''; };

/* ======================= Banking sector ======================= */
B.XV.bank = x => {
  const k = x.K.bank; if (!k) return B.gap(NA);
  let h = hero('Banking sector', x.D.name || x.C.name, k.headline);
  h += facts(k.metrics);
  h += two(txt('The big picture', k.big_picture), has(k.how_to_think) ? card('How to think about the banks', B.flow(k.how_to_think.map((s, i) => ({id: 'b' + i, label: s.step, detail: s.explain})), k.how_to_think.slice(1).map((s, i) => ['b' + i, 'b' + (i + 1)])), {tag: B.tag('fw'), how: 'Read the boxes in order: each step is a question an analyst answers before moving on to the next.'}) : '');
  h += two(card('Who owns the banks', mix(k.ownership, 'type') + B.list((k.ownership || []).filter(o => o.note), o => `<b>${esc(o.type)}</b> ${esc(o.note)}`), {tag: B.tag('pr'), how: 'Share of banking-system assets by owner type, where the sources give it.'}),
    card('Largest banks', tbl(k.largest, [['name', 'Bank'], ['ownership', 'Owner'], ['assets_text', 'Assets'], ['share_pct', 'Share of system, %'], ['note', 'Note']]), {tag: B.tag('pr')}));
  h += two(has(k.assets_mix) ? card('What the banks hold (assets)', mix(k.assets_mix, 'item'), {tag: B.tag('pr'), how: 'Share of total banking-system assets. Loans to households and companies, government securities and central-bank balances usually dominate.'}) : '', has(k.funding_mix) ? card('How the banks are funded', mix(k.funding_mix, 'item'), {tag: B.tag('pr'), how: 'Share of liabilities and equity. Retail deposits are the stickiest funding; wholesale and foreign funding can leave quickly.'}) : '');
  const nplS = [hser(x, 'wb:npl', 'Non-performing loans (% of loans)'), hser(x, 'wb:capa', 'Capital to assets (%)', {dash: 1})].filter(Boolean);
  const crS = [hser(x, 'wb:dcps', 'Credit to private sector (% of GDP)'), hser(x, 'ff:wdi_dcps', 'Credit to private sector, latest WDI (% of GDP)', {dash: 1}), hser(x, 'wb:m2gdp', 'Broad money (% of GDP)')].filter(Boolean);
  h += two(card('Asset quality and capital since 1990', nplS.length ? B.ts(nplS, {h: 220, from: 1995, unit: '%'}) : B.gap('No World Bank series for this market.'), {tag: B.tag('obs'), src: srcOf(x, 'wb:npl', 'wb:capa'), how: 'A rising non-performing loan ratio is the classic sign of a credit cycle turning; capital to assets is a simple leverage measure that ignores risk weights.'}),
    card('Credit depth', crS.length ? B.ts(crS, {h: 220, from: 1990, unit: '% of GDP'}) : B.gap('No credit series for this market.'), {tag: B.tag('obs'), src: srcOf(x, 'wb:dcps', 'wb:m2gdp'), how: 'Credit to the private sector relative to GDP. A fast rise over a few years (a credit gap) has preceded most banking crises.'}));
  h += txt('Business model and profitability', k.business_model);
  h += txt('Market structure', k.structure);
  if (has(k.regulation)) h += card('Regulation and supervision', tbl(k.regulation, REGC), {tag: B.tag('pr')});
  h += two(txt('Macroprudential policy', k.macroprudential), txt('The bank–sovereign link', k.sovereign_nexus));
  h += B.mkEpisodes('Banking stress episodes', (k.history || []).map(e => Object.assign({c: ETC.bank}, e)));
  if (has(k.risks)) h += card('Risks', cards3(k.risks, 'risk', [['explain', ''], ['watch', 'Watch:']]), {tag: B.tag('pr')});
  h += txt('How the banks connect to markets', k.market_links);
  h += watch(k.watch);
  h += hbCard(x, 'Banking and money history, with comparison', {g: ['bank'], k: 'wb:npl', marks: epMarks(k.history)});
  h += worked(k.worked);
  h += card('Sources', B.src(S(k.sources)), {});
  h += `<p class="small muted">The framework follows the Integrated Bank Balance Sheet module in the library: start from the balance sheet, then funding, asset quality, capital and the link to the sovereign.</p>`;
  return h;
};

/* ======================= Systemic liquidity ======================= */
B.XV.liq = x => {
  const k = x.K.liq; if (!k) return B.gap(NA); const e = k.estimate || {};
  let h = hero('Systemic liquidity', x.D.name || x.C.name, k.headline, [['Position', e.position], ['Confidence', e.confidence], ['As of', e.as_of]]);
  h += `<div class="mk-liqhero"><div><span>Estimated position</span><b class="${String(e.amount_text || '').length > 40 ? 'long' : ''}">${esc(e.amount_text || '–')}</b><small>${esc(e.pct_text || '')}</small></div><div class="mk-prose"><p><b>Method.</b> ${esc(e.method || '')}</p></div></div>`;
  h += two(txt('The framework', k.framework, {tag: B.tag('fw')}), k.identity ? card(/\s=\s/.test(k.identity) ? 'The identity' : 'How to read the operational gauges', `<div class="mk-prose">${B.prose(k.identity, {min: 2})}</div>`, {tag: B.tag('fw'), how: 'Every central-bank balance sheet balances: bank reserves rise when the central bank buys assets or the government spends from its account, and fall when the public takes out cash or the government builds deposits.'}) : '');
  const fv = (k.factors || []).filter(f => f.value_lcu_bn != null);
  if (has(k.factors)) h += card('Liquidity factors: what adds and what drains', (fv.length >= 2 ? B.hbar(fv.map(f => [f.factor, f.value_lcu_bn, 0, f.value_lcu_bn < 0 ? 'var(--bad)' : 'var(--teal)']), {lw: 250, label: 'Liquidity factors', unit: 'local currency, billion (positive adds to bank reserves, negative drains)', rows: 'one bar per liquidity factor'}) : '') + tbl(k.factors, [['factor', 'Factor'], ['sign', 'Effect on reserves'], ['latest_text', 'Latest'], ['explain', 'Why']]), {tag: B.tag('der'), how: 'Bars show each factor in billions of local currency where an amount could be sized: positive adds reserves to the banking system, negative drains them. The sum of factors less required reserves gives the surplus or shortfall.'});
  if (has(k.ops)) h += card('Central bank operations', tbl(k.ops, [['tool', 'Tool'], ['direction', 'Adds or drains'], ['terms', 'Terms'], ['explain', 'Role']]), {tag: B.tag('pr')});
  const ibS = [hser(x, 'ib_spread', 'Interbank minus policy rate (pp)')].filter(Boolean);
  const cbS = [hser(x, 'ff:cbta_lcu', 'Central bank total assets (local, bn)'), hser(x, 'ff:imf_cb_mb_xdc', 'Monetary base (local, bn)', {dash: 1})].filter(Boolean);
  h += two(card('Is money tight? Interbank spread to the policy rate', ibS.length ? B.ts(ibS, {h: 220, from: 2005, unit: 'pp', marks: epMarks(k.episodes).filter(m => +m[1] >= 2005).slice(-10)}) : B.gap('No interbank series for this market.'), {tag: B.tag('der'), src: srcOf(x, 'ib_spread'), how: 'When the interbank rate trades above the policy rate the system is short of reserves; below it, there is a surplus that the central bank is not fully absorbing. Dotted lines mark the liquidity episodes listed below.'}),
    card('Central bank balance sheet', cbS.length ? B.ts(cbS, {h: 220, from: 2005}) : B.gap('No central-bank balance-sheet history for this market.'), {tag: B.tag('obs'), src: srcOf(x, 'ff:cbta_lcu', 'ff:imf_cb_mb_xdc'), how: 'Asset purchases, FX intervention and lending to banks expand the balance sheet; sterilisation and reserve drains shrink the part that ends up as bank reserves.'}));
  if (has(k.seasonality)) h += card('Seasonal liquidity swings', tbl(k.seasonality, [['period', 'When'], ['effect', 'Effect'], ['why', 'Why']]), {tag: B.tag('pr'), how: 'Tax dates, government spending, festival cash demand and year-end balance-sheet dressing move reserves in predictable ways.'});
  h += B.mkEpisodes('Liquidity squeezes and gluts', (k.episodes || []).map(e => Object.assign({c: ETC.liq}, e)));
  h += txt('How liquidity reaches market prices', k.transmission);
  h += watch(k.indicators, 'Indicators to monitor');
  h += hbCard(x, 'Money-market history, with comparison', {g: ['rates', 'bank'], k: 'ib_spread', marks: epMarks(k.episodes)});
  h += worked(k.worked);
  h += card('Sources', B.src(S(k.sources)), {});
  h += `<p class="small muted">The surplus-or-shortfall framework is the one used in the Integrated Bank Balance Sheet module: autonomous factors less required reserves, cross-checked against where overnight rates trade within the corridor.</p>`;
  return h;
};

/* ======================= Demographics, geopolitics and risks ======================= */
function pyramid(x) {
  const yrs = [1990, 2000, 2010, 2020, 2025, 2030, 2040, 2050]; const get = (k, y) => { const a = (x.HH[k] || {}).pts || []; const p = a.find(z => String(z[0]).slice(0, 4) === String(y)); return p ? p[1] : null; };
  const rows = yrs.map(y => { const pr = y > 2024; const a = get(pr ? 'wbp:p014' : 'wb:p014', y) ?? get('wbp:p014', y), b = get(pr ? 'wbp:p1564' : 'wb:p1564', y) ?? get('wbp:p1564', y), c = get(pr ? 'wbp:p65' : 'wb:p65', y) ?? get('wbp:p65', y); return a != null && b != null && c != null ? {y, a, b, c, pr} : null; }).filter(Boolean);
  if (rows.length < 3) return B.gap('No age-structure history for this market.');
  const W = 640, rh = 26, H = rows.length * rh + 30, L = 70, R = 620; const X = v => L + v / 100 * (R - L); let g = '';
  rows.forEach((r, i) => { const y = 6 + i * rh; let x0 = L; [[r.a, 'var(--teal)', 'Under 15'], [r.b, 'var(--navy)', '15 to 64'], [r.c, 'var(--gold)', '65 and over']].forEach(s => { const w = X(s[0]) - L; g += `<rect x="${x0}" y="${y}" width="${w}" height="${rh - 6}" style="fill:${s[1]};opacity:${r.pr ? .55 : .9}"/>${w > 34 ? `<text x="${x0 + w / 2}" y="${y + 14}" text-anchor="middle" class="bd-ax" style="fill:#fff;font-weight:600">${fmt(s[0], 0)}%</text>` : ''}`; x0 += w; }); g += `<text x="${L - 6}" y="${y + 14}" text-anchor="end" class="bd-lab">${r.y}${r.pr ? '*' : ''}</text>`; });
  g += `<text x="${L}" y="${H - 6}" class="bd-leg">■ Under 15 (teal) · ■ 15 to 64 (navy) · ■ 65 and over (gold) · * projection</text>`;
  return `<div class="bd-chart">${false ? '' : `<div class="bd-axcap"><span><b>Vertical axis:</b> ${esc('age band (5-year groups, youngest at the bottom)')}</span><span><b>Horizontal axis:</b> ${esc('share of the total population, % (men to the left, women to the right)')}</span></div>`}<svg viewBox="0 0 ${W} ${H}" class="bd-svg" role="img" aria-label="Age structure">${g}</svg></div>`;
}
B.XV.risk = x => {
  const k = x.K.risk; if (!k) return B.gap(NA); const d = k.demographics || {};
  let h = hero('Demographics, geopolitics and idiosyncratic risks', x.D.name || x.C.name, k.headline);
  h += facts(d.facts);
  const tfr = [hser(x, 'wb:tfr', 'Fertility rate (births per woman)')].filter(Boolean), dep = [hser(x, 'wb:dep', 'Dependency ratio, history'), hser(x, 'wbp:dep', 'Dependency ratio, projection', {dash: 1})].filter(Boolean);
  h += two(card('Age structure from 1990 to 2050', pyramid(x), {tag: B.tag('obs'), src: [{n: 'World Bank, World Development Indicators and UN-based population projections', u: 'https://data.worldbank.org/'}], how: 'Each bar splits the population into children, working age and over 65. Lighter bars after 2025 are projections. A shrinking navy band means fewer workers per retiree: slower potential growth, more saving and, often, lower real rates.'}),
    card('Dependency ratio and fertility', two(B.ts(dep, {h: 200, from: 1990, unit: '%'}), B.ts(tfr, {h: 200, from: 1990, unit: 'births per woman'})), {tag: B.tag('obs'), src: srcOf(x, 'wb:dep', 'wb:tfr'), how: 'Dependents (under 15 and over 64) per 100 people of working age, and births per woman. Fertility below about 2.1 means the population shrinks without migration.'}));
  h += txt('The demographic story', d.story);
  if (has(d.implications)) h += card('What demographics mean for markets', cards3(d.implications, 'theme', [['explain', '']]), {tag: B.tag('pr')});
  if (has(k.geopolitics)) h += card('Geopolitical risks and how they reach prices', `<div class="bd-grid3">${k.geopolitics.map(g => `<div class="bd-mini"><b>${esc(g.risk)}</b> ${B.chip(g.likelihood)}<p class="small"><b>Channel:</b> ${esc(g.channel || '')}</p><p class="small"><b>Market impact:</b> ${esc(g.market_impact || '')}</p>${g.history ? `<p class="small"><b>Precedent:</b> ${esc(g.history)}</p>` : ''}${g.watch ? `<p class="small"><b>Watch:</b> ${esc(g.watch)}</p>` : ''}</div>`).join('')}</div>`, {tag: B.tag('pr')});
  const p = k.politics || {};
  h += two(card('Political system and institutions', P(p.system) + P(p.institutions) + (has(p.elections) ? `<h4>Elections and dates</h4>${B.list(p.elections, e => `<b>${esc(e.date_text)}</b> ${esc(e.what)}`)}` : ''), {tag: B.tag('pr')}),
    has(p.key_figures) ? card('People to know', tbl(p.key_figures, [['name', 'Name'], ['role', 'Role'], ['why', 'Why it matters']]), {tag: B.tag('pr')}) : '');
  if (has(k.idiosyncratic)) h += card('Idiosyncratic factors a country specialist tracks', tbl(k.idiosyncratic, [['factor', 'Factor'], ['why_it_matters', 'Why it matters'], ['how_to_track', 'How to track it']]), {tag: B.tag('pr')});
  if (has(k.scenarios)) h += card('Scenarios', cards3(k.scenarios, 'name', [['probability_text', 'Likelihood:'], ['triggers', 'Triggers:'], ['markets', 'Markets:']]), {tag: B.tag('il')});
  if (has(k.checklist)) h += card('Country specialist checklist', B.list(k.checklist, c => `<b>${esc(c.item)}</b> ${esc(c.why)}`), {tag: B.tag('fw')});
  h += hbCard(x, 'Demographic history, with comparison', {g: ['demo'], k: 'wb:p65'});
  h += card('Sources', B.src(S(k.sources)), {});
  return h;
};

/* ======================= Economics dashboard ======================= */
const annS = (x, k, n, o) => { const a = (x.C.ann || {})[k]; return a && a.length ? Object.assign({n, pts: a.map(p => [String(p[0]), p[1]])}, o || {}) : null; };
B.XV.econ = x => {
  const C = x.C, fc = [[2026, 2032, 'IMF forecast']];
  let h = `<p class="lede">The economy in eight panels: growth, inflation and its parts, wholesale against retail prices, jobs, the external and fiscal accounts, then any series against any other market below.</p>`;
  const mini = (t, S2, o, how, src) => card(t, B.ts(S2.filter(Boolean), Object.assign({h: 200}, o)), {tag: B.tag('obs'), how, src});
  const WEO = [{n: 'IMF World Economic Outlook', u: 'https://www.imf.org/external/datamapper/'}];
  h += `<div class="bd-2">` +
    mini('Real GDP growth', [annS(x, 'gdp', 'Real GDP growth')], {from: 1995, unit: '%', band: fc, zero: 1}, 'Annual growth of output after inflation. Shaded years are IMF forecasts.', WEO) +
    mini('Inflation: headline, core, food and energy', [hser(x, 'ff:cpi_h_yoy', 'Headline'), hser(x, 'ff:cpi_c_yoy', 'Core', {dash: 1}), hser(x, 'ff:cpi_f_yoy', 'Food'), hser(x, 'ff:cpi_e_yoy', 'Energy')], {from: 2005, unit: '% change on a year earlier'}, 'Year-on-year change in the consumer price index and its components. Central banks mostly target headline but react to core, because food and energy shocks tend to reverse.', srcOf(x, 'ff:cpi_h_yoy')) +
    mini('Wholesale against retail prices', [hser(x, 'ff:ppi_yoy', 'Wholesale (producer) prices'), hser(x, 'ff:cpi_h_yoy', 'Consumer prices', {dash: 1})], {from: 2005, unit: '%'}, 'Producer prices move first and further: they are heavy in commodities and traded goods. A wide gap usually closes as firms pass costs on, so wholesale inflation leads consumer inflation by a few months.', srcOf(x, 'ff:ppi_yoy')) +
    mini('Unemployment', [annS(x, 'unemp', 'Unemployment rate')], {from: 1995, unit: '%', band: fc}, 'Share of the labour force without work. In many emerging markets informal work makes this a weaker guide than in developed markets.', WEO) +
    mini('Current account', [annS(x, 'ca', 'Current account (% of GDP)')], {from: 1995, unit: '% of GDP', band: fc, zero: 1}, 'A deficit has to be financed by capital inflows; persistent deficits above about 3% of GDP leave the currency exposed when global funding tightens.', WEO) +
    mini('Fiscal balance and primary balance', [annS(x, 'fisc', 'Overall balance'), annS(x, 'prim', 'Primary balance (before interest)', {dash: 1})], {from: 1995, unit: '% of GDP', band: fc, zero: 1}, 'The gap between the two lines is the interest bill. A primary surplus stabilises debt only if growth is high enough relative to the interest rate.', WEO) +
    mini('Government debt', [annS(x, 'debt', 'Gross debt'), annS(x, 'ndebt', 'Net debt', {dash: 1})], {from: 1995, unit: '% of GDP', band: fc}, 'General government debt as a share of GDP.', WEO) +
    mini('Saving and investment', [annS(x, 'sav', 'National saving'), annS(x, 'inv', 'Investment', {dash: 1})], {from: 1995, unit: '% of GDP', band: fc}, 'Saving minus investment equals the current account: a country that invests more than it saves borrows the difference from abroad.', WEO) + `</div>`;
  h += hbCard(x, 'Any economic series, with comparison across markets', {g: ['econ'], k: 'ann:gdp'});
  return h;
};

/* ======================= Markets: six sub-sections ======================= */
const MS = [['gb', 'Government bonds'], ['mm', 'Money markets'], ['fx', 'Foreign exchange'], ['der', 'Rates and FX derivatives'], ['eq', 'Equities'], ['cso', 'Corporate bonds and securitisation'], ['out', 'Outbound investment'], ['access', 'Access and taxes summary']];
const OLD = B.XV.mkts;
B.mkSub = (x, s) => ({gb: mGB, mm: mMM, fx: mFX, der: mDER, eq: mEQ, cso: mCSO, out: mOUT, access: OLD}[s] || OLD)(x);
B.XV.mkts = x => {
  const q = decodeURIComponent(location.hash.slice(1)).split('/'); const s = MS.some(m => m[0] === q[3]) ? q[3] : 'gb';
  const nav = `<nav class="mk-subnav">${MS.map(m => `<a href="#countries/${x.C.slug}/mkts/${m[0]}" class="${m[0] === s ? 'on' : ''}">${esc(m[1])}</a>`).join('')}</nav>`;
  const f = {gb: mGB, mm: mMM, fx: mFX, der: mDER, eq: mEQ, cso: mCSO, out: mOUT, access: OLD}[s];
  return nav + (f ? f(x) : '');
};
function mGB(x) {
  const k = x.K.gb; if (!k) return B.gap(NA);
  let h = hero('Markets · Government bonds', x.D.name || x.C.name, k.headline) + noMkt(x, /bond|yield/i) + facts(k.facts);
  h += two(txt('How the market works', k.overview), has(k.holders) ? card('Who holds the bonds', mix(k.holders, 'holder') + B.list(k.holders.filter(z => z.trend), z => `<b>${esc(z.holder)}</b> ${esc(z.trend)}`), {tag: B.tag('pr'), how: 'Share of outstanding local-currency government debt by holder. Foreign holders are the swing buyers: their entry and exit drive the largest moves.'}) : '');
  h += card('The curves today', B.curvesPanel(x, 'cp-gb'), {tag: B.tag('obs'), how: 'Government bonds against onshore swaps, offshore non-deliverable swaps, FX-implied yields and the bond swapped into US dollars. Switch curves on and off with the buttons.'});
  h += two(has(k.conventions) ? card('Conventions', tbl(k.conventions, [['item', 'Item'], ['value', 'Convention']]), {tag: B.tag('pr')}) : '', txt('Issuance and the auction calendar', k.issuance));
  h += two(txt('Benchmarks', k.benchmarks), txt('Inflation-linked and other special bonds', k.linkers));
  h += txt('What drives the curve', k.curve_dynamics);
  const tp = k.term_premium || {};
  if (has(tp.drivers)) h += card('Term premium: what it is driven by now', tbl(tp.drivers, [['driver', 'Driver'], ['explain', 'How it works'], ['direction_now', 'Pushing it now']]) + (tp.current_read ? `<p class="bd-verdict"><b>Current read.</b> ${esc(tp.current_read)}</p>` : '') + (tp.how_to_estimate ? `<p class="small"><b>How to estimate it.</b> ${esc(tp.how_to_estimate)}</p>` : ''), {tag: B.tag('fw'), how: 'The term premium is the extra yield investors demand for holding a long bond rather than rolling short bills. It cannot be observed directly; it is the long yield minus the expected path of short rates.'});
  const y10 = B.fhs(x.C, 'Government Bond 10Y'), pol = B.fhs(x.C, 'Interest Rate');
  if (y10) h += card('10-year yield against the policy rate', B.ts([{n: '10-year yield', pts: y10}, pol ? {n: 'Policy rate', pts: pol, dash: 1} : null].filter(Boolean), {h: 240, from: 2005, unit: '%', marks: epMarks(k.selloff_episodes).filter(m => +m[1] >= 2005).slice(-12)}), {tag: B.tag('obs'), src: [{n: 'Trading Economics (via finance data feed)'}], how: 'The gap between the two lines is the slope from overnight to ten years: it widens when markets expect hikes or demand more term premium. Dotted lines mark the sell-offs below.'});
  h += B.mkEpisodes('Sell-offs', (k.selloff_episodes || []).map(e => Object.assign({c: ETC.gb}, e)));
  h += B.mkEpisodes('Large foreign inflows and outflows', (k.flow_episodes || []).map(e => Object.assign({c: ETC.fx}, e)));
  const pf = [hser(x, 'ff:bop_pf_debt_in', 'Foreign portfolio inflows into debt (US$ bn a quarter)')].filter(Boolean);
  if (pf.length) h += card('Foreign flows into debt securities', B.ts(pf, {h: 210, from: 2005, zero: 1}), {tag: B.tag('obs'), src: srcOf(x, 'ff:bop_pf_debt_in'), how: 'Net purchases of local debt securities by non-residents in each quarter, from the IMF balance of payments. Negative bars are net selling.'});
  h += two(txt('Index inclusion', k.index_inclusion), txt('Repo and financing', k.repo));
  h += triple(k);
  h += watch(k.trader_watch);
  h += B.sovbsCard(x.C);
  h += hbCard(x, 'Government bond history, with comparison', {g: ['gb', 'rates'], k: 'te:Government Bond 10Y', marks: epMarks(k.selloff_episodes)});
  h += worked(k.worked) + card('Sources', B.src(S(k.sources)), {});
  return h;
}
function mFX(x) {
  const k = x.K.fx; if (!k) return B.gap(NA); const st = k.structure || {}, oo = k.onshore_offshore || {}, iv = k.intervention || {};
  let h = hero('Markets · Foreign exchange', x.D.name || x.C.name, k.headline, [['Regime', k.regime]]) + facts(k.facts);
  h += txt('How the market works', k.overview);
  h += card('Market structure', `<div class="bd-facts">${[['Onshore market', st.onshore], ['Offshore market', st.offshore], ['Non-deliverable forwards', st.ndf], ['Who trades', st.participants], ['Turnover', st.turnover]].filter(r => r[1]).map(r => `<div><span>${r[0]}</span><div class="mk-prose">${B.prose(r[1])}</div></div>`).join('')}</div>`, {tag: B.tag('pr')});
  const bis = [hser(x, 'ff:bis_fx_ccy', 'Global turnover in the currency'), hser(x, 'ff:bis_fx_rep', 'Turnover traded in the country', {dash: 1}), hser(x, 'ff:bis_ndf_ccy', 'Non-deliverable forwards')].filter(Boolean);
  const fxk = ['ff:bis_fx_spot', 'ff:cbn_fx_spot', 'fx'].find(k => x.HH[k] && x.HH[k].pts), fxs = fxk ? [hser(x, fxk, fxk === 'fx' ? 'Exchange rate' : 'Exchange rate (official)')] : [];
  h += two(card('Exchange rate since 2000', fxs.length ? B.ts(fxs, {h: 230, from: 2000, unit: ((x.HH[fxk] || {}).u || 'local currency per US$').replace('local per USD', 'local currency per US$'), marks: epMarks(k.flow_episodes).filter(m => +m[1] >= 2000).slice(-10)}) : B.gap('No exchange-rate history.'), {tag: B.tag('obs'), src: srcOf(x, fxk || 'fx'), how: (fxk && fxk !== 'fx' ? 'Official daily rate, local currency per US dollar, so a rising line is a weaker local currency; the market-price series stays in the comparison chart below. ' : '') + 'Market convention: local currency per US dollar for most currencies, so a rising line is a weaker local currency. Dotted lines mark the flow episodes below.'}),
    card('Turnover, BIS Triennial Survey (US$ billion a day)', bis.length ? B.ts(bis, {h: 230, from: 1995}) : B.gap('No BIS turnover for this currency.'), {tag: B.tag('obs'), src: [{n: 'BIS Triennial Central Bank Survey', u: 'https://data.bis.org/topics/DER'}], how: 'Daily average turnover in April of each survey year. Turnover traded offshore well above onshore turnover is a sign of a large offshore or non-deliverable market.'}));
  if (oo.explain || has(oo.drivers)) {
    const cn = [hser(x, 'cnh_cny', 'USD/CNH minus USD/CNY (pips)')].filter(Boolean), ar = [hser(x, 'gap_GGAL', 'Gap of implied CCL rate to official (%) via GGAL'), hser(x, 'gap_YPF', 'via YPF', {dash: 1})].filter(Boolean);
    h += card('Onshore against offshore', P(oo.explain) + tbl(oo.drivers, [['driver', 'Driver'], ['explain', 'How it moves the gap']]) + (cn.length ? B.ts(cn, {h: 220, from: 2012}) : '') + (ar.length ? B.ts(ar, {h: 220, from: 2012, unit: '%'}) : ''), {tag: cn.length || ar.length ? B.tag('der') : B.tag('pr'), src: cn.length ? srcOf(x, 'cnh_cny') : (ar.length ? srcOf(x, 'gap_GGAL') : null), how: 'Where an offshore price exists, the gap to the onshore price measures how binding capital controls are. It widens when offshore holders want out faster than the onshore market will let them.'});
    if (x.C.slug === 'china' || x.C.slug === 'hong-kong') h += card('The offshore yuan money market', `<p>CNH deposits, funding rates, squeezes and the policy toolkit are covered in depth on the <a href="#countries/${x.C.slug}/mkts/mm">Money markets</a> page.</p>`, {tag: B.tag('pr')});
    h += B.mkEpisodes('Onshore–offshore dislocations', (oo.episodes || []).map(e => Object.assign({c: ETC.fx}, e)));
  }
  h += B.mkEpisodes('Large inflows and outflows and what they did to the currency', (k.flow_episodes || []).map(e => Object.assign({c: ETC.fx}, e)));
  const bop = [hser(x, 'ff:bop_pf_in', 'Portfolio inflows'), hser(x, 'ff:bop_fdi_in', 'Direct investment', {dash: 1}), hser(x, 'ff:bop_oi_in', 'Loans and deposits')].filter(Boolean);
  if (bop.length) h += card('Capital inflows by type (US$ billion a quarter)', B.ts(bop, {h: 230, from: 2005, zero: 1}), {tag: B.tag('obs'), src: srcOf(x, 'ff:bop_pf_in'), how: 'Net incurrence of liabilities to non-residents each quarter. Portfolio and banking flows are the fast money; direct investment is slower and stickier.'});
  if (iv.how || has(iv.episodes)) { h += txt('Central bank intervention', iv.how); h += B.mkEpisodes('Intervention episodes', (iv.episodes || []).map(e => Object.assign({c: ETC.liq}, e))); }
  const se = x.C.season; h += two(se && se.mon ? card('Seasonality: average monthly move ' + (se.y0 || '') + '–' + (se.y1 || ''), B.season(se.mon), {tag: B.tag('der'), how: 'Average change in the exchange rate in each calendar month over the years shown; the hit rate is how often the move had the same sign. Positive bars are local-currency weakness for pairs quoted as local per US dollar.'}) : '',
    has(k.seasonality) ? card('What drives the seasonal pattern', tbl(k.seasonality, [['months', 'Months'], ['direction', 'Direction'], ['driver', 'Driver'], ['explain', 'Why']]), {tag: B.tag('pr')}) : '');
  if (has(k.drivers)) h += card('What moves the currency', tbl(k.drivers, [['driver', 'Driver'], ['explain', 'How it works'], ['sensitivity', 'Sensitivity']]), {tag: B.tag('pr')});
  h += triple(k);
  h += watch(k.trader_watch);
  h += hbCard(x, 'FX and flow history, with comparison', {g: ['fx'], k: 'fx', marks: epMarks(k.flow_episodes)});
  h += worked(k.worked) + card('Sources', B.src(S(k.sources)), {});
  return h;
}
function b3Cards(x) {
  if (x.C.slug !== 'brazil' || !x.HH['ff:b3_cupom_1y']) return '';
  const T = ['3m', '1y', '2y', '5y'];
  const cup = T.map((t, i) => hser(x, 'ff:b3_cupom_' + t, 'Cupom cambial ' + t, {dash: i > 1 ? 1 : 0})).filter(Boolean);
  const pre = T.map((t, i) => hser(x, 'ff:b3_di_pre_' + t, 'DI pre ' + t, {dash: i > 1 ? 1 : 0})).filter(Boolean);
  const ye = [hser(x, 'ff:b3d_cupom_1m', 'Cupom cambial 1 month, daily'), hser(x, 'ff:b3d_cupom_3m', 'Cupom cambial 3 months, daily', {dash: 1})].filter(Boolean);
  return two(card('Cupom cambial curve history (B3)', B.ts(cup, {h: 230, from: 2008, unit: '% a year'}), {tag: B.tag('obs'), src: [{n: 'B3 TaxaSwap files, month-end', u: 'https://www.b3.com.br/'}], how: 'The cupom cambial is the onshore US dollar interest rate implied by DI futures and dollar futures. It sits above offshore dollar rates when onshore dollars are scarce; the gap is the convertibility risk premium.'}),
    card('DI pre-fixed curve history (B3)', B.ts(pre, {h: 230, from: 2008, unit: '% a year'}), {tag: B.tag('obs'), src: [{n: 'B3 TaxaSwap files, month-end', u: 'https://www.b3.com.br/'}], how: 'Fixed-for-CDI swap rates by tenor. The gap between the 3-month and 5-year lines is the slope.'})) +
    (ye.length ? card('Year-end spike in the short cupom (daily, around each year-end)', B.ts(ye, {h: 230, unit: '% a year'}), {tag: B.tag('obs'), src: [{n: 'B3 TaxaSwap files, daily around year-ends', u: 'https://www.b3.com.br/'}], how: 'Each December the short cupom jumps as banks cut onshore dollar positions before the balance-sheet date and companies remit profits and dividends; it falls back in early January.'}) : '');
}
function mDER(x) {
  const k = x.K.der; if (!k) return B.gap(NA); const se = k.short_end || {}, oo = k.onshore_offshore || {}, fs = k.fx_swaps || {}, sc = k.swap_curve || {}, dn = k.d_vs_nd || {};
  let h = hero('Markets · Rates and FX derivatives', x.D.name || x.C.name, k.headline) + noMkt(x, /swap|NDS|IRS/i);
  h += txt('How the market fits together', k.overview);
  if (has(k.instruments)) h += card('Instruments', `<div class="mk-tw"><table class="bd-tbl mk-t"><thead><tr><th>Instrument</th><th>Type</th><th>Settlement</th><th>Liquidity</th><th>Underlying and venue</th><th>How it trades</th></tr></thead><tbody>${k.instruments.map(i => `<tr><td><b>${esc(i.name)}</b></td><td>${esc(i.kind || '')}</td><td>${B.dtsSettle(x, i)}</td><td>${B.chip(i.liquidity, i.liquidity === 'high' ? 'good' : i.liquidity === 'low' ? 'bad' : '')}</td><td>${esc(i.underlying || '')}<br><span class="small muted">${esc(i.venue || '')}</span></td><td>${B.fmlText(i.how_it_trades || '')}${i.convention ? `<br><span class="small"><b>Convention.</b> ${B.fmlText(i.convention)}</span>` : ''}</td></tr>`).join('')}</tbody></table></div>`, {tag: B.tag('pr'), how: 'Cash-settled contracts pay the gain or loss in the local currency and have no principal to deliver. Deliverable ones exchange the two currencies. Non-deliverable ones reference the local currency but pay the difference in US dollars, usually offshore. Each instrument has a term sheet below.'}) + B.dtsSection(x);
  if (dn.explain || has(dn.rows)) h += card('Deliverable against non-deliverable', P(dn.explain) + tbl(dn.rows, [['aspect', 'Aspect'], ['deliverable', 'Deliverable (onshore)'], ['non_deliverable', 'Non-deliverable (offshore)']]), {tag: B.tag('pr')});
  h += card('Curves on one chart', B.curvesPanel(x, 'cp-der'), {tag: B.tag('obs'), how: 'Compare the onshore swap curve with the non-deliverable swap curve and the yields implied by FX forwards. A gap between onshore and offshore curves is the price of convertibility and access.'});
  const ibA = [hs(x, 'm:Interbank Rate'), B.fhs(x.C, 'Interbank Rate')].filter(a => a && a.length).sort((a, b) => String(a[0][0]).localeCompare(String(b[0][0])))[0]; const poA = [(x.C.cb || {}).pol, B.fhs(x.C, 'Interest Rate')].filter(a => a && a.length).sort((a, b) => String(a[0][0]).localeCompare(String(b[0][0])))[0];
  const ib = [ibA ? {n: 'Interbank rate', pts: ibA} : null, poA ? {n: 'Policy rate', pts: poA, dash: 1} : null].filter(Boolean);
  h += two(txt('What sets the short end', se.what_sets_it), has(se.drivers) ? card('Short-end drivers', tbl(se.drivers, [['driver', 'Driver'], ['explain', 'How it works']]), {tag: B.tag('pr')}) : '');
  if (ib.length) h += card('Short-end rates and the spikes', B.ts(ib, {h: 250, from: 2000, unit: '%', marks: epMarks(se.spikes).filter(m => +m[1] >= 2000).slice(-14)}), {tag: B.tag('obs'), src: srcOf(x, 'm:Interbank Rate'), how: 'The interbank rate against the policy rate. Spikes above the policy rate are liquidity squeezes or defence of the currency; the dotted lines are the dated spikes listed below.'});
  h += B.mkEpisodes('When short-end rates spiked, and why', (se.spikes || []).map(e => Object.assign({c: ETC.der}, e)));
  if (oo.explain || has(oo.curves)) h += card('Onshore and offshore curves', P(oo.explain) + tbl(oo.curves, [['name', 'Curve'], ['what', 'What it is'], ['relation', 'How it relates to the others']]) + (oo.premium ? `<p class="bd-verdict"><b>Convertibility and access premium.</b> ${esc(oo.premium)}</p>` : ''), {tag: B.tag('pr')});
  h += B.mkEpisodes('Onshore–offshore dislocations', (oo.episodes || []).map(e => Object.assign({c: ETC.fx}, e)));
  h += B.mkPeaks('How far rates moved in each curve dislocation', k.curve_dislocations, 'Each bar is the peak level of the named yield or spread in the episode, with the level just before it in the table. Compare the same tenor across episodes first.');
  h += B.mkEpisodes('Dislocations along the curve: bonds, swaps and basis', (k.curve_dislocations || []).map(e => Object.assign({c: ETC.der}, e)));
  h += B.mkEpisodes('Positioning flows in rates derivatives', (k.flow_episodes || []).map(e => Object.assign({c: ETC.der}, e)), {how: 'Each dot is a dated episode in which hedging, carry or speculative positioning moved swap rates, forward premia or basis. Open an episode to see the chart of the market and the variables that drove it.'});
  h += b3Cards(x);
  h += card('FX swaps, forward points and the cross-currency basis', `<div class="bd-facts">${[['Forward points', fs.points], ['What makes the short end spike', fs.spike_drivers], ['Cross-currency basis', fs.ccs_basis]].filter(r => r[1]).map(r => `<div><span>${r[0]}</span><div class="mk-prose">${B.prose(r[1])}</div></div>`).join('')}</div>`, {tag: B.tag('pr'), how: 'Forward points equal the spot rate times the interest-rate differential over the period. When dollar funding is scarce onshore, the points move away from that parity and the basis widens.'});
  h += card('Swap curve and term premium', `${sc.benchmark ? `<p><b>Benchmark.</b> ${esc(sc.benchmark)}</p>` : ''}${sc.swap_spread ? `<p><b>Swap spread.</b> ${esc(sc.swap_spread)}</p>` : ''}${tbl(sc.term_premium_drivers, [['driver', 'Driver'], ['explain', 'How it works']])}`, {tag: B.tag('pr')});
  if (has(k.local_special)) h += card('Local specialities', cards3(k.local_special, 'name', [['explain', ''], ['example', 'Example:']]), {tag: B.tag('pr')});
  h += txt('Positioning', k.positioning);
  const ir = [hser(x, 'ff:bis_ir_rep', 'Interest-rate derivatives turnover traded in the country')].filter(Boolean);
  if (ir.length) h += card('Interest-rate derivatives turnover (BIS, US$ billion a day)', B.ts(ir, {h: 200, from: 1995}), {tag: B.tag('obs'), src: [{n: 'BIS Triennial Central Bank Survey', u: 'https://data.bis.org/topics/DER'}]});
  h += triple(k);
  h += watch(k.trader_watch);
  h += hbCard(x, 'Rates history, with comparison', {g: ['rates'], k: 'm:Interbank Rate', marks: epMarks(se.spikes)});
  { const MF = [['ff:fbil_mifor_6m', 'MIFOR 6M (LIBOR-based, to June 2023)'], ['ff:fbil_mmifor_6m', 'Modified MIFOR 6M (SOFR-based)']].filter(z => x.HH[z[0]] && (x.HH[z[0]].pts || []).length > 2);
    if (MF.length) { const L = (x.HH['ff:fbil_mmifor_6m'] || {}).pts || []; const lv = L.length ? L[L.length - 1] : null;
      h += card('MIFOR: the rupee–dollar swap benchmark, from LIBOR to SOFR', B.ts(MF.map((z, i) => ({n: z[1], pts: x.HH[z[0]].pts, w: i === 1 ? 2.4 : 1.8})), {h: 240, from: 2018, unit: '% a year'}) + `<p class="small">MIFOR is the rupee rate implied by borrowing dollars and swapping them into rupees: a dollar rate plus the USD/INR forward premium. It anchors onshore cross-currency and MIFOR swaps. When LIBOR ended, FBIL moved to Modified MIFOR, which uses Adjusted SOFR compounded in arrears plus FBIL’s forward-premia curve. ${lv ? `Latest 6-month Modified MIFOR: <b>${fmt(lv[1], 2)}%</b> (${esc(lv[0])}).` : ''}</p>`, {tag: B.tag('obs'), src: [{n: 'FBIL, MIFOR and Modified MIFOR month-end fixings', u: 'https://www.fbil.org.in/#/benchmark/modifiedmifor'}], how: 'Each line is a month-end fixing. The legacy line stops in June 2023, when LIBOR ended. A rise in MIFOR relative to rupee OIS means dollars cost more to swap in, which usually goes with tight dollar liquidity onshore or a wider forward premium.'}); } }
  { const KB = [['ff:smbs_basis_1y', 'Basis 1Y'], ['ff:smbs_basis_3y', 'Basis 3Y'], ['ff:smbs_basis_5y', 'Basis 5Y']].filter(z => x.HH[z[0]] && (x.HH[z[0]].pts || []).length > 2);
    if (KB.length) { const L = x.HH['ff:smbs_basis_1y'].pts, lv = L[L.length - 1], mn = L.reduce((a, z) => z[1] < a[1] ? z : a, L[0]);
      h += card('Korea: the won–dollar cross-currency basis since 2008', B.ts(KB.map((z, i) => ({n: z[1], pts: x.HH[z[0]].pts, w: i === 0 ? 2.4 : 1.6})), {h: 250, from: 2008, unit: 'bp'}) + `<p class="small">The basis here is the won cross-currency swap rate (won fixed against dollar floating) minus the won interest-rate swap rate (won fixed against 91-day CD) for the same tenor. Below zero, anyone swapping dollars into won earns less than the onshore won curve: dollars are scarce onshore and lenders of dollars are paid for them. The 1-year basis averaged <b>${fmt(mn[1], 0)} bp</b> in ${esc(mn[0].slice(0, 7))}; latest month <b>${fmt(lv[1], 0)} bp</b>. Worked number: a 1-year basis of −25 bp on a US$100 million swap is about US$250,000 a year in favour of the dollar lender.</p>`, {tag: B.tag('der'), src: [{n: 'Seoul Money Brokerage Services, CRS and IRS daily mids', u: 'http://www.smbs.biz/Eng/Exchange/CRS.jsp'}], how: 'Each line is a monthly average of the daily CRS mid minus the IRS mid at the same tenor, in basis points. The deeper below zero, the scarcer dollars are in Korea. Compare the 2008 and March 2020 troughs with today; the 1-year usually moves most because exporters’ and insurers’ hedging is concentrated at the short end.'}); } }
  { const DU = [['ff:du_cip_3m', '3M'], ['ff:du_cip_1y', '1Y'], ['ff:du_cip_5y', '5Y'], ['ff:du_cip_10y', '10Y']].filter(z => x.HH[z[0]] && (x.HH[z[0]].pts || []).length > 11);
    const DT = [['ff:dtcc_xb_3m', '3M'], ['ff:dtcc_xb_1y', '1Y'], ['ff:dtcc_xb_2y', '2Y'], ['ff:dtcc_xb_5y', '5Y'], ['ff:dtcc_xb_10y', '10Y']].filter(z => x.HH[z[0]] && (x.HH[z[0]].pts || []).length);
    const XG = {"united-states": "The United States is the base currency: every basis on this desk is quoted against the dollar, so there is no dollar–dollar basis to show.", "taiwan": "Taiwan’s onshore CCS prices sit in the Taipei Exchange trade repository (TRWDSS010), which did not respond to automated requests; the central bank publishes only monthly CCS turnover. A Bloomberg or LSEG terminal gives the USD/TWD CCS curve.", "argentina": "Argentina has no liquid cross-currency swap market reported to public tapes; dollar funding is priced through the official and parallel exchange rates instead. Bloomberg or LSEG carry NDF-implied yields.", "singapore": "Du, Im and Schreger do not cover the Singapore dollar; recent SGD basis comes from the DTCC tape only.", "czech-republic": "Neither Du, Im and Schreger nor the public DTCC tape carry enough koruna cross-currency trades. Bloomberg or LSEG give EUR/CZK and USD/CZK basis.", "romania": "No public source carries leu cross-currency basis. Bloomberg or LSEG give EUR/RON FX-implied yields.", "united-arab-emirates": "The dirham is pegged and no public source publishes AED cross-currency basis. Bloomberg or LSEG give AED forward-implied yields.", "saudi-arabia": "The riyal is pegged and no public source publishes SAR cross-currency basis. Bloomberg or LSEG give SAR forward-implied yields.", "egypt": "Egyptian pound cross-currency trades appear only sporadically on the DTCC tape. Bloomberg or LSEG give EGP NDF-implied yields.", "nigeria": "Naira cross-currency trades appear only sporadically on the DTCC tape. Bloomberg or LSEG give NGN NDF-implied yields.", "vietnam": "No public source carries dong cross-currency basis. Bloomberg or LSEG give VND NDF-implied yields."};
    const cur = ((x.HH[(DU[0] || DT[0] || [''])[0]] || {}).n || '').replace(/^.*\(([A-Z]{3}).*$/, '$1');
    if (DU.length) { const L = x.HH[DU.find(z => z[1] === '1Y') ? 'ff:du_cip_1y' : DU[0][0]].pts, lv = L[L.length - 1], mx = L.reduce((a, z) => Math.abs(z[1]) > Math.abs(a[1]) ? z : a, L[0]);
      h += card(`Cross-currency: government-bond CIP deviation since 2000 (${esc(cur)} v USD)`, B.ts(DU.map((z, i) => ({n: 'CIP deviation ' + z[1], pts: x.HH[z[0]].pts, w: z[1] === '1Y' ? 2.4 : 1.5})), {h: 250, from: 2000, unit: 'bp'}) + `<p class="small">Each line is the local government bond yield minus the yield on a US Treasury swapped into the local currency with FX forwards (short tenors) or cross-currency swaps (long tenors). Zero means covered interest parity holds. A positive gap means local bonds pay more than hedged Treasuries: a credit, liquidity or convertibility premium. A negative gap means investors pay up for local safe assets, or dollars are scarce in the swap leg. The largest 1-year monthly reading was <b>${fmt(mx[1], 0)} bp</b> in ${esc(mx[0].slice(0, 7))}; the latest, for ${esc(lv[0].slice(0, 7))}, is <b>${fmt(lv[1], 0)} bp</b>.${DU.map(z => x.HH[z[0]].dnote ? ' ' + z[1] + ': ' + esc(x.HH[z[0]].dnote) : '').join('')} Worked number: a +100 bp 1-year deviation on a US$50 million hedged holding is about US$500,000 a year more from the local bond than from the swapped Treasury.</p>`, {tag: B.tag('obs'), src: [{n: 'Du, Im and Schreger, government-bond CIP dataset v4 (monthly averages of daily values)', u: 'https://sites.google.com/site/wenxindu/data/govt-cip'}], how: 'Read the 1-year line first. Spikes mark funding or credit stress (2008, 2011–12, March 2020); a line that stays away from zero for years is a structural premium, not a dislocation. Compare short and long tenors: the short end reacts to dollar funding, the long end to sovereign credit. The dataset ends on 30 June 2025.'}); }
    if (DT.length) { const lt = DT.map(z => { const P = x.HH[z[0]].pts; return [z[1], P[P.length - 1][1], 0, null, P[P.length - 1][0]]; }); const la = lt.map(r => r[4]).sort().pop(); const nt = x.HH[DT[0][0]].note || '';
      h += card(`Cross-currency basis from reported swap trades, 2025–26 (${esc(cur)} v USD)`, B.ts(DT.map(z => ({n: 'Basis ' + z[1], pts: x.HH[z[0]].pts, w: z[1] === '1Y' || z[1] === '5Y' ? 2.2 : 1.4})), {h: 230, from: '2024-12-01', unit: 'bp'}) + B.hbar(lt.map(r => [r[0], r[1]]), {unit: 'bp', d: 1, lw: 110, rows: 'one bar per tenor, latest month-end with at least two trades (' + lt.map(r => r[0] + ' ' + r[4].slice(0, 7)).join(', ') + ')'}) + `<p class="small">${esc(nt)}. Each point fits a smooth curve through the spot-starting cross-currency swaps reported to the US public tape in the ten business days before the month end, after removing outliers. Below zero, the party paying the local currency floating leg accepts less than the local rate to get dollars: dollars are at a premium. The tape carries no direction flag, so treat single readings with care and the trend with more confidence. Latest data: ${esc(la)}. Worked number: a −20 bp 5-year basis on a US$100 million swap is about US$200,000 a year, or roughly US$0.9 million in present value over five years, paid for dollar funding.</p>`, {tag: B.tag('der'), src: [{n: 'DTCC public price dissemination, CFTC cumulative rates reports', u: 'https://pddata.dtcc.com/ppd/cftcdashboard'}], how: 'Lines show month-end readings by tenor; the bars give the latest reading at each tenor. Only tenors with at least two trades are shown and the curve is never extended past the longest traded tenor. Set this beside the CIP deviation chart: the two measure the same dollar premium from different instruments.'}); }
    if (!DU.length && !DT.length) h += card('Cross-currency basis and CIP deviation', B.gap(XG[x.C.slug] || 'No free source covers this currency’s cross-currency basis. Bloomberg or LSEG give the curve.'), {});
    else if (XG[x.C.slug] && !DU.length) h += `<div class="small">${B.gap(XG[x.C.slug])}</div>`; }
  if (x.HH['ff:cfets_ccs_1y']) { const L = ['1y', '3y', '5y'].map((t, i) => hser(x, 'ff:cfets_ccs_' + t, 'CCS rate ' + t.toUpperCase(), {w: i ? 1.4 : 2.4})).filter(Boolean), Bs = ['1y', '3y', '5y'].map((t, i) => hser(x, 'ff:cfets_ccsb_' + t, 'Basis ' + t.toUpperCase(), {w: i ? 1.4 : 2.4})).filter(Boolean);
    const lv = k => ((x.HH[k] || {}).pts || []).slice(-1)[0] || [null, null], c1 = lv('ff:cfets_ccs_1y'), c5 = lv('ff:cfets_ccs_5y'), b1 = lv('ff:cfets_ccsb_1y'), b5 = lv('ff:cfets_ccsb_5y');
    const cs = [{n: 'CFETS Cross Currency Swap Curves (chinamoney.com.cn), mean of bid and ask; outlying days removed', u: 'https://www.chinamoney.com.cn/english/bmkycvcsccschdt/'}];
    h += `<div class="bd-2">` + card('CNY cross-currency swap rate against USD SOFR, daily', B.ts(L, {h: 230, unit: '% a year'}), {tag: B.tag('obs'), src: cs, how: `The fixed CNY rate a bank pays (or receives) for swapping yuan into dollars and paying SOFR on the dollar leg. On ${esc(c1[0] || '')} the 1-year rate was <b>${fmt(c1[1], 2)}%</b> and the 5-year <b>${fmt(c5[1], 2)}%</b>. Compare with the onshore CNY repo swap curve: a CCS rate below the onshore swap rate means dollars are expensive to borrow against yuan. Worked number: swapping CNY 70 million into US$ 10 million for 1 year at ${fmt(c1[1], 2)}% costs about CNY ${fmt(70e6 * (c1[1] || 0) / 100 / 1e6, 2)} million in CNY interest, against SOFR received on the dollars. CFETS keeps about four months of history online.`}) +
      card('CNY basis: Shibor 3M against USD SOFR, daily', B.ts(Bs, {h: 230, unit: 'bp', zero: 1}), {tag: B.tag('obs'), src: cs, how: `Spread added to Shibor 3M in a floating-for-floating swap against SOFR. On ${esc(b1[0] || '')} it was <b>${fmt(b1[1], 0)} bp</b> at 1 year and <b>${fmt(b5[1], 0)} bp</b> at 5 years. A positive spread means the yuan leg pays above Shibor, which signals demand to borrow yuan against dollars (onshore dollar surplus); a negative spread signals dollar scarcity.`}) + `</div>`; }
  { const NT = [['3m', '3M'], ['6m', '6M'], ['12m', '1Y']].filter(z => x.HH['ff:dtcc_ndf_' + z[0]] && (x.HH['ff:dtcc_ndf_' + z[0]].pts || []).length >= 6);
    if (NT.length) { const k1 = 'ff:dtcc_ndf_' + NT[0][0], P = x.HH[k1].pts, lv = P[P.length - 1], cur = (x.HH[k1].n.match(/implied ([A-Z]{3})/) || [, ''])[1];
      const pol = ((x.HH['ff:dtcc_ndfpol'] || {}).pts || ((x.C.cb || {}).pol || [])).filter(z => z[0] >= '2024-12'), G = x.HH['ff:dtcc_ndfgap_' + NT[0][0]], gl = G && G.pts.length ? G.pts[G.pts.length - 1] : null;
      const lt = NT.map(z => { const Q = x.HH['ff:dtcc_ndf_' + z[0]].pts; return [z[1], Q[Q.length - 1][1]]; });
      h += card(`Offshore forwards: the ${esc(cur)} yield implied by FX forwards and NDFs, 2025–26`, B.ts(NT.map((z, i) => ({n: 'Implied ' + z[1], pts: x.HH['ff:dtcc_ndf_' + z[0]].pts, w: i ? 1.4 : 2.4})).concat(pol.length ? [{n: 'Onshore policy rate', pts: pol, dash: 1}] : []), {h: 240, from: '2024-12-01', unit: '% a year'}) + B.hbar(lt, {unit: '%', d: 2, lw: 110, rows: 'implied yield by tenor, ' + esc(lv[0])}) +
        (G ? B.ts([{n: 'Implied ' + NT[0][1] + ' minus policy rate', pts: G.pts, w: 2.2}], {h: 170, from: '2024-12-01', unit: 'bp', zero: 1}) : '') +
        `<p class="small">Covered interest parity run backwards: ${B.texHtml('r_{\\mathrm{loc}} \\approx r_{\\mathrm{USD}} + \\tfrac{1}{t}\\ln(F/S)')}. Each day the log of every reported ${esc(cur)} outright forward and NDF price is fitted against its tenor, so the slope gives the forward premium without needing a spot rate; adding the US policy rate (close to SOFR) gives the local yield that offshore dollar holders earn by swapping. Latest ${esc(NT[0][1])}: <b>${fmt(lv[1], 2)}%</b> (${esc(lv[0])})${gl ? `, <b>${fmt(gl[1], 0)} bp</b> ${gl[1] >= 0 ? 'above' : 'below'} the onshore policy rate` : ''}. Above the policy line: offshore currency trades at a discount (hedging demand, expected depreciation or capital controls). Below: offshore currency is in demand or onshore rates are expected to fall. Worked number: an implied 3M yield of 8.0% against a US rate of 3.9% means a 3-month forward about ${B.texHtml('4.1\\% \\times 0.25 \\approx 1.0\\%')} above spot.</p>`,
        {tag: B.tag('der'), src: [{n: 'DTCC public price dissemination, CFTC cumulative FX (outright forwards and NDFs), median of the last three trade dates in each month', u: 'https://pddata.dtcc.com/ppd/cftcdashboard'}, {n: 'BIS central bank policy rates, extended with later central-bank announcements', u: 'https://data.bis.org/topics/CBPOL'}], how: 'Solid lines: yields implied by offshore forwards at each tenor. Dotted line: the onshore policy rate. Lower panel: the 3-month gap in basis points; zero means the offshore market prices the same rate as the central bank sets.'}); } }
  h += B.lchCard(x.C);
  h += worked(k.worked) + card('Sources', B.src(S(k.sources)), {});
  return h;
}
/* ---------- Equities: computed performance helpers ---------- */
const tY = d => +String(d).slice(0, 4) + ((+String(d).slice(5, 7) || 6) - 1) / 12 + ((+String(d).slice(8, 10) || 15) - 1) / 365;
const clean = p => (p || []).filter(q => q && q[1] != null && !isNaN(+q[1])).map(q => [String(q[0]), +q[1]]);
const yearRet = p => { p = clean(p); const last = {}; p.forEach(q => { last[q[0].slice(0, 4)] = q; }); const ys = Object.keys(last).sort(); const r = []; for (let i = 1; i < ys.length; i++) r.push([ys[i], (last[ys[i]][1] / last[ys[i - 1]][1] - 1) * 100]); return r; };
const ddown = p => { p = clean(p); let mx = -Infinity; return p.map(q => { mx = Math.max(mx, q[1]); return [q[0], (q[1] / mx - 1) * 100]; }); };
const rvol = (p, n) => { p = clean(p); const r = []; for (let i = 1; i < p.length; i++) r.push([p[i][0], Math.log(p[i][1] / p[i - 1][1]), tY(p[i][0]) - tY(p[i - 1][0])]); const o = []; for (let i = n - 1; i < r.length; i++) { const w = r.slice(i - n + 1, i + 1), dt = w.reduce((a, b) => a + b[2], 0) / n; if (dt <= 0 || dt > 0.2) continue; const m = w.reduce((a, b) => a + b[1], 0) / n, v = w.reduce((a, b) => a + (b[1] - m) ** 2, 0) / (n - 1); o.push([r[i][0], Math.sqrt(v / dt) * 100]); } return o; };
const annR = (p, yrs) => { p = clean(p); if (p.length < 2) return null; const e = p[p.length - 1], t1 = tY(e[0]) - yrs; let b = null; for (const q of p) { if (tY(q[0]) <= t1 + 0.05) b = q; } if (!b || tY(b[0]) < t1 - 0.25) return null; return (Math.pow(e[1] / b[1], 1 / yrs) - 1) * 100; };
const maxDD = p => { const d = ddown(p); return d.length ? Math.min(...d.map(q => q[1])) : null; };
/* grouped column chart: rows=[[label, v1, v2]], names=[n1, n2] */
B.cols = (rows, names, o) => {
  o = o || {}; rows = rows.filter(r => r.slice(1).some(v => v != null)); if (!rows.length) return B.gap('No data.');
  const W = 640, H = o.h || 230, L = 40, R = 630, T = 12, Bt = H - 40, k = names.length;
  const vs = rows.flatMap(r => r.slice(1)).filter(v => v != null); let lo = Math.min(0, ...vs), hi = Math.max(0, ...vs); const pad = (hi - lo) * .06; lo -= lo < 0 ? pad : 0; hi += pad;
  const st = (() => { const raw = (hi - lo) / 5, m = Math.pow(10, Math.floor(Math.log10(raw))), n = raw / m; return (n < 1.5 ? 1 : n < 3 ? 2 : n < 7 ? 5 : 10) * m; })();
  const Y = v => Bt - (v - lo) / (hi - lo) * (Bt - T), bw = (R - L) / rows.length, cw = Math.max(2, bw * .78 / k), C = ['var(--navy)', 'var(--gold)', 'var(--teal)'];
  let g = ''; for (let t = Math.ceil(lo / st) * st; t <= hi; t += st) g += `<line x1="${L}" x2="${R}" y1="${Y(t)}" y2="${Y(t)}" class="bd-grid${Math.abs(t) < 1e-9 ? ' z' : ''}"/><text x="${L - 5}" y="${Y(t) + 3.5}" text-anchor="end" class="bd-ax">${fmt(t, st < 1 ? 1 : 0)}</text>`;
  const every = Math.ceil(rows.length / 14);
  rows.forEach((r, i) => { const x0 = L + i * bw + bw * .11; r.slice(1).forEach((v, j) => { if (v == null) return; const a = Y(Math.max(0, v)), b = Y(Math.min(0, v)); g += `<rect x="${x0 + j * cw}" y="${a}" width="${cw - 1}" height="${Math.max(1, b - a)}" style="fill:${C[j]};opacity:${v < 0 ? .55 : .9}"><title>${esc(r[0])} ${esc(names[j])}: ${fmt(v, 1)}${o.unit || ''}</title></rect>`; }); if (i % every === 0 || i === rows.length - 1) g += `<text x="${L + i * bw + bw / 2}" y="${Bt + 14}" text-anchor="middle" class="bd-ax">${esc(r[0])}</text>`; });
  const lg = names.map((n, j) => `<rect x="${L + j * 200}" y="${H - 14}" width="10" height="10" style="fill:${C[j]}"/><text x="${L + j * 200 + 14}" y="${H - 5}" class="bd-ax">${esc(n)}</text>`).join('');
  return `<div class="bd-chart">${(o && o.noaxcap) ? '' : `<div class="bd-axcap"><span><b>Vertical axis:</b> ${esc(o.unit ? B.unitTidy(o.unit) : 'value as published by the source (the feed gives no unit)')}</span><span><b>Horizontal axis:</b> ${esc(o.xcap || 'category named under each group of columns')}</span></div>`}<svg viewBox="0 0 ${W} ${H}" class="bd-svg" role="img" aria-label="${esc(o.label || 'Column chart')}">${g}${lg}</svg></div>`;
};
const pct = v => v == null ? '–' : (v > 0 ? '+' : '') + fmt(v, 1) + '%';
const chips = a => `<div class="mk-nums">${a.filter(c => c[1] != null && c[1] !== '').map(c => `<div><b>${esc(String(c[1]))}</b><span>${esc(c[0])}</span>${c[2] ? `<small>${esc(c[2])}</small>` : ''}</div>`).join('')}</div>`;

function mEQ(x) {
  const k = x.K.eq; if (!k) return B.gap(NA); const st = k.structure || {}, v = k.valuation || {}, bs = k.basis || {}, fl = k.flows || {}, X = x.K.eqx || {}, sz = X.size || {}, cl = X.classification || {}, C = x.C || {}, wb = C.wb || {}, old = (C.sup || {}).eq || {};
  let h = hero('Markets · Equities', x.D.name || x.C.name, k.headline) + facts(k.facts);
  /* valuation strip only for figures the tiles above do not already show */
  const shown = (k.facts || []).map(f => String(f.label)).join(' ');
  const vrow = [[v.pe, 'Price to earnings, trailing', /trailing|price.to.earn|P\/E/i], [v.fwd_pe, 'Price to earnings, forward', /forward/i], [v.pb, 'Price to book', /book|P\/B/i], [v.div_yield, 'Dividend yield, %', /dividend/i]].filter(r => r[0] != null && !r[2].test(shown));
  if (vrow.length) h += `<div class="kpis">${vrow.map(r => B.kpi(fmt(r[0], 1), r[1], esc([v.as_of, v.src].filter(Boolean).join(' · ')))).join('')}</div>`;
  /* the market in numbers */
  const mcapG = clean(wb.mcap).slice(-1)[0], lst = clean(wb.listed).slice(-1)[0];
  const nums = [['Market value, US$ bn', sz.mcap_usd_bn != null ? fmt(sz.mcap_usd_bn, 0) : null, sz.mcap_as_of], ['Market value, % of GDP', mcapG ? fmt(mcapG[1], 0) + '%' : null, mcapG ? 'World Bank, ' + mcapG[0] : ''], ['Listed companies', sz.listed != null ? fmt(sz.listed, 0) : lst ? fmt(lst[1], 0) : null, sz.listed != null ? sz.mcap_as_of : lst ? 'World Bank, ' + lst[0] : ''], ['Daily turnover, US$ bn', sz.adtv_usd_bn != null ? fmt(sz.adtv_usd_bn, 1) : null, sz.adtv_text], ['Top ten stocks, % of index', X.top10_weight_pct != null ? fmt(X.top10_weight_pct, 0) + '%' : null, ''], ['Weight in MSCI EM', cl.em_weight_pct != null ? fmt(cl.em_weight_pct, 1) + '%' : null, cl.weight_text]];
  if (nums.some(n => n[1] != null) || cl.msci) h += card('The market in numbers', chips(nums) + (cl.msci ? `<p class="bd-verdict"><b>Index classification.</b> ${esc(cl.msci)}${cl.inclusion_history ? ' ' + esc(cl.inclusion_history) : ''}</p>` : ''), {tag: B.tag('obs'), src: sz.src ? [{n: sz.src}] : null, how: 'Size and liquidity decide who can own the market. A market worth under 50% of GDP, or trading under US$1 bn a day, is hard for large global funds to hold in size; a high top-ten weight means the index moves with a handful of companies.'});
  /* performance */
  const pL = (x.HH.eq || {}).pts, pU = (x.HH.eq_usd || {}).pts;
  const eq = [hser(x, 'eq', 'Index, local currency'), hser(x, 'eq_usd', 'Index in US dollars', {axis: 'r', dash: 1})].filter(Boolean);
  const yr = (() => { const a = Object.fromEntries(yearRet(pL)), b = Object.fromEntries(yearRet(pU)); const last = clean(pL).slice(-1)[0]; return Object.keys(a).sort().slice(-15).map(y => [y + (last && last[0].slice(0, 4) === y && last[0].slice(5, 7) !== '12' ? ' YTD' : ''), a[y], b[y] == null ? null : b[y]]); })();
  if (x.C.slug === 'united-states') h += '<div data-sect="us"></div>';
  h += two(card('The index, local and US dollar', eq.length ? B.ts(eq, {h: 250, from: 2000, marks: epMarks(fl.episodes).filter(m => +m[1] >= 2000).slice(-10)}) : B.gap('No index history.'), {tag: B.tag('obs'), src: srcOf(x, 'eq', 'eq_usd'), how: 'The solid line is the main index in local currency; the dotted line on the right axis is the same index converted into US dollars, which is what a foreign investor earns before hedging.'}),
    card('Return each calendar year', yr.length ? B.cols(yr, ['Local currency', 'US dollars'], {unit: '%', label: 'Calendar-year returns'}) : B.gap('No index history.'), {tag: B.tag('der'), src: srcOf(x, 'eq', 'eq_usd'), how: 'Price return from the last reading of one year to the last of the next, before dividends. The gap between the navy and gold bars is the currency: gold below navy means the currency fell against the dollar that year.'}));
  const dd = [pL && {n: 'Local currency', pts: ddown(pL)}, pU && {n: 'US dollars', pts: ddown(pU), dash: 1}].filter(Boolean), vo = [pL && {n: 'Local currency', pts: rvol(pL, 12)}, pU && {n: 'US dollars', pts: rvol(pU, 12), dash: 1}].filter(Boolean);
  if (dd.length) h += two(card('How far below its peak', B.ts(dd, {h: 210, from: 2000, unit: '%'}), {tag: B.tag('der'), src: srcOf(x, 'eq', 'eq_usd'), how: 'Distance from the highest level reached so far. A reading of −30% means the index must rise 43% to get back to its peak. Deep dollar drawdowns with shallow local ones point to a currency crisis rather than an equity one.'}),
    card('Volatility, rolling 12 months', B.ts(vo, {h: 210, from: 2000, unit: '%'}), {tag: B.tag('der'), src: srcOf(x, 'eq', 'eq_usd'), how: 'Annualised standard deviation of monthly returns over the past year. Developed markets usually sit at 12–18%; readings above 30% mark stress.'}));
  if (pL) { const rows = [['Local currency', pL], ['US dollars', pU]].filter(r => r[1]).map(r => ({s: r[0], y1: pct(annR(r[1], 1)), y3: pct(annR(r[1], 3)), y5: pct(annR(r[1], 5)), y10: pct(annR(r[1], 10)), dd: pct(maxDD(r[1])), vol: (() => { const z = rvol(r[1], 12).slice(-1)[0]; return z ? fmt(z[1], 1) + '%' : '–'; })()}));
    h += card('Returns at a glance', tbl(rows, [['s', 'Measured in'], ['y1', '1 year'], ['y3', '3 years, a year'], ['y5', '5 years, a year'], ['y10', '10 years, a year'], ['dd', 'Worst fall from a peak'], ['vol', 'Volatility now']]), {tag: B.tag('der'), src: srcOf(x, 'eq', 'eq_usd'), how: 'Price returns, annualised for periods longer than a year, from the month-end index series. Dividends would add roughly the dividend yield each year.'}); }
  if (!B.PRINT && B.VAL_ON) h += `<div class="mk-val" data-val="${esc(x.C.slug)}"></div>`;
  if (!B.PRINT) h += `<div class="mk-val" data-vinf="${esc(x.C.slug)}"></div>`;
  /* size and liquidity history */
  const szs = [{n: 'Market value, % of GDP', pts: wb.mcap}].filter(s => s.pts && s.pts.length), liq = [hser(x, 'wb:turn', 'Turnover ratio, % of market value a year'), hser(x, 'wb:trad', 'Value traded, % of GDP')].filter(Boolean);
  if (szs.length || liq.length) h += two(szs.length ? card('Market size', B.ts(szs, {h: 200, from: 1995}) + (wb.listed && wb.listed.length ? B.ts([{n: 'Listed domestic companies', pts: wb.listed}], {h: 150, from: 1995, unit: 'number of companies'}) : ''), {tag: B.tag('obs'), src: [{n: 'World Bank, World Development Indicators'}], how: 'Market value of listed companies relative to the economy, and the number of listed companies. Below 50% of GDP usually means much of the economy is privately or state owned.'}) : '',
    liq.length ? card('Trading activity', B.ts(liq, {h: 200, from: 2000}), {tag: B.tag('obs'), src: srcOf(x, 'wb:turn', 'wb:trad'), how: 'Turnover ratio is the value traded in a year divided by market value: 100% means the whole market changes hands once a year. Falling turnover makes it harder to enter and exit in size.'}) : '');
  /* who is in the index and who owns it */
  const lg = (X.largest || []).length ? X.largest : (old.largest || []);
  if (lg.length) { const wl = lg.filter(c => c.weight_pct != null);
    h += card('The largest companies', (wl.length >= 3 ? B.hbar(wl.map(c => [c.name, c.weight_pct]), {unit: '%', d: 1, lw: 230}) : '') + tbl(lg, [['name', 'Company'], ['sector', 'Sector'], ['weight_pct', 'Index weight, %'], ['mcap_usd_bn', 'Market value, US$ bn'], ['what', 'What it does']]), {tag: B.tag('obs'), src: S(X.sources).slice(0, 3), how: 'Approximate weights in the main benchmark. If the top three names add up to more than a quarter of the index, a view on the country is largely a view on those companies.'}); }
  const own = (X.ownership || []).filter(o => o.share_pct != null);
  h += two(has(k.sectors) ? card('Sector weights in the main index', mix(k.sectors.map(s => ({item: s.sector, share_pct: s.weight_pct})), 'item'), {tag: B.tag('pr'), how: 'Share of index market value by sector. A market dominated by two or three sectors trades as a sector bet as much as a country bet.'}) : ((old.sectors || []).some(s => s.weight != null) ? card('Sector weights', B.hbar(old.sectors.filter(s => s.weight != null).map(s => [s.sector, s.weight]), {unit: '%', lw: 190}), {tag: B.tag('obs'), src: old.src}) : ''),
    own.length ? card('Who owns the market', mix(own.map(o => ({item: o.holder, share_pct: o.share_pct})), 'item') + `<p class="small">${esc(own.map(o => o.as_of).filter(Boolean)[0] || '')}</p>`, {tag: B.tag('obs'), how: 'Share of market value held by each investor group. A high foreign share makes the market sensitive to global fund flows; a high promoter or state share means a small free float.'}) : '');
  h += B.eqsecCard(x.C);
  if (has(k.indices)) h += card('Indices', tbl(k.indices, [['name', 'Index'], ['what', 'What it measures'], ['constituents', 'Constituents']]), {tag: B.tag('pr')});
  h += txt('How the market works', k.overview);
  if (has(X.themes)) h += card('What is driving the market now', `<div class="bd-grid3">${X.themes.map(t => `<div class="bd-mini"><b>${esc(t.theme)}</b><div class="mk-prose">${B.prose(t.explain)}</div></div>`).join('')}</div>`, {tag: B.tag('obs')});
  if (has(k.history)) h += card('A short history of the market', `<div class="bd-tl">${k.history.map(e => `<div><span>${esc(e.period || '')}</span><b>${esc(e.title || '')}</b>${e.index_move ? `<em class="mk-pk mk-pkl">${esc(e.index_move)}</em>` : ''}<p class="small">${esc(e.story || '')}</p></div>`).join('')}</div>`, {tag: B.tag('pr')});
  h += card('Market structure', `<div class="bd-facts">${[['Listings', st.listing], ['Free float', st.free_float], ['Foreign ownership', st.foreign_ownership], ['Retail share', st.retail_share], ['Turnover', st.turnover]].filter(r => r[1]).map(r => `<div><span>${r[0]}</span><div class="mk-prose">${B.prose(r[1])}</div></div>`).join('')}</div>`, {tag: B.tag('pr')});
  h += txt('The sector story', k.sector_story);
  if (has(k.sector_perf)) h += card('Sector performance', tbl(k.sector_perf, [['sector', 'Sector'], ['period', 'Period'], ['perf', 'Performance'], ['why', 'Why']]), {tag: B.tag('pr')});
  if (!B.PRINT) h += `<div class="mk-x" data-eqx="${esc(x.C.slug)}"></div>`;
  if (v.history || v.vs_peers) h += two(txt('Valuation history', v.history), txt('Valuation against peers', v.vs_peers));
  if (has(k.drivers)) h += card('What moves the market', tbl(k.drivers, [['driver', 'Driver'], ['explain', 'How it works']]), {tag: B.tag('pr')});
  if ((old.dynamics || []).length && !has(X.themes)) h += card('Equity market dynamics', `<div class="bd-grid3">${old.dynamics.map(d => `<div class="bd-mini"><b>${esc(d.t)}</b><div class="mk-prose">${B.prose(d.plain)}</div></div>`).join('')}</div>`, {src: old.src});
  h += txt('Foreign flows', fl.explain);
  const pf = [hser(x, 'ff:bop_pf_eq_in', 'Foreign portfolio inflows into equities (US$ bn a quarter)')].filter(Boolean), etf = hser(x, 'etf', 'US-listed country fund (US$)');
  if (pf.length || etf) h += two(pf.length ? card('Foreign flows into equities', B.ts(pf, {h: 200, from: 2005, zero: 1}), {tag: B.tag('obs'), src: srcOf(x, 'ff:bop_pf_eq_in'), how: 'Net purchases of local shares by non-residents each quarter, from the balance of payments. Bars below zero are net selling.'}) : '', etf ? card('The country as foreigners trade it', B.ts([etf], {h: 200, from: 2010}), {tag: B.tag('obs'), src: srcOf(x, 'etf'), how: 'Price of the main US-listed fund that tracks the country, in US dollars. It trades while the local market is shut, so it often shows the next day\u2019s opening move first.'}) : '');
  h += B.mkEpisodes('Flow episodes', (fl.episodes || []).map(e => Object.assign({c: ETC.eq}, e)));
  if (has(X.calendar)) h += card('The market calendar', tbl(X.calendar, [['when', 'When'], ['what', 'What'], ['why', 'Why it matters']]), {tag: B.tag('obs')});
  if (has(k.derivatives)) h += card('Exchange-traded equity derivatives', tbl(k.derivatives, [['product', 'Product'], ['venue', 'Venue'], ['liquidity', 'Liquidity'], ['notes', 'Notes']]), {tag: B.tag('pr')});
  h += basisWorked(x, v);
  if (bs.explain || has(bs.drivers)) h += card('Cash–futures basis', P(bs.explain) + tbl(bs.drivers, [['driver', 'Driver'], ['explain', 'How it moves the basis']]) + (bs.typical ? `<p class="bd-verdict"><b>Typical level.</b> ${esc(bs.typical)}</p>` : ''), {tag: B.tag('pr'), how: 'Fair futures price = spot × (1 + financing rate − dividend yield) over the period. The basis is the gap between the traded future and that fair value; it is driven by funding costs, dividend expectations, short-selling limits and foreign demand for futures.'});
  h += B.mkEpisodes('Basis episodes', (bs.episodes || []).map(e => Object.assign({c: ETC.eq}, e)));
  if (has(k.arbitrage)) h += card('Arbitrage: index against single stocks, DR against local, FX through equities', tbl(k.arbitrage, [['type', 'Trade'], ['explain', 'What it is'], ['how_traded', 'How it is traded'], ['constraints', 'Constraints']]), {tag: B.tag('pr')});
  const drs = Object.keys(x.HH).filter(z => /^dr_/.test(z));
  if (has(k.dr_list) || drs.length) h += card('Depositary receipts', tbl(k.dr_list, [['local', 'Local share'], ['dr', 'Receipt'], ['ratio', 'Ratio'], ['note', 'Note']]) + (drs.length ? B.ts(drs.map(z => hser(x, z, x.HH[z].n)), {h: 220, from: 2015, unit: '%', zero: 1}) : ''), {tag: drs.length ? B.tag('der') : B.tag('pr'), src: drs.length ? srcOf(x, drs[0]) : null, how: 'The premium is the DR price divided by the local share price times the ratio and the exchange rate, minus one. A persistent premium means foreigners cannot easily buy the local share; a discount opens when they want to sell faster than the local market can absorb.'});
  h += triple(k);
  h += watch(k.trader_watch);
  h += hbCard(x, 'Equity history, with comparison', {g: ['eq'], k: 'eq_usd', marks: epMarks(fl.episodes)});
  h += worked(k.worked) + card('Sources', B.src(S([...(k.sources || []), ...(X.sources || [])])), {});
  return h;
}
/* worked fair value of a three-month index future from today's spot, policy rate and dividend yield */
function basisWorked(x, v) {
  const s = clean((x.HH.eq || {}).pts).slice(-1)[0], pr = clean((x.HH['cb:pol'] || {}).pts || (x.C.cb || {}).pol).slice(-1)[0], dy = v.div_yield;
  if (!s || !pr || dy == null) return '';
  const S0 = s[1], r = pr[1] / 100, d = dy / 100, t = 0.25, F = S0 * (1 + (r - d) * t), b = F - S0;
  const box = (l, val, sub) => `<div class="mk-wbox"><span>${esc(l)}</span><b>${val}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</div>`;
  return card('Worked example: fair value of the three-month future', `<div class="mk-wflow">${box('Spot index', fmt(S0, 0), s[0])}<i>×</i>${box('1 + (rate − dividend yield) × time', '1 + (' + fmt(pr[1], 2) + '% − ' + fmt(dy, 1) + '%) × 0.25', 'policy rate ' + pr[0])}<i>=</i>${box('Fair future', fmt(F, 0), (b >= 0 ? '+' : '') + fmt(b, 0) + ' points over spot')}</div><p class="small">If the traded future sits above ${fmt(F, 0)} by more than costs, an arbitrageur sells the future and buys the basket; if below, the reverse, which needs stock borrowing. Real desks use their own funding rate, not the policy rate, and the dividends actually expected before expiry.</p>`, {tag: B.tag('der'), how: 'This applies the cash-and-carry formula to today\u2019s readings. Holding the basket costs financing but earns dividends; the future must cost the same in total, so it sits above spot when rates exceed the dividend yield.'});
}

function mCSO(x) {
  const k = x.K.cso; if (!k) return B.gap(NA); const c = k.corp_bonds || {}, s = k.securitisation || {};
  let h = hero('Markets · Corporate bonds and securitisation', x.D.name || x.C.name, c.overview ? (c.size_text || '') : '', [['Corporate bond market', c.is_large ? 'Large' : 'Small'], ['Securitisation market', s.is_large ? 'Large' : 'Small']]);
  h += `<h3 class="bd-h">Corporate bonds</h3>`;
  if (!c.is_large) h += `<p class="mk-nomkt small">The local corporate bond market is small relative to bank lending; the section below explains what exists.</p>`;
  h += two(txt('How the market works', c.overview), card('Size, issuers and investors', `<div class="bd-facts">${[['Size', c.size_text], ['Issuers', c.issuers], ['Investors', c.investors], ['Spreads', c.spreads], ['Ratings', c.ratings]].filter(r => r[1]).map(r => `<div><span>${r[0]}</span><div class="mk-prose">${B.prose(r[1])}</div></div>`).join('')}</div>`, {tag: B.tag('pr')}));
  h += txt('Dynamics', c.dynamics);
  h += B.mkEpisodes('Credit episodes', (c.episodes || []).map(e => Object.assign({c: ETC.cso}, e)));
  h += triple(c, 'Corporate bonds: ');
  h += `<h3 class="bd-h">Securitisation</h3>`;
  if (!s.is_large) h += `<p class="mk-nomkt small">Securitisation is small or nascent in this market.</p>`;
  h += txt('Overview', s.overview);
  if (has(s.products)) h += card('Products', tbl(s.products, [['product', 'Product'], ['explain', 'What it is'], ['size_text', 'Size']]), {tag: B.tag('pr')});
  h += two(txt('History', s.history), txt('Dynamics', s.dynamics));
  if (has(s.regulation)) h += card('Securitisation: regulation', tbl(s.regulation, REGC), {tag: B.tag('pr')});
  const cr = [hser(x, 'wb:dcps', 'Credit to private sector (% of GDP)'), hser(x, 'm:Private Sector Credit', 'Private sector credit (local)', {axis: 'r', dash: 1})].filter(Boolean);
  if (cr.length) h += card('Credit depth', B.ts(cr, {h: 210, from: 1995}), {tag: B.tag('obs'), src: srcOf(x, 'wb:dcps'), how: 'Total credit to companies and households. Where bond markets are small, almost all of this is bank lending.'});
  h += worked(k.worked) + card('Sources', B.src(S(k.sources)), {});
  return h;
}
function mOUT(x) {
  const o = (x.K.cso || {}).outbound; let h = '';
  if (o) {
    h += hero('Markets · Outbound investment', x.D.name || x.C.name, o.overview);
    if (has(o.channels)) h += card('Outbound channels for residents and institutions', tbl(o.channels, [['channel', 'Channel'], ['who', 'Who'], ['limits', 'Limits'], ['how', 'How it works'], ['notes', 'Notes']]), {tag: B.tag('pr')});
    if (has(o.liberalisation)) h += card('Liberalisation timeline', `<div class="bd-tl">${o.liberalisation.map(e => `<div><span>${esc(e.date)}</span><div class="mk-prose">${B.prose(e.change)}</div></div>`).join('')}</div>`, {tag: B.tag('pr')});
    h += txt('How outbound flows move the market', o.flows_impact);
    h += B.mkEpisodes('Outbound flow episodes', (o.episodes || []).map(e => Object.assign({c: ETC.fx}, e)));
    if (has(o.taxes)) h += card('Taxes on outbound investment', tbl(o.taxes, TAXC), {tag: B.tag('pr')});
    h += watch(o.watch);
    const ia = [hser(x, 'ff:iip_a', 'Gross external assets (US$ m)'), hser(x, 'ff:iip_r', 'FX reserves (US$ m)', {dash: 1})].filter(Boolean);
    if (ia.length) h += card('Residents’ foreign assets', B.ts(ia, {h: 210, from: 2005}), {tag: B.tag('obs'), src: srcOf(x, 'ff:iip_a'), how: 'Gross foreign assets of residents in the international investment position. Assets growing faster than reserves means the private sector, not the central bank, is doing the investing abroad.'});
  } else h += B.gap(NA);
  h += `<p class="small">Repatriation rules for foreign investors and the earlier outbound summary are under <a href="#countries/${x.C.slug}/mkts/access">Access and taxes summary</a>.</p>`;
  return h;
}

/* cross-country equity valuation strip inside the country page */
function eqx() { $$('[data-eqx]').forEach(el => { if (el.dataset.bound) return; el.dataset.bound = 1; const me = el.dataset.eqx; B.mkCat().then(CAT => { const r = k => CAT.ctry.map(c => [c.name, (CAT.sum[c.slug] || {})[k], c.slug === me]).filter(z => z[1] != null).sort((a, b) => b[1] - a[1]); el.innerHTML = two(card('Price to earnings across the 39 markets', B.hbar(r('pe'), {d: 1, lw: 150, unit: 'times trailing earnings (x)', rows: 'one bar per market; this market in gold'}), {tag: B.tag('pr'), how: 'Trailing price to earnings for each main index, as reported in the deep dives (dates vary; see each market’s valuation card). This market is highlighted.'}), card('Price to book across the 39 markets', B.hbar(r('pb'), {d: 1, lw: 150, unit: 'times book value (x)', rows: 'one bar per market; this market in gold'}), {tag: B.tag('pr'), how: 'Price to book for each main index. Banks and resources trade on low price to book, technology on high, so sector mix explains much of the spread.'})); }); }); }

/* ======================= Market dashboards across countries ======================= */
const MD = [
  ['econ', 'Economics', ['econ'], 'ann:gdp', 'Growth, inflation and its parts, wholesale prices, jobs and the external and fiscal accounts across the 39 markets.'],
  ['gb', 'Government bonds', ['gb', 'rates'], 'te:Government Bond 10Y', 'Yields, debt, who holds the bonds and foreign flows into debt.'],
  ['rates', 'Rates and derivatives', ['rates'], 'cb:pol', 'Policy and interbank rates, short-end spikes, liquidity and derivatives turnover.'],
  ['fx', 'FX', ['fx'], 'fx', 'Exchange rates, reserves, the investment position, FX turnover and capital flows.'],
  ['eq', 'Equities', ['eq'], 'eq_usd', 'Index performance in US dollars, valuation, sector mix and foreign flows.'],
  ['cso', 'Corporate bonds and securitisation', ['bank'], 'wb:dcps', 'Where local credit markets are large, what they hold and how credit depth compares.'],
  ['bank', 'Banking and liquidity', ['bank', 'rates'], 'wb:npl', 'Asset quality, capital, credit depth, central-bank balance sheets and the estimated liquidity position.'],
  ['demo', 'Demographics and risks', ['demo'], 'wb:p65', 'Age structure, dependency and fertility, with the main geopolitical and idiosyncratic risks.']
];
B.MD = MD;
const REGP = {'G10': 'var(--navy)', 'Asia': 'var(--teal)', 'CEEMEA': 'var(--blue)', 'Latin America': 'var(--good)'};
let RKID = 0; const RK = {};
const PRICE = k => /^(fx|eq|eq_usd|etf|te:Stock Market|m:Stock Market|te:Currency)$/.test(k);
const rankBox = o => { const id = 'rk' + (++RKID); RK[id] = Object.assign({mode: PRICE(o.k) ? 'p5' : 'last'}, o); return `<div data-rk="${id}"><div class="mk-ctl"></div><div class="mk-rkc"></div></div>`; };
function valAt(pts, mode) { if (!pts || !pts.length) return null; const z = pts[pts.length - 1]; if (mode === 'last') return [z[1], z[0]]; const pc = /^p/.test(mode); const yrs = +String(mode).replace(/^p/, ''); const t = +String(z[0]).slice(0, 4) - yrs; const a = pts.filter(p => +String(p[0]).slice(0, 4) <= t); if (!a.length) return null; const p0 = a[a.length - 1]; if (pc) return p0[1] ? [(z[1] / p0[1] - 1) * 100, z[0], p0[1]] : null; return [z[1] - p0[1], z[0], p0[1]]; }
function bindRK() { $$('[data-rk]').forEach(el => { if (el.dataset.bound) return; el.dataset.bound = 1; const st = RK[el.dataset.rk]; B.mkCat().then(CAT => {
  const draw = () => { const m = meta(CAT, st.k); if (!m) return; B.mkP(m.file).then(pf => { const r = CAT.ctry.map(c => { const v = valAt((pf.d[c.slug] || {}).pts, st.mode); return v ? [c.name, v[0], (st.hi || []).includes(c.slug), REGP[c.reg], v[1]] : null; }).filter(Boolean).sort((a, b) => b[1] - a[1]);
    const pct = /^p/.test(st.mode);
    $('.mk-rkc', el).innerHTML = `<p class="mk-hbt"><b>${esc(m.n)}</b>${m.u ? ' (' + esc(m.u) + ')' : ''} · ${st.mode === 'last' ? 'latest observation' : (pct ? 'percentage change' : 'change in level') + ' over ' + st.mode.replace(/^p/, '') + ' years'}</p>` + B.hbar(r, {lw: 150, label: m.n}) + `<p class="small muted">Colours: <span style="color:var(--navy)">■ G10</span> · <span style="color:var(--teal)">■ Asia</span> · <span style="color:var(--blue)">■ CEEMEA</span> · <span style="color:var(--good)">■ Latin America</span> · <span style="color:var(--gold)">■ this Bible</span>. Latest dates differ by market: ${esc([...new Set(r.map(z => String(z[4]).slice(0, 7)))].slice(0, 6).join(', '))}.</p><p class="src">Source: ${esc(m.s)}</p>`; }); };
  $('.mk-ctl', el).innerHTML = `<label>Series <select data-a="k">${serOpts(CAT, null, st.g, st.k)}</select></label><label>Show <select data-a="m">${[['last', 'Latest level'], ['1', 'Change in level, 1 year'], ['5', 'Change in level, 5 years'], ['10', 'Change in level, 10 years'], ['p1', '% change, 1 year'], ['p5', '% change, 5 years'], ['p10', '% change, 10 years']].map(z => `<option value="${z[0]}"${z[0] === st.mode ? ' selected' : ''}>${z[1]}</option>`).join('')}</select></label>`;
  $('[data-a=k]', el).onchange = e => { st.k = e.target.value; if (PRICE(st.k) && st.mode === 'last') { st.mode = 'p5'; $('[data-a=m]', el).value = 'p5'; } draw(); }; $('[data-a=m]', el).onchange = e => { st.mode = e.target.value; draw(); }; draw(); }); }); }
function epMatrix(CAT, slugs, types) {
  const rows = slugs.map(s => [s, ((CAT.sum[s] || {}).ep || []).filter(e => !types || types.includes(e[1]))]).filter(r => r[1].length); if (!rows.length) return '';
  const W = 640, rh = 18, H = rows.length * rh + 24, L = 120, R = 630, y0 = 1990, y1 = 2027, X = t => L + (t - y0) / (y1 - y0) * (R - L); let g = '';
  for (let y = 1990; y <= 2025; y += 5) g += `<line x1="${X(y)}" x2="${X(y)}" y1="0" y2="${H - 18}" class="bd-grid"/><text x="${X(y)}" y="${H - 5}" text-anchor="middle" class="bd-ax">${y}</text>`;
  rows.forEach((r, i) => { const y = 4 + i * rh; g += `<text x="${L - 6}" y="${y + 11}" text-anchor="end" class="bd-lab">${esc(cname(CAT, r[0]))}</text>`; r[1].forEach(e => { const t = ym2n(e[0]); if (t != null && t >= y0) g += `<circle cx="${X(t)}" cy="${y + 7}" r="4" style="fill:${ETC[e[1]] || 'var(--navy)'};opacity:.85"><title>${esc(e[0] + ' · ' + e[2] + (e[3] ? ' · ' + e[3] : ''))}</title></circle>`; }); });
  return `<div class="bd-chart">${false ? '' : `<div class="bd-axcap"><span><b>Rows:</b> ${esc('market (money market, bonds, FX and so on)')}</span><span><b>Horizontal axis:</b> ${esc('country; a filled cell means at least one dated episode was found')}</span></div>`}<svg viewBox="0 0 ${W} ${H}" class="bd-svg" role="img" aria-label="Episodes by market">${g}</svg></div>`;
}
const QCOLS = {
  econ: [['Headline', s => s.risk_h]],
  gb: [['Foreign holders, % of bonds', s => s.gb_foreign != null ? fmt(s.gb_foreign, 0) + '%' : '–'], ['The market in one line', s => s.gb_h]],
  rates: [['Liquidity position', s => (s.liq || {}).position], ['Estimate', s => (s.liq || {}).amount_text], ['Derivatives in one line', s => s.der_h]],
  fx: [['Regime', s => s.fx_regime], ['The market in one line', s => s.fx_h]],
  eq: [['P/E', s => s.pe != null ? fmt(s.pe, 1) : '–'], ['P/B', s => s.pb != null ? fmt(s.pb, 1) : '–'], ['Dividend yield', s => s.div_yield != null ? fmt(s.div_yield, 1) + '%' : '–'], ['Largest sectors', s => (s.sectors || []).slice().sort((a, b) => b[1] - a[1]).slice(0, 3).map(z => z[0] + ' ' + fmt(z[1], 0) + '%').join(', ')]],
  cso: [['Corporate bonds', s => (s.cb_large ? 'Large · ' : 'Small · ') + (s.cb_size || '')], ['Securitisation', s => (s.sec_large ? 'Large · ' : 'Small · ') + (s.sec_size || '')]],
  bank: [['Liquidity position', s => (s.liq || {}).position], ['Estimate', s => (s.liq || {}).amount_text], ['Confidence', s => (s.liq || {}).confidence], ['Banking in one line', s => s.bank_h]],
  demo: [['Risks in one line', s => s.risk_h]]
};
const SUBFOR = {econ: 'econ', gb: 'mkts/gb', rates: 'mkts/der', fx: 'mkts/fx', eq: 'mkts/eq', cso: 'mkts/cso', bank: 'liq', demo: 'risk'};
B.vMdash = (p) => {
  const main = $('#main'); const id = MD.some(m => m[0] === p[0]) ? p[0] : null; const mine = (window.DASH.markets || []).map(m => m.slug);
  if (!id) { main.innerHTML = `<h2>Market dashboards</h2><p class="lede">One dashboard per market across all 39 countries in the four Bibles: rank every market on any series, overlay histories, compare the qualitative picture side by side and see when each market had its crises.</p><div class="gl-go">${MD.map(m => `<a href="#mdash/${m[0]}"><b>${esc(m[1])}</b><span>${esc(m[4])}</span></a>`).join('')}<a href="#bench"><b>Workbench and chat</b><span>Build your own charts and dashboards, or ask a question in plain English.</span></a></div>`; return; }
  const m = MD.find(z => z[0] === id);
  main.innerHTML = `<nav class="mk-subnav">${MD.map(z => `<a href="#mdash/${z[0]}" class="${z[0] === id ? 'on' : ''}">${esc(z[1])}</a>`).join('')}<a href="#bench">Workbench and chat</a></nav><div id="mdv"><p class="muted">Loading…</p></div>`;
  return B.mkCat().then(CAT => {
    const peers = mine.length ? mine : CAT.ctry.slice(0, 6).map(c => c.slug);
    let h = `<section class="gl-hero mk-hero"><div class="gl-id"><p class="eyebrow">Market dashboard · all 39 markets</p><h2>${esc(m[1])}</h2><p class="gl-one">${esc(m[4])}</p></div></section>`;
    h += two(card('Rank the markets', rankBox({g: m[2], k: m[3], hi: peers}), {tag: B.tag('obs'), how: 'Pick a series and whether to show the latest level or the change over 1, 5 or 10 years. Markets in this Bible are in gold.'}),
      card('History across markets', B.histBox(peers[0], {g: m[2], k: m[3], cmp: peers.slice(1, 6)}), {tag: B.tag('obs'), how: 'Starts with this Bible’s markets; add or remove any of the 39 and pick any series. The first market is the thickest line.'}));
    if (id === 'eq') { const r = k => CAT.ctry.map(c => [c.name, (CAT.sum[c.slug] || {})[k], peers.includes(c.slug), REGP[c.reg]]).filter(z => z[1] != null).sort((a, b) => b[1] - a[1]); h += two(card('Price to earnings', B.hbar(r('pe'), {d: 1, lw: 150}), {tag: B.tag('pr'), how: 'Trailing P/E of each main index from the deep dives; dates vary by market.'}), card('Price to book', B.hbar(r('pb'), {d: 1, lw: 150}), {tag: B.tag('pr'), how: 'Low price to book usually means a bank- or resource-heavy index; high means technology or consumer.'})); const sx = CAT.ctry.map(c => ({n: c.name, x: (CAT.sum[c.slug] || {}).pb, y: (CAT.sum[c.slug] || {}).pe, hi: peers.includes(c.slug)})); h += card('P/E against P/B', B.scatter(sx, {xl: 'Price to book', yl: 'Price to earnings'}), {tag: B.tag('pr'), how: 'Markets above the cloud trade on high earnings multiples for their book value: investors are paying for growth or the earnings are cyclically depressed.'}); }
    if (id === 'gb') { const r = CAT.ctry.map(c => [c.name, (CAT.sum[c.slug] || {}).gb_foreign, peers.includes(c.slug), REGP[c.reg]]).filter(z => z[1] != null).sort((a, b) => b[1] - a[1]); if (r.length) h += card('Foreign ownership of local government bonds', B.hbar(r, {unit: '%', d: 0, lw: 150}), {tag: B.tag('pr'), how: 'Share of local-currency government bonds held by non-residents, as reported in each deep dive (dates vary). High foreign ownership means bigger moves when global risk appetite turns.'}); }
    if (id === 'bank' || id === 'rates') { const r = CAT.ctry.map(c => { const l = (CAT.sum[c.slug] || {}).liq || {}; return [c.name, l.position, l.amount_text, l.confidence, c.slug]; }).filter(z => z[1]); h += card('Systemic liquidity: surplus or shortfall', `<div class="mk-liqg">${r.map(z => `<a href="#countries/${z[4]}/liq" class="${/surplus/i.test(z[1]) ? 'up' : /short|deficit/i.test(z[1]) ? 'down' : ''}"><b>${esc(z[0])}</b><span>${esc(z[1])}</span><small>${esc(z[2] || '')}${z[3] ? ' · ' + esc(z[3]) + ' confidence' : ''}</small></a>`).join('')}</div>`, {tag: B.tag('der'), how: 'Each tile is the estimated position of bank reserves against what the system needs, from the liquidity deep dive. Green is a surplus, red a shortfall. Open a tile for the method and the factors.'}); }
    const cols = QCOLS[id] || [];
    h += card('Side by side: the qualitative picture', `<div class="mk-tw"><table class="bd-tbl mk-t"><thead><tr><th>Market</th><th>Region</th>${cols.map(c => `<th>${esc(c[0])}</th>`).join('')}</tr></thead><tbody>${CAT.ctry.map(c => { const s = CAT.sum[c.slug] || {}; return `<tr class="${peers.includes(c.slug) ? 'mk-me' : ''}"><td><a href="#countries/${c.slug}/${SUBFOR[id]}"><b>${esc(c.name)}</b></a></td><td>${esc(c.reg)}</td>${cols.map(k => `<td>${esc(k[1](s) || '–')}</td>`).join('')}</tr>`; }).join('')}</tbody></table></div>`, {tag: B.tag('pr'), how: 'One row per market, drawn from each market’s deep dive. Click a market to open its page. Rows in this Bible are shaded. Country pages outside this Bible open in their own desk.'});
    const T = {econ: null, gb: ['gb', 'fx'], rates: ['der', 'liq'], fx: ['fx'], eq: ['eq'], cso: ['bank', 'gb'], bank: ['bank', 'liq'], demo: null}[id];
    h += card('When each market had its crises', epMatrix(CAT, CAT.ctry.map(c => c.slug), T), {tag: B.tag('pr'), how: 'Each dot is a dated episode from a deep dive: navy short-end spikes, teal liquidity, gold FX flows, blue bond sell-offs, red banking stress, green equity flows. Hover a dot for the date, the episode and the peak. Columns of dots across many markets are global shocks: 2008, 2013, 2020 and 2022 stand out.'});
    $('#mdv').innerHTML = h; bindRK(); bindHB();
  });
};
/* country links to markets outside this Bible open the other desk */
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#countries/"]'); if (!a || !B.CATX) return; const s = a.getAttribute('href').split('/')[1]; const mine = (window.DASH.markets || []).map(m => m.slug); if (mine.includes(s)) return; const c = B.CATX.ctry.find(z => z.slug === s); if (c && c.bible && c.bible !== CFG.bible) { e.preventDefault(); location.href = '../../' + c.bible + '/dashboard/' + a.getAttribute('href'); } });
B.mkCat().then(c => { B.CATX = c; }).catch(() => {});

/* ======================= Workbench and chat ======================= */
const enc = o => encodeURIComponent(JSON.stringify(o)), dec = s => { try { return JSON.parse(decodeURIComponent(s)); } catch (e) { return null; } };
let BS = null;
const SYN = [[/policy rate|bank rate|cash rate|selic|repo rate|fed funds/i, 'cb:pol'], [/10[- ]?y(ea)?r?|ten[- ]year|bond yield|long yield/i, 'te:Government Bond 10Y'], [/core (cpi|inflation)/i, 'ff:cpi_c_yoy'], [/food (cpi|inflation|prices)/i, 'ff:cpi_f_yoy'], [/energy (cpi|inflation|prices)/i, 'ff:cpi_e_yoy'], [/wholesale|producer price|ppi/i, 'ff:ppi_yoy'], [/headline (cpi|inflation)|\bcpi\b|inflation/i, 'ff:cpi_h_yoy'], [/gdp growth|growth/i, 'ann:gdp'], [/unemployment|jobless/i, 'ann:unemp'], [/current account/i, 'ann:ca'], [/fiscal|budget balance|deficit/i, 'ann:fisc'], [/debt/i, 'ann:debt'], [/interbank spread|liquidity spread/i, 'ib_spread'], [/interbank|call money|overnight/i, 'm:Interbank Rate'], [/(equit|stock|index).*(usd|dollar)/i, 'eq_usd'], [/equit|stock market|index/i, 'eq'], [/reserves/i, 'ff:iip_r'], [/investment position|niip/i, 'ff:iip_n_gdp'], [/portfolio inflow/i, 'ff:bop_pf_in'], [/fdi|direct investment/i, 'ff:bop_fdi_in'], [/fx turnover|turnover/i, 'ff:bis_fx_ccy'], [/npl|non[- ]performing/i, 'wb:npl'], [/private credit|credit to private|credit depth/i, 'wb:dcps'], [/over 65|ageing|aging|elderly/i, 'wb:p65'], [/fertility/i, 'wb:tfr'], [/dependency/i, 'wb:dep'], [/central bank (assets|balance sheet)/i, 'ff:cbta_usd'], [/cupom/i, 'ff:b3_cupom_1y'], [/\bdi\b|pre swap/i, 'ff:b3_di_pre_1y'], [/cnh|onshore offshore/i, 'cnh_cny'], [/exchange rate|currency|\bfx\b/i, 'fx']];
function findSeries(CAT, q) { const out = []; let s = q; SYN.forEach(([rx, k]) => { if (rx.test(s) && meta(CAT, k)) { out.push(k); s = s.replace(rx, ' '); } }); if (!out.length) { const w = q.toLowerCase().split(/\W+/).filter(z => z.length > 3); let best = null, bs = 0; CAT.cat.forEach(m => { const n = m.n.toLowerCase(); const sc = w.filter(z => n.includes(z)).length; if (sc > bs) { bs = sc; best = m.k; } }); if (best) out.push(best); } return out; }
const RGW = {g10: 'G10', asia: 'Asia', ceemea: 'CEEMEA', latam: 'Latin America', 'latin america': 'Latin America', 'emerging': null};
function findCountries(CAT, q) { const ql = ' ' + q.toLowerCase() + ' '; let out = []; CAT.ctry.forEach(c => { const nm = c.name.toLowerCase(); const C2 = c; if (ql.includes(nm) || ql.includes(' ' + c.slug.replace(/-/g, ' ') + ' ') || (nm === 'united states' && /\b(us|usa|america)\b/i.test(q)) || (nm === 'united kingdom' && /\buk\b|britain/i.test(q)) || (nm === 'euro area' && /\beurozone\b|\beuro area\b/i.test(q)) || (nm === 'south korea' && /\bkorea\b/i.test(q)) || (nm === 'united arab emirates' && /\buae\b/i.test(q))) out.push(c.slug); });
  Object.keys(RGW).forEach(r => { if (RGW[r] && new RegExp('\\b' + r + '\\b', 'i').test(q)) CAT.ctry.filter(c => c.reg === RGW[r]).forEach(c => { if (!out.includes(c.slug)) out.push(c.slug); }); }); if (/\ball (markets|countries)\b/i.test(q)) out = CAT.ctry.map(c => c.slug); return out; }
function parse(CAT, q) {
  const ks = findSeries(CAT, q), cs = findCountries(CAT, q), fm = q.match(/since (\d{4})|from (\d{4})/i), from = fm ? +(fm[1] || fm[2]) : 2005;
  const mine = (window.DASH.markets || []).map(m => m.slug);
  if (/^(what|why|how|explain|tell me|when|who)\b/i.test(q.trim()) || /\?$/.test(q.trim())) return {ask: q, cs};
  if (/\b(rank|ranking|league|highest|lowest)\b/i.test(q) && ks.length) { const n = /10 ?y|ten/i.test(q) ? '10' : /5 ?y|five/i.test(q) ? '5' : /1 ?y|one year|year on year/i.test(q) ? '1' : ''; return {p: {t: 'rank', k: ks[0], mode: n ? (PRICE(ks[0]) || /%|per ?cent/i.test(q) ? 'p' + n : n) : 'last', title: 'Ranking'}}; }
  if (/\b(scatter|against|vs\.?|versus)\b/i.test(q) && ks.length >= 2 && (!cs.length || cs.length > 2) && /scatter|across/i.test(q)) return {p: {t: 'scatter', kx: ks[0], ky: ks[1], title: 'Scatter'}};
  if (!ks.length) return {ask: q, cs};
  const C2 = cs.length ? cs : mine.slice(0, 5);
  if (ks.length >= 2 && C2.length === 1) return {p: {t: 'line', s: [{k: ks[0], c: C2[0]}, {k: ks[1], c: C2[0], r: 1}], from}};
  return {p: {t: 'line', s: C2.slice(0, 10).map(c => ({k: ks[0], c})), from}};
}
function walk(o, path, out) { if (o == null) return; if (typeof o === 'string') { if (o.length > 40 && !/^https?:/.test(o)) out.push([path, o]); return; } if (Array.isArray(o)) { o.forEach((v, i) => walk(v, path, out)); return; } if (typeof o === 'object') { const lab = o.title || o.name || o.driver || o.rule || o.factor || o.risk || o.item || o.indicator || o.channel || o.instrument; Object.keys(o).forEach(k => walk(o[k], path.concat(lab && k !== 'title' && k !== 'name' ? [String(lab).slice(0, 60)] : [k]), out)); } }
const TN = {bank: ['Banking sector', 'bank'], liq: ['Systemic liquidity', 'liq'], risk: ['Demographics and risks', 'risk'], gb: ['Government bonds', 'mkts/gb'], fx: ['Foreign exchange', 'mkts/fx'], der: ['Rates and FX derivatives', 'mkts/der'], eq: ['Equities', 'mkts/eq'], cso: ['Corporate bonds, securitisation and outbound', 'mkts/cso']};
const STOP = new Set('what why how does do the and for with into from that this when who which are is was were explain tell me about drive drives driven in of to a an on at by it its market markets country'.split(' '));
function ask(CAT, q, cs) {
  const toks = q.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/).filter(t => t.length > 2 && !STOP.has(t) && !CAT.ctry.some(c => c.name.toLowerCase().split(' ').includes(t)));
  const list = cs.length ? cs.slice(0, 8) : CAT.ctry.map(c => c.slug);
  return Promise.all(list.map(s => B.mkDD(s).then(d => [s, d || {}]))).then(all => { const hits = []; all.forEach(([s, d]) => Object.keys(d).forEach(t => { const out = []; walk(d[t], [], out); out.forEach(([p, tx]) => { const l = tx.toLowerCase(); let sc = 0; toks.forEach(w => { if (l.includes(w)) sc += 1 + (w.length > 6 ? .5 : 0); }); if (sc > 0 && tx.length > 60) hits.push({s, t, p, tx, sc: sc * Math.min(1, tx.length / 220) / Math.sqrt(1 + tx.length / 1500)}); }); })); hits.sort((a, b) => b.sc - a.sc); return {toks, hits: hits.slice(0, 8)}; });
}
const panelHTML = (p, i) => `<section class="bd-card mk-wp" data-wp="${i}"><div class="bd-ch"><h3 contenteditable="true" data-ttl="${i}">${esc(p.title || 'Chart ' + (i + 1))}</h3><span class="mk-wpb"><button data-up="${i}" title="Move up">↑</button><button data-del="${i}" title="Remove">Remove</button><button data-csv="${i}">CSV</button></span></div><div class="mk-wpc"><p class="muted">Loading…</p></div></section>`;
function drawPanel(CAT, el, p) {
  const box = $('.mk-wpc', el);
  if (p.t === 'rank') { const m = meta(CAT, p.k); if (!m) { box.innerHTML = B.gap('Unknown series.'); return; } return B.mkP(m.file).then(pf => { const r = CAT.ctry.map(c => { const v = valAt((pf.d[c.slug] || {}).pts, p.mode || 'last'); return v ? [c.name, v[0], false, REGP[c.reg]] : null; }).filter(Boolean).sort((a, b) => b[1] - a[1]); box.innerHTML = `<p class="mk-hbt"><b>${esc(m.n)}</b> · ${p.mode && p.mode !== 'last' ? 'change over ' + p.mode + ' years' : 'latest observation'}</p>` + B.hbar(r, {lw: 150}) + `<p class="src">Source: ${esc(m.s)}</p>`; el._S = [{n: m.n, pts: r.map(z => [z[0], z[1]])}]; }); }
  if (p.t === 'scatter') { const mx = meta(CAT, p.kx), my = meta(CAT, p.ky); if (!mx || !my) { box.innerHTML = B.gap('Unknown series.'); return; } return Promise.all([B.mkP(mx.file), B.mkP(my.file)]).then(([a, b]) => { const pts = CAT.ctry.map(c => ({n: c.name, x: ((a.d[c.slug] || {}).pts || []).slice(-1).map(z => z[1])[0], y: ((b.d[c.slug] || {}).pts || []).slice(-1).map(z => z[1])[0]})); box.innerHTML = `<p class="mk-hbt"><b>${esc(my.n)}</b> (up) against <b>${esc(mx.n)}</b> (across), latest observations</p>` + B.scatter(pts, {xl: mx.n, yl: my.n}) + `<p class="src">Source: ${esc(mx.s)} · ${esc(my.s)}</p>`; }); }
  const ks = [...new Set(p.s.map(z => z.k))]; return Promise.all(ks.map(k => meta(CAT, k) ? B.mkP(meta(CAT, k).file) : null)).then(fs => { const F = Object.fromEntries(ks.map((k, i) => [k, fs[i]])); const S2 = p.s.map(z => { const f = F[z.k], m = meta(CAT, z.k); const d = f && f.d[z.c]; return d ? {n: cname(CAT, z.c) + (ks.length > 1 ? ': ' + m.n : ''), u: d.u || m.u || '', pts: d.pts, axis: z.r ? 'r' : undefined, dash: z.r ? 1 : 0} : null; }).filter(Boolean); el._S = S2;
    const m0 = meta(CAT, ks[0]) || {}; box.innerHTML = `<p class="mk-hbt"><b>${esc(ks.map(k => (meta(CAT, k) || {}).n).join(' and '))}</b>${m0.u ? ' (' + esc(m0.u) + ')' : ''}</p>` + B.ts(S2, {h: 280, from: p.from || 2005, unit: m0.u}) + `<div class="mk-rng">${[1990, 2000, 2010, 2016, 2021].map(y => `<button data-pf="${y}" class="${(p.from || 2005) === y ? 'on' : ''}">${y}</button>`).join('')}</div><p class="src">Source: ${esc([...new Set(ks.map(k => (meta(CAT, k) || {}).s))].join(' · '))}</p>`;
    $$('[data-pf]', box).forEach(b => b.onclick = () => { p.from = +b.dataset.pf; save(); drawPanel(CAT, el, p); }); });
}
const save = () => { history.replaceState(null, '', '#bench/' + enc(BS)); };
B.vBench = () => {
  const main = $('#main'); const raw = location.hash.replace(/^#bench\/?/, ''); BS = (raw && dec(raw)) || BS || {p: []}; if (!BS.p) BS.p = [];
  main.innerHTML = `<section class="gl-hero mk-hero"><div class="gl-id"><p class="eyebrow">Workbench and chat</p><h2>Build your own dashboard</h2><p class="gl-one">Chart any series for any of the 39 markets, compare and contrast them, and ask questions of the deep dives in plain English. The layout lives in the page address: bookmark or share the link, or export it as a file.</p></div></section>
  <div class="bd-2"><section class="bd-card"><div class="bd-ch"><h3>Ask or instruct</h3></div><form id="wb-f" class="mk-chat"><input id="wb-q" type="text" placeholder="e.g. compare policy rate in Brazil, Mexico and Chile since 2010" aria-label="Ask or instruct"><button type="submit">Go</button></form><div class="mk-sugg">${['compare core inflation in Asia since 2015', 'rank government debt', '10-year yield vs policy rate for Brazil', 'scatter current account against debt across all markets', 'why does the cupom cambial spike at year-end?', 'what drives CNH CNY differential in China?', 'rank equities in dollars over 5 years'].map(s => `<button type="button" data-sg="${esc(s)}">${esc(s)}</button>`).join('')}</div><div id="wb-log" class="mk-log"></div>${B.how('Instructions start a chart: compare (lines), rank (bars across all markets), X vs Y for one market (two axes), scatter X against Y across markets. Name markets, regions (G10, Asia, CEEMEA, Latin America) or all markets, and add since 2010 for the start year. Questions starting with what, why, how or when search the deep dives and link to the passages.')}</section>
  <section class="bd-card"><div class="bd-ch"><h3>Add a chart</h3></div><div id="wb-add"><p class="muted">Loading the series list…</p></div><div class="mk-ctl2"><button id="wb-exp">Export layout (JSON)</button><label class="mk-file">Import layout <input type="file" id="wb-imp" accept="application/json"></label><button id="wb-clr">Clear all charts</button></div></section></div><div id="wb-panels" class="bd-2"></div>`;
  return B.mkCat().then(CAT => {
    const pick = {t: 'line', k: 'cb:pol', cs: (window.DASH.markets || []).slice(0, 3).map(m => m.slug), k2: ''};
    const addUI = () => { $('#wb-add').innerHTML = `<div class="mk-ctl"><label>Chart type <select id="wa-t">${[['line', 'History lines'], ['rank', 'Ranking bars'], ['scatter', 'Scatter across markets']].map(z => `<option value="${z[0]}"${pick.t === z[0] ? ' selected' : ''}>${z[1]}</option>`).join('')}</select></label><label>Series${pick.t === 'scatter' ? ' (across)' : ''} <select id="wa-k">${serOpts(CAT, null, [], pick.k)}</select></label>${pick.t !== 'rank' ? `<label>${pick.t === 'scatter' ? 'Series (up)' : 'Second series, right axis'} <select id="wa-k2"><option value="">None</option>${serOpts(CAT, null, [], pick.k2)}</select></label>` : ''}</div>${pick.t === 'line' ? `<div class="mk-cgrid">${CAT.ctry.map(c => `<label><input type="checkbox" value="${c.slug}"${pick.cs.includes(c.slug) ? ' checked' : ''}> ${esc(c.name)}</label>`).join('')}</div>` : ''}<button id="wa-go" class="mk-go">Add chart</button>`;
      $('#wa-t').onchange = e => { pick.t = e.target.value; addUI(); }; $('#wa-k').onchange = e => pick.k = e.target.value; const k2 = $('#wa-k2'); if (k2) k2.onchange = e => pick.k2 = e.target.value;
      $$('.mk-cgrid input').forEach(i => i.onchange = () => { pick.cs = $$('.mk-cgrid input').filter(z => z.checked).map(z => z.value); });
      $('#wa-go').onclick = () => { let p; if (pick.t === 'rank') p = {t: 'rank', k: pick.k, mode: 'last'}; else if (pick.t === 'scatter') { if (!pick.k2) { alert('Choose the second series for the vertical axis.'); return; } p = {t: 'scatter', kx: pick.k, ky: pick.k2}; } else { p = {t: 'line', from: 2005, s: pick.cs.map(c => ({k: pick.k, c})).concat(pick.k2 && pick.cs[0] ? [{k: pick.k2, c: pick.cs[0], r: 1}] : [])}; if (!p.s.length) { alert('Tick at least one market.'); return; } } BS.p.unshift(p); save(); panels(); }; };
    const panels = () => { const box = $('#wb-panels'); box.innerHTML = BS.p.length ? BS.p.map(panelHTML).join('') : `<p class="muted">No charts yet. Add one with the controls above or type an instruction.</p>`; BS.p.forEach((p, i) => drawPanel(CAT, $(`[data-wp="${i}"]`), p));
      $$('[data-del]').forEach(b => b.onclick = () => { BS.p.splice(+b.dataset.del, 1); save(); panels(); }); $$('[data-up]').forEach(b => b.onclick = () => { const i = +b.dataset.up; if (i > 0) { [BS.p[i - 1], BS.p[i]] = [BS.p[i], BS.p[i - 1]]; save(); panels(); } });
      $$('[data-csv]').forEach(b => b.onclick = () => { const el = b.closest('[data-wp]'); if (el._S) B.csv(el._S, BS.p[+b.dataset.csv].title || 'chart'); }); $$('[data-ttl]').forEach(h => h.onblur = () => { BS.p[+h.dataset.ttl].title = h.textContent.trim(); save(); }); };
    const log = (who, html) => { const l = $('#wb-log'); l.insertAdjacentHTML('afterbegin', `<div class="mk-msg ${who}">${html}</div>`); };
    const run = q => { log('me', esc(q)); const r = parse(CAT, q); if (r.p) { BS.p.unshift(r.p); save(); panels(); const p = r.p; log('it', p.t === 'line' ? `Charted ${esc([...new Set(p.s.map(z => (meta(CAT, z.k) || {}).n))].join(' and '))} for ${esc([...new Set(p.s.map(z => cname(CAT, z.c)))].join(', '))} from ${p.from}. Change the start year under the chart.` : p.t === 'rank' ? `Ranked all markets on ${esc((meta(CAT, p.k) || {}).n)}.` : `Plotted ${esc((meta(CAT, p.ky) || {}).n)} against ${esc((meta(CAT, p.kx) || {}).n)}.`); return; }
      log('it', `<span class="muted">Searching ${r.cs.length ? esc(r.cs.map(s => cname(CAT, s)).join(', ')) : 'all 39 deep dives'}…</span>`);
      ask(CAT, r.ask, r.cs).then(({hits}) => { $('#wb-log .mk-msg.it').remove(); if (!hits.length) { log('it', 'Nothing in the deep dives matched. Try naming a market or using the words the primer uses, for example cupom cambial, term premium or call money.'); return; } log('it', `<p>The closest passages in the deep dives:</p>${hits.map(hh => `<div class="mk-hit"><a href="#countries/${hh.s}/${TN[hh.t][1]}"><b>${esc(cname(CAT, hh.s))} · ${esc(TN[hh.t][0])}</b> <span class="small muted">${esc(hh.p.slice(0, 3).join(' › ').replace(/_/g, ' '))}</span></a><p class="small">${esc(hh.tx.length > 420 ? (hh.tx.slice(0, 700).match(/^[\s\S]{300,}?[.?](?=\s|$)/) || [hh.tx])[0] : hh.tx)}</p></div>`).join('')}`); }); };
    $('#wb-f').onsubmit = e => { e.preventDefault(); const q = $('#wb-q').value.trim(); if (q) { run(q); $('#wb-q').value = ''; } };
    $$('[data-sg]').forEach(b => b.onclick = () => run(b.dataset.sg));
    $('#wb-exp').onclick = () => { const blob = new Blob([JSON.stringify(BS, null, 1)], {type: 'application/json'}); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'workbench-layout.json'; document.body.appendChild(a); a.click(); a.remove(); };
    $('#wb-imp').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { const o = JSON.parse(t); if (o && Array.isArray(o.p)) { BS = o; save(); panels(); } }).catch(() => alert('That file is not a workbench layout.')); };
    $('#wb-clr').onclick = () => { BS = {p: []}; save(); panels(); };
    addUI(); panels();
  });
};

/* after each country view: bind interactive parts */

/* ---------- index valuations from Siblis Research: history, own-history percentile, cross-market comparison ---------- */
const VSRC = [{n: 'Siblis Research, Global Equity Valuations Database', u: 'https://siblisresearch.com/global-valuations-database/'}];
const VR = {pe: ['Trailing P/E', 'x'], cape: ['CAPE', 'x'], fpe: ['Forward P/E', 'x'], dy: ['Dividend yield', '%'], cap: ['Market value to GNI', '%']};
const VREF = {_world: 'World (MSCI ACWI)', _dm: 'Developed markets (MSCI World)', _em: 'Emerging markets (MSCI EM)', 'euro-area': 'Europe (STOXX 600)'};
B.mkVal = slug => B.tryget(CFG.kit + 'val/' + slug + '.json');
function vals() { $$('[data-val]').forEach(el => { if (el.dataset.bound) return; el.dataset.bound = 1; const me = el.dataset.val;
  Promise.all([B.get(CFG.kit + 'val/_sum.json').catch(() => null), B.mkVal(me), B.mkCat().catch(() => null)]).then(([SU, V, CAT]) => {
    if (!SU) return; const nm = s => VREF[s] || cname(CAT, s), keys = Object.keys(SU.m).filter(s => s !== me);
    if (!V || !V.s.pe) { el.innerHTML = card('Index valuation history', B.gap('The Siblis valuation database does not cover this market’s index, so the valuation figures on this page come from the deep dive.'), {tag: B.tag('obs'), src: VSRC}); return; }
    const S0 = V.s, st = V.st, idx = V.idx || 'main index';
    const hist = card(`Valuation through time: ${idx}`, B.ts([S0.pe && {n: 'Trailing P/E', pts: S0.pe}, S0.cape && {n: 'CAPE', pts: S0.cape}, S0.fpe && {n: 'Forward P/E', pts: S0.fpe, dash: 1}].filter(Boolean), {h: 250, from: 1995}), {tag: B.tag('obs'), src: VSRC, how: 'Price divided by earnings, month-end. Trailing uses the past 12 months of earnings, forward uses analysts’ estimates for the next 12, and CAPE uses the 10-year average of inflation-adjusted earnings, which smooths out booms and busts. A rising line means investors pay more for each unit of profit.'});
    const rows = Object.keys(VR).filter(k => st[k]).map(k => { const z = st[k]; return {k, r: VR[k][0], last: fmt(z.last, 1) + (VR[k][1] === '%' ? '%' : ''), med: fmt(z.med, 1) + (VR[k][1] === '%' ? '%' : ''), band: fmt(z.p10, 1) + ' to ' + fmt(z.p90, 1), rank: z.rank, d: z.d}; });
    const pctl = card('Where today sits in its own history', B.hbar(rows.map(r => [r.r + ', percentile', r.rank]), {d: 0, lw: 260}) + tbl(rows, [['r', 'Ratio'], ['last', 'Latest'], ['med', '20-year median'], ['band', 'Usual range'], ['d', 'As at']]), {tag: B.tag('der'), src: VSRC, how: 'The bar is the percentile of the latest reading within the past 20 years of month-end readings: 50 means a typical level, 90 means dearer than nine months in ten. The usual range runs from the 10th to the 90th percentile. For dividend yield the reading runs the other way: a high percentile means a high yield, which is cheap.'});
    const ratioOpts = Object.keys(VR).filter(k => S0[k]).map(k => `<option value="${k}">${esc(VR[k][0])}</option>`).join('');
    const cmpOpts = ['_world', '_dm', '_em'].concat(keys.filter(s => s[0] !== '_').sort((a, b) => nm(a).localeCompare(nm(b)))).map(s => `<option value="${esc(s)}">${esc(nm(s))}</option>`).join('');
    const cmp = card('Compare with another market', `<div class="ctrls"><label>Ratio <select data-vr>${ratioOpts}</select></label> <label>Compare with <select data-vc>${cmpOpts}</select></label></div><div data-vo></div>`, {tag: B.tag('obs'), src: VSRC, how: 'Pick a ratio and a second market. The gap between the lines is the valuation premium or discount; markets heavy in banks and resources trade on lower multiples than markets heavy in technology, so part of any gap is sector mix.'});
    const across = k => keys.concat([me]).map(s => [nm(s), (SU.m[s][k] || {}).v, s === me]).filter(z => z[1] != null).sort((a, b) => b[1] - a[1]);
    const cross = card('CAPE across markets', B.hbar(across('cape'), {d: 1, lw: 190}), {tag: B.tag('obs'), src: VSRC, how: 'Latest CAPE for each index the database covers, with this market highlighted. CAPE is the most comparable of the ratios across markets because it averages earnings over a full cycle.'});
    const more = [S0.dy && card('Dividend yield', B.ts([{n: 'Dividend yield, %', pts: S0.dy}], {h: 200, from: 1995, unit: '%'}), {tag: B.tag('obs'), src: VSRC, how: 'Dividends paid over the past 12 months as a share of the index price. Yield rises when prices fall or payouts rise.'}),
      S0.cap && card('Market value against national income', B.ts([{n: 'Market value, % of national income', pts: S0.cap}], {h: 200, from: 1995, unit: '%'}), {tag: B.tag('obs'), src: VSRC, how: 'Total domestic market value divided by gross national income, sometimes called the Buffett indicator. Readings well above the market’s own history mean prices have run ahead of the economy.'})].filter(Boolean);
    el.innerHTML = `<h3 class="mk-h3">Index valuations</h3>` + two(hist, pctl) + two(cmp, cross) + (more.length ? two(...more) : '');
    const draw = () => { const k = $('[data-vr]', el).value, c = $('[data-vc]', el).value, out = $('[data-vo]', el);
      B.mkVal(c).then(W2 => { out.innerHTML = B.ts([{n: (x => x)(cname(CAT, me)), pts: S0[k]}, W2 && W2.s[k] && {n: nm(c), pts: W2.s[k], dash: 1}].filter(Boolean), {h: 230, from: 1995, unit: VR[k][1] === '%' ? '%' : ''}) + (W2 && W2.s[k] ? '' : `<p class="small">${esc(nm(c))} has no ${esc(VR[k][0].toLowerCase())} series in the database.</p>`); }); };
    $$('select', el).forEach(s => s.addEventListener('change', draw)); draw();
  }); }); }

/* ======================= Markets: money markets ======================= */
function mMM(x) {
  const k = x.K.mm; if (!k) return B.gap('The money-markets deep dive for this market is being prepared.');
  const co = k.corridor || {}, slug = x.C.slug;
  let h = hero('Markets · Money markets', x.D.name || x.C.name, k.headline, [['Operating target', co.operating_target]]) + facts(k.facts);
  h += (B.mmAudio ? B.mmAudio(slug, x.D.name || x.C.name) : '');
  h += txt('How the market works', k.overview);
  const cr = [[co.floor_name, co.floor_rate, 'Floor'], [co.policy_name, co.policy_rate, 'Policy rate'], [co.ceiling_name, co.ceiling_rate, 'Ceiling']].filter(r => r[0] && r[1] != null);
  const ib = [hser(x, 'm:Interbank Rate', 'Interbank rate')].filter(Boolean), pol = B.fhs(x.C, 'Interest Rate');
  if (ib.length && pol) ib.push({n: 'Policy rate', pts: pol, dash: 1});
  h += two(card('The policy rate and its corridor', (cr.length ? `<div class="mm-cor">${cr.map(r => `<div><span>${esc(r[2])}</span><b>${fmt(r[1], 2)}%</b><small>${esc(String(r[0]).split(/[;(]/)[0].trim())}</small></div>`).join('')}</div>` : '') + P(co.explain) + (co.as_of ? `<p class="small">As of ${esc(co.as_of)}.</p>` : ''), {tag: B.tag('pr'), how: 'The central bank lends at the ceiling and pays the floor on deposits, so overnight rates normally trade between the two. Where it sits inside that range tells you whether the system is short of cash or awash with it.'}),
    card('Interbank rate against the policy rate', ib.length ? B.ts(ib, {h: 230, from: 2010, unit: '%', marks: epMarks(k.episodes).filter(m => +m[1] >= 2010).slice(-10)}) : B.gap('No overnight interbank history for this market.'), {tag: B.tag('obs'), src: srcOf(x, 'm:Interbank Rate'), how: 'The interbank series is the headline money-market rate in the finance data feed; for some markets it is a three-month rate rather than overnight, so compare its level with the benchmarks table. When the solid line sits above the dotted policy rate, banks are short of reserves or pricing hikes; below it, there is surplus cash. Dotted vertical lines mark the squeezes and gluts listed further down.'}));
  const bm = (k.benchmarks || []).filter(b => b.name);
  if (bm.length) { const bv = bm.filter(b => b.latest != null && b.latest !== '' && Number.isFinite(+b.latest)).map(b => [b.name, +b.latest]);
    h += card('Money-market benchmarks', (bv.length >= 2 ? B.hbar(bv, {unit: '%', d: 2, lw: 190, label: 'Benchmark levels'}) : '') + tbl(bm, [['name', 'Benchmark'], ['kind', 'Type'], ['tenors', 'Tenors'], ['latest_text', 'Latest'], ['used_for', 'Used for']]), {tag: B.tag('obs'), src: S(k.sources).slice(0, 3), how: 'Bars give the latest published level of each benchmark. Overnight secured rates sit lowest, because the lender holds collateral; unsecured and term rates add credit and liquidity premia.'}); }
  const cv = k.curve || {}, cp = (cv.points || []).filter(p => p.rate != null);
  const sg = (k.segments || []).filter(s => s.segment);
  h += two(cp.length >= 3 ? card('The short-term curve: ' + (cv.name || 'money market'), B.hbar(cp.map(p => [p.tenor, +p.rate]), {unit: '%', d: 2, lw: 90, label: 'Short-term curve'}) + (cv.as_of ? `<p class="small">As of ${esc(cv.as_of)}${cv.src ? ' · ' + esc(cv.src) : ''}.</p>` : ''), {tag: B.tag('obs'), how: 'One bar per tenor from overnight out to a year. Rising bars mean the market expects higher rates or demands a term premium; falling bars mean cuts are priced.'}) : '',
    sg.some(s => s.size_lcu_bn != null) ? card('Where the money is: segment sizes (local currency, bn)', B.hbar(sg.filter(s => s.size_lcu_bn != null).map(s => [s.segment, +s.size_lcu_bn]), {d: 0, lw: 190, label: 'Segment size'}), {tag: B.tag('der'), how: 'Outstanding size or daily turnover of each segment, as reported in the sources listed in the table below. Segments are not always measured the same way, so compare the order of magnitude rather than the exact gap.'}) : '');
  const c2 = k.curve2 || {}, cp2 = (c2.points || []).filter(p => p.rate != null);
  if (cp2.length >= 3 && cp.length >= 3) { const all = cp.map(p => p.tenor).concat(cp2.map(p => p.tenor)).filter((t, i, a) => a.indexOf(t) === i), m1 = Object.fromEntries(cp.map(p => [p.tenor, p.rate])), m2 = Object.fromEntries(cp2.map(p => [p.tenor, p.rate]));
    const rows = all.filter(t => m1[t] != null && m2[t] != null).map(t => [t, +(m2[t] - m1[t]).toFixed(2) * 100]);
    h += two(card('The short-term curve: ' + (c2.name || ''), B.hbar(cp2.map(p => [p.tenor, +p.rate]), {unit: '%', d: 2, lw: 90, label: 'Second curve'}) + (c2.as_of ? `<p class="small">As of ${esc(c2.as_of)}${c2.src ? ' · ' + esc(c2.src) : ''}.</p>` : ''), {tag: B.tag('obs'), how: 'The same tenors priced for bank paper rather than government bills.'}),
      rows.length >= 2 ? card('Bank credit premium: second curve minus the first (basis points)', B.hbar(rows, {d: 0, lw: 90, label: 'Spread'}), {tag: B.tag('der'), how: 'The gap between the two curves at each tenor, in basis points. It is the extra yield investors demand to lend to banks rather than the government; it widens when bank funding is tight, for example around the fiscal year end.'}) : ''); }
  if (sg.length) h += card('Market segments', tbl(sg, [['segment', 'Segment'], ['secured', 'Secured'], ['size_text', 'Size'], ['instrument', 'Instrument'], ['who', 'Who uses it']]), {tag: B.tag('pr')});
  if (has(k.spreads)) h += card('Spreads to watch', tbl(k.spreads, [['spread', 'Spread'], ['typical', 'Typical'], ['latest_text', 'Latest'], ['meaning', 'What a move means']]), {tag: B.tag('pr'), how: 'Each spread isolates one pressure: overnight against policy shows reserve scarcity, secured against unsecured shows credit stress, bills against swaps shows collateral demand, and FX-implied against local shows dollar funding pressure.'});
  if (has(k.participants)) h += card('Who is in the market', tbl(k.participants, [['who', 'Participant'], ['role', 'Role'], ['share_text', 'Weight']]), {tag: B.tag('pr')});
  h += two(txt('Benchmark reform and transition', k.transition), txt('How FX swaps link to dollar funding', k.fx_swap_link));
  if (slug === 'china' || slug === 'hong-kong') h += B.PRINT ? (B.CNH ? B.cnhHtml(B.CNH) : txt('Offshore money markets', k.offshore)) : '<div data-cnh></div>';
  else h += txt('Offshore money markets', k.offshore);
  if (has(k.calendar)) h += card('The money-market calendar', tbl(k.calendar, [['period', 'When'], ['effect', 'Effect'], ['why', 'Why']]), {tag: B.tag('pr'), how: 'Dates when cash is reliably scarce or plentiful. Squeezes cluster at tax dates, quarter and year ends, and the last days of reserve maintenance periods.'});
  if (slug === 'china') { const dr = [hser(x, 'ff:cfets_fdr001', 'DR001 fixing'), hser(x, 'ff:cfets_fdr007', 'DR007 fixing'), hser(x, 'ff:cfets_fr007', 'FR007 (all participants)', {dash: 2}), hser(x, 'ff:pboc_pol', 'PBOC policy rate', {dash: 1})].filter(Boolean);
    if (dr.length) h += card('China: DR001 and DR007 against the policy rate', B.ts(dr, {h: 250, from: 2017, unit: '%', marks: epMarks(k.episodes).filter(m => +m[1] >= 2017).slice(-10)}), {tag: B.tag('obs'), src: 'CFETS repo fixing history (FDR001, FDR007, FR007), monthly averages of daily fixings; PBOC open-market announcements for the policy rate', how: 'DR001 and DR007 are what banks pay each other for overnight and 7-day cash secured on government and policy-bank bonds. The lines are CFETS’s daily fixings of those rates, averaged by month. The PBOC steers DR007 towards its policy rate (the dotted line, shown from June 2023): the 7-day reverse repo rate until October 2026, then the overnight reverse repo rate at 1.25% from 2 November 2026. DR above the dotted line means banks are short of reserves. FR007 includes non-bank borrowers, so a widening FR007 minus DR007 gap shows funding stress outside the banks; compare the gap at quarter-ends with quiet months.'});
  }
  if (slug === 'china') { const sb = [hser(x, 'ff:mm_shibor_on', 'SHIBOR overnight'), hser(x, 'ff:mm_shibor_3m', 'SHIBOR 3-month'), hser(x, 'ff:mm_pboc_ceil', 'Corridor ceiling', {dash: 1}), hser(x, 'ff:mm_pboc_floor', 'Corridor floor', {dash: 1}), hser(x, 'ff:pboc_pol', 'PBOC policy rate', {dash: 2})].filter(Boolean);
    if (sb.length >= 2) h += card('China: SHIBOR inside the PBOC corridor', B.ts(sb, {h: 250, from: 2015, unit: '%'}), {tag: B.tag('der'), src: [{n: 'National Interbank Funding Center / CFETS, SHIBOR history (monthly averages of daily fixings)', u: 'https://www.chinamoney.com.cn/english/bmkshbhis/'}, {n: 'Corridor: derived from the PBOC policy rate and the operating rule (7-day reverse repo less 20 bp / plus 50 bp from Jul 2024; plus 25 bp ceiling from Jun 2026; 1.05% / 1.50% from 2 Nov 2026)'}], how: 'SHIBOR is the unsecured rate quoted by the panel banks. The dotted lines are the corridor the PBOC set around its policy rate from July 2024: the floor is where it absorbs cash, the ceiling where it lends overnight. Overnight SHIBOR sitting near the floor means surplus cash; near the ceiling means a squeeze. Worked number: a 1.27% overnight rate inside a 1.05% to 1.50% corridor sits 22 bp above the floor and 23 bp below the ceiling. SHIBOR lines are Observed; corridor lines are Derived.'}); }
  if (slug === 'argentina') { const ar = [hser(x, 'ff:mm_call1d', 'Interbank 1-day repo'), hser(x, 'ff:mm_badlar', 'BADLAR (private banks)'), hser(x, 'ff:mm_tamar', 'TAMAR (private banks)', {dash: 1})].filter(Boolean);
    if (ar.length >= 2) h += card('Argentina: overnight repo, BADLAR and TAMAR', B.ts(ar, {h: 250, from: 2008, unit: '%'}), {tag: B.tag('obs'), src: [{n: 'BCRA Estadísticas API v4.0, variables 150 (pases entre terceros a 1 día), 7 (BADLAR bancos privados) and 44 (TAMAR bancos privados); monthly averages of daily rates', u: 'https://api.bcra.gob.ar/estadisticas/v4.0/monetarias'}], how: 'The 1-day repo is the price of overnight peso cash between market participants. BADLAR is what private banks pay on 30 to 35 day deposits of over ARS 1 million; TAMAR the same for deposits over ARS 1 billion, used as the floating reference for peso bonds and loans since October 2024. Deposit rates above the repo rate mean banks are paying up for term funding. Rates are nominal annual; with high inflation, compare them with monthly inflation times twelve.'}); }
  h += B.mkPeaks('How high short-term rates went in each squeeze', k.episodes);
  h += B.mkEpisodes('Funding squeezes and gluts', (k.episodes || []).map(e => Object.assign({c: ETC.liq}, e)));
  h += B.mkEpisodes('Large flows in and out of the money market', (k.mm_flow_episodes || []).map(e => Object.assign({c: ETC.liq}, e)), {how: 'Each dot is a dated episode in which a large flow (a tax date, a central-bank scheme, a bond settlement or foreign money) moved short-term rates. Open an episode to see the chart of the market and the variables that drove it.'});
  h += triple(k);
  h += watch(k.trader_watch);
  h += hbCard(x, 'Money-market history, with comparison across markets', {g: ['rates'], k: 'm:Interbank Rate', marks: epMarks(k.episodes)});
  h += worked(k.worked) + card('Sources', B.src(S(k.sources)), {});
  return h;
}
/* offshore yuan (CNH) section for China and Hong Kong */
B.cnhHtml = J => { const U = J.U, s = J.S, L = (n, k) => ({n, u: U[k]});
    const HK = L('HKMA open data API', 'hkma_api');
    let h = `<h3 class="mk-h3">The offshore yuan (CNH) money market</h3>`;
    h += card('Two markets for one currency', `<div class="mk-prose">${J.intro.map(p => `<div class="mk-prose">${B.prose(p)}</div>`).join('')}</div><div class="tblw"><table class="bd-tbl mk-t"><thead><tr><th>Measure</th><th>Level</th><th>Detail</th><th>Source</th></tr></thead><tbody>${J.facts.map(f => `<tr><td><b>${esc(f[0])}</b></td><td class="mk-num">${esc(f[1])}</td><td>${esc(f[2])}</td><td><a href="${U[f[3]]}" target="_blank" rel="noopener">Link</a></td></tr>`).join('')}</tbody></table></div>`, {tag: B.tag('obs'), src: [L('BIS Triennial Survey, Hong Kong results (HKMA)', 'bis_hk'), L('RBA Bulletin, February 2026', 'rba'), L('BOFIT Weekly', 'bofit'), HK], how: 'Hong Kong is where most offshore yuan is held and traded, so its deposits, bonds and funding rates define the CNH money market.'});
    h += card('Offshore against onshore: USD/CNH minus USD/CNY (pips)', B.ts([{n: 'USD/CNH minus USD/CNY', pts: s.basis}], {h: 230, from: 2014, marks: J.episodes.map(e => [e.ym, e.ym.slice(0, 4)]).filter((m, i, a) => !a.slice(0, i).some(z => z[1] === m[1]))}), {tag: B.tag('der'), src: [{n: 'Daily USD/CNH and USD/CNY closes (finance data feed)'}], how: 'Positive values mean the offshore yuan is weaker than onshore: offshore traders are more bearish than the onshore fixing allows. Sharp falls toward or below zero usually come from a funding squeeze that makes shorting CNH expensive. Dotted lines mark the episodes below. Latest reading ' + fmt(s.basis[s.basis.length - 1][1], 1) + ' pips on ' + s.basis[s.basis.length - 1][0] + '.'});
    h += card('Peak overnight CNH HIBOR in each squeeze (%)', B.hbar(J.peaks, {unit: '%', d: 1, lw: 90, label: 'Squeeze peaks'}) + `<p class="small">Normal level: about 1.2% overnight (27 November 2026).</p>`, {tag: B.tag('obs'), src: [L('HKMA Quarterly Bulletin, March 2017', 'qb17'), L('HKMA Quarterly Bulletin, September 2024', 'qb24'), L('Yicai Global', 'yicai24'), L('MNI', 'mni25'), L('NDTV Profit (Reuters)', 'ndtv17')], how: 'Each bar is the highest overnight fixing reached in a squeeze. A rate of 60% means a one-night loan of RMB 100 million costs about RMB 164,000 in interest, against about RMB 3,300 at 1.2%.'});
    h += two(card('Hong Kong renminbi deposits (RMB bn)', B.ts([{n: 'Total deposits', pts: s.dep}, {n: 'Time deposits, % of total (right)', pts: s.dep_time, axis: 'r', dash: 1}], {h: 230, from: 2010}), {tag: B.tag('obs'), src: [HK], how: 'The deposit pool is the raw material for CNH lending. It peaked near RMB 1 trillion in 2014, halved by 2017 after the depreciation scare, and has since rebuilt. A smaller pool makes squeezes easier to engineer. Latest RMB ' + fmt(s.dep[s.dep.length - 1][1], 0) + ' bn at end-' + s.dep[s.dep.length - 1][0] + ', with ' + s.ais[s.ais.length - 1][1] + ' banks taking yuan deposits.'}),
      card('Yuan bonds in Hong Kong’s settlement system', B.ts([{n: 'CMU renminbi debt outstanding (RMB bn)', pts: s.cmu}], {h: 150, from: 2011}) + B.hbar(J.mat, {unit: '%', d: 1, lw: 100, label: 'Remaining maturity'}), {tag: B.tag('obs'), src: [L('HKMA open data: CMU renminbi debt by remaining tenor', 'hkma_cmu')], how: 'Renminbi bonds and bills lodged in the HKMA’s Central Moneymarkets Unit, including PBoC bills and Chinese government bonds. Bars split the latest month by remaining maturity: the large share under one year is the offshore money-market layer.'}));
    h += two(card('Yuan deposit rates in Hong Kong against the onshore interbank rate (%)', B.ts([{n: 'Hong Kong 3-month yuan deposit', pts: s.dr3}, {n: 'Hong Kong 12-month yuan deposit', pts: s.dr12, dash: 1}, {n: 'Onshore interbank rate', pts: s.onshore}], {h: 230, from: 2018, unit: '%'}), {tag: B.tag('obs'), src: [L('HKMA open data: renminbi deposit rates', 'hkma_dr'), {n: 'Onshore interbank rate (finance data feed)'}], how: 'Retail yuan deposit rates in Hong Kong sit well below onshore money rates because the offshore pool is mostly transactional. The gap shows why holders move cash onshore through Connect channels when allowed.'}),
      card('Use of the HKMA RMB Liquidity Facility (RMB bn, monthly average at 4pm)', B.ts([{n: 'All facilities', pts: s.rlf}, {n: 'Overnight repo', pts: s.rlf_on, dash: 1}], {h: 230, from: 2017, zero: 1}), {tag: B.tag('der'), src: [L('HKMA open data: RMB Liquidity Facility usage', 'hkma_rlf')], how: 'Monthly average of daily end-of-afternoon drawings, calculated from HKMA daily data. Rising use means banks are short of yuan late in the day; overnight drawings are the stress signal.'}));
    h += card('CNH HIBOR curve, ' + J.curve.d + ' (%)', B.hbar(J.curve.pts, {unit: '%', d: 2, lw: 70, label: 'CNH HIBOR'}), {tag: B.tag('obs'), src: [L('Treasury Markets Association, CNH HIBOR fixings', 'tma')], how: 'The daily CNH HIBOR fixings from overnight to 12 months on one day. A curve this flat and low says offshore yuan is plentiful; in a squeeze the overnight bar jumps far above the rest.'});
    h += card('The plumbing of the offshore yuan', tbl(J.plumbing, [['p', 'Part'], ['w', 'What it is'], ['m', 'Why it matters']]), {tag: B.tag('pr'), src: [L('Hong Kong government: RMB Business Facility', 'rbf'), L('Hong Kong government: PBoC swap line', 'swap'), L('HKMA PBoC bill tender', 'bills'), L('LegCo paper', 'legco')], how: 'Follow the money from the clearing bank to the funding markets and back onshore.'});
    h += card('The policy toolkit and how it hits CNH', tbl(J.toolkit.map(z => ({t: z.t, h: z.h + ' Used: ' + z.x + '.', e: z.e})), [['t', 'Tool'], ['h', 'How and when used'], ['e', 'Effect on CNH']]), {tag: B.tag('pr'), src: [L('Business Times', 'bt24'), L('MNI', 'mni25'), L('Hong Kong government: RMB Business Facility', 'rbf')]});
    h += B.mkEpisodes('CNH squeezes and dislocations', J.episodes.map(e => Object.assign({c: ETC.fx}, e)));
    h += card('What a CNH trader watches', tbl(J.watch.map(w => ({a: w[0], b: w[1]})), [['a', 'Signal'], ['b', 'What it tells you']]), {tag: B.tag('pr')});
    h += card('Worked example: the cost of a short-CNH position in a squeeze', `<ol class="mk-steps">${J.worked.map(w => `<li>${esc(w)}</li>`).join('')}</ol><p class="small">Forward points are roughly ${B.texHtml('S \\times (r_{\\mathrm{CNH}} - r_{\\mathrm{USD}}) \\times t')}, so the same squeeze also pushes CNH forward points sharply higher.</p>`, {tag: B.tag('il'), how: 'Stylised numbers using the November 2026 and January 2016 overnight fixings.'});
    return h; };
function cnhx() { $$('[data-cnh]').forEach(el => { if (el.dataset.bound) return; el.dataset.bound = 1;
  B.get(CFG.kit + 'cnh.json').then(J => { el.innerHTML = B.cnhHtml(J); }).catch(() => { el.innerHTML = ''; }); }); }

/* valuation conclusions only: positions against own history, no figures */
const VB = ['Well below', 'Low', 'Middle', 'High', 'Well above'], VQ = [['pe', 'Trailing P/E'], ['cape', 'CAPE'], ['fpe', 'Forward P/E'], ['dy', 'Dividend yield'], ['cap', 'Market value to GNI']];
const VO = ['cheaper than usual', 'close to its usual level', 'dearer than usual'], VW = ['Below world', 'Near world', 'Above world'];
const vcell = (b, on) => `<td class="vi-c vi-${b}${on ? ' vi-on' : ''}">${on ? '<span class="vi-dot"></span>' : ''}</td>`;
function vinf() { $$('[data-vinf]').forEach(el => { if (el.dataset.bound) return; el.dataset.bound = 1; const me = el.dataset.vinf;
  Promise.all([B.get(CFG.kit + 'vinf.json').catch(() => null), B.mkCat().catch(() => null)]).then(([J, CAT]) => {
    const src = [{n: (J && J.src) || VSRC[0].n, u: VSRC[0].u}];
    const nm = s => VREF[s] || cname(CAT, s);
    const M = J && J.m[me];
    if (!M) { el.innerHTML = `<h3 class="mk-h3">Index valuations</h3>` + card('Valuation against its own history', B.gap('The valuation database used for this section does not cover this market’s index, so the valuation discussion comes from the deep dive.'), {tag: B.tag('der'), src}); return; }
    const mon = (([y, m]) => ['January','February','March','April','May','June','July','August','September','October','November','December'][+m - 1] + ' ' + y)(J.asof.split('-')); 
    const rowsMe = VQ.filter(q => M.r[q[0]] !== undefined);
    const strip = `<p class="vi-sum">On readings for ${esc(mon)}, the ${esc(M.idx)} looks <b>${esc(VO[M.o])}</b> against its own past 20 years${M.vw !== undefined ? `, and its CAPE is <b>${esc(VW[M.vw].toLowerCase())}</b>` : ''}.</p>` +
      `<div class="tblw"><table class="vi-t"><thead><tr><th>Measure</th>${VB.map(b => `<th>${b}</th>`).join('')}</tr></thead><tbody>` +
      rowsMe.map(q => `<tr><td class="vi-l">${esc(q[1])}</td>${VB.map((_, i) => vcell(i, M.r[q[0]] === i)).join('')}</tr>`).join('') + '</tbody></table></div>';
    const own = card(`Valuation against its own history: ${M.idx}`, strip, {tag: B.tag('der'), src, how: 'Each row places the latest month-end reading within the past 20 years of readings for this index. Middle means a typical level; High means dearer than about two months in three; Well above means dearer than nine months in ten. Dividend yield runs the other way: a high yield means a cheap market. This section shows positions only, not the figures themselves.'});
    const keys = Object.keys(J.m), ref = ['_world', '_dm', '_em'].filter(s => J.m[s]);
    const rest = keys.filter(s => s[0] !== '_').sort((a, b) => (J.m[b].r.cape ?? -1) - (J.m[a].r.cape ?? -1) || nm(a).localeCompare(nm(b)));
    const hrow = s => { const m = J.m[s]; return `<tr class="${s === me ? 'vi-me' : ''}"><td class="vi-l">${esc(nm(s))}</td>${VQ.map(q => m.r[q[0]] === undefined ? '<td class="vi-c vi-na"></td>' : `<td class="vi-c vi-${m.r[q[0]]}">${VB[m.r[q[0]]]}</td>`).join('')}<td class="vi-w">${m.vw === undefined ? '' : VW[m.vw]}</td></tr>`; };
    const grid = `<div class="tblw"><table class="vi-t vi-g"><thead><tr><th>Market</th>${VQ.map(q => `<th>${q[1]}</th>`).join('')}<th>CAPE vs world</th></tr></thead><tbody>${ref.concat(rest).map(hrow).join('')}</tbody></table></div>`;
    const across = card('Valuation positions across markets', grid, {tag: B.tag('der'), src, how: 'The same five positions for every index covered, each against its own history, sorted by CAPE position. A market can sit High against its own past and still be cheaper than the world in level terms, which the last column shows (within 10% of the world CAPE counts as near). This market is highlighted.'});
    el.innerHTML = `<h3 class="mk-h3">Index valuations</h3>` + own + across;
  }); }); }

/* ---------- episode charts: the market's own variable, then the drivers named in the commentary ---------- */
const EK = {
  eq: {own: ['eq', 'eq_usd'], drv: ['fx', 'ff_bop_pf_eq_in', 'te_Government_Bond_10Y', 'g:vix', 'g:ust10']},
  fx: {own: ['fx'], drv: ['te_Foreign_Exchange_Reserves', 'cb_pol', 'ff_bop_pf_in', 'g:dxy', 'g:brent']},
  gb: {own: ['te_Government_Bond_10Y'], drv: ['cb_pol', 'ff_bop_pf_debt_in', 'fx', 'g:ust10', 'g:brent']},
  der: {own: ['m_Interbank_Rate', 'cb_pol'], drv: ['ib_spread', 'te_Government_Bond_10Y', 'fx', 'g:ust10', 'ff_fbil_mmifor_6m', 'ff_fbil_mifor_6m']},
  liq: {own: ['m_Interbank_Rate', 'cb_pol'], drv: ['ib_spread', 'fx', 'te_Foreign_Exchange_Reserves', 'g:ust10']},
  bank: {own: ['cb_pol', 'm_Interbank_Rate'], drv: ['fx', 'te_Government_Bond_10Y', 'g:vix']},
  cso: {own: ['te_Government_Bond_10Y'], drv: ['cb_pol', 'fx', 'g:vix', 'g:ust10']}
};
const EKT = {eq: 'What the equity market did', fx: 'What the currency did', gb: 'What government-bond yields did', der: 'What short-term rates did', liq: 'What money-market rates did', bank: 'What policy and interbank rates did', cso: 'What yields did'};
let DRVP = null; const drvGet = () => DRVP || (DRVP = B.get(CFG.kit + 'drv.json').catch(() => null));
const ymAdd = (ym, m) => { const y = +ym.slice(0, 4), mo = +ym.slice(5, 7) || 6; const t = y * 12 + mo - 1 + m; return Math.floor(t / 12) + '-' + String(t % 12 + 1).padStart(2, '0'); };
function epDraw(el, slug, CAT) {
  const box = $('.mk-epc', el); if (!box || box.dataset.done) return; box.dataset.done = 1;
  const ym = el.dataset.ym; if (!/^\d{4}-\d{2}$/.test(ym)) { box.remove(); return; }
  const K = EK[el.dataset.ek] || EK.der, extra = (el.dataset.drv || '').split(',').filter(Boolean);
  const own = K.own, drv = [...new Set(extra.concat(K.drv))].filter(k => !own.includes(k));
  const from = ymAdd(ym, -24), to = ymAdd(ym, 12);
  const NM = {}; ((CAT && CAT.cat) || []).forEach(m => { NM[m.file] = m; });
  const load = k => k.startsWith('g:') ? drvGet().then(D => D && D.s[k.slice(2)] ? {n: D.n[k.slice(2)], pts: D.s[k.slice(2)], s: D.src, sp: (D.splice || {})[k.slice(2)]} : null) : (NM[k] ? B.mkP(k).then(pf => { const d = pf && pf.d && pf.d[slug]; return d && d.pts ? {n: NM[k].n, u: d.u || NM[k].u || '', pts: d.pts, s: NM[k].s} : null; }).catch(() => null) : Promise.resolve(null));
  box.innerHTML = '<p class="small muted">Loading the series for this window…</p>';
  Promise.all(own.concat(drv).map(load)).then(R => {
    const inWin = r => r && r.pts.filter(p => String(p[0]).slice(0, 7) >= from && String(p[0]).slice(0, 7) <= to && p[1] != null).length >= 3;
    const O = R.slice(0, own.length).filter(inWin), D = R.slice(own.length).filter(inWin);
    const mk = [[ym, 'Episode']];
    if (!O.length && !D.length) { box.innerHTML = B.gap('No monthly series in the data set covers ' + from + ' to ' + to + ' for this market, so this episode is shown from the sources only.'); return; }
    const srcs = [...new Set(O.concat(D).map(r => r.s).filter(Boolean))];
    let h = '<div class="mk-epw">';
    if (O.length) h += `<div class="mk-epo"><h4>${esc(EKT[el.dataset.ek] || 'What moved')}</h4>${B.ts(O.map((r, i) => ({n: r.n, pts: r.pts, w: i ? 1.6 : 2.4, dash: i ? 1 : 0})), {h: 200, from, to, marks: mk})}</div>`;
    if (D.length) h += `<h4>What drove it</h4><div class="mk-epd">${D.map(r => `<div><b class="small">${esc(r.n)}</b>${B.ts([{n: r.n, pts: r.pts}], {h: 130, from, to, marks: mk})}</div>`).join('')}</div>`;
    h += B.how('The dashed vertical line marks the episode month. The first chart shows the market this section is about; the small charts show the variables the commentary names as drivers, over the same window from two years before to one year after. Month-end values; compare the timing of each turn with the turn in the first chart.');
    const spl = from < '2007-09' ? D.map(r => r.sp).filter(Boolean) : [];
    h += `<p class="tiny muted">${B.tag('obs')} Sources: ${esc(srcs.join(' · '))}</p>${spl.length ? `<p class="tiny muted">${B.tag('der')} Spliced history: ${esc(spl.join(' '))}</p>` : ''}</div>`;
    box.innerHTML = h;
  });
}
function epc(slug) { if (!slug) return; $$('details.mk-ep').forEach(el => { if (el.dataset.eb) return; el.dataset.eb = 1; el.addEventListener('toggle', () => { if (el.open) B.mkCat().then(CAT => epDraw(el, slug, CAT)).catch(() => epDraw(el, slug, null)); }); }); }

/* ---------- US-dollar equivalents at the latest spot rate for local-currency figures ---------- */
const UNITW = {quadrillion: 1e15, trillion: 1e12, tn: 1e12, trn: 1e12, billion: 1e9, bn: 1e9, million: 1e6, mn: 1e6, m: 1e6, crore: 1e7, 'lakh crore': 1e12, lakh: 1e5, thousand: 1e3, k: 1e3};
const parseLcu = t => { const x = String(t).replace(/,/g, '');
  /* a number with a scale word (lakh crore, billion, ...), not a percentage; or a number right after a currency sign */
  const re = /(-?\d+(?:\.\d+)?)\s*(lakh crore|quadrillion|trillion|billion|million|thousand|crore|lakh|trn|tn|bn|mn)\b/ig; let m;
  while ((m = re.exec(x))) { const v = +m[1] * UNITW[m[2].toLowerCase()]; if (isFinite(v)) return v; }
  const c = x.match(/(?:₹|\$|€|£|¥|R\$|Rp|RM|₩|₱|฿|₺|zł|Kč|Ft|lei|₪|S\/|R)\s?(-?\d+(?:\.\d+)?)(?!\s*%|\d)/); if (c) { const v = +c[1]; return isFinite(v) ? v : null; }
  return null; };
const usdW = u => { const a = Math.abs(u); return a >= 1e12 ? fmt(u / 1e12, 2) + ' trillion' : a >= 1e9 ? fmt(u / 1e9, a >= 1e11 ? 0 : 1) + ' billion' : a >= 1e6 ? fmt(u / 1e6, 0) + ' million' : fmt(u, 0); };
function usdFill(slug, C) { const els = $$('[data-lcu],[data-lcus]').filter(e => !e.dataset.usd); if (!els.length || !slug) return;
  B.mkP('fx').then(pf => { const d = pf && pf.d && pf.d[slug]; if (!d || !d.pts || !d.pts.length) return; const sp = d.pts[d.pts.length - 1], r = +sp[1]; if (!(r > 0)) return;
    els.forEach(e => { e.dataset.usd = 1; const lcu = e.dataset.lcu != null ? +e.dataset.lcu : parseLcu(e.dataset.lcus); if (lcu == null || !isFinite(lcu) || lcu === 0) return; const u = lcu / r; if (Math.abs(u) < 1e6) return;
      if (e.dataset.lcus != null) e.textContent = '≈ US$ ' + usdW(u); else e.insertAdjacentHTML('beforeend', `<small class="mk-usd"> ≈ US$${B.big(u)}</small>`); });
    $$('[data-fxnote]').forEach(n => { n.innerHTML = `US-dollar equivalents (marked ≈) convert local-currency figures at the spot rate of ${fmt(r, r < 10 ? 4 : 2)} ${esc((C && C.ccy) || 'local currency')} per US dollar on ${esc(sp[0])}. ${B.tag('der')}`; });
  }).catch(() => {}); }
/* US sector returns against the S&P 500 (sector funds, price returns) */
let SECTP = null;
function sectx() { $$('[data-sect]').forEach(el => { if (el.dataset.bound) return; el.dataset.bound = 1; (SECTP || (SECTP = B.get(CFG.kit + 'sect_us.json').catch(() => null))).then(D => { if (!D || !D.s) return;
  const spy = D.s.SPY ? D.s.SPY.yr : {}; const ys = Object.keys(spy).sort(); const ks = Object.keys(D.s).filter(k => k !== 'SPY');
  const col = v => v == null ? '' : `background:color-mix(in srgb, ${v >= 0 ? 'var(--good)' : 'var(--bad)'} ${Math.min(60, Math.abs(v) * 2.2).toFixed(0)}%, transparent)`;
  const rows = ks.map(k => ({k, n: D.s[k].n, yr: D.s[k].yr})).sort((a, b) => (b.yr[ys[ys.length - 1]] || 0) - (a.yr[ys[ys.length - 1]] || 0));
  const th = `<tr><th>Sector (fund)</th>${ys.map(y => `<th>${y}</th>`).join('')}</tr>`;
  const tr = r => `<tr><td>${esc(r.n)} (${esc(r.k)})</td>${ys.map(y => { const v = r.yr[y], e = v != null && spy[y] != null ? v - spy[y] : null; return `<td class="n" style="${col(e)}" title="${e != null ? 'Against the S&P 500: ' + (e >= 0 ? '+' : '') + fmt(e, 1) + ' points' : ''}">${v != null ? fmt(v, 1) : '–'}</td>`; }).join('')}</tr>`;
  const tb = `<div class="tblw"><table class="bd-tbl mk-t mk-heat"><thead>${th}</thead><tbody>${rows.map(tr).join('')}<tr class="mk-tot"><td><b>S&amp;P 500 (SPY)</b></td>${ys.map(y => `<td class="n"><b>${spy[y] != null ? fmt(spy[y], 1) : '–'}</b></td>`).join('')}</tr></tbody></table></div>`;
  const ly = ys[ys.length - 1]; const bars = B.hbar(rows.filter(r => r.yr[ly] != null && spy[ly] != null).map(r => [r.n, +(r.yr[ly] - spy[ly]).toFixed(1), 0, r.yr[ly] >= spy[ly] ? 'var(--good)' : 'var(--bad)']), {d: 1, lw: 190, unit: 'percentage points of price return above (right) or below (left) the S&P 500, ' + ly + ' to date', rows: 'one bar per sector fund'});
  el.innerHTML = card('Where the return came from: US sectors against the S&P 500', bars + tb + `<p class="small muted">Price returns in % for each calendar year (${esc(ly)} to ${esc(D.asof)}). Cell colour shows the gap to the S&P 500 that year: green above, red below. Sector weights were not available, so this shows which sectors led and lagged, not each sector’s weighted contribution.</p>`, {tag: B.tag('der'), src: [{n: D.src}], how: 'Read across a row to see a sector’s run of years, and down a column to see which sectors led in a given year. The bars show the latest year’s gap to the index.'}); }); }); }

const AV = B.afterView; B.afterView = (x, sub) => { if (AV) AV(x, sub); bindHB(); eqx(); sectx(); vals(); vinf(); cnhx(); epc(x && x.C && x.C.slug); usdFill(x && x.C && x.C.slug, x && x.C); };
})();
/* Official statistics: every series Econ Toolkit (or, where it has no page, the IMF and BIS directly) publishes for the market,
   grouped as growth, inflation, labour, monetary policy, banking, fiscal and balance of payments, plus a browser for every series. */
(function(){
const B = window.B, esc = B.esc, fmt = B.fmt, card = B.card, CFG = window.BDCFG;
if (!B.SUB.some(s => s[0] === 'os')) { const i = B.SUB.findIndex(s => s[0] === 'econ'); B.SUB.splice(i + 1, 0, ['os', 'Official statistics']); }
const OSP = {}, OSC = {}; const PB = window.BDJ;
window.BDJ = (k, d) => { if (k && k.indexOf('bd/os/') === 0) { const p = OSP[k]; if (p) { delete OSP[k]; p(d); } return; } return PB ? PB(k, d) : undefined; };
const load = slug => OSC[slug] || (OSC[slug] = new Promise((ok, no) => { const k = 'bd/os/' + slug + '.js'; OSP[k] = ok; const s = document.createElement('script'); s.src = CFG.store + k + '?v=os1229'; s.onerror = () => { delete OSC[slug]; no(new Error('load')); }; document.head.appendChild(s); }));
const ETKS = {US:'united-states',EA:'euro-area',NL:'netherlands',JP:'japan',GB:'united-kingdom',CH:'switzerland',CA:'canada',AU:'australia',SE:'sweden',NO:'norway',CN:'china',KR:'south-korea',IN:'india',PL:'poland',CZ:'czechia',HU:'hungary',RO:'romania',TR:'turkiye',ZA:'south-africa',BR:'brazil',MX:'mexico'};
const TOP = [['growth','Growth'],['inflation','Inflation'],['labour','Labour market'],['monetary','Monetary policy'],['banking','Banking'],['fiscal','Fiscal'],['bop','Balance of payments'],['all','Every series']];
const ML = {level:'Level', yoy:'Change on a year earlier', mom:'Change on the previous month', qoq:'Change on the previous quarter', qoq_ann:'Change on the previous quarter, annualised', ann3m:'Last 3 months on the previous 3, annualised', chg12:'Change on a year earlier (percentage points)', total:'Total', consumption:'Household consumption', investment:'Investment', government:'Government', net_trade:'Net trade', other:'Other', goods:'Goods', services:'Services', primary:'Primary income', secondary:'Secondary income', fdi:'Direct investment', portfolio:'Portfolio investment', ca_deficit:'Current-account deficit', deflator:'GDP deflator', nominal:'Nominal GDP', real:'Real GDP', revenue:'Revenue', spending:'Spending', balance:'Overall balance', interest:'Interest', change:'Change in debt ratio', growth:'Growth effect', exports:'Exports', imports:'Imports', exports_12m:'Exports, 12 months', imports_12m:'Imports, 12 months'};
const PCT = /^(fsi_|policy_rate|yield_|real_rate|unemp_rate|emp_rate|activity_rate|vacancy_rate|debt_eff_rate)/;
const unitOf = (k, m, s) => {
  if (/^(yoy|mom|qoq)$/.test(m)) return '% change';
  if (m === 'qoq_ann' || m === 'ann3m') return '% change, annualised';
  if (m === 'chg12') return 'percentage points';
  if (/_contrib_|contrib$|drivers/.test(k)) return 'percentage points';
  if (/_gdp(_|$)|gdp_4q|gdp_q|financing_4q|^debt_(hh|nfc|gov)_gdp/.test(k)) return '% of GDP';
  if (k === 'gdp_price' || k === 'trade_goods') return '% change on a year earlier';
  if (PCT.test(k) || k === 'curve_slope') return k === 'curve_slope' ? 'percentage points' : '%';
  if (k === 'import_cover') return 'months of imports';
  if (k === 'vu_ratio') return 'vacancies per unemployed person';
  if (/^(unemployed|vacancies)$/.test(k)) return 'thousands';
  if (/_cur(_|$)|_usd$/.test(k)) return 'billions';
  if (s && /index/i.test(s.u)) return 'index';
  return s && s.u && !/see label|national currency, millions \(or/.test(s.u) ? s.u : (s && s.c ? 'as labelled' : 'national currency, millions, unless the label says otherwise');
};
const FQ = s => { const f = s.fq || s.f || ''; if (/^(q|m|a|y|d)/i.test(f) && !/as source/i.test(f)) return f; const d = s.d; if (d.length < 2) return 'a'; const g = (+d[d.length - 1].slice(0, 4) * 12 + +d[d.length - 1].slice(5, 7)) - (+d[d.length - 2].slice(0, 4) * 12 + +d[d.length - 2].slice(5, 7)); return g >= 12 ? 'annual' : g >= 3 ? 'quarterly' : 'monthly'; };
const per = (d, f) => { const y = d.slice(0, 4), mo = +d.slice(5, 7); if (/^q/i.test(f)) return y + '-Q' + (Math.floor((mo - 1) / 3) + 1); if (/^a|^y/i.test(f)) return y; return d.slice(0, 7); };
const pts = (s, m) => { if (!s || !s.m[m]) return null; return s.d.map((d, i) => [d.slice(0, 7) + (/^q/i.test(s.fq || s.f) ? '' : ''), s.m[m][i]]).filter(p => p[1] != null); };
const qd = d => d; // period-start dates are kept as published
const ser = (O, k, m, n, x) => { const s = O.S[k]; if (!s || !s.m[m]) return null; return Object.assign({n: n || s.l, pts: s.d.map((d, i) => [d, s.m[m][i]]).filter(p => p[1] != null)}, x || {}); };
const last = (O, k, m) => { const s = O.S[k]; if (!s || !s.m[m]) return null; for (let i = s.d.length - 1; i >= 0; i--) if (s.m[m][i] != null) return [s.m[m][i], s.d[i], s]; return null; };
const GL = {fiscal: {primary: 'Primary deficit', interest: 'Interest bill', growth: 'Nominal GDP growth effect', other: 'Other (asset purchases, currency moves)', change: 'Change in debt ratio'}};
const lab = (O, grp, m, k) => { const st = O.settings || {}, F = st.fiscal || {}, Bk = st.banking || {}; const pi = /^p(\d)$/.exec(m), bi = /^b(\d)$/.exec(m); k = k || '';
  if (/^loans/.test(k)) { if (pi && (Bk.loan_labels || [])[pi[1] - 1]) return Bk.loan_labels[pi[1] - 1]; if (m === 'other' && Bk.loan_other) return Bk.loan_other; }
  if (/revenue/.test(k)) { if (pi && (F.revenue_labels || [])[pi[1] - 1]) return F.revenue_labels[pi[1] - 1]; if (m === 'other' && F.revenue_other) return F.revenue_other; }
  if (/spending/.test(k)) { if (pi && (F.spending_labels || [])[pi[1] - 1]) return F.spending_labels[pi[1] - 1]; if (m === 'other' && F.spending_other) return F.spending_other; }
  if (bi && (F.balance_sheet_labels || [])[bi[1] - 1]) return F.balance_sheet_labels[bi[1] - 1];
  if (/drivers/.test(k) && GL.fiscal[m]) return GL.fiscal[m];
  return ML[m] || m; };
const srcs = (O, keys) => { const out = [], seen = {}; keys.forEach(k => { const s = O.S[k]; if (!s) return; const n = s.c ? 'Calculated from the official series below' : s.s; if (n && !seen[n]) { seen[n] = 1; out.push(s.c ? {n: n + (O.via === 'etk' ? ' (calculation by Econ Toolkit)' : '')} : {n: s.s + (s.sc ? ' · ' + s.sc : ''), u: s.su || undefined}); } }); return out.concat(credit(O)); };
const credit = O => O.via === 'etk' ? [{n: 'Compiled by Econ Toolkit from the official sources named above, data fetched ' + (O.fetched || '').slice(0, 10), u: 'https://econtoolkit.com/' + (ETKS[O.code] || '')}] : [{n: 'Compiled for this desk from ' + (O.code === 'TW' ? 'DGBAS (Open Government Data License, Taiwan, version 1.0), IMF and BIS' : 'IMF and BIS') + ' releases, fetched ' + (O.fetched || '').slice(0, 10)}];
const tagOf = (O, keys) => keys.some(k => O.S[k] && O.S[k].c) ? B.tag('der') : B.tag('obs');
const has = (O, k) => !!O.S[k];
let FROM = 2010;
/* a line card from [key, metric, name, opts] rows */
const L = (O, title, rows, how, o) => { rows = rows.filter(r => has(O, r[0]) && O.S[r[0]].m[r[1]]); if (!rows.length) return ''; const S = rows.map(r => ser(O, r[0], r[1], r[2], r[3])); const u = (o && o.unit) || unitOf(rows[0][0], rows[0][1], O.S[rows[0][0]]);
  return card(esc(title), B.ts(S, Object.assign({h: 220, from: FROM, unit: u, zero: 1, oneaxis: 1}, o || {})), {tag: tagOf(O, rows.map(r => r[0])), how, src: srcs(O, rows.map(r => r[0]))}); };
/* a stacked-bar card from a multi-metric series */
const SB = (O, title, k, parts, tot, grp, how, n) => { const s = O.S[k]; if (!s) return ''; parts = parts.filter(m => s.m[m] && s.m[m].some(v => v != null)); if (!parts.length) return ''; n = n || 16;
  let idx = s.d.map((d, i) => i).filter(i => parts.some(m => s.m[m][i] != null)); idx = idx.slice(-n); if (!idx.length) return '';
  const P = idx.map(i => per(s.d[i], FQ(s))), S = parts.map((m, j) => ({n: lab(O, grp, m, k), d: idx.map(i => s.m[m][i]), c: B.pal(j)}));
  const line = tot && s.m[tot] ? {n: lab(O, grp, tot, k), d: idx.map(i => s.m[tot][i])} : null;
  return card(esc(title), B.sbar(P, S, {line, unit: unitOf(k, parts[0], s)}), {tag: B.tag(s.c ? 'der' : 'obs'), how, src: srcs(O, [k])}); };
/* scatter of two level series matched by period, last 10 years */
const SC = (O, title, kx, ky, mx, my, xl, yl, how) => { const a = O.S[kx], b = O.S[ky]; if (!a || !b || !a.m[mx] || !b.m[my]) return ''; const fa = FQ(a), fb = FQ(b); const q = /^q/i.test(fa) || /^q/i.test(fb) ? 'Q' : 'M';
  const key = d => q === 'Q' ? per(d, 'q') : d.slice(0, 7); const A = {}; a.d.forEach((d, i) => { if (a.m[mx][i] != null) A[key(d)] = a.m[mx][i]; });
  const P = []; b.d.forEach((d, i) => { const kk = key(d); if (b.m[my][i] != null && A[kk] != null && +d.slice(0, 4) >= 2015) P.push({k: kk, x: A[kk], y: b.m[my][i]}); });
  if (P.length < 4) return ''; const lastP = P[P.length - 1]; const pts2 = P.map((p, i) => ({n: i === P.length - 1 ? p.k.replace('-Q', ' Q') : '', x: p.x, y: p.y, hi: i === P.length - 1}));
  return card(esc(title), B.scatter(pts2, {xl, yl, h: 280}), {tag: B.tag('obs'), how: how + ' Each dot is one ' + (q === 'Q' ? 'quarter' : 'month') + ' since 2015; the highlighted dot is the latest (' + esc(lastP.k) + ').', src: srcs(O, [kx, ky])}); };
const two = a => { a = a.filter(Boolean); return a.length ? `<div class="bd-2">${a.join('')}</div>` : ''; };
const hdr = (t, s) => `<h3 class="os-h">${esc(t)}</h3>${s ? `<p class="muted">${s}</p>` : ''}`;
const rnd = (v, u) => v == null ? '–' : fmt(v, Math.abs(v) >= 100 ? 0 : 1) + (u === '%' || /^% /.test(u) || u === '% change' ? '%' : '');
/* historical context table: latest v long-run average, low, high and percentile */
const ctx = (O, rows) => { rows = rows.filter(r => last(O, r[0], r[1])); if (!rows.length) return '';
  const tr = rows.map(r => { const [v, d, s] = last(O, r[0], r[1]); const a = s.m[r[1]].filter((x, i) => x != null && s.d[i] >= '2001'); if (a.length < 8) return ''; const avg = a.reduce((p, c) => p + c, 0) / a.length, lo = Math.min(...a), hi = Math.max(...a), pc = Math.round(100 * a.filter(x => x <= v).length / a.length);
    return `<tr><td>${esc(r[2])}</td><td>${esc(per(d, FQ(s)).replace('-Q', ' Q'))}</td><td><b>${fmt(v, 1)}</b></td><td>${fmt(avg, 1)}</td><td>${fmt(lo, 1)}</td><td>${fmt(hi, 1)}</td><td><span class="os-pbar"><i style="width:${pc}%"></i></span> ${pc}</td></tr>`; }).join('');
  return tr ? card('Where the latest readings sit in their own history', `<div class="tblwrap"><table class="bd-tbl os-tbl"><thead><tr><th>Series</th><th>Latest period</th><th>Latest</th><th>Average since 2001</th><th>Low</th><th>High</th><th>Percentile</th></tr></thead><tbody>${tr}</tbody></table></div>`, {tag: B.tag('der'), how: 'The percentile is the share of readings since 2001 at or below the latest one: 90 means the latest reading is higher than nine in ten past readings. The bar shows the same figure.', src: srcs(O, rows.map(r => r[0]))}) : ''; };
const T = {};
T.growth = O => hdr('Growth', 'Output, its drivers and the monthly activity indicators.') +
  two([L(O, 'Real GDP growth', [['gdp', 'yoy', 'Year on year'], ['gdp', 'qoq_ann', 'Quarter on quarter, annualised', {dash: 1}]], 'Real GDP is output after inflation. The annualised quarterly rate is noisier but turns first; the year-on-year rate is smoother and lags by about two quarters.'),
    SB(O, 'What drove growth, year on year', 'gdp_contrib_y', ['consumption', 'investment', 'government', 'net_trade', 'other'], 'total', 'growth', 'Each bar splits real GDP growth into the percentage points added by each spending component. The bars add up to the black line, which is GDP growth itself.'),
    SB(O, 'What drove growth, by calendar year', 'gdp_contrib_a', ['consumption', 'investment', 'government', 'net_trade', 'other'], 'total', 'growth', 'The same split for whole calendar years, which removes seasonal noise.', 12),
    L(O, 'Nominal GDP, real GDP and the GDP deflator', [['gdp_price', 'nominal', 'Nominal GDP'], ['gdp_price', 'real', 'Real GDP', {dash: 1}], ['gdp_price', 'deflator', 'Deflator']], 'Nominal growth is roughly real growth plus the deflator. Nominal growth drives tax revenue and the debt ratio; a falling deflator, as in deflationary spells, can push nominal growth below real growth.', {oneaxis: 1}),
    L(O, 'Industrial production and retail sales', [['ip', 'yoy', 'Industrial production'], ['retail', 'yoy', 'Retail sales volume', {dash: 1}], ['gdp_monthly', 'yoy', 'Monthly GDP']], 'Year-on-year change in the monthly activity indicators, which arrive before quarterly GDP.'),
    L(O, 'Goods trade, last 3 months on a year earlier', [['trade_goods', 'exports', 'Exports'], ['trade_goods', 'imports', 'Imports', {dash: 1}]], 'Goods exports and imports in US dollars, as the change in the latest 3 months on the same 3 months a year earlier. This smooths out monthly noise and holiday timing.')]) +
  ctx(O, [['gdp', 'yoy', 'Real GDP growth, % y/y'], ['ip', 'yoy', 'Industrial production, % y/y'], ['retail', 'yoy', 'Retail sales, % y/y']]);
T.inflation = O => hdr('Inflation', 'The consumer price index, its core and services measures, momentum and the link to wages and producer prices.') +
  two([L(O, 'Inflation: headline, core and services', [['cpi_headline', 'yoy', 'Headline'], ['cpi_core', 'yoy', 'Core', {dash: 1}], ['cpi_services', 'yoy', 'Services']], 'Change on a year earlier. Core excludes the volatile items (food and energy, as defined locally); services inflation is the stickiest part and the one central banks watch for wage pass-through.'),
    L(O, 'Momentum: last 3 months annualised', [['cpi_headline', 'ann3m', 'Headline'], ['cpi_core', 'ann3m', 'Core', {dash: 1}]], 'The latest 3 months compared with the previous 3, scaled to an annual rate. It turns months before the year-on-year rate, so a gap between this and the chart on the left signals where the annual rate is heading.'),
    L(O, 'Consumer and producer prices', [['cpi_headline', 'yoy', 'Consumer prices'], ['ppi_headline', 'yoy', 'Producer prices', {dash: 1}], ['ppi_core', 'yoy', 'Producer prices, core']], 'Producer prices move first and further because they are heavy in commodities and traded goods; a wide gap tends to close as firms pass costs on.'),
    L(O, 'Prices and wages', [['cpi_headline', 'yoy', 'Consumer prices'], ['wages', 'yoy', 'Wages', {dash: 1}], ['real_wages', 'yoy', 'Real wages']], 'Wage growth above inflation means real wages are rising, which supports spending but can keep services inflation high.'),
    L(O, 'Month-on-month inflation', [['cpi_headline', 'mom', 'Headline'], ['cpi_core', 'mom', 'Core', {dash: 1}]], 'Change on the previous month. Months above about 0.2% are consistent with annual inflation above 2%; seasonal patterns matter where the source does not adjust.', {from: 2022})]) +
  ctx(O, [['cpi_headline', 'yoy', 'Headline inflation, % y/y'], ['cpi_core', 'yoy', 'Core inflation, % y/y'], ['cpi_services', 'yoy', 'Services inflation, % y/y'], ['wages', 'yoy', 'Wage growth, % y/y']]);
T.labour = O => hdr('Labour market', 'Joblessness, participation, vacancies, and the Phillips and Beveridge curves.') +
  two([L(O, 'Unemployment rate', [['unemp_rate', 'level', 'Unemployment rate']], 'Share of the labour force without work and looking for it. Turning points matter more than levels: a rise of half a point from the low has historically marked the start of downturns in many economies.'),
    L(O, 'Employment and participation (ages 15 to 64)', [['emp_rate', 'level', 'Employment rate'], ['activity_rate', 'level', 'Activity rate', {dash: 1}]], 'The employment rate is the share of working-age people in work; the activity rate adds those looking for work. Both avoid the distortion when discouraged workers stop looking.'),
    L(O, 'Job vacancies', [['vacancy_rate', 'level', 'Vacancy rate'], ['vu_ratio', 'level', 'Vacancies per unemployed person', {dash: 1}]], 'Unfilled jobs as a share of all jobs, and vacancies per jobless person. A ratio above 1 means more open jobs than people looking, a sign of a tight market and wage pressure.'),
    L(O, 'Unemployed and vacancies (thousands)', [['unemployed', 'level', 'Unemployed'], ['vacancies', 'level', 'Vacancies', {dash: 1}]], 'The levels behind the ratio.'),
    SC(O, 'Phillips curve: unemployment against wage growth', 'unemp_rate', 'wages', 'level', 'yoy', 'Unemployment rate, %', 'Wage growth, % y/y', 'A downward slope means wages rise faster when unemployment is low.'),
    SC(O, 'Beveridge curve: unemployment against vacancies', 'unemp_rate', 'vacancy_rate', 'level', 'level', 'Unemployment rate, %', 'Vacancy rate, %', 'Moving down and to the left along the curve means cooling demand for labour; a shift outwards means worse matching of workers to jobs.')]) +
  ctx(O, [['unemp_rate', 'level', 'Unemployment rate, %'], ['emp_rate', 'level', 'Employment rate, %'], ['vacancy_rate', 'level', 'Vacancy rate, %']]);
const meet = O => { const P = (O.meet && O.meet.past) || []; if (!P.length) return ''; const r = P.slice(-14).reverse();
  return card('Recent policy-rate changes', `<div class="tblwrap"><table class="bd-tbl os-tbl"><thead><tr><th>Date</th><th>New rate</th><th>Change</th><th>Size</th></tr></thead><tbody>${r.map(m => { const c = +m.change || 0; const w = Math.min(100, Math.abs(c) * 100); return `<tr><td>${esc(m.date || '')}</td><td><b>${fmt(m.rate, 2)}%</b></td><td>${c > 0 ? '+' : ''}${fmt(c, 2)} pp</td><td><span class="os-pbar ${c < 0 ? 'neg' : ''}"><i style="width:${w}%"></i></span></td></tr>`; }).join('')}</tbody></table></div>`, {tag: B.tag('obs'), how: 'Each row is a meeting at which the policy rate changed, newest first. The bar length is the size of the move (a full bar is 1 percentage point or more); red bars are cuts.', src: [{n: 'Central bank policy announcements'}].concat(credit(O))}); };
T.monetary = O => hdr('Monetary policy', 'The policy rate against inflation, the real rate and the yield curve.') +
  two([L(O, 'Policy rate and inflation', [['policy_rate', 'level', 'Policy rate'], ['cpi_headline', 'yoy', 'Headline inflation', {dash: 1}], ['cpi_core', 'yoy', 'Core inflation']], 'When the policy rate sits above inflation, policy is restrictive in real terms; when below, it is supportive.', {unit: '%', oneaxis: 1}),
    L(O, 'Real policy rate', [['real_rate', 'level', 'Policy rate minus headline inflation'], ['real_rate_core', 'level', 'Policy rate minus core inflation', {dash: 1}]], 'The policy rate minus inflation, a rough measure of how tight policy is. Compare it with estimates of the neutral real rate, which for most economies are put at 0 to 2%.'),
    L(O, 'Policy rate and government bond yields', [['policy_rate', 'level', 'Policy rate'], ['yield_short', 'level', (O.S.yield_short || {}).l || 'Short yield', {dash: 1}], ['yield_10y', 'level', '10-year yield']], 'Short yields track expected policy over the next year or two; the 10-year yield adds expected policy further out plus a term premium.', {unit: '%', oneaxis: 1}),
    L(O, 'Yield-curve slope (10-year minus short yield)', [['curve_slope', 'level', 'Slope']], 'A negative slope (an inverted curve) means markets expect rate cuts, and has often come before recessions.'),
    meet(O)]);
T.banking = O => { const ll = (O.settings || {}).banking || {}; const lp = ['p1', 'p2', 'p3', 'p4', 'p5'].filter(m => O.S.loans_contrib && O.S.loans_contrib.m[m]);
  return hdr('Banking', 'Credit growth, bank capital, liquidity, asset quality, profitability, house prices and private debt.') +
  two([SB(O, 'Loan growth and what drove it', 'loans_contrib', lp, 'total', 'banking', 'Year-on-year growth in loans, split into the percentage points added by each borrower group. The bars add up to the line.' + (ll.loan_scope ? ' Coverage: ' + ll.loan_scope + '.' : ''), 20),
    L(O, 'Capital ratios', [['fsi_car', 'level', 'Total regulatory capital'], ['fsi_t1', 'level', 'Tier 1'], ['fsi_cet1', 'level', 'Common equity tier 1', {dash: 1}]], 'Capital as a share of risk-weighted assets. The Basel minimums are 8% total, 6% tier 1 and 4.5% common equity before buffers; most systems run well above them.', {from: 2008}),
    L(O, 'Leverage', [['fsi_lev', 'level', 'Tier 1 capital to total assets']], 'Capital against unweighted assets, the backstop to risk weights. The Basel floor is 3%.', {from: 2008}),
    L(O, 'Liquidity', [['fsi_lcr', 'level', 'Liquidity coverage ratio'], ['fsi_nsfr', 'level', 'Net stable funding ratio', {dash: 1}]], 'The liquidity coverage ratio is liquid assets against 30 days of stressed outflows; the net stable funding ratio is stable funding against long-term assets. Both have a 100% minimum.', {from: 2015}),
    L(O, 'Liquid assets', [['fsi_liq_ta', 'level', 'Liquid assets to total assets'], ['fsi_liq_st', 'level', 'Liquid assets to short-term liabilities', {dash: 1}]], 'The older, simpler liquidity measures, available for more countries and further back.', {from: 2008}),
    L(O, 'Non-performing loans', [['fsi_npl', 'level', 'Non-performing loans to gross loans']], 'Loans 90 days or more overdue, or unlikely to be repaid, as a share of all loans.', {from: 2008}),
    L(O, 'Provisions against non-performing loans', [['fsi_prov', 'level', 'Provisions to non-performing loans']], 'How much of the bad-loan book is already written down. Below about 50% leaves more loss to come through earnings or capital.', {from: 2008}),
    L(O, 'Return on equity', [['fsi_roe', 'level', 'Return on equity']], 'Profit as a share of shareholders\u2019 equity. Above the cost of equity (about 10 to 12% in most markets) banks can build capital from earnings.', {from: 2008}),
    L(O, 'Return on assets', [['fsi_roa', 'level', 'Return on assets']], 'Profit as a share of total assets; about 1% is a common benchmark.', {from: 2008}),
    L(O, 'House prices', [['house_prices', 'yoy', 'Nominal'], ['house_prices_real', 'yoy', 'Real (after inflation)', {dash: 1}]], 'Year-on-year change in residential property prices from the BIS series.'),
    L(O, 'Private and government debt', [['debt_hh_gdp', 'level', 'Households'], ['debt_nfc_gdp', 'level', 'Non-financial companies', {dash: 1}], ['debt_gov_gdp', 'level', 'Government']], 'Debt by borrowing sector as a share of GDP, from the BIS credit statistics. Fast rises in private debt relative to trend have been the most reliable early warning of banking stress.', {from: 2000, oneaxis: 1})]); };
T.fiscal = O => { const gg = has(O, 'gg_fiscal_gdp'); const fk = gg ? 'gg_fiscal_gdp' : 'fiscal_12m_gdp', dk = gg ? 'gg_debt_drivers_y' : 'debt_drivers_fy';
  const rk = ['revenue_fy_gdp', 'revenue_cy_gdp', 'gg_revenue_y_gdp'].find(k => has(O, k)), sk = ['spending_fy_gdp', 'spending_cy_gdp', 'gg_spending_y_gdp'].find(k => has(O, k));
  const parts = k => k ? ['p1', 'p2', 'p3', 'p4', 'other'].filter(m => O.S[k].m[m]) : [];
  return hdr('Fiscal', 'Revenue, spending, the balance, debt and what has driven the debt ratio.' + (gg ? ' Shown for general government (federal, state and local).' : '')) +
  two([L(O, 'Revenue and spending', [[fk, 'revenue', 'Revenue'], [fk, 'spending', 'Spending', {dash: 1}]], 'Over the latest 12 months or the latest year, as a share of GDP. The gap between the lines is the deficit.', {from: 2000}),
    L(O, 'Overall balance, primary balance and interest', [[fk, 'balance', 'Overall balance'], [fk, 'primary', 'Primary balance (before interest)', {dash: 1}], [fk, 'interest', 'Interest']], 'The primary balance leaves out interest. The interest bill is the gap between the primary and overall balances.', {from: 2000}),
    L(O, 'Government debt', [['debt_gdp_official', 'level', 'Gross debt (official)'], ['debt_gdp', 'level', 'Gross debt', {dash: 1}], ['debt_gov_gdp', 'level', 'Debt at nominal value (BIS)']], 'General government gross debt as a share of GDP.', {from: 2000, oneaxis: 1}),
    SB(O, 'What changed the debt ratio', dk, ['primary', 'interest', 'growth', 'other'], 'change', 'fiscal', 'The yearly change in debt to GDP split into the primary deficit, the interest bill, the effect of nominal GDP growth (negative, because growth shrinks the ratio) and other items such as asset purchases and currency moves. The bars add up to the line.', 14),
    L(O, 'Effective interest rate on government debt', [['debt_eff_rate', 'level', 'Interest paid over debt outstanding']], 'Interest paid in a year over the debt at the start of it. It moves slowly towards market yields as old debt is refinanced; when it sits below nominal GDP growth, the debt ratio can fall even with a small primary deficit.', {from: 2000}),
    rk ? SB(O, 'Revenue by source', rk, parts(rk), 'total', 'fiscal', 'Each bar splits revenue into its main sources as a share of GDP.', 12) : '',
    sk ? SB(O, 'Spending by type', sk, parts(sk), 'total', 'fiscal', 'Each bar splits spending into its main types as a share of GDP.', 12) : '',
    has(O, 'bs_gdp') ? SB(O, 'Public-sector balance sheet', 'bs_gdp', ['b1', 'b2', 'b3'], null, 'fiscal', 'The public sector\u2019s assets and liabilities as a share of GDP.', 14) : '']) + (O.code === 'CN' ? cnDebt() : ''); };

/* China: local-government debt (paraphrased and credited) */
const CNSRC = [{n: 'The Financial Lens, guest essay by Dr Anthony W. D. Anastasi, The economics of Chinese debt (2 Dec 2026), paraphrased', u: 'https://thefinanciallens1.substack.com/p/the-economics-of-chinese-debt'}, {n: 'IMF Departmental Paper DP/2026/019 (Sept 2026)', u: 'https://doi.org/10.5089/9798229047272.087'}, {n: 'IMF Working Paper WP/23/154', u: 'https://www.imf.org/-/media/files/publications/wp/2023/english/wpiea2023154-print-pdf.pdf'}, {n: 'IMF 2025 Article IV, China', u: 'https://www.imf.org/-/media/files/publications/cr/2026/english/1chnea2026001-source-pdf.pdf'}, {n: 'State Council, Nov 2024 debt-swap announcement', u: 'https://english.www.gov.cn/news/202411/08/content_WS672dfefec6d0868f4e8ecbdf.html'}, {n: 'World Bank China Economic Update (July 2026)', u: 'https://www.worldbank.org/en/news/press-release/2026/07/07/rebalancing-growth-china-economic-update'}];
const cnBar = (l, v, mx, u) => `<tr><td>${esc(l)}</td><td><b>${fmt(v, v % 1 ? 1 : 0)}${u}</b></td><td><span class="os-pbar" style="width:160px"><i style="width:${Math.min(100, v / mx * 100)}%"></i></span></td></tr>`;
const cnDebt = () => hdr('Local-government debt', 'Why China\u2019s official debt figure understates what local governments owe, and what Beijing is doing about it.') + two([
  card('Local-government debt in figures', `<div class="tblwrap"><table class="bd-tbl os-tbl"><thead><tr><th>Measure</th><th>Value</th><th>Size</th></tr></thead><tbody>${[
    ['Local government plus financing vehicles, end-2025 (% of GDP)', 90, 100, '%'], ['Financing-vehicle (LGFV) debt alone (% of GDP)', 51, 100, '%'], ['LGFV debt issued by vehicles whose earnings do not cover interest (%)', 95, 100, '%'],
    ['Local governments\u2019 share of all government spending (%)', 85, 100, '%'], ['Local governments\u2019 share of all government revenue (%)', 50, 100, '%'], ['Land sales at their peak, share of local revenue (%)', 40, 100, '%'],
    ['Fall in property sales from peak, to Dec 2025 (%)', 50, 100, '%'], ['Fall in housing starts from peak, to Dec 2025 (%)', 80, 100, '%']].map(r => cnBar(...r)).join('')}</tbody></table></div>`,
    {tag: B.tag('obs'), how: 'Each bar is out of 100. The first two rows are the IMF\u2019s augmented debt measure, which adds the off-budget borrowing of local financing vehicles to the official figure. The spending and revenue rows show the mismatch left by the 1994 tax-sharing reform: local governments do most of the spending but collect about half of the revenue.', src: CNSRC}),
  card('How the gap opened, with worked numbers', `<div class="tblwrap"><table class="bd-tbl os-tbl"><thead><tr><th>Step</th><th>Numbers</th></tr></thead><tbody>
    <tr><td>Official debt fell after 2008</td><td>17.8% to 16% of GDP, 2008 to 2013</td></tr>
    <tr><td>while the augmented deficit soared</td><td>Peak 11.1% of GDP in 2009</td></tr>
    <tr><td>Local revenue shrank</td><td>17.9% to 13.6% of GDP by 2023\u201324 (fall 4.3 pp, about 2.6 pp from property)</td></tr>
    <tr><td>Property squeezed</td><td>Three red lines on developer borrowing, Aug 2020</td></tr>
    <tr><td>Debt swap, Nov 2024</td><td>RMB 6tn + RMB 800bn \u00d7 5 years = RMB 10tn</td></tr>
    <tr><td>Bank recapitalisation, 2025</td><td>RMB 500bn special treasury bonds for the big four state banks</td></tr></tbody></table></div>`,
    {tag: B.tag('der'), how: 'Read down the rows. Borrowing moved off the budget into financing vehicles, so the official ratio fell while total borrowing rose. When land sales collapsed, the vehicles lost the income that serviced them. The swap replaces costly hidden debt with cheaper official bonds: it lowers the interest bill but does not shrink the stock. The essay argues the cost falls on households and savers through low deposit rates, and that lasting repair needs a shift of revenue to local governments and of growth towards consumption, citing the 2022 Guizhou restructuring and Shenzhen\u2019s personal-bankruptcy rules as early steps.', src: CNSRC})]);
T.bop = O => hdr('Balance of payments', 'The current account, how it is financed, the investment position and reserves.') +
  two([SB(O, 'Current account and its parts (latest 4 quarters)', 'ca_gdp_4q', ['goods', 'services', 'primary', 'secondary'], 'total', 'bop', 'Rolling 4-quarter sums as a share of GDP. Goods and services are trade; primary income is interest, dividends and wages; secondary income is remittances and aid. The bars add up to the line.', 20),
    SB(O, 'How the current account is financed (latest 4 quarters)', 'financing_4q', ['fdi', 'portfolio', 'other'], 'ca_deficit', 'bop', 'Net capital inflows by type, as a share of GDP. Direct investment is the stickiest; portfolio and other flows (bank loans, deposits) can reverse fast. The line is the current-account deficit that the inflows have to cover.', 20),
    L(O, 'Net international investment position', [['niip_gdp', 'level', 'Net foreign assets minus liabilities']], 'Positive means the country owns more foreign assets than foreigners own of it. Large negative positions leave a country more exposed to sudden stops.', {from: 2000}),
    L(O, 'Official reserves', [['reserves_gdp', 'level', 'Reserves, % of GDP']], 'Foreign-exchange reserves held by the central bank.', {from: 2000}),
    L(O, 'Import cover', [['import_cover', 'level', 'Months of imports']], 'Reserves divided by monthly imports. Three months is the traditional minimum for emerging markets.', {from: 2000}),
    L(O, 'Exchange rate', [['fx_usd', 'level', (O.S.fx_usd || {}).l || 'Exchange rate']], 'Monthly average from the central bank or statistics office.', {unit: (O.S.fx_usd || {}).l || 'exchange rate'})]);
/* every series */
const allv = O => { const ks = Object.keys(O.S).sort((a, b) => O.S[a].l.localeCompare(O.S[b].l)); const opt = ks.map(k => `<option value="${esc(k)}">${esc(O.S[k].l)}${O.S[k].c ? ' (derived)' : ''}</option>`).join('');
  const rows = ks.map(k => { const s = O.S[k], m = s.m.level ? 'level' : (s.m.total ? 'total' : Object.keys(s.m)[0]), l = last(O, k, m); return `<tr><td>${esc(s.l)}</td><td>${l ? esc(per(l[1], FQ(s)).replace('-Q', ' Q')) : '–'}</td><td>${l ? fmt(l[0], Math.abs(l[0]) >= 100 ? 0 : 2) : '–'}</td><td>${esc(ML[m] || m)}</td><td>${esc(FQ(s))}</td><td>${s.c ? 'Derived' : 'Observed'}</td><td>${s.su ? `<a href="${esc(s.su)}" target="_blank" rel="noopener">${esc(s.s || 'source')}</a>` : esc(s.c ? 'Calculated' : (s.s || ''))}</td></tr>`; }).join('');
  return hdr('Every series', ks.length + ' series for this market. Pick any of them to chart it; the table lists the latest reading and the source of each.') +
    card('Chart any series', `<div class="os-pick"><label>Series <select id="os-k">${opt}</select></label> <label>Measure <select id="os-m"></select></label></div><div id="os-ch"></div>`, {tag: B.tag('obs'), how: 'Choose a series, then a measure: the level as published, or the growth rates and changes calculated from it. Derived series are calculations from the official ones.', src: credit(O)}) +
    card('All series, latest readings', `<div class="tblwrap os-scroll"><table class="bd-tbl os-tbl"><thead><tr><th>Series</th><th>Latest period</th><th>Latest</th><th>Measure</th><th>Frequency</th><th>Tag</th><th>Source</th></tr></thead><tbody>${rows}</tbody></table></div>`, {tag: B.tag('obs'), how: 'One row per series. The latest value is the level where one exists, otherwise the total. Follow the source link for the original release.', src: credit(O)}); };
T.all = allv;
const kpis = O => { const K = [['gdp', 'yoy', 'Real GDP, % y/y'], ['cpi_headline', 'yoy', 'Inflation, % y/y'], ['cpi_core', 'yoy', 'Core inflation, % y/y'], ['unemp_rate', 'level', 'Unemployment, %'], ['policy_rate', 'level', 'Policy rate, %'], ['yield_10y', 'level', '10-year yield, %'], ['fsi_npl', 'level', 'Bad loans, % of loans'], ['ca_gdp_4q', 'total', 'Current account, % of GDP'], ['debt_gdp', 'level', 'Government debt, % of GDP']];
  const r = K.map(k => { const l = last(O, k[0], k[1]); return l ? B.kpi(fmt(l[0], 1), k[2], esc(per(l[1], FQ(l[2])).replace('-Q', ' Q'))) : ''; }).join('');
  return r ? `<div class="kpis">${r}</div>` : ''; };
const view = (O, t) => { const nav = `<nav class="os-tabs">${TOP.map(z => `<a href="#" data-ost="${z[0]}" class="${z[0] === t ? 'on' : ''}">${esc(z[1])}</a>`).join('')}</nav>`;
  const rng = `<div class="os-rng">Charts start in <select id="os-from">${[2000, 2005, 2010, 2015, 2020].map(y => `<option${y === FROM ? ' selected' : ''}>${y}</option>`).join('')}</select></div>`;
  return kpis(O) + nav + (t === 'all' ? '' : rng) + (T[t] ? T[t](O) : ''); };
let CUR = 'growth';
const bindAll = (box, O) => { box.querySelectorAll('[data-ost]').forEach(a => a.onclick = e => { e.preventDefault(); CUR = a.dataset.ost; box.innerHTML = view(O, CUR); bindAll(box, O); });
  const f = box.querySelector('#os-from'); if (f) f.onchange = () => { FROM = +f.value; box.innerHTML = view(O, CUR); bindAll(box, O); };
  const ks = box.querySelector('#os-k'), ms = box.querySelector('#os-m'), ch = box.querySelector('#os-ch');
  if (ks) { const fill = () => { const s = O.S[ks.value]; ms.innerHTML = Object.keys(s.m).map(m => `<option value="${m}">${esc(lab(O, '', m, ks.value))}</option>`).join(''); draw(); };
    const draw = () => { const s = O.S[ks.value], m = ms.value; ch.innerHTML = B.ts([{n: s.l + ' · ' + (ML[m] || m), pts: s.d.map((d, i) => [d, s.m[m][i]]).filter(p => p[1] != null)}], {h: 240, unit: unitOf(ks.value, m, s), zero: 1}) + `<p class="tiny">Source: ${s.su ? `<a href="${esc(s.su)}" target="_blank" rel="noopener">${esc(s.s)}</a>` : esc(s.c ? 'Calculated from the official series' : s.s)}${s.sc ? ' · code ' + esc(s.sc) : ''}${s.sa != null ? ' · ' + (s.sa ? 'seasonally adjusted by the source' : 'not seasonally adjusted by the source') : ''}</p>`; };
    ks.onchange = fill; ms.onchange = draw; fill(); } };
B.XV.os = x => `<p class="lede">Official statistics for ${esc((x.D && x.D.name) || x.C.name || 'this market')} in seven topics, each chart drawn from the statistics office, central bank, IMF or BIS release named under it.</p><div id="osbox"><p class="muted">Loading the official series…</p></div>`;
const AV = B.afterView; B.afterView = (x, sub) => { if (AV) AV(x, sub); if (sub !== 'os') return; const box = document.getElementById('osbox'); if (!box) return; const slug = (x.D && x.D.slug) || x.C.slug;
  load(slug).then(O => { if (!document.getElementById('osbox')) return; box.innerHTML = view(O, CUR); bindAll(box, O); }).catch(() => { box.innerHTML = B.gap('The official-statistics file for this market could not be loaded. Reload the page to try again.'); }); };
const st = document.createElement('style'); st.textContent = '.os-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:14px 0 8px}.os-tabs a{padding:5px 11px;border:1px solid var(--line,#ccd);border-radius:14px;text-decoration:none;white-space:nowrap;font-size:13px}.os-tabs a.on{background:var(--navy,#1b2a4a);color:#fff}.os-rng{font-size:13px;margin:4px 0 10px}.os-h{margin:18px 0 4px}.os-tbl td,.os-tbl th{white-space:nowrap}.os-scroll{max-height:560px;overflow:auto}.os-pbar{display:inline-block;width:70px;height:8px;background:rgba(127,127,127,.18);border-radius:4px;vertical-align:middle;overflow:hidden}.os-pbar i{display:block;height:100%;background:var(--gold,#b8860b)}.os-pbar.neg i{background:#b03a2e}.os-pick{display:flex;flex-wrap:wrap;gap:12px;margin-bottom:8px}.os-pick select{max-width:100%}'; document.head.appendChild(st);
})();
