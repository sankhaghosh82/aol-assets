/* Bible desk core: helpers, data loading and charts. Every chart returns an HTML string. */
(function(){
const B = window.B = {};
const esc = B.esc = s => (s && typeof s === 'object') ? esc(B.item(s).replace(/<[^>]+>/g, '').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&amp;/g,'&')) : String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
B.$ = (s, r) => (r || document).querySelector(s);
B.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const fmt = B.fmt = (v, d) => {
  if (v == null || v === '' || isNaN(v)) return '–';
  v = +v; const a = Math.abs(v);
  if (d == null) d = a >= 1000 ? 0 : a >= 100 ? 1 : a >= 10 ? 1 : 2;
  return v.toLocaleString('en-GB', {minimumFractionDigits: d, maximumFractionDigits: d});
};
B.big = (v, u) => { // v in units; returns 1.2tn / 340bn
  if (v == null || isNaN(v)) return '–'; const a = Math.abs(v);
  if (a >= 1e12) return fmt(v/1e12, 2) + 'tn'; if (a >= 1e9) return fmt(v/1e9, a >= 1e11 ? 0 : 1) + 'bn';
  if (a >= 1e6) return fmt(v/1e6, 1) + 'm'; return fmt(v);
};
B.bn = v => { if (v == null || isNaN(v)) return '–'; const a = Math.abs(v); return a >= 1000 ? fmt(v/1000, a >= 10000 ? 1 : 2) + 'tn' : fmt(v, a >= 100 ? 0 : 1) + 'bn'; };
B.last = a => (a && a.length) ? a[a.length - 1] : null;
B.sgn = v => v == null ? '' : (v > 0 ? '+' : '') ;
const cache = {};
const JP = {};
window.BDJ = (k, d) => { const p = JP[k]; if (p) { p.ok(d); delete JP[k]; } };
const storeKey = url => { const C = window.BDCFG || {}; if (!C.store) return null; const k = C.kit || ''; if (url.startsWith(k + 'c/')) return 'bd/c/' + url.slice(k.length + 2).replace(/\.json$/, '.js'); if (url === k + 'cmp.json') return 'bd/cmp.js'; if (url === k + 'maps.json') return 'bd/maps.js'; /* market deep dives, histories and panels are served from the main site */ if (url.startsWith('desk/dd/') && C.bible) return 'bd/' + C.bible + '/dd/' + url.slice(8).replace(/\.json$/, '.js'); return null; };
const viaScript = key => new Promise((ok, no) => { JP[key] = {ok}; const s = document.createElement('script'); s.src = window.BDCFG.store + key + (window.BDCFG.sv ? '?v=' + window.BDCFG.sv : ''); s.async = true; s.onerror = () => { delete JP[key]; s.remove(); no(new Error(key)); }; s.onload = () => { s.remove(); if (JP[key]) { delete JP[key]; no(new Error(key + ' empty')); } }; document.head.appendChild(s); });
const viaFetch = url => fetch(url).then(r => { if (!r.ok) throw new Error(url + ' ' + r.status); return r.json(); });
B.get = url => cache[url] || (cache[url] = (storeKey(url) ? viaScript(storeKey(url)).catch(() => viaFetch(url)) : viaFetch(url)).catch(e => { delete cache[url]; throw e; }));
B.tryget = url => B.get(url).catch(() => null);

/* Reading aids */
B.how = t => t ? `<details class="bd-how"><summary>How to read this</summary><p>${t}</p></details>` : '';
B.src = (list) => {
  if (!list) return ''; if (!Array.isArray(list)) list = [list];
  const s = list.filter(Boolean).map(x => typeof x === 'string' ? esc(x) : (x.u ? `<a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.n)}</a>` : esc(x.n))).join(' · ');
  return s ? `<p class="src">Source: ${s}</p>` : '';
};
B.tag = k => ({obs:'<span class="tag ev">Observed</span>', der:'<span class="tag il">Derived</span>', pr:'<span class="tag">From the primer</span>', fw:'<span class="tag">Framework</span>', il:'<span class="tag il">Illustrative</span>', fc:'<span class="tag il">IMF forecast</span>'}[k] || '');
B.gap = t => `<div class="bd-gap"><b>Data gap.</b> ${t}</div>`;
B.card = (title, body, o) => { o = o || {};
  return `<section class="bd-card${o.cls ? ' ' + o.cls : ''}"${o.id ? ` id="${o.id}"` : ''}>${title ? `<div class="bd-ch"><h3>${title}</h3>${o.tag || ''}</div>` : ''}${body}${B.how(o.how)}${B.src(o.src)}</section>`;
};
B.kpi = (v, l, s, cls) => `<div class="kpi${cls ? ' ' + cls : ''}"><b>${v}</b><span>${l}</span>${s ? `<span class="tiny">${s}</span>` : ''}</div>`;
B.item = x => { if (x == null) return ''; if (typeof x !== 'object') return esc(x); if (Array.isArray(x)) return x.map(B.item).join(' · ');
  const ks = Object.keys(x).filter(k => !/^(ch|chs|chapters|at|idx|i|id|see|refs|page|pages|score|src|u|url|key|slug)$/.test(k)), head = ks.find(k => /^(point|factor|name|label|title|t|term|what|event|item|indicator|signal|q|when|date|year)$/.test(k));
  const rest = ks.filter(k => k !== head && x[k] != null && x[k] !== '').map(k => typeof x[k] === 'object' ? B.item(x[k]) : (/^(weight|level|freq|unit|date|when|year)$/.test(k) ? '<small class="muted">' + esc(x[k]) + '</small>' : esc(x[k])));
  return (head ? '<b>' + esc(x[head]) + '</b>' + (rest.length ? ': ' : '') : '') + rest.join(' '); };
B.listUl = (a, f) => a && a.length ? '<ul class="bd-ul">' + a.map(x => '<li>' + (f ? f(x) : B.item(x)) + '</li>').join('') + '</ul>' : '';
/* Lists are drawn as tables; numeric columns get an inline bar so they read like a bar chart */
const LMETA = /^(ch|chs|chapters|at|idx|i|id|see|refs|page|pages|score|src|u|url|key|slug)$/;
const hum = k => ({t: 'Item', q: 'Question', pct: '%', share_pct: 'Share, %', weight_pct: 'Weight, %'}[k] || String(k).replace(/_/g, ' ').replace(/^./, c => c.toUpperCase()));
const numOf = v => { if (typeof v === 'number') return v; if (typeof v !== 'string') return null; const m = v.trim().match(/^[-+−]?\d[\d,]*(\.\d+)?\s*(%|pp|bp)?$/); return m ? +v.replace(/[,%a-z\s]/gi, '').replace('−', '-') : null; };
const barCell = (v, mx) => { const n = numOf(v); if (n == null || !mx) return esc(v); const w = Math.max(2, Math.abs(n) / mx * 100); return `<div class="bd-lbar"><i style="width:${w}%;${n < 0 ? 'background:var(--bad)' : ''}"></i><span>${esc(v)}</span></div>`; };
B.list = (a, f) => {
  if (!a || !a.length) return '';
  if (f) return `<div class="mk-tw"><table class="bd-tbl bd-ltbl"><tbody>${a.map((x, i) => `<tr><td class="bd-ln">${i + 1}</td><td>${f(x)}</td></tr>`).join('')}</tbody></table></div>`;
  const objs = a.every(x => x && typeof x === 'object' && !Array.isArray(x));
  if (objs) {
    const ks = [...new Set(a.flatMap(x => Object.keys(x)))].filter(k => !LMETA.test(k) && a.some(x => x[k] != null && x[k] !== '' && typeof x[k] !== 'object'));
    const head = ks.find(k => /^(point|factor|name|label|title|t|term|what|event|item|indicator|signal|q|when|date|year|sector|country|holder|type)$/.test(k)) || ks[0];
    const cols = [head, ...ks.filter(k => k !== head)];
    const mx = {}; cols.forEach(k => { const ns = a.map(x => numOf(x[k])).filter(n => n != null); if (ns.length >= Math.max(2, a.length * 0.6)) mx[k] = Math.max(...ns.map(Math.abs)); });
    return `<div class="mk-tw"><table class="bd-tbl bd-ltbl"><thead><tr>${cols.map(k => `<th>${esc(hum(k))}</th>`).join('')}</tr></thead><tbody>${a.map(x => `<tr>${cols.map((k, j) => { const v = x[k] == null ? '' : x[k]; return `<td>${j === 0 ? '<b>' + esc(v) + '</b>' : (mx[k] ? barCell(v, mx[k]) : esc(v))}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  /* strings: split "Label: detail" into two columns when most items have that shape; a trailing number becomes a bar */
  const ss = a.map(x => typeof x === 'object' ? B.item(x) : esc(x));
  const split = a.filter(x => typeof x === 'string' && /^[^:]{2,60}:\s/.test(x)).length >= a.length * 0.6;
  if (split) { const rows = a.map(x => { const s = String(typeof x === 'object' ? '' : x), i = s.indexOf(':'); return i > 0 ? [s.slice(0, i), s.slice(i + 1).trim()] : ['', s]; });
    const mx = rows.map(r => numOf(r[1])).filter(n => n != null); const M = mx.length >= rows.length * 0.6 ? Math.max(...mx.map(Math.abs)) : 0;
    return `<div class="mk-tw"><table class="bd-tbl bd-ltbl"><tbody>${rows.map(r => `<tr><td><b>${esc(r[0])}</b></td><td>${M ? barCell(r[1], M) : esc(r[1])}</td></tr>`).join('')}</tbody></table></div>`; }
  return `<div class="mk-tw"><table class="bd-tbl bd-ltbl"><tbody>${ss.map((s, i) => `<tr><td class="bd-ln">${i + 1}</td><td>${s}</td></tr>`).join('')}</tbody></table></div>`;
};
B.para = t => t ? (Array.isArray(t) ? t.map(x => `<p>${esc(x)}</p>`).join('') : `<p>${esc(t)}</p>`) : '';

/* Colours */
const PAL = ['var(--navy)', 'var(--gold)', 'var(--teal)', 'var(--bad)', 'var(--good)', 'var(--blue)', 'var(--mid)', '#7a4f9a', '#8a6d3b', '#3d7d7d', '#b55d8a', '#5b6b2e'];
B.pal = i => PAL[i % PAL.length];

/* Date helpers: accept 'YYYY', 'YYYY-MM', 'YYYY-MM-DD', 'YYYY-Qn', numbers */
const tnum = B.tnum = d => {
  if (typeof d === 'number') return d < 3000 ? d + 0.5 : d;
  d = String(d); let m;
  if ((m = d.match(/^(\d{4})-Q(\d)/))) return +m[1] + (+m[2] - 0.5) / 4;
  if ((m = d.match(/^(\d{4})-(\d{2})-(\d{2})/))) return +m[1] + (+m[2] - 1) / 12 + (+m[3]) / 365;
  if ((m = d.match(/^(\d{4})-(\d{2})/))) return +m[1] + (+m[2] - 0.5) / 12;
  if ((m = d.match(/^(\d{4})/))) return +m[1] + 0.5;
  return NaN;
};
const axd = st => { st = Math.abs(st); for (let d = 0; d < 3; d++) if (Math.abs(st * 10 ** d - Math.round(st * 10 ** d)) < 1e-6) return d; return 3; };
const nice = (lo, hi, n) => {
  if (!isFinite(lo) || !isFinite(hi)) { lo = 0; hi = 1; }
  if (lo === hi) { hi = lo + 1; lo = lo - 1; }
  const span = hi - lo, step0 = span / (n || 5), mag = Math.pow(10, Math.floor(Math.log10(step0)));
  const step = [1, 2, 2.5, 5, 10].map(x => x * mag).find(x => x >= step0) || mag * 10;
  const a = Math.floor(lo / step) * step, b = Math.ceil(hi / step) * step; const t = [];
  for (let v = a; v <= b + step / 2; v += step) t.push(+v.toFixed(10));
  return {lo: a, hi: b, t, step};
};
B.nice = nice;

/* Registry for hover tooltips */
const REG = B.REG = {}; let RID = 0;


/* Readable prose: equations set out term by term, long paragraphs as bullets */
B.sents = t => String(t || '').replace(/\b(e\.g|i\.e|vs|etc|No|approx|c|cf|St|Mr|Dr)\.\s/g, '$1\u2024 ').split(/(?<=[.;!?])\s+(?=[A-Z\u20b9$\u20ac\u00a3\u00a5(\u201c"0-9])/).map(x => x.replace(/\u2024/g, '.').trim()).filter(Boolean);
B.eqParse = s => {
  const t = String(s).replace(/\.$/, ''); const i = t.indexOf(' = '); if (i < 0) return null;
  let lhs = t.slice(0, i), rhs = t.slice(i + 3), lab = '';
  const c = lhs.lastIndexOf(': '); if (c >= 0) { lab = lhs.slice(0, c); lhs = lhs.slice(c + 2); }
  if (lhs.length > 90 || /\s=\s/.test(rhs)) return null;
  const parts = rhs.split(/\s+([+\u2212\-\u00d7\u00f7/])\s+/); const terms = [['', parts[0]]]; for (let k = 1; k < parts.length; k += 2) terms.push([parts[k] === '-' ? '\u2212' : parts[k], parts[k + 1]]);
  if (terms.length < 2 && rhs.length > 80) return null;
  return {lab, lhs: lhs.charAt(0).toUpperCase() + lhs.slice(1), terms};
};
B.eqHtml = e => `<div class="bd-eq">${e.lab ? `<div class="bd-eql">${esc(e.lab.replace(/\s+is$/, ''))}</div>` : ''}<div class="bd-eqb"><div class="bd-eqr"><span class="bd-eqs"></span><span class="bd-eqt bd-eqlhs">${esc(e.lhs)}</span></div>${e.terms.map((x, k) => `<div class="bd-eqr"><span class="bd-eqs">${k === 0 ? '=' : esc(x[0])}</span><span class="bd-eqt">${esc(x[1])}</span></div>`).join('')}</div></div>`;
/* plain-text formulas such as "forward = spot x (1 + r_local x t) / (1 + r_usd x t)" -> TeX */
B.asciiTex = f => {
  let t = String(f).trim().replace(/\s+/g, ' ');
  t = t.replace(/\bmarket forward\b/gi, 'F').replace(/\b(?:quoted )?forward points?\b/gi, '\\text{fwd points}').replace(/\bforward\b/gi, 'F').replace(/\bspot\b/gi, 'S');
  t = t.replace(/(\d)\s+([A-Z]{3}(?: per [A-Z]{3})?)\s*$/, (m, d, u) => d + '\\ \\text{' + u + '}');
  t = t.replace(/\br_([A-Za-z]+(?:_[A-Za-z]+)+)\b/g, (m, c) => 'r_{\\text{' + c.replace(/_/g, ' ') + '}}');
  t = t.replace(/\br_([A-Za-z]+)\b/g, (m, c) => 'r_{\\mathrm{' + (/^(local|loc)$/i.test(c) ? 'loc' : /^(foreign|for)$/i.test(c) ? 'for' : c.toUpperCase()) + '}}');
  t = t.replace(/(r(?:_\{\\mathrm\{[A-Za-z]+\}\})?)\s[x\u00d7*]\s(t|time)\b/g, '$1\\,t');
  t = t.replace(/(?<![\\\w])([A-Z]{0,3})\$/g, (m, c) => '\\text{' + c + '\\$}').replace(/\u00a3/g, '\\text{\u00a3}');
  t = t.replace(/\b(r|t)\s[x\u00d7*]\s(t)\b/g, '$1\\,$2').replace(/(\d),(?=\d{3})/g, '$1{,}').replace(/(\d)%/g, '$1\\%');
  t = t.replace(/\s[x\u00d7*]\s/g, ' \\times ');
  t = t.replace(/(?<![\w.{])(\d[\d.]*)\s*\/\s*(\d[\d.]*)(?![\w.])/g, '\\frac{$1}{$2}');
  const fr = t.match(/^(.*?)\(([^()]+)\)\s*\/\s*\(([^()]+)\)(.*)$/); if (fr) t = fr[1] + '\\frac{' + fr[2] + '}{' + fr[3] + '}' + fr[4];
  t = t.replace(/\b([A-Za-z]{2,}(?:_[A-Za-z0-9]+)+)\b/g, (m) => '\\text{' + m.replace(/_/g, ' ') + '}');
  t = t.split(/(\\(?:text|mathrm)\{[^}]*\}|\\[A-Za-z]+)/).map((seg, k) => k % 2 ? seg : seg
    .replace(/\b([A-Z]{2,}-[a-z]{3,}|[A-Za-z][a-z]{3,}(?:[ -][a-z]{3,})*|[A-Z]{2,}[A-Z0-9]*)\b/g, (m) => '\\text{' + m + '}')).join('');
  t = t.replace(/\}\s+\\text\{/g, '}\\ \\text{').replace(/(\d)\s+\\text\{/g, '$1\\ \\text{');
  return t;
};
B.texHtml = (tex, disp) => { try { if (window.katex) return window.katex.renderToString(tex, {displayMode: !!disp, throwOnError: false}); } catch (e) {} return disp ? '\\[' + tex + '\\]' : '\\(' + tex + '\\)'; };
const FORM_RX = /((?:market )?forward|F|fair (?:futures value|value|futures)|funded spot)\s(?:=|is approximately|\u2248)\s((?:spot|S)\b[^,;]*?(?:\s[x\u00d7*]\s|\+|r_)[^,;]*?)(?=,|;|\s+(?:where|is|are|which|gives|means|so|and|before|after|when|with|for)\b|\.\s|\.$|$)/i;
B.formSent = x => { const m = String(x).match(FORM_RX); if (!m) return null; const pre = x.slice(0, m.index).replace(/[\s,.:;\-–]+$/, ''), post = x.slice(m.index + m[0].length).replace(/^[,;]\s*/, '');
  return `<p>${esc(pre ? pre + ':' : '')}</p><div class="bd-math">${B.texHtml(B.asciiTex(m[1] + (/approximately|\u2248/.test(m[0]) ? ' \\approx ' : ' = ') + m[2]), true)}</div>${post && post.replace(/[.\s]/g, '') ? `<p>${B.fmlText(post.charAt(0).toUpperCase() + post.slice(1))}</p>` : ''}`; };
/* inline: sentences keep their words; each embedded formula is typeset in place */
const SPOT_RX = /\bspot\s[x\u00d7]\s\((?:[^()]|\([^()]*\))+\)(?:\s-\s(?:expected\s)?dividends)?/;
B.fmlText = v => { const x = String(v == null ? '' : v); const m = x.match(FORM_RX);
  if (!m) { const q = x.match(SPOT_RX); if (q && x.length > q[0].length + 3) return B.fmlText(x.slice(0, q.index)) + B.texHtml(B.asciiTex(q[0]), false) + B.fmlText(x.slice(q.index + q[0].length)); return B.fmlCell(x); }
  return esc(x.slice(0, m.index)) + B.texHtml(B.asciiTex(m[1] + (/approximately|\u2248/.test(m[0]) ? ' \\approx ' : ' = ') + m[2]), false) + B.fmlText(x.slice(m.index + m[0].length)); };
B.fmlCell = v => { const t = String(v);
  if (FORM_RX.test(t) || SPOT_RX.test(t)) return B.fmlText(t);
  const ar = t.trim().replace(/\s=\s(?:approximately|about)\s/i, ' \u2248 ');
  if (/^[\d\s,.()+\-x\u00d7\/=%\u2248]+$/.test(ar) && /\d\s[x\u00d7]\s[\d(]|\d\s\/\s\d/.test(ar) && ar.length < 140) return B.texHtml(B.asciiTex(ar).replace(/\u2248/g, '\\approx '), false);
  if (/\s[x\u00d7]\s/.test(t) && t.length < 160 && !/[.;:]\s+[A-Za-z]/.test(t) && (t.match(/[A-Za-z]{4,}/g) || []).length <= 4) {
    let u = t.trim().replace(/\.$/, '');
    if (/,\s*approximately$/i.test(u)) u = u.replace(/,\s*approximately$/i, '').replace(/\s=\s(?=[^=]*$)/, ' \u2248 ');
    u = u.replace(/\s=\s(?:approximately|about)\s/gi, ' \u2248 ');
    let tx = B.asciiTex(u).replace(/\u2248/g, '\\approx ').replace(/\b([A-Z]{3})\s(?=\d)/g, '\\text{$1}\\,').replace(/(\d)\s(?:\\text\{)?(points?|bp)\}?$/, '$1\\ \\text{$2}');
    return B.texHtml(tx, false); }
  if (!/r_[A-Za-z]/.test(t)) return esc(t);
  const m = t.match(/^\s*((?:market )?forward)\s=\s(spot\b.*)$/i); if (m && !/[;,]/.test(m[2])) return B.texHtml(B.asciiTex(m[1] + ' = ' + m[2]), false);
  return esc(t).replace(/\br_([A-Za-z]+)\b/g, (z, c) => 'r<sub>' + (/^(local|loc)$/i.test(c) ? 'loc' : c.toUpperCase()) + '</sub>').replace(/\s[x]\s/g, ' \u00d7 '); };
B.prose = (t, o) => {
  o = o || {}; const min = o.min || 3;
  return String(t || '').split(/\n{2,}/).map(par => {
    const ss = B.sents(par); let out = '', run = [];
    const flush = () => { if (!run.length) return; out += run.length >= min ? `<ul class="bd-bul">${run.map(x => `<li>${SPOT_RX.test(x) ? B.fmlText(x) : esc(x)}</li>`).join('')}</ul>` : `<p>${run.map(x => SPOT_RX.test(x) ? B.fmlText(x) : esc(x)).join(' ')}</p>`; run = []; };
    ss.forEach(x => { const fm = B.formSent(x); if (fm) { flush(); out += fm; return; } const e = B.eqParse(x); if (e && e.lhs.split(' ').length <= 6) { flush(); out += B.eqHtml(e); } else run.push(x); });
    flush(); return out;
  }).join('');
};

/* Axis captions: every chart states what each axis measures and in what unit */
B.unitTidy = u => { u = String(u || '').trim(); if (!u) return ''; const m = {'percent': '%', 'percent of gdp': '% of GDP', 'points': 'index points', 'index points': 'index points', 'usd million': 'US$ million', 'usd billion': 'US$ billion', 'usd thousand': 'US$ thousand', 'basis points': 'basis points (bp)', 'bp': 'basis points (bp)'}; const k = u.toLowerCase(); if (m[k]) return m[k]; return u.replace(/\bUSD\b/g, 'US$').replace(/\bMillion\b/g, 'million').replace(/\bBillion\b/g, 'billion').replace(/\bThousand\b/g, 'thousand'); };
B.unitOf = s => { const u = s.u || (s.pts && s.pts.u) || ''; if (u) return B.unitTidy(u); const m = String(s.n || '').match(/\(([^()]*(%|US\$|\$|€|£|¥|bn|billion|million|trillion|index|bp|basis points|per |a year|a month|a quarter|years|months|days|x\b|times|points|level|lcu|local|= 100|ratio|share|births|number)[^()]*)\)\s*$/i); if (m) return m[1]; if (/% of GDP|% GDP/i.test(s.n || '')) return '% of GDP'; const c = String(s.n || '').match(/,\s*([^,]*(%|US\$|bn|billion|million|trillion|index|bp|basis points|percentage points|per |a year|years|days|times|points|= 100|currency|ratio|births|number)[^,]*)$/i); if (c) return c[1]; return ''; };
B.axcap = (ser, o, AR, span) => {
  if (o.noaxcap) return '';
  const side = r => { const us = [...new Set(ser.filter(s => (s.axis === 'r') === r).map(B.unitOf).filter(Boolean))]; return us.length ? us.join('; ') : ''; };
  let l = o.unit ? B.unitTidy(o.unit) : side(false), r = AR ? (o.unitR ? B.unitTidy(o.unitR) : side(true)) : '';
  if (!l) l = 'value as published by the source (the feed gives no unit)';
  if (AR && !r && o.unit) r = l;
  if (AR && !r) r = 'value as published by the source (the feed gives no unit)';
  const x = o.xcap || (span <= 1.5 ? 'date' : 'year (each point is one observation, plotted at its date)');
  return `<div class="bd-axcap"><span><b>Vertical axis${AR ? ', left' : ''}:</b> ${esc(l)}</span>${AR ? `<span><b>Right axis:</b> ${esc(r)} (series marked “(right)” in the key)</span>` : ''}<span><b>Horizontal axis:</b> ${esc(x)}</span></div>`;
};

/* Time-series line chart
   S = [{n, pts:[[date,v]...], c, dash, axis:'r'}], o = {h, unit, from, zero, band:[[x0,x1,label]], marks:[[date,label]], area} */
B.ts = (S, o) => {
  o = o || {}; let H2 = 0; const W = 640, H = o.h || 250, L = 46, R0 = S.some(s => s.axis === 'r') ? 590 : (S.length <= 4 ? 604 : 626), T = 14, Bt = H - (S.length > 1 ? 44 : 24);
  const from = o.from != null ? tnum(o.from) : -Infinity, to = o.to != null ? tnum(o.to) : Infinity;
  const ser = S.filter(s => s && s.pts && s.pts.length).map((s, i) => Object.assign({c: B.pal(i)}, s, {p: s.pts.map(p => [tnum(p[0]), p[1] == null ? null : +p[1], p[0]]).filter(p => p[0] >= from && p[0] <= to && !isNaN(p[0]))}));
  if (!ser.length || !ser.some(s => s.p.some(p => p[1] != null))) return B.gap(o.gap || 'No observations were available for this series.');
  /* automatic second axis: a series whose own range is under a fifth of the combined range moves to the right axis */
  if (!o.oneaxis && ser.length >= 2 && !ser.some(s => s.axis === 'r')) {
    const rg = ser.map(s => { const v = s.p.map(p => p[1]).filter(v => v != null && isFinite(v)); return v.length ? [Math.min(...v), Math.max(...v)] : null; });
    const ok = rg.filter(Boolean); if (ok.length >= 2) {
      const lo = Math.min(...ok.map(r => r[0])), hi = Math.max(...ok.map(r => r[1])), all = hi - lo;
      const own = rg.map(r => r ? r[1] - r[0] : 0), big = own.indexOf(Math.max(...own));
      const right = rg.map((r, i) => !!r && i !== big && own[i] > 0.05 * Math.max(Math.abs(r[0]), Math.abs(r[1])) && own[i] * 5 < all);
      if (right.some(Boolean) && right.some((x, i) => !x && rg[i])) ser.forEach((s, i) => { if (right[i]) { s.axis = 'r'; s.auto = 1; } });
    }
  }
  const R = ser.some(s => s.axis === 'r') ? 590 : R0;
  let xs = [], yl = [], yr = [];
  ser.forEach(s => s.p.forEach(p => { xs.push(p[0]); if (p[1] != null) (s.axis === 'r' ? yr : yl).push(p[1]); }));
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  const mk = (ys) => { if (!ys.length) return null; let lo = Math.min(...ys), hi = Math.max(...ys); if (o.zero || (lo > 0 && lo < hi * 0.25)) lo = Math.min(0, lo); if (o.min != null) lo = o.min; if (o.max != null) hi = o.max; const pad = (hi - lo) * 0.04; return nice(lo - (lo === 0 ? 0 : pad), hi + pad, 5); };
  const AL = mk(yl), AR = mk(yr);
  const X = x => L + (x1 === x0 ? 0.5 : (x - x0) / (x1 - x0)) * (R - L);
  const Y = (y, ax) => { const A = ax === 'r' ? AR : AL; return Bt - (y - A.lo) / (A.hi - A.lo) * (Bt - T); };
  let g = '';
  if (o.band) o.band.forEach(b => { const a = Math.max(tnum(b[0]), x0), z = Math.min(tnum(b[1]), x1); if (z > a) g += `<rect x="${X(a)}" y="${T}" width="${X(z) - X(a)}" height="${Bt - T}" style="fill:var(--goldbg);opacity:.7"/>` + (b[2] ? `<text x="${(X(a) + X(z)) / 2}" y="${T + 10}" text-anchor="middle" class="bd-ax">${esc(b[2])}</text>` : ''); });
  if (AL) AL.t.forEach(t => { g += `<line x1="${L}" x2="${R}" y1="${Y(t)}" y2="${Y(t)}" class="bd-grid${t === 0 ? ' z' : ''}"/><text x="${L - 5}" y="${Y(t) + 3.5}" text-anchor="end" class="bd-ax">${fmt(t, axd(AL.step))}</text>`; });
  if (AR) { AR.t.forEach(t => { g += `<text x="${R + 5}" y="${Y(t, 'r') + 3.5}" class="bd-ax">${fmt(t, axd(AR.step))}</text>`; }); }
  const span = x1 - x0, ystep = span > 30 ? 10 : span > 14 ? 5 : span > 6 ? 2 : 1;
  for (let y = Math.ceil(x0 / ystep) * ystep; y <= x1; y += ystep) if (span > 1.5) g += `<line x1="${X(y)}" x2="${X(y)}" y1="${Bt}" y2="${Bt + 4}" class="bd-grid"/><text x="${X(y)}" y="${Bt + 15}" text-anchor="middle" class="bd-ax">${y}</text>`;
  if (span <= 1.5) { const a = ser[0].p[0], z = B.last(ser[0].p); g += `<text x="${L}" y="${Bt + 15}" class="bd-ax">${esc(a[2])}</text><text x="${R}" y="${Bt + 15}" text-anchor="end" class="bd-ax">${esc(z[2])}</text>`; }
  if (o.marks) { let lastX = -1e9; o.marks.slice().sort((a, b) => tnum(a[0]) - tnum(b[0])).forEach(m => { const x = tnum(m[0]); if (x >= x0 && x <= x1) { const px = X(x), lab = px - lastX >= 6 + String(m[1]).length * 6.5; g += `<line x1="${px}" x2="${px}" y1="${T}" y2="${Bt}" style="stroke:var(--muted);stroke-dasharray:2 3"/>` + (lab ? `<text x="${Math.min(px + 3, R - String(m[1]).length * 6.5)}" y="${T + 9}" class="bd-ax">${esc(m[1])}</text>` : ''); if (lab) lastX = px; } }); }
  ser.forEach((s, i) => {
    let d = '', pen = false;
    s.p.forEach(p => { if (p[1] == null) { pen = false; return; } d += (pen ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1], s.axis).toFixed(1); pen = true; });
    if (o.area && i === 0 && AL) { const f = s.p.filter(p => p[1] != null); if (f.length) g += `<path d="M${X(f[0][0])} ${Y(Math.max(AL.lo, 0))}${f.map(p => 'L' + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('')}L${X(B.last(f)[0])} ${Y(Math.max(AL.lo, 0))}Z" style="fill:${s.c};opacity:.12"/>`; }
    g += `<path d="${d}" style="fill:none;stroke:${s.c};stroke-width:${s.w ? Math.min(s.w, 2.4) : 1.7};${s.dash ? 'stroke-dasharray:5 4;' : ''}stroke-linejoin:round;stroke-linecap:round"/>`;
    if (s.p.length < 16) s.p.forEach(p => { if (p[1] != null) g += `<circle cx="${X(p[0])}" cy="${Y(p[1], s.axis)}" r="2.6" style="fill:${s.c}"/>`; });
  });
  let leg = '';
  if (ser.length > 1) { let lx = L, ly = H - 8; ser.forEach(s => { const w = Math.min(240, 26 + (s.n.length + (s.axis === 'r' || AR ? 8 : 0)) * 6.2); if (lx + w > W) { lx = L; ly += 14; } leg += `<line x1="${lx}" x2="${lx + 14}" y1="${ly - 4}" y2="${ly - 4}" style="stroke:${s.c};stroke-width:2.4;stroke-linecap:round;${s.dash ? 'stroke-dasharray:4 3' : ''}"/><text x="${lx + 19}" y="${ly}" class="bd-leg">${esc(s.n)}${s.axis === 'r' ? ' (right)' : (AR ? ' (left)' : '')}</text>`; lx += w; }); if (ly > H - 8) leg = leg.replace(/^/, ''), H2 = ly + 6; }
  const lastv = []; ser.forEach(s => { const f = s.p.filter(p => p[1] != null); if (f.length && !o.nolast) { const z = B.last(f); lastv.push([Y(z[1], s.axis), s.c, fmt(z[1]), X(z[0])]); } });
  lastv.forEach(v => v.push(v[0])); lastv.sort((a, b) => a[0] - b[0]);
  { const GAP = 12; for (let it = 0; it < 3; it++) { for (let i = 1; i < lastv.length; i++) for (let j = 0; j < i; j++) if (Math.abs(lastv[i][3] - lastv[j][3]) < 60 && lastv[i][4] - lastv[j][4] < GAP) lastv[i][4] = lastv[j][4] + GAP;
      const over = Math.max(0, ...lastv.map(v => v[4] - (Bt - 2))); if (over) lastv.forEach(v => { v[4] -= over; }); lastv.forEach(v => { v[4] = Math.max(T + 8, v[4]); }); } }
  if (ser.length <= 4 && !ser.some(s => s.axis === 'r')) lastv.forEach(v => { g += `<circle cx="${v[3]}" cy="${v[0]}" r="2.6" style="fill:${v[1]}"/>${Math.abs(v[4] - v[0]) > 3 ? `<line x1="${v[3]}" y1="${v[0]}" x2="${Math.min(v[3] + 4, W - 2)}" y2="${v[4]}" style="stroke:${v[1]};stroke-width:.8"/>` : ''}<text x="${Math.min(v[3] + 5, W - 2)}" y="${v[4] + 3.5}" class="bd-end" style="fill:${v[1]}" text-anchor="${v[3] > W - 30 ? 'end' : 'start'}">${v[2]}</text>`; });
  const id = 'ts' + (++RID);
  REG[id] = {ser: ser.map(s => ({n: s.n, c: s.c, p: s.p, axis: s.axis})), X, Y, x0, x1, L, R, T, Bt, unit: o.unit || ''};
  const cap = B.axcap(ser, o, AR, span);
  return `<div class="bd-chart">${cap}<svg viewBox="0 0 ${W} ${H2 || H}" class="bd-svg bd-ts" data-id="${id}" role="img" aria-label="${esc(o.label || ser.map(s => s.n).join(', '))}">${g}${leg}<g class="bd-hov"></g></svg><div class="bd-tip" hidden></div></div>`;
};

/* Yield-curve chart. S=[{n, pts:[{x,y,t}], c, dash}] x in years, square-root scale */
B.curve = (S, o) => {
  o = o || {}; const W = 640, H = o.h || 260, L = 46, R = 626, T = 14, Bt = H - (S.length > 1 ? 46 : 26), UN = o.unit || '% a year';
  const ser = S.filter(s => s && s.pts && s.pts.filter(p => p.y != null).length).map((s, i) => Object.assign({c: B.pal(i)}, s, {p: s.pts.filter(p => p.y != null && p.x != null).sort((a, b) => a.x - b.x)}));
  if (!ser.length) return B.gap(o.gap || 'No curve points were available.');
  const xs = [], ys = []; ser.forEach(s => s.p.forEach(p => { xs.push(p.x); ys.push(p.y); }));
  const xmax = Math.max(...xs, 1), A = nice(Math.min(...ys) - 0.05 * (Math.max(...ys) - Math.min(...ys) || 1), Math.max(...ys) + 0.05 * (Math.max(...ys) - Math.min(...ys) || 1), 5);
  const X = x => L + Math.sqrt(Math.max(0, x) / xmax) * (R - L), Y = y => Bt - (y - A.lo) / (A.hi - A.lo) * (Bt - T);
  let g = '';
  A.t.forEach(t => { g += `<line x1="${L}" x2="${R}" y1="${Y(t)}" y2="${Y(t)}" class="bd-grid${t === 0 ? ' z' : ''}"/><text x="${L - 5}" y="${Y(t) + 3.5}" text-anchor="end" class="bd-ax">${fmt(t, axd(A.step))}</text>`; });
  [0.25, 1, 2, 5, 10, 20, 30, 50].filter(x => x <= xmax * 1.001).forEach(x => { g += `<line x1="${X(x)}" x2="${X(x)}" y1="${T}" y2="${Bt}" class="bd-grid"/><text x="${X(x)}" y="${Bt + 14}" text-anchor="middle" class="bd-ax">${x < 1 ? x * 12 + 'M' : x + 'Y'}</text>`; });
  ser.forEach(s => {
    g += `<path d="${s.p.map((p, i) => (i ? 'L' : 'M') + X(p.x).toFixed(1) + ' ' + Y(p.y).toFixed(1)).join('')}" style="fill:none;stroke:${s.c};stroke-width:${s.w ? Math.min(s.w, 2.6) : 1.8};stroke-linejoin:round;stroke-linecap:round;${s.dash ? 'stroke-dasharray:5 4;' : ''}"/>`;
    s.p.forEach(p => { g += `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="${s.w ? 3 : 2.3}" style="fill:var(--surface);stroke:${s.c};stroke-width:1.6"><title>${esc(s.n)} ${esc(p.t || p.x + 'Y')}: ${fmt(p.y, 2)}${UN.startsWith('%') ? '%' : ' ' + UN}</title></circle>`; });
  });
  if (o.labels !== false && ser.length === 1) ser[0].p.forEach(p => { g += `<text x="${X(p.x)}" y="${Y(p.y) - 7}" text-anchor="middle" class="bd-val">${fmt(p.y, 2)}</text>`; });
  let leg = '', lx = L, ly = H - 8; if (ser.length > 1) ser.forEach(s => { const w = Math.min(230, 26 + s.n.length * 6.2); if (lx + w > W) { lx = L; ly += 14; } leg += `<line x1="${lx}" x2="${lx + 14}" y1="${ly - 4}" y2="${ly - 4}" style="stroke:${s.c};stroke-width:2.4;stroke-linecap:round;${s.dash ? 'stroke-dasharray:4 3' : ''}"/><text x="${lx + 19}" y="${ly}" class="bd-leg">${esc(s.n)}</text>`; lx += w; });
  const H2 = ly > H - 8 ? ly + 6 : H;
  return `<div class="bd-chart"><div class="bd-axcap"><span><b>Vertical axis:</b> ${esc(B.unitTidy(UN))}</span><span><b>Horizontal axis:</b> ${esc(o.xcap || 'maturity (M = months, Y = years), spaced by the square root of maturity so the short end is readable')}</span></div><svg viewBox="0 0 ${W} ${H2}" class="bd-svg" role="img" aria-label="${esc(o.label || 'Yield curve')}">${g}${leg}<text x="${L}" y="${T - 3}" class="bd-ax">${esc(UN)}</text></svg></div>`;
};

/* Stacked bars by period with positive/negative stacking and an optional line (e.g. current account).
   P = periods, S=[{n,d:[...],c}], line={n,d,c} */
B.sbar = (P, S, o) => {
  o = o || {}; const W = 640, H = o.h || 260, L = 50, R = 626, T = 14, Bt = H - 46, n = P.length;
  if (!n) return B.gap(o.gap || 'No data.');
  let mx = 0, mn = 0; P.forEach((_, i) => { let p = 0, q = 0; S.forEach(s => { const v = s.d[i] || 0; if (v > 0) p += v; else q += v; }); mx = Math.max(mx, p); mn = Math.min(mn, q); if (o.line && o.line.d[i] != null) { mx = Math.max(mx, o.line.d[i]); mn = Math.min(mn, o.line.d[i]); } });
  const A = nice(mn, mx, 5), bw = (R - L) / n, Y = y => Bt - (y - A.lo) / (A.hi - A.lo) * (Bt - T);
  let g = ''; A.t.forEach(t => { g += `<line x1="${L}" x2="${R}" y1="${Y(t)}" y2="${Y(t)}" class="bd-grid${t === 0 ? ' z' : ''}"/><text x="${L - 5}" y="${Y(t) + 3.5}" text-anchor="end" class="bd-ax">${fmt(t, axd(A.step))}</text>`; });
  P.forEach((p, i) => { let up = 0, dn = 0; const x = L + i * bw + bw * 0.14, w = bw * 0.72;
    S.forEach((s, k) => { const v = s.d[i]; if (!v) return; const a = v > 0 ? up : dn, b = a + v; if (v > 0) up = b; else dn = b;
      g += `<rect x="${x.toFixed(1)}" y="${Math.min(Y(a), Y(b)).toFixed(1)}" width="${w.toFixed(1)}" height="${Math.abs(Y(a) - Y(b)).toFixed(1)}" style="fill:${s.c || B.pal(k)}"><title>${esc(p)} · ${esc(s.n)}: ${fmt(v)}${o.unit ? ' ' + o.unit : ''}</title></rect>`; });
    const every = Math.ceil(n / 12); if (i % every === 0) g += `<text x="${x + w / 2}" y="${Bt + 13}" text-anchor="middle" class="bd-ax">${esc(String(p).replace('-Q', ' Q'))}</text>`;
  });
  if (o.line) { const d = o.line.d; let path = ''; d.forEach((v, i) => { if (v == null) return; path += (path ? 'L' : 'M') + (L + (i + 0.5) * bw).toFixed(1) + ' ' + Y(v).toFixed(1); }); g += `<path d="${path}" style="fill:none;stroke:${o.line.c || 'var(--text)'};stroke-width:2.2"/>`; d.forEach((v, i) => { if (v != null) g += `<circle cx="${L + (i + 0.5) * bw}" cy="${Y(v)}" r="2.8" style="fill:${o.line.c || 'var(--text)'}"><title>${esc(P[i])} · ${esc(o.line.n)}: ${fmt(v)}</title></circle>`; }); }
  let leg = '', lx = L, ly = H - 22; [...S, ...(o.line ? [Object.assign({line: 1}, o.line)] : [])].forEach((s, k) => { const w = 24 + s.n.length * 6; if (lx + w > W) { lx = L; ly += 13; } leg += s.line ? `<line x1="${lx}" x2="${lx + 14}" y1="${ly - 4}" y2="${ly - 4}" style="stroke:${s.c || 'var(--text)'};stroke-width:3"/>` : `<rect x="${lx}" y="${ly - 9}" width="12" height="10" style="fill:${s.c || B.pal(k)}"/>`; leg += `<text x="${lx + 17}" y="${ly}" class="bd-leg">${esc(s.n)}</text>`; lx += w; });
  return `<div class="bd-chart">${o.noaxcap ? '' : `<div class="bd-axcap"><span><b>Vertical axis:</b> ${esc(o.unit ? B.unitTidy(o.unit) : 'value as published by the source (the feed gives no unit)')}</span><span><b>Horizontal axis:</b> ${esc(o.xcap || 'period (year or quarter); bars above zero add up, bars below zero add down')}</span></div>`}<svg viewBox="0 0 ${W} ${H + (ly - (H - 22))}" class="bd-svg" role="img" aria-label="${esc(o.label || 'Stacked bars')}">${g}${leg}</svg></div>`;
};

/* Horizontal bars with optional highlight. r=[[label,value,hi]] */
B.hbar = (r, o) => {
  o = o || {}; r = r.filter(x => x[1] != null && !isNaN(x[1])); if (!r.length) return B.gap(o.gap || 'No data.');
  const L = o.lw || 150, R = 590, W = 640, mc = Math.max(12, Math.floor((L - 10) / 5.4));
  const split = t => { t = String(t); const out = []; while (t.length > mc) { let i = t.lastIndexOf(' ', mc); if (i < mc * 0.5) i = mc; out.push(t.slice(0, i).trim()); t = t.slice(i).trim(); } if (t) out.push(t); return out.length ? out : ['']; };
  const LB = r.map(x => split(x[0])), nl = Math.max(...LB.map(l => l.length)), two = nl > 1, rh = two ? 8 + 12 * nl : 21, H = r.length * rh + 26;
  let mn = Math.min(0, ...r.map(x => x[1])), mx = Math.max(0, ...r.map(x => x[1])); const A = nice(mn, mx, 4);
  const X = v => L + (v - A.lo) / (A.hi - A.lo) * (R - L); let g = '';
  A.t.forEach(t => { g += `<line x1="${X(t)}" x2="${X(t)}" y1="6" y2="${H - 18}" class="bd-grid${t === 0 ? ' z' : ''}"/><text x="${X(t)}" y="${H - 5}" text-anchor="middle" class="bd-ax">${fmt(t, axd(A.step))}</text>`; });
  r.forEach((x, i) => { const y = 8 + i * rh, a = X(Math.min(0, x[1])), b = X(Math.max(0, x[1])); const VL = Math.max(56, (fmt(x[1], o.d).length + 3) * 7.2);
    const lb = LB[i], by = y + (two ? 5 : 0); g += `<text x="${L - 6}" y="${lb.length > 1 ? y + 11 : y + 12 + (two ? 5 : 0)}" text-anchor="end" class="bd-lab${x[2] ? ' hi' : ''}"><title>${esc(x[0])}</title>${lb.length > 1 ? lb.map((s, j) => `<tspan x="${L - 6}"${j ? ' dy="12"' : ''}>${esc(s)}</tspan>`).join('') : esc(lb[0])}</text><rect x="${a}" y="${by + 2}" width="${Math.max(1, b - a)}" height="${rh - 7}" rx="2" style="fill:${x[2] ? 'var(--gold)' : (x[3] || (x[1] < 0 ? 'var(--bad)' : 'var(--navy)'))};opacity:${x[2] ? 1 : x[4] ? .42 : .82}"/><text x="${x[1] < 0 ? (a - L < VL ? a + 4 : a - 4) : (W - 4 - b < VL ? b - 4 : b + 4)}" y="${by + 12}" text-anchor="${x[1] < 0 ? (a - L < VL ? 'start' : 'end') : (W - 4 - b < VL ? 'end' : 'start')}" class="bd-val${(x[1] < 0 ? a - L < VL : W - 4 - b < VL) ? ' in' : ''}"${(x[1] < 0 ? a - L < VL : W - 4 - b < VL) ? ' style="fill:#fff"' : ''}>${fmt(x[1], o.d)}${o.vu != null ? o.vu : (!o.unit ? '' : String(o.unit).length <= 4 ? o.unit : /^%/.test(o.unit) ? '%' : /^(bp|pp)\b/.test(o.unit) ? ' ' + o.unit.slice(0, 2) : '')}</text>`; });
  return `<div class="bd-chart">${o.noaxcap ? '' : `<div class="bd-axcap"><span><b>Bar length (horizontal axis):</b> ${esc(o.unit ? B.unitTidy(o.unit) : 'value as published by the source (the feed gives no unit)')}</span><span><b>Rows:</b> ${esc(o.rows || 'one bar per item named on the left')}</span></div>`}<svg viewBox="0 0 ${W} ${H}" class="bd-svg" role="img" aria-label="${esc(o.label || 'Ranking')}">${g}</svg></div>`;
};

/* Scatter: pts=[{n,x,y,hi}] */
B.scatter = (pts, o) => {
  o = o || {}; pts = pts.filter(p => p.x != null && p.y != null && !isNaN(p.x) && !isNaN(p.y)); if (pts.length < 2) return B.gap('Too few markets have both values.');
  const W = 640, H = o.h || 320, L = 52, R = 620, T = 14, Bt = H - 36;
  const AX = nice(Math.min(...pts.map(p => p.x)), Math.max(...pts.map(p => p.x)), 6), AY = nice(Math.min(...pts.map(p => p.y)), Math.max(...pts.map(p => p.y)), 5);
  const X = v => L + (v - AX.lo) / (AX.hi - AX.lo) * (R - L), Y = v => Bt - (v - AY.lo) / (AY.hi - AY.lo) * (Bt - T); let g = '';
  AY.t.forEach(t => { g += `<line x1="${L}" x2="${R}" y1="${Y(t)}" y2="${Y(t)}" class="bd-grid${t === 0 ? ' z' : ''}"/><text x="${L - 5}" y="${Y(t) + 3.5}" text-anchor="end" class="bd-ax">${fmt(t, axd(AY.step))}</text>`; });
  AX.t.forEach(t => { g += `<line x1="${X(t)}" x2="${X(t)}" y1="${T}" y2="${Bt}" class="bd-grid${t === 0 ? ' z' : ''}"/><text x="${X(t)}" y="${Bt + 14}" text-anchor="middle" class="bd-ax">${fmt(t, axd(AX.step))}</text>`; });
  if (o.fit && pts.length > 3) { const n = pts.length, mx = pts.reduce((a, p) => a + p.x, 0) / n, my = pts.reduce((a, p) => a + p.y, 0) / n; let sxy = 0, sxx = 0; pts.forEach(p => { sxy += (p.x - mx) * (p.y - my); sxx += (p.x - mx) ** 2; }); const b = sxx ? sxy / sxx : 0, a = my - b * mx; g += `<line x1="${X(AX.lo)}" x2="${X(AX.hi)}" y1="${Y(a + b * AX.lo)}" y2="${Y(a + b * AX.hi)}" style="stroke:var(--muted);stroke-dasharray:4 4"/>`; }
  pts.forEach(p => { g += `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="${p.hi ? 6 : 4.5}" style="fill:${p.hi ? 'var(--gold)' : 'var(--navy)'};opacity:.85"><title>${esc(p.n)}: ${fmt(p.x)}, ${fmt(p.y)}</title></circle><text x="${X(p.x) + 7}" y="${Y(p.y) + 3.5}" class="bd-lab${p.hi ? ' hi' : ''}" style="font-size:9.5px">${esc(p.n)}</text>`; });
  g += `<text x="${R}" y="${Bt + 28}" text-anchor="end" class="bd-ax">${esc(o.xl || '')} →</text><text x="${L}" y="${T - 3}" class="bd-ax">↑ ${esc(o.yl || '')}</text>`;
  return `<div class="bd-chart">${(o && o.noaxcap) ? '' : `<div class="bd-axcap"><span><b>Vertical axis:</b> ${esc(o.yl || 'see the label on the chart')}</span><span><b>Horizontal axis:</b> ${esc(o.xl || 'see the label on the chart')}</span></div>`}<svg viewBox="0 0 ${W} ${H}" class="bd-svg" role="img" aria-label="${esc(o.label || 'Scatter')}">${g}</svg></div>`;
};

/* Corridor diagram: rows=[{name, rate, role}] role in ceiling|policy|market|floor */
B.corridor = (rows, o) => {
  o = o || {}; rows = rows.filter(r => r && r.rate != null && !isNaN(r.rate)); if (!rows.length) return B.gap(o.gap || 'The rates that make up the corridor were not available as numbers.');
  const W = 640, H = 230, L = 40, R = 600, T = 20, Bt = 200; const vs = rows.map(r => +r.rate); let lo = Math.min(...vs), hi = Math.max(...vs); const pad = Math.max(0.25, (hi - lo) * 0.35); lo -= pad; hi += pad;
  const Y = v => Bt - (v - lo) / (hi - lo) * (Bt - T); let g = '';
  const ceil = rows.find(r => r.role === 'ceiling'), floor = rows.find(r => r.role === 'floor');
  if (ceil && floor) g += `<rect x="${L + 120}" y="${Y(ceil.rate)}" width="${R - L - 240}" height="${Y(floor.rate) - Y(ceil.rate)}" style="fill:var(--goldbg)"/><text x="${(L + R) / 2}" y="${(Y(ceil.rate) + Y(floor.rate)) / 2 + 4}" text-anchor="middle" class="bd-ax">corridor: ${fmt((ceil.rate - floor.rate) * 100, 0)} bp wide</text>`;
  const col = {ceiling: 'var(--bad)', policy: 'var(--gold)', market: 'var(--teal)', floor: 'var(--good)'};
  const placed = [];
  rows.sort((a, b) => b.rate - a.rate).forEach((r, i) => { const y = Y(r.rate), c = col[r.role] || 'var(--navy)'; let ly = y; placed.forEach(p => { if (Math.abs(p - ly) < 13) ly = p + 13; }); placed.push(ly);
    g += `<line x1="${L + 110}" x2="${R - 110}" y1="${y}" y2="${y}" style="stroke:${c};stroke-width:${r.role === 'policy' ? 3.5 : 2.2};${r.role === 'market' ? 'stroke-dasharray:6 4' : ''}"/><text x="${L + 104}" y="${ly + 4}" text-anchor="end" class="bd-val" style="fill:${c}">${fmt(r.rate, 2)}%</text><text x="${R - 104}" y="${ly + 4}" class="bd-lab" style="font-size:10px">${esc(String(r.name).slice(0, 44))}</text>`; });
  return `<div class="bd-chart">${(o && o.noaxcap) ? '' : `<div class="bd-axcap"><span><b>Vertical axis:</b> ${esc('interest rate, % a year')}</span><span><b>Horizontal axis:</b> ${esc('the rates that make up the corridor, from the ceiling down to the floor')}</span></div>`}<svg viewBox="0 0 ${W} ${H}" class="bd-svg" role="img" aria-label="Interest-rate corridor">${g}</svg></div>`;
};

/* Flow diagram from nodes/edges: renders as numbered chain with edge labels */
B.flow = (nodes, edges) => {
  if (!nodes || !nodes.length) return '';
  const idx = {}; nodes.forEach((n, i) => idx[n.id] = i);
  const lab = {}; (edges || []).forEach(e => { if (idx[e.to] === idx[e.from] + 1) lab[e.from] = e.label; });
  const extra = (edges || []).filter(e => idx[e.to] !== idx[e.from] + 1 && idx[e.to] != null && idx[e.from] != null);
  return `<div class="bd-flow bd-flow2" style="--fc:${nodes.length <= 5 ? nodes.length : Math.ceil(nodes.length / Math.ceil(nodes.length / 5))}">${nodes.map((n, i) => `<div class="bd-fn"><div class="bd-fh"><span class="bd-fi">${i + 1}</span><b>${esc(n.label)}</b></div><small>${esc(n.detail || '')}</small>${i < nodes.length - 1 ? `<p class="bd-fnx"><span class="bd-fnn">→ ${i + 2}</span>${lab[n.id] ? esc(lab[n.id]) : esc(nodes[i + 1].label)}</p>` : '<p class="bd-fnx bd-fend">End of the chain</p>'}</div>`).join('')}</div>` +
    (extra.length ? `<p class="tiny muted">Other links: ${extra.map(e => `${esc(nodes[idx[e.from]].label)} → ${esc(nodes[idx[e.to]].label)}${e.label ? ' (' + esc(e.label) + ')' : ''}`).join('; ')}.</p>` : '');
};

/* Balance-sheet T-account from {A:[{l,v}],L:[{l,v}]} with values in units */
B.tacct = (A, Lb, o) => {
  o = o || {}; const ta = A.reduce((s, x) => s + Math.max(0, x.v || 0), 0), tl = Lb.reduce((s, x) => s + Math.max(0, x.v || 0), 0), tot = Math.max(ta, tl) || 1;
  const col = (rows, side) => rows.filter(x => (x.v || 0) > 0).map((x, i) => `<div class="bd-ti" style="flex:${Math.max(0.6, x.v / tot * 10)};background:color-mix(in srgb, ${B.pal(i + (side === 'L' ? 5 : 0))} ${22 + (i % 3) * 8}%, var(--surface))"><b${o.lcu ? ` data-lcu="${x.v * (o.mult || 1)}"` : ''}>${o.fmt ? o.fmt(x.v) : B.big(x.v)}</b><span>${esc(x.l)}</span><i>${fmt(x.v / (side === 'L' ? tl : ta) * 100, 0)}%</i></div>`).join('');
  return `<div class="bd-tacct"><div><h4>Assets · <span${o.lcu ? ` data-lcu="${ta * (o.mult || 1)}"` : ''}>${o.fmt ? o.fmt(ta) : B.big(ta)}</span></h4><div class="bd-tc">${col(A, 'A')}</div></div><div><h4>Liabilities and capital · <span${o.lcu ? ` data-lcu="${tl * (o.mult || 1)}"` : ''}>${o.fmt ? o.fmt(tl) : B.big(tl)}</span></h4><div class="bd-tc">${col(Lb, 'L')}</div></div></div>`;
};

/* Heat table: rows=[{n, slug, v:[...]}], cols=[{n, dir}] dir: 1 higher is 'hotter' */
B.heat = (rows, cols, o) => {
  o = o || {};
  const rng = cols.map((c, j) => { const vs = rows.map(r => r.v[j]).filter(v => v != null && !isNaN(v)); return [Math.min(...vs), Math.max(...vs)]; });
  return `<div class="tblwrap"><table class="bd-heat"><thead><tr><th>Market</th>${cols.map(c => `<th title="${esc(c.t || '')}">${esc(c.n)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr${r.hi ? ' class="hi"' : ''}><th>${r.slug && o.link ? `<a href="#countries/${r.slug}">${esc(r.n)}</a>` : esc(r.n)}</th>${r.v.map((v, j) => { if (v == null || isNaN(v)) return '<td class="na">–</td>'; const [a, b] = rng[j]; const t = b > a ? (v - a) / (b - a) : 0.5; const k = cols[j].dir === -1 ? 1 - t : t; return `<td style="background:color-mix(in srgb, var(--bad) ${Math.round(k * 42)}%, color-mix(in srgb, var(--teal) ${Math.round((1 - k) * 30)}%, var(--surface)))">${fmt(v, cols[j].d)}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
};

/* Sparkline */
B.spark = (pts, c) => {
  if (!pts || pts.length < 2) return ''; pts = pts.filter(p => p && p[1] != null && !isNaN(+p[1])); if (pts.length < 2) return '';
  const v = pts.map(p => +p[1]), lo = Math.min(...v), hi = Math.max(...v), W = 100, H = 30, n = v.length;
  const X = i => i / (n - 1) * W, Y = x => H - 3 - (hi > lo ? (x - lo) / (hi - lo) : .5) * (H - 6);
  const MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dl = d => { d = String(d || ''); const m = d.match(/^(\d{4})-(\d{2})/); return m ? MN[+m[2] - 1] + ' ' + m[1] : d.slice(0, 4); };
  const yr = d => +String(d || '').slice(0, 4), annual = /^\d{4}$/.test(String(pts[0][0])), now = new Date().getFullYear();
  const fi = annual ? pts.findIndex(p => yr(p[0]) > now) : -1;
  const dec = Math.max(...v.map(Math.abs)) >= 100 ? 0 : (hi - lo) < 5 ? 2 : 1, f = x => B.fmt ? B.fmt(x, dec) : (+x).toFixed(dec);
  const path = (i0, i1) => v.slice(i0, i1 + 1).map((x, k) => (k ? 'L' : 'M') + X(i0 + k).toFixed(1) + ' ' + Y(x).toFixed(1)).join('');
  const col = c || 'var(--teal)';
  let g = fi > 0 ? `<path d="${path(0, fi - 1)}" style="fill:none;stroke:${col};stroke-width:1.6" vector-effect="non-scaling-stroke"/><path d="${path(fi - 1, n - 1)}" style="fill:none;stroke:${col};stroke-width:1.6;stroke-dasharray:3 3;opacity:.6" vector-effect="non-scaling-stroke"/>` : `<path d="${path(0, n - 1)}" style="fill:none;stroke:${col};stroke-width:1.6" vector-effect="non-scaling-stroke"/>`;
  const li = fi > 0 ? fi - 1 : n - 1;
  const last = `${dl(pts[li][0])}: ${f(v[li])}`;
  const ylab = `<div class="bd-sparky"><span>${f(hi)}</span><span>${f(lo)}</span></div>`;
  return `<div class="bd-sparkw"><span class="bd-sparkcap">Its own history, ${esc(dl(pts[0][0]))} to ${esc(dl(pts[n - 1][0]))}</span><div class="bd-sparkg">${ylab}<div class="bd-sparkp"><svg viewBox="0 0 ${W} ${H}" class="bd-spark" preserveAspectRatio="none" role="img" aria-label="History from ${esc(dl(pts[0][0]))} to ${esc(dl(pts[n - 1][0]))}">${g}</svg><span class="bd-sparkdot" style="left:${X(li).toFixed(1)}%;top:${(Y(v[li]) / H * 100).toFixed(1)}%"></span></div></div><div class="bd-sparkx"><span>${esc(dl(pts[0][0]))}</span><span>${fi > 0 ? `dashed line: IMF forecast from ${yr(pts[fi][0])}` : `last point ${esc(last)}`}</span><span>${esc(dl(pts[n - 1][0]))}</span></div></div>`;
};

/* Hover handling for time series */
document.addEventListener('mousemove', e => {
  const svg = e.target.closest && e.target.closest('svg.bd-ts'); if (!svg) return; const R0 = REG[svg.dataset.id]; if (!R0) return;
  const bb = svg.getBoundingClientRect(), sx = (e.clientX - bb.left) / bb.width * 640; if (sx < R0.L || sx > R0.R) return;
  const xv = R0.x0 + (sx - R0.L) / (R0.R - R0.L) * (R0.x1 - R0.x0);
  let rows = [], xx = null;
  R0.ser.forEach(s => { let best = null; s.p.forEach(p => { if (p[1] != null && (!best || Math.abs(p[0] - xv) < Math.abs(best[0] - xv))) best = p; }); if (best) { rows.push(`<span style="color:${s.c}">■</span> ${esc(s.n)}: <b>${fmt(best[1])}</b>${R0.unit ? ' ' + R0.unit : ''} <small>${esc(best[2])}</small>`); if (xx == null) xx = best[0]; } });
  const hov = svg.querySelector('.bd-hov'); if (xx != null) hov.innerHTML = `<line x1="${R0.X(xx)}" x2="${R0.X(xx)}" y1="${R0.T}" y2="${R0.Bt}" style="stroke:var(--text);opacity:.35"/>`;
  const tip = svg.parentNode.querySelector('.bd-tip'); tip.hidden = false; tip.innerHTML = rows.join('<br>');
  const px = e.clientX - bb.left; tip.style.left = Math.min(bb.width - 200, Math.max(0, px + 12)) + 'px'; tip.style.top = '8px';
});
document.addEventListener('mouseout', e => { const svg = e.target.closest && e.target.closest('svg.bd-ts'); if (svg && !svg.contains(e.relatedTarget)) { const t = svg.parentNode.querySelector('.bd-tip'); if (t) t.hidden = true; const h = svg.querySelector('.bd-hov'); if (h) h.innerHTML = ''; } });
})();

/* Text that is really a list (numbered points, semicolon runs, long comma runs after a colon) is redrawn as a table,
   with an inline bar when every item carries one number. Runs after each view is drawn. */
(function () {
  const B = window.B, esc = B.esc;
  const NUM = /([-+−]?\d[\d,]*(?:\.\d+)?)\s*(%|pp|bp|bps|percent| per cent)?/g;
  const enumSplit = s => { const m = s.split(/\s*(?:\(\d{1,2}\)|(?:^|\s)\d{1,2}\)\s|\(?[ivx]{1,4}\)\s)\s*/); return m.length >= 4 ? m : null; };
  function parts(s) {
    s = s.trim(); let lead = '', items = null;
    const e = enumSplit(s); if (e) { lead = e[0].replace(/[:,;\s]+$/, ''); items = e.slice(1); }
    if (!items) { const sc = s.split(/;\s+/); if (sc.length >= 3 && sc.every(x => x.length < 260)) { const c = sc[0].indexOf(': '); if (c > 0 && c < 120) { lead = sc[0].slice(0, c); sc[0] = sc[0].slice(c + 2); } items = sc; } }
    if (!items) { const c = s.indexOf(': '); if (c > 0 && c < 140) { const tail = s.slice(c + 2).replace(/\.$/, ''); const cm = tail.split(/,\s+(?:and\s+)?|\s+and\s+(?=[^,]*$)/); if (cm.length >= 4 && cm.every(x => x.length > 1 && x.length < 70)) { lead = s.slice(0, c); items = cm; } } }
    if (!items) return null;
    items = items.map(x => x.trim().replace(/^(and|or)\s+/i, '').replace(/[;,.]\s*$/, '')).filter(x => x.length > 1);
    return items.length >= 3 ? {lead, items} : null;
  }
  function table(p) {
    const ns = p.items.map(x => { const m = [...x.matchAll(NUM)].filter(z => !/^(19|20)\d\d$/.test(z[1].replace(/,/g, ''))); return m.length === 1 ? m[0] : null; });
    const bars = ns.filter(Boolean).length >= Math.max(3, p.items.length * 0.8);
    let rows;
    if (bars) { const v = ns.map(m => m ? +m[1].replace(/[,]/g, '').replace('−', '-') : null), mx = Math.max(...v.filter(z => z != null).map(Math.abs)) || 1;
      rows = p.items.map((x, i) => { const m = ns[i]; const lab = m ? x.replace(m[0], '').replace(/\s+(at|of|on|is|was|with)\s*$/i, '').replace(/[\s:,(]+$/, '').replace(/\(\s*\)/, '').trim() : x;
        return `<tr><td>${esc(lab)}</td><td>${m ? `<div class="bd-lbar"><i style="width:${Math.max(2, Math.abs(v[i]) / mx * 100)}%;${v[i] < 0 ? 'background:var(--bad)' : ''}"></i><span>${esc(m[0].trim())}</span></div>` : ''}</td></tr>`; }).join(''); }
    else rows = p.items.map((x, i) => { const c = x.indexOf(': '); const two = c > 0 && c < 60; return `<tr><td class="bd-ln">${i + 1}</td>${two ? `<td><b>${esc(x.slice(0, c))}</b></td><td>${esc(x.slice(c + 2))}</td>` : `<td colspan="2">${esc(x.charAt(0).toUpperCase() + x.slice(1))}</td>`}</tr>`; }).join('');
    return (p.lead ? `<p class="bd-llead">${esc(p.lead)}${/[.:?]$/.test(p.lead) ? '' : ':'}</p>` : '') + `<div class="mk-tw"><table class="bd-tbl bd-ltbl"><tbody>${rows}</tbody></table></div>`;
  }
  B.listify = root => {
    if (!root) return;
    root.querySelectorAll('p:not([data-lz]), li:not([data-lz])').forEach(el => {
      el.setAttribute('data-lz', '1');
      if (el.closest('table, summary, .gl-id, header, .eyebrow, .bd-how, .bd-src, .tiny, .fm-cap, .fm-stage, .fm-tr, .kpi, nav, .bd-legend, .ctrls, figure, svg, .bd-llead, .pr-cover, .pr-toc')) return;
      if (el.querySelector('a, input, select, button, .katex, svg') || /\\\(|\\\[/.test(el.textContent)) return;
      const s = el.textContent; if (s.length < 40 || /^\s*(Sources?|Source:|Data|Notes?)\b/i.test(s) || /\d:\d\d/.test(s) || el.closest('.bd-srcs, [class*=src], audio, .bd-aud, .bd-play')) return;
      const p = parts(s); if (!p) return;
      const d = document.createElement('div'); d.className = 'bd-lconv'; d.innerHTML = table(p); d.querySelectorAll('p').forEach(z => z.setAttribute('data-lz', '1'));
      if (el.tagName === 'LI') { el.textContent = ''; el.appendChild(d); } else el.replaceWith(d);
    });
  };
  /* Tables: keep each cell on one line; only long prose cells may wrap, and they get a wide minimum so they rarely do */
  B.nowrapTables = root => { root.querySelectorAll('table:not([data-nw])').forEach(tb => { tb.setAttribute('data-nw', '1');
    const par = tb.parentElement; if (par && !/mk-tw|bd-tblwrap/.test(par.className) && getComputedStyle(par).overflowX === 'visible') { const w = document.createElement('div'); w.className = 'bd-tblwrap'; par.insertBefore(w, tb); w.appendChild(tb); }
    tb.classList.add('bd-nw'); tb.querySelectorAll('td, th').forEach(c => { const n = c.textContent.trim().length; if (n > 90) c.classList.add('bd-long'); }); }); };
  /* Keep a number glued to its sign and unit (e.g. 4.5%, −2.1 pp, $1.2 bn, 12x): no line break inside a value */
  const GLUE = /(?<![\w.,\-−–/])(?:\d{4}-\d{2}(?:-\d{2})?(?![\d])|([$€£¥]\s?)?([-+−–]\s?)?\d[\d,]*(\.\d+)?(\s?(%|pp|bp|bps|x|bn|tn|mn|m|k|per cent|percent|years?|yrs?|months?|days?)(?![a-z]))?)/gi;
  B.glueNums = root => { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {acceptNode: n => (n.parentElement && !n.parentElement.closest('script, style, svg, .nw, textarea') && /\d/.test(n.nodeValue)) ? 1 : 2}); const ns = []; while (w.nextNode()) ns.push(w.currentNode);
    ns.forEach(n => { const v = n.nodeValue; GLUE.lastIndex = 0; if (!GLUE.test(v)) return; GLUE.lastIndex = 0; const f = document.createDocumentFragment(); let i = 0, m;
      while ((m = GLUE.exec(v))) { if (!/[\s%$€£¥\-+−–a-z]/i.test(m[0])) continue; f.appendChild(document.createTextNode(v.slice(i, m.index))); const s = document.createElement('span'); s.className = 'nw'; s.textContent = m[0]; f.appendChild(s); i = m.index + m[0].length; }
      if (!i) return; f.appendChild(document.createTextNode(v.slice(i))); n.replaceWith(f); }); };
  const pass = m => { B.listify(m); B.nowrapTables(m); B.glueNums(m); };
  let tm = 0;
  const start = () => { const m = document.getElementById('main'); if (!m) return; new MutationObserver(() => { clearTimeout(tm); tm = setTimeout(() => pass(m), 60); }).observe(m, {childList: true, subtree: true}); pass(m); };
  if (typeof document !== 'undefined') { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start(); }
})();

/* Equity sector weights and largest holdings from the iShares country fund (C.eqsec) */
(() => { const esc = B.esc, fmt = B.fmt;
B.eqsecCard = C => {
  const x_name = c => c.name || c.slug;
  const e = C && C.eqsec; if (!e || !(e.sec || []).length) return '';
  const us = e.us || null, src = [{n: e.s, u: e.su || 'https://www.ishares.com/us/products/etf-investments'}];
  const sec = B.hbar(e.sec.map(z => [z[0], z[1]]), {unit: '% of fund equity value', d: 1, lw: 200, rows: 'one bar per GICS sector, largest first'});
  let h = '';
  if (us) {
    const rows = e.sec.map(z => [z[0], +(z[1] - (us[z[0]] || 0)).toFixed(1)]); Object.keys(us).filter(k => !e.sec.some(z => z[0] === k)).forEach(k => rows.push([k, -us[k]]));
    rows.sort((a, b) => b[1] - a[1]);
    h += `<div class="bd-2">` + B.card('Sector weights: ' + esc(e.fund), sec, {tag: B.tag('obs'), src, how: 'Share of the fund’s equity market value in each sector on ' + esc(e.asof) + '. The fund tracks the MSCI country index, so this is the sector mix a foreign investor buys when buying the country. Two or three sectors above 60% together mean the country trades as a sector bet.'}) +
      B.card('Sector tilt against the S&P 500', B.hbar(rows, {vu: ' pp', unit: 'percentage points: this market less the S&P 500 (iShares IVV)', d: 1, lw: 200, rows: 'one bar per sector; right = heavier than the US, left = lighter'}), {tag: B.tag('der'), src: [...src, {n: 'iShares Core S&P 500 ETF (IVV) holdings, same date', u: 'https://www.ishares.com/us/products/239726/'}], how: 'Each bar is this market’s sector weight minus the US weight. Worked number: if Financials are 35% here and 12% in the S&P 500, the bar reads +23: a dollar in this market carries about three times the bank exposure of a dollar in the US.'}) + `</div>`;
  } else h += B.card('Sector weights: ' + esc(e.fund), sec, {tag: B.tag('obs'), src, how: 'Share of the fund’s equity market value in each sector on ' + esc(e.asof) + '.'});
  const va = e.val || {}, pr = (e.peers || []).slice();
  if (va.pb && pr.length > 3) { const d8 = String(va.asof || ''), dd = d8.length === 8 ? d8.slice(0, 4) + '-' + d8.slice(4, 6) + '-' + d8.slice(6) : d8;
    const pbr = pr.slice().sort((a, b) => b[2] - a[2]).map(z => [z[0], z[2], z[1] === C.slug ? 1 : 0]), per = pr.filter(z => z[3]).sort((a, b) => b[3] - a[3]).map(z => [z[0], z[3], z[1] === C.slug ? 1 : 0]);
    const rk = pbr.findIndex(z => z[2]) + 1, vs = [{n: (va.n || 'iShares fund page, ' + esc(e.fund)) + ' (P/B and P/E as of ' + dd + ')', u: va.url}];
    h += `<div class="bd-2">` + B.card('Price to book: this market against ' + (pr.length - 1) + ' others', B.hbar(pbr, {vu: '\u00d7', unit: 'price to book value, times', d: 2, lw: 170, rows: 'one bar per country fund; this market in gold'}) + `<p class="small">${esc(x_name(C))} trades at <b>${fmt(va.pb, 2)}×</b> book, ranked ${rk} of ${pr.length}. Worked number: at ${fmt(va.pb, 2)}× book, US$ 100 buys US$ ${fmt(100 / va.pb, 0)} of the companies’ accounting equity.</p>`, {tag: B.tag('obs'), src: vs, how: 'Market value of the fund’s holdings divided by their book (accounting) equity. Bank- and commodity-heavy markets sit near 1–1.5× because their assets are marked close to book; technology-heavy markets sit far higher because their value lies in intangibles that are not on the balance sheet. Compare with the sector chart above before calling a market cheap.'}) +
      B.card('Price to earnings across the same funds', B.hbar(per, {vu: '\u00d7', unit: 'price to trailing earnings, times', d: 1, lw: 170, rows: 'one bar per country fund; this market in gold'}), {tag: B.tag('obs'), src: vs, how: 'Market value divided by the last twelve months of earnings. An earnings yield is the inverse: ' + fmt(va.pe || 0, 1) + '× is an earnings yield of ' + (va.pe ? fmt(100 / va.pe, 1) : '–') + '%, to compare with the local 10-year bond yield.'}) + `</div>`; }
  const top = (e.top || []);
  if (top.length) h += B.card('Ten largest holdings in the country fund', B.hbar(top.map(z => [z[0], z[2]]), {unit: '% of fund equity value', d: 1, lw: 250, rows: 'one bar per company, largest first'}) + `<div class="tblw"><table class="bd-tbl"><thead><tr><th>Company</th><th>Sector</th><th>Weight, %</th></tr></thead><tbody>${top.map(z => `<tr><td>${esc(z[0])}</td><td>${esc(z[1])}</td><td class="n">${fmt(z[2], 1)}</td></tr>`).join('')}</tbody></table></div><p class="small">The ten largest make up <b>${fmt(e.top10, 0)}%</b> of the fund across ${fmt(e.n, 0)} equity holdings.</p>`, {tag: B.tag('obs'), src, how: 'Concentration matters for risk: when the top ten exceed half the fund, a few company results move the whole country index, and index weight caps (for example 25% per issuer) start to bind.'});
  return h;
};

/* Government financial balance sheet history, % of GDP (C.sovbs) */
B.sovbsCard = C => {
  const d = C && C.sovbs; if (!d) return '';
  const S = d.ser || {}, NM = {fa: 'Financial assets', fl: 'Financial liabilities', nfw: 'Net financial worth', f3l: 'Debt securities issued', f4l: 'Loans owed'};
  const L = k => (S[k] || []).slice(-1)[0];
  const lines = ['fl', 'fa', 'nfw', 'f3l', 'f4l'].filter(k => (S[k] || []).length).map(k => ({n: NM[k], pts: S[k], w: k === 'nfw' ? 2.4 : 1.5, dash: k === 'f3l' || k === 'f4l' ? 1 : 0}));
  if (!lines.length) return '';
  const fl = L('fl'), fa = L('fa'), nw = L('nfw');
  const bar = ['fa', 'fl', 'nfw', 'f3l', 'f4l'].filter(k => L(k)).map(k => [NM[k] + ', ' + L(k)[0], k === 'fl' || k === 'f3l' || k === 'f4l' ? -L(k)[1] : L(k)[1]]);
  const wk = fl && fa ? ` Worked number: in ${esc(fl[0])} the government owed <b>${fmt(fl[1], 0)}%</b> of GDP and held financial assets of <b>${fmt(fa[1], 0)}%</b>, so its net financial worth was <b>${fmt(fa[1] - fl[1], 0)}%</b> of GDP.` : '';
  return `<div class="bd-2">` + B.card((d.title || 'Government financial balance sheet') + ' since ' + esc(lines[0].pts[0][0]) + ', % of GDP', B.ts(lines, {h: 250, unit: '% of GDP', zero: 1}), {tag: B.tag(d.tag), src: d.src, how: (d.how ? d.how + ' ' : '') + 'General government (central, state and local government and social security) at market or nominal value. Liabilities include bonds, loans and other payables; assets include deposits, loans, shares and fund holdings. Net financial worth is assets minus liabilities: a line far below zero is a government that owes more than it owns in financial assets; a line above zero (Norway, Korea) is a net creditor.' + wk.replace(/<[^>]+>/g, '')}) +
    B.card('The latest year at a glance', B.hbar(bar, {unit: '% of GDP (assets and net worth to the right, liabilities to the left)', d: 1, lw: 260, rows: 'one bar per balance-sheet line, latest year'}) + `<p class="small">${wk}</p>`, {tag: B.tag(d.tag), src: d.src, how: 'Bars to the left are what the government owes; bars to the right are what it owns. The net financial worth bar is the difference.'}) + `</div>`;
};

/* LCH SwapClear public settlement par curves for the latest business day (C.lch) */
B.lchCard = C => {
  const d = C && C.lch; if (!d || !(d.curves || []).length) return '';
  const cv = d.curves.slice(0, 5), at = (c, t) => { const p = c.pts.find(z => Math.abs(z[0] - t) < 0.02); return p ? p[1] : null; };
  const S = cv.map((c, i) => ({n: c.type + ' · ' + c.basis.replace(/^.*\/\s*/, ''), pts: c.pts.map(p => ({x: p[0], y: p[1], t: p[2]})), w: i === 0 ? 2.4 : 1.4, dash: i ? 1 : 0}));
  const T = [[1, '1Y'], [2, '2Y'], [5, '5Y'], [10, '10Y'], [30, '30Y']];
  const rows = cv.map(c => `<tr><td>${esc(c.type)}</td><td>${esc(c.basis)}</td>${T.map(t => `<td class="n">${at(c, t[0]) == null ? '–' : fmt(at(c, t[0]), 2)}</td>`).join('')}<td class="n">${at(c, 2) != null && at(c, 10) != null ? fmt((at(c, 10) - at(c, 2)) * 100, 0) : '–'}</td></tr>`).join('');
  const c0 = cv[0], a2 = at(c0, 2), a10 = at(c0, 10);
  const wk = a2 != null && a10 != null ? ` Worked number: on the ${esc(c0.basis.replace(/^.*\/\s*/, ''))} curve, 2 years is ${fmt(a2, 2)}% and 10 years ${fmt(a10, 2)}%, a slope of ${fmt((a10 - a2) * 100, 0)} bp; a receiver of fixed for 10 years on 10 million earns about ${fmt(Math.abs(a10 - a2) * 1e5, 0)} a year ${a10 >= a2 ? 'more' : 'less'} than on 2 years.` : '';
  return B.card(`Cleared swap curves today: LCH SwapClear settlement, ${esc(d.ccy)} (${esc(d.date)})`, B.curve(S, {h: 250, unit: '% a year (par rate)'}) + `<div class="tblw"><table class="bd-tbl"><thead><tr><th>Product</th><th>Quotation basis</th>${T.map(t => `<th>${t[1]}</th>`).join('')}<th>2s10s, bp</th></tr></thead><tbody>${rows}</tbody></table></div><p class="small">${d.n} settlement points across ${d.curves.length} curves.${wk}</p>`, {tag: B.tag('obs'), src: d.src, how: 'Par fixed rates that LCH uses to value every cleared swap at the close of ' + esc(d.date) + '. OIS curves swap fixed against the overnight rate; IRS curves against a term rate (IBOR, bills, CD). The gap between an IRS and an OIS curve at the same tenor is the term-rate premium over overnight. The horizontal axis is stretched at the short end. LCH publishes only the latest day; history accumulates from this date forward.' + wk});
};
})();

/* Keep column headings in line with their numbers: right-align a heading when its column's cells are numeric (.n) */
(function () {
  const fix = root => (root.querySelectorAll ? root.querySelectorAll('table') : []).forEach(tb => { if (tb.dataset.thal) return; const hr = tb.tHead && tb.tHead.rows[tb.tHead.rows.length - 1], br = tb.tBodies[0] && tb.tBodies[0].rows; if (!hr || !br || !br.length) return; if ([...hr.cells].some(c => c.colSpan > 1)) return; tb.dataset.thal = '1';
    [...hr.cells].forEach((th, i) => { let n = 0, k = 0; for (const r of [...br].slice(0, 12)) { if (r.cells.length !== hr.cells.length) continue; const td = r.cells[i]; if (!td) continue; k++; if (td.classList.contains('n')) n++; } if (k && n / k >= 0.5) th.classList.add('n'); }); });
  const mo = new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(nd => { if (nd.nodeType === 1) { if (nd.tagName === 'TABLE') fix(nd.parentNode || nd); else fix(nd); } })));
  const go = () => { fix(document); mo.observe(document.body, {childList: true, subtree: true}); };
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
})();
