/* Structural debates: for every market, a data build-up of the government debt path (2008 to 2031, in % of GDP, local currency
   and US dollars), the household, company and government balance sheet, and the long-running debates argued from those figures.
   A toggle switches to the region-wide deep dive. Data: IMF WEO and Fiscal Monitor (Oct 2026), BIS total credit, World Bank WDI. */
(function(){
const B = window.B, esc = B.esc, fmt = B.fmt, card = B.card, CFG = window.BDCFG;
if (!B || !B.SUB) return;
if (!B.SUB.some(s => s[0] === 'sd')) { let i = B.SUB.findIndex(s => s[0] === 'os'); if (i < 0) i = B.SUB.findIndex(s => s[0] === 'econ'); B.SUB.splice(i < 0 ? B.SUB.length : i + 1, 0, ['sd', 'Structural debates']); }
const SP = {}, SC = {}; const PB = window.BDJ;
window.BDJ = (k, d) => { if (k && k.indexOf('bd/sd/') === 0) { const p = SP[k]; if (p) { delete SP[k]; p(d); } return; } return PB ? PB(k, d) : undefined; };
const load = f => SC[f] || (SC[f] = new Promise((ok, no) => { const k = 'bd/sd/' + f + '.js'; SP[k] = ok; const s = document.createElement('script'); s.src = CFG.store + k + '?v=sd1230b'; s.onerror = () => { delete SC[f]; no(new Error('load')); }; document.head.appendChild(s); }));
const NM = {'united-states': 'United States', 'united-kingdom': 'United Kingdom', 'new-zealand': 'New Zealand', 'euro-area': 'Euro area', 'hong-kong': 'Hong Kong', 'czech-republic': 'Czechia', 'south-africa': 'South Africa', 'saudi-arabia': 'Saudi Arabia', 'united-arab-emirates': 'UAE', korea: 'Korea', turkey: 'Türkiye'};
const nm = s => NM[s] || s.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ');
const RN = {g10: 'G10 and pan-European', asia: 'Asia', cee: 'Central and Eastern Europe', mea: 'Middle East and Africa', latam: 'Latin America'};
const IMF = {n: 'IMF World Economic Outlook and Fiscal Monitor, October 2026 (DataMapper)', u: 'https://www.imf.org/external/datamapper'};
const BIS = {n: 'BIS total credit statistics', u: 'https://data.bis.org/topics/TOTAL_CREDIT'};
const WB = {n: 'World Bank World Development Indicators', u: 'https://data.worldbank.org'};
const PDF = {n: 'Secular macroeconomic debates across G10 and key emerging markets (compendium supplied for this desk), expanded and paraphrased'};
const f1 = v => v == null || !isFinite(v) ? '–' : fmt(v, 1);
const sg = v => v == null || !isFinite(v) ? '–' : (v > 0 ? '+' : '') + fmt(v, 1);
const mny = (v, c) => { if (v == null || !isFinite(v)) return '–'; const a = Math.abs(v); return c + (a >= 1e3 ? fmt(v / 1e3, a >= 1e5 ? 0 : 1) + 'tn' : fmt(v, a >= 100 ? 0 : 1) + 'bn'); };
const pbar = (v, mx, neg) => `<span class="sd-pb${neg ? ' neg' : ''}"><i style="width:${Math.max(0, Math.min(100, Math.abs(v || 0) / (mx || 1) * 100)).toFixed(0)}%"></i></span>`;
const PROJ = 2026;
let css = '.sd-tog{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0}.sd-tog a{padding:5px 12px;border:1px solid var(--line,#ccd);border-radius:14px;text-decoration:none;white-space:nowrap;font-size:13px}.sd-tog a.on{background:var(--navy,#1b2a4a);color:#fff}' +
 '.sd-t td,.sd-t th{white-space:nowrap}.sd-t td.n{text-align:right}.sd-pb{display:inline-block;width:80px;height:8px;background:rgba(127,127,127,.18);border-radius:4px;vertical-align:middle;overflow:hidden;margin-left:6px}.sd-pb i{display:block;height:100%;background:var(--gold,#b8860b)}.sd-pb.neg i{background:#b03a2e}' +
 '.sd-q{font-weight:600;margin:2px 0 8px}.sd-steps{margin:6px 0 10px 0;padding-left:22px}.sd-steps li{margin:4px 0}.sd-2c{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:8px 0}.sd-2c>div{border:1px solid var(--line,#ccd);border-radius:8px;padding:8px 12px}.sd-2c h4{margin:2px 0 6px;font-size:14px}.sd-2c ul{margin:0;padding-left:18px}.sd-2c li{margin:3px 0}' +
 '.sd-v{border-left:3px solid var(--gold,#b8860b);padding:6px 10px;margin:8px 0;background:rgba(184,134,11,.06)}.sd-eq{font-family:var(--font-mono,monospace);font-size:13px;overflow-x:auto;white-space:nowrap;padding:8px;background:rgba(127,127,127,.08);border-radius:6px}@media(max-width:600px){.sd-eq{white-space:normal;overflow-wrap:anywhere;font-size:12px}.sd-eq br+*{}}.sd-h{margin:20px 0 4px}' +
 '@media (max-width:640px){.sd-2c{grid-template-columns:1fr}}';
css += '.sd-lg{display:flex;flex-wrap:wrap;gap:4px 16px;margin:6px 0 2px;font-size:13px;line-height:1.35}.sd-lg span{display:inline-flex;align-items:center;gap:6px}.sd-lg i{display:inline-block;width:16px;height:0;border-top:3px solid;flex:none}.sd-lg i.bx{height:11px;border-top:0;border-radius:2px}.sd-lg i.ds{border-top-style:dashed}.sd-lg b{font-weight:600}' +
  '.sd-hb{display:grid;grid-template-columns:minmax(84px,max-content) 1fr auto;gap:5px 8px;align-items:center;font-size:13px;margin:6px 0}.sd-hb .l{white-space:nowrap}.sd-hb .b{height:12px;background:rgba(127,127,127,.12);border-radius:3px;overflow:hidden}.sd-hb .b i{display:block;height:100%;background:var(--navy,#1b2a4a)}.sd-hb .v{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}';
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
/* charts: legend moves out of the SVG into HTML so it reads at phone size */
const LGRX = /<(line|rect)[^>]*\/><text[^>]*class="bd-leg"[^>]*>[^<]*<\/text>/g;
const lgd = (svg, items) => svg.replace(LGRX, '') + `<div class="sd-lg">${items.map(it => `<span><i class="${it.box ? 'bx' : ''}${it.dash ? ' ds' : ''}" style="${it.box ? 'background' : 'border-top-color'}:${it.c}"></i>${esc(it.n)}${it.v ? ` <b>${esc(it.v)}</b>` : ''}</span>`).join('')}</div>`;
/* on narrow screens the 640-unit charts shrink; scale axis and value text so it renders at 11 px or more, thin crowded year labels and keep overhanging text inside the card */
const fitCharts = root => { if (!root) return; root.querySelectorAll('svg.bd-svg').forEach(svg => { const vb = svg.viewBox && svg.viewBox.baseVal; if (!vb || !vb.width) return;
  svg.style.marginLeft = ''; svg.style.width = ''; for (let it = 0; it < 3; it++) { const w = svg.getBoundingClientRect().width; if (!w) return; const k = w / vb.width, fs = k < 1.1 ? Math.min(32, 11.6 / k) : 0;
  const tx = [...svg.querySelectorAll('text.bd-ax,text.bd-end,text.bd-val')]; tx.forEach(t => { t.style.fontSize = fs ? fs + 'px' : ''; t.style.display = ''; });
  if (!fs) return; svg.querySelectorAll('text.bd-end').forEach(t => { t.style.display = 'none'; });
  const xl = tx.filter(t => t.classList.contains('bd-ax') && t.getAttribute('text-anchor') === 'middle'); const byY = {}; xl.forEach(t => { (byY[t.getAttribute('y')] = byY[t.getAttribute('y')] || []).push(t); });
  Object.values(byY).forEach(a => { a.sort((p, q) => +p.getAttribute('x') - +q.getAttribute('x')); let lastR = -1e9; a.forEach(t => { let bw = 0; try { bw = t.getBBox().width; } catch (e) {} const x = +t.getAttribute('x'); if (x - bw / 2 < lastR + fs * 0.6) t.style.display = 'none'; else lastR = x + bw / 2; }); });
  const xr = xl.filter(t => t.style.display !== 'none'); let xt = 1e9; xr.forEach(t => { try { const b = t.getBBox(); xt = Math.min(xt, b.y); } catch (e) {} });
  tx.filter(t => t.classList.contains('bd-ax') && t.getAttribute('text-anchor') === 'end').forEach(t => { try { const b = t.getBBox(); if (b.y + b.height > xt - 1) t.style.display = 'none'; } catch (e) {} });
  let bb; try { bb = svg.getBBox(); } catch (e) { return; } const lo = Math.max(0, vb.x - bb.x) * k, hi = Math.max(0, bb.x + bb.width - (vb.x + vb.width)) * k;
  if (lo + hi > 0.5) { svg.style.marginLeft = lo.toFixed(1) + 'px'; svg.style.width = `calc(100% - ${(lo + hi).toFixed(1)}px)`; } else break; } }); };
let RZ = 0; window.addEventListener('resize', () => { clearTimeout(RZ); RZ = setTimeout(() => fitCharts(document.getElementById('sdbox')), 150); });
/* ranking as HTML bars: label, bar, value */
const hbars = (r, unit) => { const mx = Math.max(...r.map(x => Math.abs(x[1])), 1); return `<div class="bd-axcap"><span><b>Bar length:</b> ${esc(unit)}</span><span><b>Rows:</b> one bar per market</span></div><div class="sd-hb">${r.map(x => `<span class="l">${esc(x[0])}</span><span class="b"><i style="width:${(Math.abs(x[1]) / mx * 100).toFixed(1)}%"></i></span><span class="v">${f1(x[1])}</span>`).join('')}</div>`; };
const tw = h => `<div class="tblwrap" style="overflow-x:auto">${h}</div>`;
const yrs = D => { const o = {}; (D.rows || []).forEach(r => o[r.y] = r); return o; };
const pbStar = (R, y) => { const a = R[y - 1], b = R[y]; if (!a || !b || a.d == null || b.i_eff == null || b.g == null) return null; return a.d * (b.i_eff - b.g) / (100 + b.g); };

/* ---------- country build-up ---------- */
const kpis = (D, R) => { const r = R[2026] || {}, r19 = R[2019] || {}, ps = pbStar(R, 2026);
  const K = [[f1(r.d) + '%', 'Government debt, % of GDP, 2026', 'IMF; ' + (r19.d != null ? sg(r.d - r19.d) + ' points since 2019' : '')],
    (D.cur.trim() === 'US$' ? [mny(r.debt_usd, 'US$'), 'Debt stock, US$, 2026', r.gdp_usd ? 'Against nominal GDP of ' + mny(r.gdp_usd, 'US$') : ''] : [mny(r.debt_lcy, D.cur), 'Debt stock, local currency, 2026', mny(r.debt_usd, 'US$')]),
    [r.int != null ? f1(r.int) + '%' : '–', 'Interest bill, % of GDP, 2026', r.int != null && r.rev ? fmt(r.int / r.rev * 100, 0) + '% of revenue' : 'Not reported separately'],
    [r.i_eff != null ? f1(r.i_eff) + '% vs ' + f1(r.g) + '%' : f1(r.g) + '%', r.i_eff != null ? 'Average rate on debt vs nominal growth' : 'Nominal GDP growth, 2026', r.i_eff != null ? 'r − g = ' + sg(r.i_eff - r.g) + ' points' : ''],
    [r.pb != null ? sg(r.pb) + '%' : sg(r.ob) + '%', r.pb != null ? 'Primary balance, % of GDP' : 'Overall balance, % of GDP', ps != null ? 'Needed to hold debt steady: ' + sg(ps) + '%' : '']];
  return `<div class="kpis">${K.map(k => B.kpi(esc(k[0]), esc(k[1]), esc(k[2]))).join('')}</div>`; };
const debtPath = (D, R) => { const rows = D.rows.filter(r => r.d != null); if (!rows.length) return '';
  const act = rows.filter(r => r.y < PROJ).map(r => [r.y + '-12-31', r.d]), prj = rows.filter(r => r.y >= PROJ - 1).map(r => [r.y + '-12-31', r.d]);
  const nd = rows.filter(r => r.nd != null).map(r => [r.y + '-12-31', r.nd]);
  const S = [{n: 'Gross debt, actual', pts: act}, {n: 'Gross debt, IMF projection', pts: prj, dash: 1}]; if (nd.length > 5) S.push({n: 'Net debt (after financial assets)', pts: nd});
  const LC = [B.pal(0), B.pal(1), B.pal(2)], lv = a => a.length ? f1(a[a.length - 1][1]) + '% in ' + a[a.length - 1][0].slice(0, 4) : '';
  const IT = S.map((s, j) => ({n: s.n, c: LC[j], dash: s.dash, v: lv(s.pts)}));
  return card('Government debt, % of GDP, 2008 to 2031', lgd(B.ts(S.map((s, j) => Object.assign({c: LC[j]}, s)), {h: 240, unit: '% of GDP', zero: 1, oneaxis: 1}), IT), {tag: B.tag('obs') + B.tag('fc'), how: 'General government gross debt as a share of GDP. The solid line is outturn to 2025; the dashed line is the IMF projection from 2026. Net debt subtracts the government\u2019s financial assets where the IMF reports it.', src: [IMF]}); };
const decomp = (D, R) => { const rows = D.rows.filter(r => r.dd != null && r.y >= 2009); if (!rows.length) return '';
  const P = rows.map(r => r.y < PROJ ? String(r.y) : r.y + 'p'); const hasI = rows.some(r => r.c_i != null);
  const S = hasI ? [{n: 'Primary deficit', d: rows.map(r => r.c_pb), c: B.pal(0)}, {n: 'Interest bill', d: rows.map(r => r.c_i), c: B.pal(1)}, {n: 'Nominal GDP growth effect', d: rows.map(r => r.c_g), c: B.pal(2)}, {n: 'Other (asset purchases, currency moves, timing)', d: rows.map(r => r.c_sfa), c: B.pal(3)}]
    : [{n: 'Overall deficit', d: rows.map(r => r.c_def), c: B.pal(0)}, {n: 'Nominal GDP growth effect', d: rows.map(r => r.c_g), c: B.pal(2)}, {n: 'Other (asset purchases, currency moves, timing)', d: rows.map(r => r.c_sfa), c: B.pal(3)}];
  return card('What changes the debt ratio each year', lgd(B.sbar(P, S, {line: {n: 'Change in debt ratio', d: rows.map(r => r.dd)}, unit: 'points of GDP'}), S.map(x => ({n: x.n, c: x.c, box: 1})).concat([{n: 'Change in debt ratio', c: 'var(--text)'}])) + (hasI ? '' : B.gap('The IMF does not publish a primary balance for this market, so the interest bill cannot be split out; the bars show the overall deficit instead.')),
    {tag: B.tag('der'), how: 'Each bar splits the yearly change in debt to GDP. A primary deficit and interest push the ratio up; nominal GDP growth pulls it down because the same debt is a smaller share of a bigger economy. "Other" is what is left: asset purchases, bank rescues, currency moves on foreign-currency debt and timing. The bars add up to the black line. Years marked p are IMF projections. Growth effect = −g/(1+g) × last year\u2019s ratio.', src: [IMF]}); };
const money = (D, R) => { const usd = D.cur.trim() === 'US$'; const Y = [2008, 2019, 2024, 2026, 2031].filter(y => R[y] && R[y].gdp_lcy);
  const pbL = y => R[y].pb != null ? R[y].pb / 100 * R[y].gdp_lcy : null, pbU = y => R[y].pb != null && R[y].gdp_usd ? R[y].pb / 100 * R[y].gdp_usd : null;
  const row = (l, f, c) => `<tr><td>${esc(l)}</td>${Y.map(y => `<td class="n">${f(y) == null ? '–' : mny(f(y), c)}</td>`).join('')}</tr>`;
  const h = `<table class="bd-tbl sd-t"><thead><tr><th>${esc(D.cur.trim())} and US$, billions</th>${Y.map(y => `<th>${y}${y >= PROJ ? ' (IMF)' : ''}</th>`).join('')}</tr></thead><tbody>` +
    [['Nominal GDP', y => R[y].gdp_lcy, y => R[y].gdp_usd], ['Government debt', y => R[y].debt_lcy, y => R[y].debt_usd], ['Interest bill', y => R[y].int_lcy, y => R[y].int_usd], ['Primary balance', pbL, pbU]].map(z => usd ? row(z[0] + ', US$', z[2], 'US$') : row(z[0] + ', local currency', z[1], D.cur) + row(z[0] + ', US$', z[2], 'US$')).join('') + `</tbody></table>`;
  return card('The same path in money: local currency and US dollars', tw(h), {tag: B.tag('der'), how: 'Debt, interest and the primary balance are the IMF ratios multiplied by nominal GDP. US-dollar values use the IMF\u2019s dollar GDP, so they also move with the exchange rate. A dash means the IMF does not publish the item for this market.', src: [IMF]}); };
const equation = (D, R, name) => { const a = R[2025], b = R[2026]; if (!a || !b || a.d == null || b.g == null) return '';
  if (b.i_eff == null) { const calc = a.d / (1 + b.g / 100) - b.ob; return card('The debt equation with ' + esc(name) + '\u2019s 2026 numbers', `<div class="sd-eq">next ratio = last ratio ÷ (1 + g) + overall deficit<br>= ${f1(a.d)} ÷ (1 + ${f1(b.g)}%) + ${f1(-b.ob)} = <b>${f1(calc)}%</b> &nbsp; (IMF: ${f1(b.d)}%)</div>`, {tag: B.tag('der'), how: 'Without a separate interest figure, the overall deficit stands in for primary deficit plus interest. Any gap to the IMF figure is the "other" item in the chart above.', src: [IMF]}); }
  const calc = a.d * (1 + b.i_eff / 100) / (1 + b.g / 100) - b.pb, ps = pbStar(R, 2026);
  return card('The debt equation with ' + esc(name) + '\u2019s 2026 numbers', `<div class="sd-eq">next ratio = last ratio × (1 + i) ÷ (1 + g) − primary balance<br>= ${f1(a.d)} × (1 + ${f1(b.i_eff)}%) ÷ (1 + ${f1(b.g)}%) − (${sg(b.pb)}) = <b>${f1(calc)}%</b> &nbsp; (IMF: ${f1(b.d)}%)<br>primary balance that holds debt steady = last ratio × (i − g) ÷ (1 + g) = ${f1(a.d)} × (${f1(b.i_eff)} − ${f1(b.g)}) ÷ ${fmt(100 + b.g, 1)} = <b>${sg(ps)}%</b> &nbsp; actual: ${sg(b.pb)}%</div>`,
    {tag: B.tag('der'), how: 'i is the average interest rate paid (interest bill over last year\u2019s debt) and g is nominal GDP growth. When i is below g, debt can be held steady even with a primary deficit; when i is above g, a primary surplus is needed. Any gap between the calculated and IMF figures is the "other" item above.', src: [IMF]}); };
const sectors = (D, name) => { const S = D.sec || {}; const ks = [['hh', 'Households'], ['nfc', 'Non-financial companies'], ['gov', 'Government']].filter(k => S[k[0]] && S[k[0]].pct != null);
  if (!ks.length) return card('Who owes what: households, companies and government', B.gap('BIS does not publish sector credit for ' + esc(name) + ', and the IMF Global Debt Database has no recent household or company series for it. The government line above is the only sector shown.'), {tag: B.tag('obs'), src: [BIS]});
  const Q = ['2008-Q4', '2016-Q4', '2021-Q4']; const lq = (S[ks[0][0]].q || 'latest').replace('-', ' ');
  const hasH = ks.some(k => Object.keys(S[k[0]].hist || {}).length);
  const P = (hasH ? Q.map(q => q.replace('-', ' ')) : []).concat([lq]);
  const ser = ks.map((k, j) => ({n: k[1], d: (hasH ? Q.map(q => (S[k[0]].hist || {})[q]) : []).concat([S[k[0]].pct]), c: B.pal(j)}));
  const lc = D.cur; const t = `<table class="bd-tbl sd-t"><thead><tr><th>Sector, ${esc(lq)}</th><th>% of GDP</th>${lc.trim() === 'US$' ? '' : `<th>${esc(lc.trim())}</th>`}<th>US$</th><th>2008 Q4, % of GDP</th><th>Change since 2008</th></tr></thead><tbody>` +
    ks.map(k => { const s = S[k[0]], h = (s.hist || {})['2008-Q4']; return `<tr><td>${k[1]}</td><td class="n"><b>${f1(s.pct)}</b>${pbar(s.pct, 150)}</td>${lc.trim() === 'US$' ? '' : `<td class="n">${mny(s.lcy, lc)}</td>`}<td class="n">${mny(s.usd, 'US$')}</td><td class="n">${f1(h)}</td><td class="n">${h != null ? sg(s.pct - h) : '–'}</td></tr>`; }).join('') +
    (S.tot && S.tot.pct != null ? `<tr><td><b>Total non-financial sector</b></td><td class="n"><b>${f1(S.tot.pct)}</b></td>${lc.trim() === 'US$' ? '' : `<td class="n">${mny(S.tot.lcy, lc)}</td>`}<td class="n">${mny(S.tot.usd, 'US$')}</td><td class="n">${f1((S.tot.hist || {})['2008-Q4'])}</td><td class="n">${(S.tot.hist || {})['2008-Q4'] != null ? sg(S.tot.pct - S.tot.hist['2008-Q4']) : '–'}</td></tr>` : '') + '</tbody></table>';
  const src = S[ks[0][0]].src && /IMF/.test(S[ks[0][0]].src) ? [{n: 'IMF Global Debt Database', u: 'https://www.imf.org/external/datamapper/datasets/GDD'}] : [BIS];
  return card('Who owes what: households, companies and government', lgd(B.sbar(P, ser, {unit: '% of GDP'}), ser.map(x => ({n: x.n, c: x.c, box: 1}))) + tw(t), {tag: B.tag('obs'), how: 'Debt of each borrowing sector as a share of GDP, stacked, at four dates: just after the global financial crisis, 2016, the post-pandemic peak and the latest quarter. Household and company debt is all credit from banks, bonds and other lenders; government debt is at nominal value, so it can differ slightly from the IMF figure above. The table gives the latest stock in local currency and US dollars.', src}); };
const topic = (t, i) => card((i + 1) + '. ' + esc(t.t), `<p class="sd-q">${esc(t.q)}</p><div class="mk-prose">${B.prose(t.frame)}</div>` +
  (t.build && t.build.length ? `<h4 style="margin:10px 0 2px">Building the case from the data</h4><ol class="sd-steps">${t.build.map(b => `<li>${esc(b)}</li>`).join('')}</ol>` : '') +
  `<div class="sd-2c"><div><h4>The case that it is a problem</h4><ul>${(t.yes || []).map(b => `<li>${esc(b)}</li>`).join('')}</ul></div><div><h4>The case that it is manageable</h4><ul>${(t.no || []).map(b => `<li>${esc(b)}</li>`).join('')}</ul></div></div>` +
  (t.settle && t.settle.length ? `<h4 style="margin:8px 0 2px">What would settle it</h4><ul class="sd-steps">${t.settle.map(b => `<li>${esc(b)}</li>`).join('')}</ul>` : '') +
  `<div class="sd-v"><b>Our view.</b> ${esc(t.view)}</div>`, {tag: B.tag('fw'), how: 'The question and framing come from the compendium of long-running debates; the numbered steps fill them with the latest official figures for this market, and both sides are argued before the view.', src: (t.src || []).concat([PDF, IMF])});
const country = (O, name) => { const D = O.data; if (!D) return B.gap('The IMF publishes no fiscal series for ' + esc(name) + '.') + (O.topics || []).map(topic).join('');
  const R = yrs(D);
  return kpis(D, R) + `<h3 class="sd-h">The debt build-up</h3><p class="muted">The debt ratio comes first, then what moved it each year and the same figures in money, then the equation that ties them together and who in the economy owes what.</p>` +
    `<div class="bd-2">${debtPath(D, R)}${decomp(D, R)}</div>` + money(D, R) + equation(D, R, name) + sectors(D, name) +
    `<h3 class="sd-h">The debates</h3>` + debates(O, 'sdt-' + (O.slug || 'x') + '-'); };

/* ---------- deep topics: visual first, essay below ---------- */
const TG = k => ({obs: '<span class="tag ev">Observed</span>', der: '<span class="tag il">Derived</span>', proj: '<span class="tag il">Projection</span>', fc: '<span class="tag il">Projection</span>'}[k] || '');
const P_ = a => (a || []).map(p => `<p>${esc(p)}</p>`).join('');
const dchart = c => { let base = 0; const ser = c.ser.map(s => { const col = s.pair != null ? null : B.pal(base++); return Object.assign({}, s, {c: col}); });
  ser.forEach(s => { if (s.c == null) s.c = ser[s.pair].c; });
  const last = s => s.pts.length ? f1(s.pts[s.pts.length - 1][1]) + ' in ' + s.pts[s.pts.length - 1][0].slice(0, 4) : '';
  const svg = B.ts(ser.map(s => ({n: s.n, pts: s.pts, c: s.c, dash: s.dash})), {h: window.innerWidth < 600 ? 330 : 230, unit: c.unit, zero: c.zero ? 1 : 0, oneaxis: 1, nolast: 1});
  return `<figure class="sd-fig"><figcaption><b>${esc(c.t)}</b> ${String(c.tag || '').split(' ').map(TG).join('')}</figcaption>${lgd(svg, ser.map(s => ({n: s.n, c: s.c, dash: s.dash, v: last(s)})))}` +
    `<p class="sd-read"><b>How to read this chart.</b> ${esc(c.how)}</p><p class="sd-take"><b>Takeaway.</b> ${esc(c.take)}</p>${B.src((c.src || []).map(x => ({n: x[0], u: x[1]})))}</figure>`; };
const dpeer = c => { const mx = Math.max(...c.rows.map(r => Math.abs(r[1])), 1);
  return `<figure class="sd-fig"><figcaption><b>${esc(c.t)}</b> ${TG(c.tag)}</figcaption><div class="bd-axcap"><span><b>Bar length:</b> ${esc(c.unit)}</span><span><b>Rows:</b> one bar per market, this market highlighted</span></div>` +
    `<div class="sd-hb">${c.rows.map(r => `<span class="l${r[3] ? ' hi' : ''}">${esc(r[0])}</span><span class="b"><i style="width:${(Math.abs(r[1]) / mx * 100).toFixed(1)}%;${r[3] ? 'background:var(--gold,#b8860b)' : ''}${r[1] < 0 ? ';opacity:.45' : ''}"></i></span><span class="v${r[3] ? ' hi' : ''}">${f1(r[1])}${r[2] && r[2] !== '2026' ? ` <small class="muted">${esc(r[2])}</small>` : ''}</span>`).join('')}</div>` +
    `<p class="sd-read"><b>How to read this chart.</b> ${esc(c.how)}${c.rows.some(r => r[1] < 0) ? ' Pale bars are negative values.' : ''}</p><p class="sd-take"><b>Takeaway.</b> ${esc(c.take)}</p>${B.src((c.src || []).map(x => ({n: x[0], u: x[1]})))}</figure>`; };
const dtopic = (t, i, pre) => { const id = (pre || 'sdt') + i;
  const h = s => `<h4 class="sd-sh">${s}</h4>`;
  let b = `<p class="sd-q">${esc(t.q)}</p>`;
  if (t.min) b += `<div class="sd-min"><b>In one minute</b><ul>${t.min.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
  if (t.zero) b += h('Start from zero') + `<div class="sd-zero">${t.zero.map(z => `<div><b>${esc(z[0])}</b><p>${esc(z[1])}</p></div>`).join('')}</div>`;
  if (t.flow) b += h('How it works, step by step') + `<ol class="sd-flow">${t.flow.map((f, k) => `<li><span class="n">${k + 1}</span><div><b>${esc(f[0])}</b><p>${esc(f[1])}</p></div></li>`).join('')}</ol>`;
  if (t.kf) b += h('The numbers that matter') + `<div class="sd-kfl">${t.kf.map(r => `<div class="r"><span class="m">${esc(r[0])}</span><b class="v">${esc(r[1])}</b><span class="s">${esc(r[2])} ${TG(r[3])} ${r[4][1] ? `<a href="${esc(r[4][1])}" target="_blank" rel="noopener">${esc(r[4][0])}</a>` : esc(r[4][0])}</span></div>`).join('')}</div>`;
  if ((t.ch || []).length) b += h('The picture in charts') + `<div class="sd-figs">${t.ch.map(dchart).join('')}</div>`;
  if ((t.peer || []).length) b += h('How it compares with its peers') + `<div class="sd-figs">${t.peer.map(dpeer).join('')}</div>`;
  if (t.calc) b += h(esc(t.calc.t)) + `<ol class="sd-calc">${t.calc.steps.map(s => `<li><p>${esc(s[0])}</p>${s[1] ? `<div class="sd-m">\\(${esc(s[1])}\\)</div>` : ''}</li>`).join('')}</ol>${t.calc.res ? `<div class="sd-v"><b>What the sum says.</b> ${esc(t.calc.res)}</div>` : ''}`;
  if (t.hist) b += h('How we got here') + `<div class="sd-es">${P_(t.hist)}</div>`;
  if (t.why) b += h('Why reasonable people disagree') + `<div class="sd-kfl">${t.why.map(w => `<div class="r"><b class="m">${esc(w[0])}</b><span class="s2">${esc(w[1])}</span></div>`).join('')}</div>`;
  if (t.yes || t.no) b += `<div class="sd-2c sd-cases"><div>${h(t.yl || 'The case that it is a problem')}<div class="sd-es">${P_(t.yes)}</div></div><div>${h(t.nl || 'The case that it is manageable')}<div class="sd-es">${P_(t.no)}</div></div></div>`;
  if (t.settle) b += h('What would settle it') + `<div class="sd-kfl">${t.settle.map(r => `<div class="r"><b class="m">${esc(r[0])}</b><span class="s2"><span class="lb">Level that would matter</span> ${esc(r[1])}</span><span class="s2"><span class="lb">Where it is now</span> ${esc(r[2])}</span><span class="s2"><span class="lb">How often</span> ${esc(r[3])}</span></div>`).join('')}</div>`;
  if (t.mkt) b += h('What it means for markets') + `<div class="sd-zero sd-mkt">${t.mkt.map(m => `<div><b>${esc(m[0])}</b><p>${esc(m[1])}</p></div>`).join('')}</div>`;
  if (t.view) b += `<div class="sd-v"><b>Our view.</b>${P_(t.view)}</div>`;
  if (t.recap) b += h('Recap') + `<ul class="sd-recap">${t.recap.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  if (t.quiz) b += h('Check your understanding') + t.quiz.map(q => `<details class="sd-quiz"><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join('');
  if (t.terms) b += h('Glossary') + `<dl class="sd-gl">${t.terms.map(g => `<dt>${esc(g[0])}</dt><dd>${esc(g[1])}</dd>`).join('')}</dl>`;
  return card((i + 1) + '. ' + esc(t.t), b, {id, tag: B.tag('fw'), how: 'Each debate opens with a one-minute summary and the basic ideas, then the numbers and charts, then the essay: history, why people disagree, both cases, what would settle it, market implications and our view. Every figure is tagged Observed (published data), Derived (our arithmetic on published data) or Projection (IMF forecast).', src: (t.src || []).concat([PDF, IMF])}); };
const dlist = (D, pre) => D.length > 1 ? `<nav class="sd-toc"><b>The debates</b>${D.map((t, i) => `<a href="#" data-sdgo="${pre}${i}">${i + 1}. ${esc(t.t)}</a>`).join('')}</nav>` : '';
const debates = (O, pre) => { const D = O.deep || [], old = (O.topics || []).slice(D.length);
  const all = D.map((t, i) => dtopic(t, i, pre)).concat(old.map((t, k) => topic(t, D.length + k)));
  return all.length ? dlist(D.concat(old), pre) + all.join('') : B.gap('No structural debates are written for this market yet.'); };
css += '.sd-min{border:1px solid var(--line,#ccd);border-left:4px solid var(--navy,#1b2a4a);border-radius:8px;padding:8px 14px;margin:8px 0 12px;background:rgba(27,42,74,.04)}.sd-min ul{margin:6px 0 0;padding-left:18px}.sd-min li{margin:4px 0}' +
  '.sd-sh{margin:18px 0 6px;font-size:15px;border-bottom:1px solid var(--line,#ccd);padding-bottom:3px}.sd-zero{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px}.sd-zero>div{border:1px solid var(--line,#ccd);border-radius:8px;padding:8px 12px}.sd-zero p{margin:4px 0 0}' +
  '.sd-flow{list-style:none;margin:0;padding:0}.sd-flow li{display:flex;gap:10px;align-items:flex-start;border:1px solid var(--line,#ccd);border-radius:8px;padding:8px 12px;position:relative;margin:0 0 22px}.sd-flow li:not(:last-child)::after{content:"\\2193";position:absolute;left:22px;bottom:-21px;font-size:16px;color:var(--gold,#b8860b)}.sd-flow .n{flex:none;width:26px;height:26px;border-radius:50%;background:var(--navy,#1b2a4a);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px}.sd-flow p{margin:3px 0 0}' +
  '.sd-figs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:14px}.sd-fig{margin:0;border:1px solid var(--line,#ccd);border-radius:8px;padding:10px 12px;min-width:0}.sd-fig figcaption{margin-bottom:6px}.sd-read,.sd-take{font-size:13px;margin:6px 0}.sd-take{border-left:3px solid var(--gold,#b8860b);padding-left:8px}' +
  '.sd-calc{padding-left:22px}.sd-calc li{margin:8px 0}.sd-calc p{margin:0 0 4px}.sd-m{overflow-x:auto;padding:4px 0}.sd-es p{margin:0 0 10px;line-height:1.55}.sd-t td.w{white-space:normal;min-width:220px}.sd-kf td:last-child{white-space:normal;min-width:160px}' +
  '.sd-v p{margin:6px 0}.sd-recap li{margin:4px 0}.sd-quiz{border:1px solid var(--line,#ccd);border-radius:8px;padding:6px 12px;margin:6px 0}.sd-quiz summary{cursor:pointer;font-weight:600}.sd-quiz p{margin:6px 0 2px}.sd-gl dt{font-weight:600;margin-top:6px}.sd-gl dd{margin:2px 0 0 0}' +
  '.sd-toc{display:flex;flex-direction:column;gap:4px;border:1px solid var(--line,#ccd);border-radius:8px;padding:8px 14px;margin:8px 0 12px}.sd-toc a{text-decoration:none}.sd-hb .hi{font-weight:700}' +
  '.sd-kfl{display:grid;gap:0}.sd-kfl .r{display:grid;grid-template-columns:1fr auto;gap:2px 12px;padding:6px 0;border-bottom:1px solid var(--line,#ccd)}.sd-kfl .v{text-align:right;white-space:nowrap}.sd-kfl .s{grid-column:1/-1;font-size:12px;color:var(--muted,#667)}.sd-kfl .s .tag{margin:0 4px}.sd-kfl .s2{grid-column:1/-1;font-size:13px;line-height:1.45}.sd-kfl .lb{color:var(--muted,#667);font-size:12px;margin-right:6px}' +
  '@media(max-width:700px){.sd-2c{grid-template-columns:1fr}}';
{ const st2 = document.createElement('style'); st2.textContent = css; document.head.appendChild(st2); st.remove(); }

/* ---------- region deep dive ---------- */
const region = G => { const C = G.comp || []; const mxD = Math.max(...C.map(c => c.d || 0));
  const t1 = `<table class="bd-tbl sd-t"><thead><tr><th>Market</th><th>Debt 2026, % GDP</th><th>Since 2019</th><th>2031 (IMF)</th><th>Debt, US$</th><th>Interest, % GDP</th><th>Avg rate i</th><th>Nominal growth g</th><th>i − g</th><th>Primary balance</th><th>Needed to hold debt</th><th>Gap</th></tr></thead><tbody>` +
    C.map(c => `<tr><td>${esc(nm(c.slug))}</td><td class="n"><b>${f1(c.d)}</b>${pbar(c.d, mxD)}</td><td class="n">${c.d19 != null && c.d != null ? sg(c.d - c.d19) : '–'}</td><td class="n">${f1(c.d31)}</td><td class="n">${mny(c.debt_usd, 'US$')}</td><td class="n">${f1(c.int)}</td><td class="n">${f1(c.i)}</td><td class="n">${f1(c.g)}</td><td class="n">${c.i != null ? sg(c.i - c.g) : '–'}</td><td class="n">${sg(c.pb != null ? c.pb : null)}</td><td class="n">${sg(c.pbstar)}</td><td class="n">${c.pb != null && c.pbstar != null ? sg(c.pb - c.pbstar) : '–'}${c.pb != null && c.pbstar != null ? pbar(c.pb - c.pbstar, 8, c.pb < c.pbstar) : ''}</td></tr>`).join('') + '</tbody></table>';
  const mxS = 160; const t2 = `<table class="bd-tbl sd-t"><thead><tr><th>Market</th><th>Households</th><th>Companies</th><th>Government</th><th>Households, 2008</th></tr></thead><tbody>` +
    C.map(c => `<tr><td>${esc(nm(c.slug))}</td><td class="n">${f1(c.hh)}${c.hh != null ? pbar(c.hh, mxS) : ''}</td><td class="n">${f1(c.nfc)}${c.nfc != null ? pbar(c.nfc, mxS) : ''}</td><td class="n">${f1(c.gov)}${c.gov != null ? pbar(c.gov, mxS) : ''}</td><td class="n">${f1(c.hh08)}</td></tr>`).join('') + '</tbody></table>';
  const W = (c, k) => c.wb && c.wb[k] ? c.wb[k] : null; const wc = (c, k) => { const w = W(c, k); return w ? `${f1(w[1])} <small class="muted">${esc(w[0])}</small>` : '–'; };
  const t3 = `<table class="bd-tbl sd-t"><thead><tr><th>Market</th><th>Defence, % GDP</th><th>Defence 2010</th><th>Manufacturing, % GDP</th><th>Fertility</th><th>Aged 65+, %</th><th>Investment, % GDP</th><th>Saving, % GDP</th><th>Resource rents, % GDP</th><th>Youth unemployment, %</th></tr></thead><tbody>` +
    C.map(c => `<tr><td>${esc(nm(c.slug))}</td><td class="n">${wc(c, 'mil')}</td><td class="n">${W(c, 'mil') ? f1(W(c, 'mil')[2]) : '–'}</td><td class="n">${wc(c, 'man')}</td><td class="n">${wc(c, 'tfr')}</td><td class="n">${wc(c, 'p65')}</td><td class="n">${wc(c, 'inv')}</td><td class="n">${wc(c, 'sav')}</td><td class="n">${wc(c, 'rent')}</td><td class="n">${wc(c, 'yu')}</td></tr>`).join('') + '</tbody></table>';
  const bars = hbars(C.filter(c => c.d != null).sort((a, b) => b.d - a.d).map(c => [nm(c.slug), c.d]), 'government debt, % of GDP, 2026');
  return `<p class="lede">The ${esc(G.name)} deep dive: the same debt build-up for every market side by side, then the debates that cut across the region.</p>` +
    `<div class="bd-2">${card('Government debt across the region, 2026', bars, {tag: B.tag('obs'), how: 'General government gross debt as a share of GDP, IMF estimate for 2026.', src: [IMF]})}${card('Debt dynamics, market by market', tw(t1), {tag: B.tag('der'), how: 'i is the average rate paid on government debt and g nominal GDP growth, both for 2026. "Needed to hold debt" is the primary balance that keeps the ratio flat: last year\u2019s ratio × (i − g) ÷ (1 + g). A negative gap (red bar) means the ratio is rising.', src: [IMF]})}</div>` +
    card('Who owes what across the region, % of GDP', tw(t2), {tag: B.tag('obs'), how: 'BIS credit to households, non-financial companies and government, latest quarter, with household debt in 2008 for comparison. A dash means BIS does not cover the market.', src: [BIS]}) +
    card('The structural indicators behind the debates', tw(t3), {tag: B.tag('obs'), how: 'Latest World Bank figure, with its year in small type. Defence 2010 gives the starting point before the current rearmament.', src: [WB]}) +
    `<h3 class="sd-h">Debates across the region</h3>` + debates(G, 'sdr-' + (G.region || 'x') + '-'); };

/* ---------- view ---------- */
let MODE = 'c';
const render = (box, O, name) => { const regs = O.regions || []; const subs = O.subs || [];
  const tg = [['c', 'This market: ' + name]].concat(subs.map(s => ['s:' + s.slug, nm(s.slug)])).concat(regs.map(r => ['r:' + r, 'Region: ' + (RN[r] || r)]));
  if (!tg.some(t => t[0] === MODE)) MODE = 'c';
  const nav = tg.length > 1 ? `<nav class="sd-tog">${tg.map(t => `<a href="#" data-sdm="${esc(t[0])}" class="${t[0] === MODE ? 'on' : ''}">${esc(t[1])}</a>`).join('')}</nav>` : '';
  const done = h => { box.innerHTML = nav + h; box.querySelectorAll('[data-sdm]').forEach(a => a.onclick = e => { e.preventDefault(); MODE = a.dataset.sdm; render(box, O, name); }); if (window.renderMathInElement) try { window.renderMathInElement(box); } catch (e) {} box.querySelectorAll('[data-sdgo]').forEach(a => a.onclick = e => { e.preventDefault(); const el = document.getElementById(a.dataset.sdgo); if (el) el.scrollIntoView({behavior: 'smooth', block: 'start'}); }); requestAnimationFrame(() => fitCharts(box)); };
  if (MODE === 'c') return done(country(O, name));
  if (MODE.slice(0, 2) === 's:') { const s = subs.find(z => 's:' + z.slug === MODE); return done(`<p class="lede">${esc(nm(s.slug))} within the euro area.</p>` + country(s, nm(s.slug))); }
  box.innerHTML = nav + '<p class="muted">Loading the region deep dive…</p>';
  load('_r_' + MODE.slice(2)).then(G => done(region(G))).catch(() => done(B.gap('The region file could not be loaded. Reload the page to try again.'))); };
B.XV.sd = x => `<p class="lede">The long-running debates for ${esc((x.D && x.D.name) || x.C.name || 'this market')}, each built up from the government debt path and the household, company and government balance sheet, in % of GDP, local currency and US dollars.</p><div id="sdbox"><p class="muted">Loading the debt build-up…</p></div>`;
const AV = B.afterView; B.afterView = (x, sub) => { if (AV) AV(x, sub); if (sub !== 'sd') return; const box = document.getElementById('sdbox'); if (!box) return; const slug = (x.D && x.D.slug) || x.C.slug, name = (x.D && x.D.name) || x.C.name || nm(slug);
  load(slug).then(O => { if (!document.getElementById('sdbox')) return; render(box, O, name); }).catch(() => { box.innerHTML = B.gap('The structural-debates file for this market is not available.'); }); };
})();
