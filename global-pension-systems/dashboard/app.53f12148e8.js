'use strict';
const D = window.PD;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (v, d = 1) => v == null || isNaN(v) ? '–' : Number(v).toLocaleString('en-GB', { maximumFractionDigits: d, minimumFractionDigits: 0 });
const mmss = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const pdfUrl = p => D.pdf + '#page=' + p;
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z" fill="currentColor"/></svg>';

const C = D.countries;
C.forEach(c => {
  c.age_now_n = parseFloat(String(c.age_now || '').split(/[ /]/)[0]) || null;
  c.age_future_n = parseFloat(String(c.age_future || '').split(/[ /]/)[0]) || null;
  c.depchg = c.dep24 != null && c.dep54 != null ? +(c.dep54 - c.dep24).toFixed(1) : null;
});
const byKey = Object.fromEntries(C.map(c => [c.key, c]));
const byName = {}; C.forEach(c => { byName[c.name.toLowerCase()] = c; });
byName['korea'] = byKey['south-korea']; byName['uk'] = byKey['united-kingdom']; byName['us'] = byKey['united-states']; byName['the netherlands'] = byKey['netherlands'];
const UNITS = [...D.themes, ...D.regions];
const unitByKey = Object.fromEntries([...UNITS, ...C].map(u => [u.key, u]));
const REG = ['Americas', 'Europe', 'Asia-Pacific', 'Africa'];
const FAMS = Object.keys(D.families);

const MET = [
  { k: 'score', l: 'Overall index score', s: 'Index score', u: '', src: 'Mercer CFA Institute Global Pension Index 2025', hi: 1, why: 'A 0–100 blend: adequacy 40%, sustainability 35%, integrity 25%. Above 80 earns an A; below 50 a D.' },
  { k: 'adequacy', l: 'Adequacy sub-index', s: 'Adequacy', u: '', src: 'Mercer CFA Institute Global Pension Index 2025', hi: 1, why: 'How well the system pays today: benefit levels, the floor for the poorest, tax support, home ownership.' },
  { k: 'sustain', l: 'Sustainability sub-index', s: 'Sustainability', u: '', src: 'Mercer CFA Institute Global Pension Index 2025', hi: 1, why: 'Whether it can keep paying: funded assets, coverage, ageing, public debt, pension age.' },
  { k: 'integrity', l: 'Integrity sub-index', s: 'Integrity', u: '', src: 'Mercer CFA Institute Global Pension Index 2025', hi: 1, why: 'Trust in the plumbing: regulation, governance, member protection, costs and disclosure.' },
  { k: 'nrr', l: 'Net replacement rate, full-career average earner', s: 'Replacement rate', u: '%', src: 'OECD Pensions at a Glance 2025', hi: 1, why: 'Pension after tax as a share of pay after tax, for someone who worked a full career on average pay. Real careers with gaps get less.' },
  { k: 'dep24', l: 'Older people per 100 of working age, 2024', s: 'Ageing 2024', u: '', src: 'Part 17 comparison table (UN projections)', hi: 0, why: 'People aged 65+ per 100 people aged 20–64. 33 means three workers per older person.' },
  { k: 'dep54', l: 'Older people per 100 of working age, 2054', s: 'Ageing 2054', u: '', src: 'Part 17 comparison table (UN projections)', hi: 0, why: 'The same ratio in 2054. 50 means two workers per older person; 80 means 1.25.' },
  { k: 'depchg', l: 'Rise in older people per 100 workers, 2024 to 2054', s: 'Ageing rise', u: '', src: 'Calculated from the Part 17 table', hi: 0, why: 'How much heavier the load becomes over 30 years. The bigger the rise, the bigger the reform pressure.' },
  { k: 'assets_usd_bn', l: 'Pension assets, USD bn', s: 'Assets USD bn', u: '', src: 'Part 17 assets table (national regulators, fund reports)', hi: 1, d: 0, why: 'The funded money set aside for retirement, converted at 1 October 2026 exchange rates.' },
  { k: 'assets_gdp', l: 'Pension assets, % of GDP', s: 'Assets % GDP', u: '%', src: 'Part 17 assets table (OECD, Thinking Ahead Institute or own calculation)', hi: 1, d: 0, why: 'Funded savings against the size of the economy. Above 100% means the pension pool is bigger than a year of national output. Bases differ by country.' },
  { k: 'age_now_n', l: 'Pension age now', s: 'Pension age', u: '', src: 'Part 17 comparison table', hi: 0, why: 'Normal pension age for men today (where women differ, the first figure).' },
  { k: 'age_future_n', l: 'Pension age legislated for the future', s: 'Future age', u: '', src: 'Part 17 comparison table', hi: 0, why: 'Where pension age is legislated to go. Several countries link it to life expectancy.' }
];
const metByK = Object.fromEntries(MET.map(m => [m.k, m]));
const vals = (arr, k) => arr.map(c => c[k]).filter(v => v != null && !isNaN(v));
const median = a => { a = a.slice().sort((x, y) => x - y); if (!a.length) return null; const m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
const med = (k, f) => median(vals(f ? C.filter(f) : C, k));
const rankOf = (c, k) => { const a = C.filter(x => x[k] != null).sort((x, y) => y[k] - x[k]); const i = a.findIndex(x => x.key === c.key); return i < 0 ? null : [i + 1, a.length]; };
const gradeCls = g => !g ? 'g-na' : 'g-' + g.replace('+', 'p');
const famTag = f => f ? `<span class="pq-tag pq-fam ${esc(f)}" title="${esc(D.families[f][0])}">Family ${esc(f)}</span>` : '';
const famLong = c => c.family ? `Family ${c.family}: ${D.families[c.family][0]}${c.fam_closest ? ' (closest fit; the guide does not place it)' : ''}` : '';
const howto = t => `<div class="pq-howto"><b>How to read this.</b> ${t}</div>`;
const insight = (t, h = 'What this tells you.') => `<div class="pq-insight"><b>${h}</b> ${t}</div>`;
const sec = (id, title, body, extra = '') => `<section class="pq-sec" id="${id}"><div class="pq-sechead"><h2>${esc(title)}</h2>${extra}</div>${body}</section>`;
const cache = {};
async function unit(key) {
  if (cache[key]) return cache[key];
  const r = await fetch(`https://sankhaghosh82.github.io/aol-media/global-pension-systems/dashboard/u/${encodeURIComponent(key)}.json?v=${D.v}`);
  if (!r.ok) throw new Error('load ' + key);
  return (cache[key] = await r.json());
}

/* ---------------- audio ---------------- */
const audio = new Audio(); audio.preload = 'none';
let cur = null;
function playAt(ep, s, title, e) {
  const E = D.episodes.find(x => x.n === ep); if (!E) return;
  const pl = $('#pqPlayer'); pl.hidden = false;
  $('#pqPT').textContent = title;
  $('#pqPS').textContent = `Episode ${ep}: ${E.name} · starts at ${mmss(s)}${e ? ', section ends ' + mmss(e) : ''}`;
  const go = () => { try { audio.currentTime = s; } catch (_) {} audio.play().catch(() => {}); };
  if (!cur || cur.ep !== ep) { audio.src = E.src; audio.addEventListener('loadedmetadata', go, { once: true }); audio.load(); }
  else go();
  cur = { ep, s, e, title, dur: E.dur };
}
function initPlayer() {
  const pl = $('#pqPlayer'), r = $('#pqPR'), t = $('#pqPTime'), b = $('#pqPP');
  audio.addEventListener('timeupdate', () => { if (!cur) return; r.max = Math.round(cur.dur); r.value = Math.round(audio.currentTime); t.textContent = mmss(audio.currentTime) + ' / ' + mmss(cur.dur); });
  audio.addEventListener('play', () => b.textContent = 'Pause');
  audio.addEventListener('pause', () => b.textContent = 'Play');
  r.addEventListener('input', () => { audio.currentTime = +r.value; });
  b.addEventListener('click', () => audio.paused ? audio.play() : audio.pause());
  $('#pqPB').addEventListener('click', () => { audio.currentTime = Math.max(0, audio.currentTime - 15); });
  $('#pqPF').addEventListener('click', () => { audio.currentTime = audio.currentTime + 30; });
  $('#pqPX').addEventListener('click', () => { audio.pause(); pl.hidden = true; });
  document.addEventListener('click', ev => {
    const a = ev.target.closest('[data-play]'); if (!a) return;
    const [ep, s, e] = a.dataset.play.split('|').map(Number); playAt(ep, s, a.dataset.t || '', e);
  });
}
const audioList = au => au && au.length ? `<div class="pq-alist">${au.map(a => `<div class="pq-aitem"><button class="pq-play" data-play="${a.ep}|${a.s}|${a.e}" data-t="${esc(a.t)}" aria-label="Play ${esc(a.t)} from ${mmss(a.s)}">${PLAY}</button><div>${esc(a.t)}<small>Episode ${a.ep} · ${mmss(a.s)} to ${mmss(a.e)} (${Math.round((a.e - a.s) / 60)} min)</small></div><span class="pq-muted" style="font-size:.75rem">${mmss(a.s)}</span></div>`).join('')}</div>` : '<p class="pq-hint">No separate audio section.</p>';
const pageList = u => `<ul class="pq-plist"><li><a href="${pdfUrl(u.start)}" target="_blank" rel="noopener"><b>${esc(u.title)}</b></a><span class="n">p. ${u.start}</span></li>${(u.pages || []).map(p => `<li class="${p.lv >= 3 ? 'l3' : ''}"><a href="${pdfUrl(p.p)}" target="_blank" rel="noopener">${esc(p.t)}</a><span class="n">p. ${p.p}</span></li>`).join('')}</ul>`;
const readListen = u => `<div class="pq-rl"><div class="pq-card"><h3>Read: pages in the guide</h3><p class="pq-hint" style="margin-bottom:.4rem">Each link opens the guide PDF at that page (pages ${u.start}–${u.end}).</p>${pageList(u)}</div><div class="pq-card"><h3>Listen: the exact audio section</h3><p class="pq-hint" style="margin-bottom:.4rem">Play starts at the first second of that topic, not the top of the episode. The bar at the bottom of the screen controls playback. <a href="../index.html">Open the full audio player</a>.</p>${audioList(u.audio)}</div></div>`;

/* ---------------- shared widgets ---------------- */
const recallCards = rs => `<div class="pq-rcards">${(rs || []).map(r => `<button class="pq-rc" aria-expanded="false"><span class="q">${esc(r.q)}</span><span class="tap">Think of the answer, then tap to check</span><span class="a">${esc(r.a)}</span></button>`).join('')}</div>`;
const quizBlock = qs => `<div class="pq-quiz">${(qs || []).map((q, i) => `<div class="pq-qz" data-ans="${q.answer}"><p class="q">${i + 1}. ${esc(q.q)}</p><div class="opts">${q.options.map((o, j) => `<button data-o="${j}">${esc(o)}</button>`).join('')}</div><p class="why" hidden>${esc(q.why)}</p></div>`).join('')}</div>`;
const glossary = g => `<div class="pq-gl">${(g || []).map(x => `<div><b>${esc(x.term)}</b>: ${esc(x.meaning)}</div>`).join('')}</div>`;
function chainBlock(steps, id) {
  return `<div class="pq-walk"><button class="pq-btn sm" data-walk="${id}">Walk me through it</button><button class="pq-btn sm ghost" data-wnext="${id}" hidden>Next step</button><button class="pq-btn sm ghost" data-wreset="${id}" hidden>Show all</button><span class="pq-hint" data-wlab="${id}">Each step causes the next. Read top to bottom.</span></div><ol class="pq-chain" id="${id}">${steps.map(s => `<li><div><h4>${esc(s.title)}</h4><p>${esc(s.text)}</p></div></li>`).join('')}</ol>`;
}
document.addEventListener('click', ev => {
  const rc = ev.target.closest('.pq-rc'); if (rc) { rc.setAttribute('aria-expanded', rc.getAttribute('aria-expanded') === 'true' ? 'false' : 'true'); return; }
  const ob = ev.target.closest('.pq-qz .opts button');
  if (ob) { const q = ob.closest('.pq-qz'); if (q.dataset.done) return; q.dataset.done = 1; const a = +q.dataset.ans; $$('.opts button', q).forEach((b, j) => { if (j === a) b.classList.add('right'); else if (b === ob) b.classList.add('wrong'); }); $('.why', q).hidden = false; return; }
  const w = ev.target.closest('[data-walk],[data-wnext],[data-wreset]');
  if (w) {
    const id = w.dataset.walk || w.dataset.wnext || w.dataset.wreset; const ol = document.getElementById(id); if (!ol) return;
    const lis = $$('li', ol); const lab = $(`[data-wlab="${id}"]`); const nx = $(`[data-wnext="${id}"]`), rs = $(`[data-wreset="${id}"]`);
    if (w.dataset.wreset) { ol.classList.remove('walking'); lis.forEach(l => l.classList.remove('on', 'done')); nx.hidden = rs.hidden = true; lab.textContent = 'Each step causes the next. Read top to bottom.'; return; }
    let i = w.dataset.walk ? 0 : lis.findIndex(l => l.classList.contains('on')) + 1;
    if (i >= lis.length) i = 0;
    ol.classList.add('walking'); lis.forEach((l, j) => { l.classList.toggle('on', j === i); l.classList.toggle('done', j < i); });
    nx.hidden = rs.hidden = false; lab.textContent = `Step ${i + 1} of ${lis.length}` + (i + 1 === lis.length ? ': the end of the chain.' : '.');
    lis[i].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    return;
  }
  const we = ev.target.closest('[data-we]');
  if (we) { const box = we.closest('.pq-we'); const hid = $$('li.hid', box); if (hid.length) { hid[0].classList.remove('hid'); } if (!$$('li.hid', box).length) { $('.res', box).hidden = false; we.hidden = true; } return; }
  const j = ev.target.closest('[data-jump]');
  if (j) { ev.preventDefault(); const t = document.getElementById(j.dataset.jump); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
});

/* SVG helpers */
function hbars(items, opt = {}) {
  // items: {label, v, cls?, note?}
  const W = 640, rh = opt.rh || 22, L = opt.L || 150, R = 70, H = items.length * rh + 24;
  const mx = opt.max || Math.max(...items.map(i => i.v || 0), 1);
  const sc = v => (W - L - R) * (v || 0) / mx;
  let s = `<svg class="pq-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opt.aria || 'Bar chart')}">`;
  if (opt.ref) opt.ref.forEach(r => { const x = L + sc(r.v); s += `<line x1="${x}" x2="${x}" y1="4" y2="${H - 18}" stroke="var(--red)" stroke-dasharray="3 3"/><text x="${x + 3}" y="${H - 6}" style="fill:var(--red);font-size:10px">${esc(r.l)} ${fmt(r.v, opt.d ?? 1)}</text>`; });
  items.forEach((it, i) => {
    const y = 6 + i * rh;
    s += `<text x="${L - 6}" y="${y + rh / 2 + 3}" text-anchor="end" style="font-size:11px${it.bold ? ';font-weight:700' : ''}">${esc(it.label)}</text>`;
    s += `<rect x="${L}" y="${y + 3}" width="${Math.max(0, sc(it.v))}" height="${rh - 8}" rx="3" fill="${it.color || 'var(--navy)'}" opacity="${it.dim ? .45 : 1}"/>`;
    s += `<text x="${L + sc(it.v) + 5}" y="${y + rh / 2 + 3}" style="font-size:11px">${it.txt != null ? esc(it.txt) : fmt(it.v, opt.d ?? 1)}</text>`;
  });
  return s + '</svg>';
}
const famColor = f => f ? `var(--f${f})` : 'var(--muted)';

/* ---------------- views ---------------- */
const VIEWS = ['start', 'why', 'types', 'families', 'themes', 'topics', 'regions', 'countries', 'map', 'compare', 'ideas', 'labs', 'reforms', 'patterns', 'table', 'gym', 'slides', 'chapters', 'guide'];
function show(v) {
  $$('.pq-view').forEach(s => s.hidden = s.id !== 'v-' + v);
  const hk = location.hash.replace(/^#\/?/, ''); const tab = v === 'country' ? 'countries' : v === 'idea' ? (hk.startsWith('t/r-') ? 'regions' : hk === 't/p05' ? 'themes' : hk === 't/p03' ? 'families' : 'topics') : v === 'ideas' ? 'topics' : v;
  $$('.pq-tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.view === tab ? 'true' : 'false'));
}
const rendered = {};
function ddMount(el, key, title) {
  if (!el || !window.AOL_ADDON || !window.AOL_ADDON_CFG) return;
  try { const host = document.createElement('div'); host.className = 'aoladd'; host.id = 'aoladd'; el.appendChild(host);
    window.AOL_ADDON.mount(host, { id: key, title, pk: (window.AOL_ADDON_CFG.pk || {})[key] }); } catch (err) { console.error(err); }
}
async function route() {
  const h = decodeURIComponent(location.hash.replace(/^#\/?/, '')) || 'start';
  const [a, b] = h.split('/');
  if (a === 'c' && byKey[b]) { show('country'); await renderCountry(b); ddMount($('#v-country'), b, byKey[b].name || byKey[b].title); window.scrollTo(0, $('#main').offsetTop - 4); return; }
  if (a === 't' && unitByKey[b]) { show('idea'); await renderIdea(b); ddMount($('#v-idea'), b, unitByKey[b].title); window.scrollTo(0, $('#main').offsetTop - 4); return; }
  let v = VIEWS.includes(a) ? a : 'start'; if (v === 'ideas') v = 'topics';
  show(v);
  if (!rendered[v]) { rendered[v] = true; await R[v](); }
}

const R = {};
Object.assign(R, RX);

/* START */
R.start = () => {
  const s16 = D.themes.find(t => t.key === 'p16sum');
  const GN = [
    { l: 'Pension assets in the 22 largest markets, end-2025', x: 'USD 68tn', as: 'About 68 trillion dollars', h: 'Roughly two-thirds of world GDP sitting in pension funds; the United States alone holds about two-thirds of it (USD 45tn).', u: 'p02' },
    { l: 'Share of the world aged 65 or over', x: '10.5% (2025) → 19.6% (2060)', as: 'One in ten becomes one in five', h: 'The share doubles in a single working lifetime, and it does not reverse: this is permanent, not a wave.', u: 'p02' },
    { l: 'OECD workers per older person', x: '3.1 (2024) → 1.8 (2054)', as: 'Three workers become two', h: 'In a pay-as-you-go system, each pensioner is carried by fewer shoulders, so someone pays more, gets less or works longer.', u: 'p02' },
    { l: 'OECD net replacement rate, average earner', x: '63%', as: 'About two-thirds of pay', h: 'Use it as the yardstick: the Netherlands (96%) is far above, Korea (39%) and Japan (42%) far below.', u: 'p01' },
    { l: 'Life expectancy at 65, OECD average', x: '20 years', as: 'Twenty years to fund', h: 'Forty years of work funding twenty years of rest: that 2-to-1 ratio drives every contribution rate.', u: 'p01' },
    { l: 'Saving needed for a 60% pension', x: '~16% at 2% real return; ~12% at 3%; ~9% at 4%', as: '12% at 3%', h: 'Each extra point of real return saves about 3–4 points of pay in contributions. Australia’s 12% guarantee sits exactly on this rule of thumb.', u: 'p01' },
    { l: 'Older people receiving a pension', x: '79.6% worldwide; 12.7% in low-income countries', as: 'Four in five, but one in eight in the poorest', h: 'Coverage, not investment, is the binding problem in Africa and much of emerging Asia.', u: 'p02' },
    { l: 'Workers contributing to a pension', x: '58.5% of the global labour force', as: 'Under six in ten', h: 'The other four in ten are mostly informal workers who will need a tax-funded floor (pillar 0).', u: 'p02' },
    { l: 'DC share of assets in the seven largest markets', x: '41% (2005) → 63% (2025)', as: 'From two-fifths to two-thirds', h: 'Twenty years of employers handing investment and longevity risk to members.', u: 'p02' },
    { l: 'Mercer index weights', x: 'Adequacy 40%, sustainability 35%, integrity 25%', as: '40 / 35 / 25', h: 'Pays enough, lasts, is trustworthy. A system can score high on one and low on another: France pays well (85) but scores 49 on sustainability.', u: 'p01' }
  ];
  const fams = FAMS.map(f => { const m = C.filter(c => c.family === f && !c.fam_closest); return `<button class="pq-tcard pq-famcard ${f}" data-goto="families"><small>Family ${f}</small><b>${esc(D.families[f][0])}</b><p>${esc(D.families[f][1])}</p><p style="margin-top:.3rem;color:var(--text)">${m.map(c => esc(c.name)).join(', ')}</p></button>`; }).join('');
  const assets = C.filter(c => c.assets_usd_bn).sort((a, b) => b.assets_usd_bn - a.assets_usd_bn).slice(0, 16);
  const ageing = C.filter(c => c.dep54 != null).sort((a, b) => b.dep54 - a.dep54);
  const dumb = (() => {
    const W = 640, rh = 19, L = 120, H = ageing.length * rh + 30, mx = 90, sc = v => L + (W - L - 30) * v / mx;
    let s = `<svg class="pq-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Older people per 100 of working age, 2024 and 2054">`;
    [0, 20, 40, 60, 80].forEach(v => { s += `<line x1="${sc(v)}" x2="${sc(v)}" y1="4" y2="${H - 20}" stroke="var(--rule)" stroke-dasharray="2 3"/><text x="${sc(v)}" y="${H - 6}" text-anchor="middle" style="fill:var(--muted);font-size:10px">${v}</text>`; });
    ageing.forEach((c, i) => { const y = 10 + i * rh; s += `<text x="${L - 6}" y="${y + 4}" text-anchor="end" style="font-size:11px">${esc(c.name)}</text><line x1="${sc(c.dep24)}" x2="${sc(c.dep54)}" y1="${y}" y2="${y}" stroke="${famColor(c.family)}" stroke-width="3"/><circle cx="${sc(c.dep24)}" cy="${y}" r="4" fill="var(--surface)" stroke="${famColor(c.family)}" stroke-width="2"/><circle cx="${sc(c.dep54)}" cy="${y}" r="4.5" fill="${famColor(c.family)}"/><text x="${sc(c.dep54) + 7}" y="${y + 4}" style="font-size:10px;fill:var(--muted)">${fmt(c.dep24)}→${fmt(c.dep54)}</text>`; });
    return s + '</svg>';
  })();
  $('#v-start').innerHTML = `
  <section class="pq-sec" id="st-path"><div class="pq-sechead"><h2>The learning path: general first, then each country</h2></div>${howto('Seven steps in the order of the guide and the deck. Steps 1 to 6 build the general framework; step 7 applies it country by country. Every step ends with a link to the next.')}<div class="pq-pathcards">${PATH.map(p => `<a href="#${p[0]}"><span class="no">${p[1]}</span><b>${esc(p[2])}</b><small>${esc(p[3])}</small></a>`).join('')}</div><p class="pq-hint" style="margin-top:.5rem">Alongside the path: the <a href="#map">world map</a>, <a href="#compare">country against country</a>, <a href="#patterns">patterns</a>, the <a href="#table">table of all systems</a>, the <a href="#reforms">reform tracker</a>, four <a href="#labs">labs</a>, the <a href="#slides">library of all 986 slides</a> and the <a href="#gym">memory gym</a>.</p></section>
  <div class="pq-grid2">
    <div class="pq-card"><h2>The whole guide on one card</h2>
      <p class="pq-hook">${esc(s16 ? s16.memory_hook : '')}</p>
      <p>Every pension system answers the same three questions: <b>who pays</b> (workers, employers, the state, investment returns), <b>who decides how much you get</b> (a formula, your own pot, or a pool), and <b>who carries the three risks</b> (markets, living longer, inflation). The 29 systems in this dashboard are seven variations on those answers, all now being pushed by the same force: fewer workers per pensioner.</p>
      <div class="pq-btns" style="margin-top:.7rem"><a class="pq-btn sm" href="#why">Start the path: why pensions matter</a><a class="pq-btn sm ghost" href="#countries">Jump to a country</a></div>
    </div>
    <div class="pq-card pq-box"><h3>Six lines to carry with you</h3><ul id="pqSix"></ul></div>
  </div>
  ${sec('st-num', 'Numbers to carry in your head', `${howto('Each card gives the exact figure, a rounded version that is easy to hold, and a hook that ties it to an idea. Learn the rounded line first; the exact figure sticks once the hook is in place. Then test yourself in the Memory gym.')}
    <div class="pq-rem">${GN.map(g => `<div class="pq-remc"><p class="lab">${esc(g.l)}</p><p class="ex">${esc(g.x)}</p><p class="as">Remember as: <b>${esc(g.as)}</b></p><p class="hk">${esc(g.h)}</p><p style="margin-top:.3rem;font-size:.75rem"><a href="#t/${g.u}">Where this comes from</a></p></div>`).join('')}</div>`)}
  ${sec('st-pil', 'The pillar map: one vocabulary for every country', `${howto('Every country page uses these same pillars. Taller blocks are the pillars that typically carry more of a retiree’s income in rich countries; the mix differs by family, which is the whole point of the comparison.')}
    <div class="pq-pillarviz">
      <div style="height:90px"><b>Pillar 0</b>Tax-funded floor against poverty (means-tested or universal)</div>
      <div style="height:170px"><b>Pillar 1</b>Mandatory public pension, usually pay-as-you-go</div>
      <div style="height:140px"><b>Pillar 2</b>Mandatory or auto-enrolled funded saving, workplace or individual</div>
      <div style="height:105px"><b>Pillar 3</b>Voluntary personal saving with tax help</div>
      <div style="height:80px"><b>Pillar 4</b>Family support, housing, health care</div>
    </div>
    ${insight('Anglo-Saxon systems (Family A) keep pillar 1 small and push pillars 2–3; continental systems (Family C) do almost everything in pillar 1; provident funds (Family E) put a state-run account in pillar 2; coverage-building systems (Family G) are still building pillar 0. Once you can say which pillar carries the weight, you can predict the country’s problems.')}`)}
  ${sec('st-risk', 'Who carries which risk', `${howto('Read across a row: for each design, who loses if markets fall, if people live longer than expected, or if prices rise faster than planned. Most reforms in the guide move one of these cells.')}
    <div class="pq-tw"><table><thead><tr><th>Design</th><th>Investment risk</th><th>Longevity risk</th><th>Inflation risk</th><th>Where you see it</th></tr></thead><tbody>
    <tr><td><b>Defined benefit (DB)</b></td><td>Employer or state</td><td>Employer or state</td><td>Employer if indexed, otherwise member</td><td>UK legacy schemes, Canada public plans, US state plans</td></tr>
    <tr><td><b>Defined contribution (DC)</b></td><td>Member</td><td>Member (unless annuitised)</td><td>Member</td><td>US 401(k), Australia super, Chile and Mexico accounts</td></tr>
    <tr><td><b>Collective DC</b></td><td>Shared across members</td><td>Pooled across members</td><td>Shared</td><td>Netherlands after the Wtp, Denmark</td></tr>
    <tr><td><b>Pay-as-you-go</b></td><td>None (no fund), but wage-bill growth matters</td><td>Future workers and taxpayers</td><td>State, via indexation rules</td><td>Germany, France, Brazil, Italy</td></tr>
    <tr><td><b>Notional DC</b></td><td>None (notional return = wage growth)</td><td>Member, via life-expectancy conversion</td><td>Member, via automatic balancing</td><td>Sweden, Italy, Norway</td></tr>
    <tr><td><b>Annuity</b></td><td>Insurer</td><td>Insurer</td><td>Insurer if index-linked</td><td>UK buy-outs, Chile, Singapore CPF LIFE</td></tr>
    </tbody></table></div>
    ${insight('The 20-year global trend is the second row replacing the first: DC rose from 41% to 63% of assets in the seven largest markets. The newest trend is trying to get back into the last row, turning pots into income.')}`)}
  ${sec('st-fam', 'Seven families of systems', `${howto('Each card is a type of system. Countries in the same family share a design and therefore share problems. Click a card for medians, members and how to tell the families apart.')}<div class="pq-grid">${fams}</div>`)}
  <div class="pq-grid2">
  ${sec('st-assets', 'Where the money is', `${howto('Pension assets in US dollar billions, largest 16 systems. One bar dwarfs the rest: that is the point. Japan and Korea look big because of state reserve funds (GPIF, NPS), not personal saving.')}${hbars(assets.map(c => ({ label: c.name, v: c.assets_usd_bn, color: famColor(c.family), txt: c.key === 'germany' ? '286–825' : fmt(c.assets_usd_bn, 0) })), { L: 110, d: 0, aria: 'Pension assets by system' })}
    ${insight('The United States at USD 49tn is bigger than the next fifteen put together. Measured against GDP instead, the leaders are Denmark (206%), Switzerland (167%), Canada (165%) and Australia (162%). Germany’s range reflects book reserves held on company balance sheets.')}`)}
  ${sec('st-age', 'The ageing clock, 2024 to 2054', `${howto('Each line runs from the 2024 ratio (open circle) to 2054 (filled circle): older people per 100 of working age. Colour is the family. Longer lines mean faster ageing. Sorted by 2054.')}${dumb}
    ${insight('Korea goes from 29 to 85 and Japan from 55 to 80: East Asia (Family F) is where the arithmetic is harshest. South Africa, India and Indonesia stay young, so their problem is coverage, not ageing.')}`)}
  </div>
  ${sec('st-route', 'A route through the dashboard', `<ol class="pq-chain"><li><div><h4>Get the vocabulary</h4><p>Read <a href="#t/p01">Foundations</a> and the pillar map above. Ten minutes.</p></div></li><li><div><h4>Place each country in a family</h4><p><a href="#families">Families</a> tells you what to expect before you open a country.</p></div></li><li><div><h4>Open countries</h4><p>Each <a href="#countries">country page</a> explains only what is specific to that system, with its numbers against family, regional and all-system medians.</p></div></li><li><div><h4>Compare and play</h4><p>Use <a href="#compare">Country against country</a>, <a href="#patterns">Patterns</a> and the <a href="#labs">Labs</a> to see why the numbers differ.</p></div></li><li><div><h4>Make it stick</h4><p>The <a href="#gym">Memory gym</a> drills the numbers with ladders, guesses, recall cards and quizzes.</p></div></li></ol>`)}`;
  const six = $('#pqSix');
  unit('p16sum').then(d => { six.innerHTML = (d.in_one_box || []).map(x => `<li>${esc(x)}</li>`).join(''); }).catch(() => {});
};
document.addEventListener('click', ev => { const g = ev.target.closest('[data-goto]'); if (g) { location.hash = g.dataset.goto; } });

/* COUNTRIES GRID */
R.countries = () => {
  $('#v-countries').innerHTML = `${pathStrip('countries')}<div class="pq-phead"><div><p class="pq-eyebrow">Step 7 of the learning path</p><h2>Country deep-dives</h2></div></div><p class="pq-hint" style="margin-bottom:.8rem">Each of the 29 systems has the same fixed order, so you can compare like with like: snapshot and averages; 1 history and evolution; 2 current state, parameters, how it works and regulation; 3 challenges and reforms; 4 the large pension funds, assets and asset allocation, what funds may invest in, and their hedging and leverage rules; 5 the forward look; 6 salient points and comparisons; 7 every slide of the deck chapter; then memory aids, recall cards, a quiz, a glossary and the exact guide pages and audio. Grade is the Mercer CFA Institute Global Pension Index 2025.</p>` +
    REG.map(r => { const reg = D.regions.find(x => x.title.toLowerCase().includes(r.toLowerCase().split('-')[0])); return `<div class="pq-rgroup"><div class="pq-sechead"><h3>${r}</h3>${reg ? `<a href="#t/${reg.key}" style="font-size:.85rem">${esc(reg.title)}: the regional overview</a>` : ''}</div><div class="pq-cgrid">${C.filter(c => c.region === r).map(c => `<a class="pq-ctile" href="#c/${c.key}" style="text-decoration:none;color:inherit"><span class="pq-grade ${gradeCls(c.grade)}">${esc(c.grade || '–')}</span><div><b>${esc(c.name)}</b><br>${famTag(c.family)} <span class="pq-tag">${c.score != null ? 'Score ' + fmt(c.score) : 'Not indexed'}</span></div><p>${esc(c.one_line)}</p></a>`).join('')}</div></div>`; }).join('');
};

/* IDEAS */
const PARTNAME = u => u.kind === 'part' ? (u.key === 'p16sum' ? 'Part 16' : 'Part ' + parseInt(u.key.slice(1), 10)) : u.kind === 'tables' ? 'Part 17' : 'Regional overview';
R.ideas = () => {
  $('#v-ideas').innerHTML = `<p class="pq-hint" style="margin-bottom:.8rem">The thematic parts of the guide: the ideas that apply to every country. Each page has a memory hook, the big picture, a cause-and-effect chain, key numbers, worked examples you can step through, a comparison table, pitfalls, recall cards and a quiz, with the exact pages and audio.</p>
  <h3 style="margin:.4rem 0 .6rem">Thematic parts</h3><div class="pq-grid">${D.themes.map(t => `<a class="pq-tcard" href="#t/${t.key}" style="text-decoration:none"><small>${PARTNAME(t)} · pages ${t.start}–${t.end}</small><b>${esc(t.title)}</b><p>${esc(t.memory_hook)}</p></a>`).join('')}</div>
  <h3 style="margin:1.2rem 0 .6rem">Regional overviews</h3><div class="pq-grid">${D.regions.map(t => `<a class="pq-tcard" href="#t/${t.key}" style="text-decoration:none"><small>pages ${t.start}–${t.end}</small><b>${esc(t.title)}</b><p>${esc(t.memory_hook || t.one_line)}</p></a>`).join('')}</div>`;
};
function linkCountries(txt) { return esc(txt); }
/* MAP */
R.map = async () => {
  const el = $('#v-map');
  const mopts = [{ k: 'family', l: 'Family of system' }, { k: 'grade', l: 'Index grade' }, ...MET];
  el.innerHTML = `<div class="pq-mapbar"><label>Colour the map by <select id="pqMM">${mopts.map(m => `<option value="${m.k}">${esc(m.l)}</option>`).join('')}</select></label></div>${howto('Shaded countries are the 29 systems in the guide; grey countries are not covered. Hong Kong and Singapore are dots. Hover or tap for figures, click to open the country page. Darker shades mean higher values.')}<p class="pq-hint" id="pqMH" style="margin-bottom:.5rem"></p><div class="pq-mapwrap"><svg id="pqMap" viewBox="0 0 960 500" role="img" aria-label="World map of pension systems"></svg><div class="pq-legend" id="pqLeg"></div><div class="pq-tip" id="pqTip" hidden></div></div><div class="pq-chips">${C.map(c => `<button data-c="${c.key}">${esc(c.name)}</button>`).join('')}</div><p class="pq-hint">Boundaries: Natural Earth via world-atlas.</p>`;
  $$('.pq-chips button', el).forEach(b => b.addEventListener('click', () => location.hash = 'c/' + b.dataset.c));
  const topo = await (await fetch('vendor/countries-50m.json?v=' + D.v)).json();
  const geo = topojson.feature(topo, topo.objects.countries);
  geo.features = geo.features.filter(f => f.id !== '010');
  const proj = d3.geoNaturalEarth1().fitSize([960, 500], geo); const path = d3.geoPath(proj);
  const svg = d3.select('#pqMap'); const byId = {}; C.forEach(c => { if (c.id) byId[String(c.id).padStart(3, '0')] = c; });
  svg.append('g').selectAll('path').data(geo.features).join('path').attr('d', path).attr('class', f => byId[f.id] ? 'sys' : 'land').attr('data-k', f => byId[f.id] ? byId[f.id].key : null);
  const DOTS = { 'hong-kong': [114.17, 22.32], singapore: [103.82, 1.35] };
  Object.entries(DOTS).forEach(([k, ll]) => { const p = proj(ll); svg.append('circle').attr('class', 'dot sys').attr('cx', p[0]).attr('cy', p[1]).attr('r', 5).attr('data-k', k); });
  const tip = $('#pqTip');
  svg.selectAll('.sys').on('mousemove', (ev) => { const c = byKey[ev.currentTarget.dataset.k]; if (!c) return; const r = $('.pq-mapwrap').getBoundingClientRect(); tip.hidden = false; tip.style.left = Math.min(ev.clientX - r.left + 12, r.width - 240) + 'px'; tip.style.top = (ev.clientY - r.top + 12) + 'px'; const m = $('#pqMM').value; const mm = metByK[m]; tip.innerHTML = `<b>${esc(c.name)}</b> ${famTag(c.family)}<br>Grade ${esc(c.grade || '–')}, score ${fmt(c.score)}<br>${mm ? esc(mm.s) + ': ' + fmt(c[m], mm.d ?? 1) + mm.u : esc(famLong(c))}<br><span class="pq-hint">Click to open</span>`; })
    .on('mouseleave', () => tip.hidden = true).on('click', ev => { location.hash = 'c/' + ev.currentTarget.dataset.k; });
  const paint = () => {
    const m = $('#pqMM').value, mm = metByK[m]; let col, leg = '';
    if (m === 'family') { col = c => famColor(c.family); leg = FAMS.map(f => `<span><i style="background:var(--f${f})"></i>${f}: ${esc(D.families[f][0])}</span>`).join(''); $('#pqMH').textContent = 'Families group systems by design. Neighbours often share a family: the map shows how geography and history shaped design.'; }
    else if (m === 'grade') { const G = { A: '#1f6b3f', 'B+': '#3c8a4f', B: '#6c9a3a', 'C+': '#b7862a', C: '#c46a2a', D: '#9e0b22' }; col = c => G[c.grade] || '#7a8594'; leg = Object.entries(G).map(([g, v]) => `<span><i style="background:${v}"></i>${g}</span>`).join(''); $('#pqMH').textContent = 'Mercer CFA Institute Global Pension Index 2025 grades. Northern Europe and Singapore lead; India and Argentina trail.'; }
    else { const vs = vals(C, m); const ext = [Math.min(...vs), Math.max(...vs)]; const sc = d3.scaleSequential(mm.hi ? d3.interpolateBlues : d3.interpolateOrRd).domain(ext); col = c => c[m] == null ? '#9aa4b1' : sc(c[m]); leg = `<span><i style="background:${sc(ext[0])}"></i>${fmt(ext[0], mm.d ?? 1)}${mm.u}</span><span><i style="background:${sc((ext[0] + ext[1]) / 2)}"></i>${fmt((ext[0] + ext[1]) / 2, mm.d ?? 1)}</span><span><i style="background:${sc(ext[1])}"></i>${fmt(ext[1], mm.d ?? 1)}${mm.u}</span><span><i style="background:#9aa4b1"></i>No figure</span><span>Median of all systems: ${fmt(med(m), mm.d ?? 1)}${mm.u}</span>`; $('#pqMH').textContent = mm.why + ' Source: ' + mm.src + '.'; }
    svg.selectAll('.sys').attr('fill', function () { const c = byKey[this.dataset.k]; return c ? col(c) : null; });
    $('#pqLeg').innerHTML = leg;
  };
  $('#pqMM').addEventListener('change', paint); paint();
};

/* FAMILIES */
R.families = async () => {
  const el = $('#v-families');
  const fm = f => C.filter(c => c.family === f);
  const strip = (() => {
    const RH = 56, W = 680, L = 64, H = 7 * RH + 30, sc = v => L + (W - L - 30) * (v - 40) / 50;
    let s = `<svg class="pq-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Index scores by family">`;
    [40, 50, 60, 70, 80, 90].forEach(v => { s += `<line x1="${sc(v)}" x2="${sc(v)}" y1="4" y2="${H - 20}" stroke="var(--rule)" stroke-dasharray="2 3"/><text x="${sc(v)}" y="${H - 6}" text-anchor="middle" style="fill:var(--muted);font-size:10px">${v}</text>`; });
    const short = n => n.replace('United States', 'US').replace('United Kingdom', 'UK').replace('South Korea', 'Korea').replace('South Africa', 'S. Africa');
    FAMS.forEach((f, i) => { const y = 26 + i * RH; s += `<text x="${L - 8}" y="${y + 4}" text-anchor="end" style="font-weight:700">Family ${f}</text>`;
      const md = med('score', c => c.family === f); if (md) s += `<line x1="${sc(md)}" x2="${sc(md)}" y1="${y - 10}" y2="${y + 10}" stroke="var(--text)" stroke-width="2"/>`;
      const lv = [-11, 19, -23, 31]; const used = lv.map(() => []);
      fm(f).filter(c => c.score != null).sort((a, b) => a.score - b.score).forEach(c => { const x = sc(c.score), nm = short(c.name), w = (nm.length + 3) * 6.2 + 8;
        let li = lv.findIndex((_, k) => used[k].every(([a, b]) => x + w / 2 < a || x - w / 2 > b)); if (li < 0) li = 0; used[li].push([x - w / 2, x + w / 2]);
        s += `<circle cx="${x}" cy="${y}" r="6" fill="var(--f${f})" opacity="${c.fam_closest ? .45 : .9}"><title>${esc(c.name)} ${fmt(c.score)}</title></circle><text x="${x}" y="${y + lv[li]}" text-anchor="middle" style="font-size:9.5px;fill:var(--muted)">${esc(nm)} ${fmt(c.score, 0)}</text>`; }); });
    return s + '</svg>';
  })();
  el.innerHTML = `${pathStrip('families')}<div class="pq-phead"><div><p class="pq-eyebrow">Step 3 of the learning path</p><h2>The seven families of pension systems</h2></div></div><p class="pq-hint" style="margin-bottom:.8rem">The guide groups systems into seven families. A family tells you which pillar carries the weight and who carries the risk, so it predicts the problems before you read the country page.</p>
  ${sec('f-q', 'Place any system in four questions', `${howto('Answer in order; the first “yes” usually gives the family.')}<ol class="pq-chain"><li><div><h4>Is the main pension a state-run savings account you own?</h4><p>Yes: <b>Family E, provident funds</b> (Singapore CPF, Malaysia EPF, India EPFO, Hong Kong MPF).</p></div></li><li><div><h4>Is it a mandatory individual account run by private managers, born in Latin America?</h4><p>Yes: <b>Family D</b> (Chile, Mexico; Peru and Colombia closest).</p></div></li><li><div><h4>Is a big earnings-related state pension paid from today’s contributions?</h4><p>Yes, in a mature ageing economy: <b>Family C</b> (Germany, France, Brazil, Italy). Yes, but a younger system with a big reserve fund and very fast ageing: <b>Family F</b> (Japan, Korea, China, Taiwan).</p></div></li><li><div><h4>Is most income from funded workplace saving?</h4><p>Run collectively with risk sharing and near-universal coverage: <b>Family B</b> (Netherlands, Denmark, Switzerland, Sweden). Run through employers and individual accounts with a modest state floor: <b>Family A</b> (US, UK, Canada, Australia). If most workers are still outside any scheme: <b>Family G</b> (Indonesia, Thailand, South Africa).</p></div></li></ol>`)}
  ${sec('f-strip', 'Scores by family', `${howto('Each dot is a system’s overall index score; the black tick is the family median. Faded dots are closest-fit placements the guide does not make itself.')}${strip}${insight('Family B sits at the top almost as a block: collective funded saving with near-universal coverage scores well on all three sub-indices. Families F and G cluster at the bottom for different reasons: F because of ageing, G because of coverage.')}`)}
  <div class="pq-grid">${FAMS.map(f => { const m = fm(f); const mt = k => fmt(med(k, c => c.family === f), metByK[k].d ?? 1); return `<div class="pq-card pq-famcard ${f}"><p class="pq-eyebrow">Family ${f}</p><h3>${esc(D.families[f][0])}</h3><p style="font-size:.88rem">${esc(D.families[f][1])}</p><div class="pq-mem">${m.map(c => `<button data-c="${c.key}" title="${c.fam_closest ? 'Closest fit' : ''}">${esc(c.name)}${c.fam_closest ? '*' : ''}</button>`).join('')}</div><table style="margin-top:.4rem"><tbody><tr><td>Median score</td><td class="n">${mt('score')}</td></tr><tr><td>Median replacement rate</td><td class="n">${mt('nrr')}%</td></tr><tr><td>Median assets, % GDP</td><td class="n">${mt('assets_gdp')}%</td></tr><tr><td>Median older per 100 workers, 2054</td><td class="n">${mt('dep54')}</td></tr></tbody></table></div>`; }).join('')}</div>
  <p class="pq-hint" style="margin-top:.6rem">* Closest fit: Peru and Colombia (D), Argentina (C), Norway (B) and Italy (C) are placed by this dashboard, not by the guide. <a href="#t/p03">Read the full families chapter</a>.</p>`;
  $$('.pq-mem button', el).forEach(b => b.addEventListener('click', () => location.hash = 'c/' + b.dataset.c));
  const p3 = await unit('p03'); el.insertAdjacentHTML('beforeend', `<h2 class="pq-bigh">Part 3 in full: families of pension systems</h2>${topicBody('p03', unitByKey.p03, p3, 'fa')}<p class="pq-next"><a class="pq-btn" href="#themes">Next: themes and trends ›</a></p>`);
};

/* COMPARE */
R.compare = () => { renderCompare(); };
async function renderCompare(pre) {
  const el = $('#v-compare');
  let sel = pre || (location.hash.split('/')[1] ? location.hash.split('/')[1].split(',').filter(k => byKey[k]).slice(0, 4) : null) || ['united-kingdom', 'netherlands', 'australia', 'japan'];
  const pick = i => `<select data-i="${i}"><option value="">(none)</option>${C.map(c => `<option value="${c.key}" ${sel[i] === c.key ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>`;
  const cs = sel.filter(Boolean).map(k => byKey[k]);
  const cols = ['var(--navy)', 'var(--red)', 'var(--fB)', 'var(--mid)'];
  const sub = ['score', 'adequacy', 'sustain', 'integrity'];
  const grouped = (() => {
    const W = 640, gh = 26 * cs.length + 18, H = sub.length * gh + 10, L = 110, sc = v => (W - L - 50) * v / 100;
    let s = `<svg class="pq-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Index sub-scores compared">`;
    sub.forEach((k, i) => { const y0 = 6 + i * gh; s += `<text x="${L - 8}" y="${y0 + 14}" text-anchor="end" style="font-weight:700">${esc(metByK[k].s)}</text>`; const md = med(k); s += `<line x1="${L + sc(md)}" x2="${L + sc(md)}" y1="${y0}" y2="${y0 + gh - 14}" stroke="var(--muted)" stroke-dasharray="3 3"/>`; cs.forEach((c, j) => { const v = c[k]; const y = y0 + j * 26; s += `<rect x="${L}" y="${y + 2}" width="${sc(v || 0)}" height="18" rx="3" fill="${cols[j]}"/><text x="${L + sc(v || 0) + 5}" y="${y + 15}" style="font-size:11px">${esc(c.name)} ${fmt(v)}</text>`; }); });
    return s + '</svg>';
  })();
  const metRows = MET.map(m => `<tr><td>${esc(m.l)}</td>${cs.map(c => `<td class="n">${m.k === 'assets_usd_bn' && c.key === 'germany' ? '286–825' : fmt(c[m.k], m.d ?? 1) + (c[m.k] != null ? m.u : '')}</td>`).join('')}<td class="n">${fmt(med(m.k), m.d ?? 1)}</td></tr>`).join('');
  el.innerHTML = `<div class="pq-mapbar">${[0, 1, 2, 3].map(pick).join('')}</div>${howto('Pick up to four systems. The bars compare the index and its three sub-indices (dashed line = median of all systems); the table adds replacement rates, ageing, assets and pension ages; the cards below set the designs side by side.')}
  <div class="pq-grid2"><div class="pq-card"><h3>Index scores</h3>${grouped}</div><div class="pq-card"><h3>Numbers side by side</h3><div class="pq-tw"><table><thead><tr><th>Measure</th>${cs.map(c => `<th class="n"><a href="#c/${c.key}">${esc(c.name)}</a></th>`).join('')}<th class="n">All-system median</th></tr></thead><tbody><tr><td>Family</td>${cs.map(c => `<td class="n">${famTag(c.family)}</td>`).join('')}<td></td></tr><tr><td>Grade</td>${cs.map(c => `<td class="n">${esc(c.grade || '–')}</td>`).join('')}<td></td></tr>${metRows}</tbody></table></div></div></div>
  <div id="pqCmpX"><p class="pq-hint">Loading designs…</p></div>`;
  $$('select[data-i]', el).forEach(s => s.addEventListener('change', () => { const ns = $$('select[data-i]', el).map(x => x.value).filter(Boolean); history.replaceState(null, '', '#compare/' + ns.join(',')); renderCompare(ns); }));
  const ds = await Promise.all(cs.map(c => unit(c.key).catch(() => ({}))));
  const wmap = { large: 100, medium: 60, small: 30, none: 6 };
  const best = (k, hi = 1) => { const a = cs.filter(c => c[k] != null); if (!a.length) return ''; const b = a.sort((x, y) => hi ? y[k] - x[k] : x[k] - y[k])[0]; return b.name; };
  $('#pqCmpX').innerHTML = `${insight(`Highest adequacy: ${esc(best('adequacy'))}. Highest sustainability: ${esc(best('sustain'))}. Fastest ageing to 2054: ${esc(best('depchg'))}. Largest funded pool against GDP: ${esc(best('assets_gdp'))}. A system that pays well today (adequacy) is often the one under most pressure tomorrow (sustainability); see if your selection shows the trade-off.`, 'What the comparison shows.')}
  ${sec('cx-one', 'Each system in one line', `<div class="pq-grid">${cs.map((c, i) => `<div class="pq-card" style="border-top:4px solid ${cols[i]}"><h3><a href="#c/${c.key}">${esc(c.name)}</a></h3><p style="font-size:.88rem">${esc(ds[i].one_line)}</p><p class="pq-hint" style="margin-top:.4rem">${esc(ds[i].one_story)}</p></div>`).join('')}</div>`)}
  ${sec('cx-pil', 'Which pillar carries the weight', `${howto('Bar length is the weight the guide gives each pillar (small, medium, large).')}<div class="pq-grid">${cs.map((c, i) => `<div class="pq-card"><h4>${esc(c.name)}</h4>${(ds[i].pillars || []).map(p => `<div class="pq-cbar" style="grid-template-columns:minmax(0,9rem) minmax(0,1fr) 3.5rem"><span title="${esc(p.what)}">${esc(p.pillar)}: ${esc(p.name)}</span><div class="tr"><div class="fl" style="width:${wmap[p.weight] || 40}%;background:${cols[i]}"></div></div><span>${esc(p.weight)}</span></div>`).join('')}</div>`).join('')}</div>`)}
  ${sec('cx-ref', 'Reforms side by side', `<div class="pq-grid">${cs.map((c, i) => `<div class="pq-card"><h4>${esc(c.name)}</h4><ul style="padding-left:1rem;font-size:.84rem">${(ds[i].reforms || []).map(r => `<li style="margin:.2rem 0"><b>${esc(r.year)}</b>: ${esc(r.measure)} <span class="pq-st ${esc((r.status || '').toLowerCase().split(' ')[0])}">${esc(r.status)}</span></li>`).join('')}</ul></div>`).join('')}</div>`)}
  ${sec('cx-rem', 'Numbers to remember, side by side', `<div class="pq-grid">${cs.map((c, i) => `<div class="pq-card"><h4>${esc(c.name)}</h4>${(ds[i].remember || []).map(r => `<p style="font-size:.84rem;margin:.25rem 0"><b>${esc(r.label)}:</b> ${esc(r.remember_as)}</p>`).join('')}</div>`).join('')}</div>`)}`;
}

/* LABS */
R.labs = () => {
  const el = $('#v-labs');
  el.innerHTML = `<p class="pq-hint" style="margin-bottom:.6rem">Four small calculators for the core arithmetic of the guide. Move a slider and watch which number moves most: that is the intuition. All figures are in real terms (after inflation).</p><div class="pq-labnav pq-chips"><button aria-pressed="true" data-lab="dc">Saving for a pension (DC)</button><button aria-pressed="false" data-lab="payg">Pay-as-you-go arithmetic</button><button aria-pressed="false" data-lab="ann">Annuity: pot into income</button><button aria-pressed="false" data-lab="db">DB funding and the LDI hedge</button></div><div id="pqLab"></div>`;
  const labs = {
    dc: () => `<div class="pq-card"><h3>What does a contribution rate buy?</h3>${howto('Set the share of pay saved, the years, the real return after fees and real wage growth. The chart shows the pot as a multiple of final salary each year; the boxes turn it into an income using the annuity rate.')}<div class="pq-lab"><div class="pq-ctrls">
      ${rng('c', 'Contribution, % of pay', 3, 30, 12, .5, '%')}${rng('y', 'Years saving', 10, 45, 40, 1, '')}${rng('r', 'Real investment return', 0, 7, 3.5, .1, '%')}${rng('f', 'Annual fee', 0, 2, .5, .05, '%')}${rng('g', 'Real wage growth', 0, 3, 1, .1, '%')}${rng('a', 'Annuity rate at retirement', 3, 9, 5.5, .1, '%')}
      <p class="pq-hint">Reference points: Australia 12%, Chile moving to 17.5%, Korea 9%→13%, UK auto-enrolment 8%, Singapore 37% (under 55).</p></div><div><div class="pq-out" id="dcOut"></div><div id="dcChart"></div><div id="dcIns"></div></div></div></div>`,
    payg: () => `<div class="pq-card"><h3>The one equation of pay-as-you-go</h3>${howto('In a pure pay-as-you-go system, contributions of today’s workers pay today’s pensions. So the contribution rate needed equals (pensioners per worker) × (average pension as a share of the average wage). Pick a country to load its ageing ratios, then change the pension level.')}<div class="pq-lab"><div class="pq-ctrls">
      <label>Country <select id="pgC">${C.filter(c => c.dep54 != null).map(c => `<option value="${c.key}" ${c.key === 'germany' ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
      ${rng('rr', 'Pension as % of average wage', 20, 80, 45, 1, '%')}${rng('cov', 'Share of older people with a pension', 40, 100, 100, 1, '%')}${rng('emp', 'Share of working-age people in contributing jobs', 40, 90, 75, 1, '%')}</div>
      <div><div class="pq-out" id="pgOut"></div><div id="pgChart"></div><div id="pgIns"></div></div></div></div>`,
    ann: () => `<div class="pq-card"><h3>Turning a pot into a lifetime income</h3>${howto('An annuity factor is the price of one unit of income for life. It is roughly the value of a payment stream lasting your life expectancy, discounted at the interest rate. Higher rates make income cheaper; longer lives make it dearer.')}<div class="pq-lab"><div class="pq-ctrls">
      ${rng('pot', 'Pot, thousands', 50, 1000, 300, 10, '')}${rng('le', 'Years of life expected at retirement', 10, 35, 20, 1, '')}${rng('ir', 'Interest rate (nominal)', 0, 8, 4.5, .1, '%')}${rng('ix', 'Annual increase in the income', 0, 4, 0, .5, '%')}${rng('ld', 'Insurer loading (costs and capital)', 0, 15, 5, 1, '%')}</div>
      <div><div class="pq-out" id="anOut"></div><div id="anChart"></div><div id="anIns"></div></div></div></div>`,
    db: () => `<div class="pq-card"><h3>A DB scheme when interest rates move</h3>${howto('A DB liability behaves like a long bond: when rates fall, its value rises. The hedge ratio is how much of that sensitivity the assets copy. Leverage lets a scheme hedge more than its bond holdings, but needs cash collateral when rates rise, which is what broke in the UK in September 2022.')}<div class="pq-lab"><div class="pq-ctrls">
      ${rng('fr', 'Starting funding ratio', 60, 130, 95, 1, '%')}${rng('du', 'Liability duration, years', 8, 25, 17, 1, '')}${rng('hr', 'Hedge ratio (rates)', 0, 100, 70, 5, '%')}${rng('gw', 'Growth assets (equities etc.)', 0, 70, 30, 5, '%')}${rng('dy', 'Change in long yields', -2, 3, 1, .1, ' pts')}${rng('eq', 'Equity move', -40, 30, 0, 5, '%')}${rng('lv', 'LDI leverage (times)', 1, 7, 4, .5, '×')}</div>
      <div><div class="pq-out" id="dbOut"></div><div id="dbChart"></div><div id="dbIns"></div></div></div></div>`
  };
  const run = { dc: runDC, payg: runPG, ann: runAN, db: runDB };
  const open = k => { $('#pqLab').innerHTML = labs[k](); $$('.pq-labnav button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lab === k ? 'true' : 'false')); $$('#pqLab input, #pqLab select').forEach(i => i.addEventListener('input', () => { upd(); run[k](); })); upd(); run[k](); };
  $$('.pq-labnav button').forEach(b => b.addEventListener('click', () => open(b.dataset.lab)));
  open('dc');
};
function rng(id, l, mn, mx, v, st, u) { return `<label for="lb-${id}"><span>${esc(l)} <output data-u="${esc(u)}" for="lb-${id}"></output></span><input type="range" id="lb-${id}" min="${mn}" max="${mx}" value="${v}" step="${st}"></label>`; }
function upd() { $$('#pqLab output').forEach(o => { const i = document.getElementById(o.htmlFor.value || o.getAttribute('for')); if (i) o.textContent = fmt(+i.value, 2) + o.dataset.u; }); }
const gv = id => +document.getElementById('lb-' + id).value;
function lineChart(series, opt) {
  const W = 640, H = 250, L = 46, B = 38, T = 10, Rr = 12;
  const xs = series[0].pts.map(p => p[0]); const x0 = Math.min(...xs), x1 = Math.max(...xs);
  const ys = series.flatMap(s => s.pts.map(p => p[1])); const y0 = Math.min(0, ...ys), y1 = Math.max(...ys) * 1.08 || 1;
  const sx = x => L + (W - L - Rr) * (x - x0) / (x1 - x0 || 1), sy = y => T + (H - T - B) * (1 - (y - y0) / (y1 - y0 || 1));
  let s = `<svg class="pq-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opt.aria)}">`;
  for (let i = 0; i <= 4; i++) { const y = y0 + (y1 - y0) * i / 4; s += `<line x1="${L}" x2="${W - Rr}" y1="${sy(y)}" y2="${sy(y)}" stroke="var(--rule)" stroke-dasharray="2 3"/><text x="${L - 5}" y="${sy(y) + 3}" text-anchor="end" style="fill:var(--muted);font-size:10px">${fmt(y, 1)}</text>`; }
  [x0, (x0 + x1) / 2, x1].forEach(x => { s += `<text x="${sx(x)}" y="${H - 8}" text-anchor="middle" style="fill:var(--muted);font-size:10px">${fmt(x, 1)}</text>`.replace(/(\d)\.0</, '$1<').replace(`y="${H - 8}"`, `y="${H - 20}"`); });
  s += `<text x="${(L + W) / 2}" y="${H - 4}" text-anchor="middle" style="fill:var(--muted);font-size:10px">${esc(opt.xl || '')}</text>`;
  (opt.refs || []).forEach(r => { s += `<line x1="${L}" x2="${W - Rr}" y1="${sy(r.v)}" y2="${sy(r.v)}" stroke="var(--red)" stroke-dasharray="4 3"/><text x="${L + 4}" y="${sy(r.v) - 4}" style="fill:var(--red);font-size:10px">${esc(r.l)}</text>`; });
  series.forEach(se => { s += `<path d="${se.pts.map((p, i) => (i ? 'L' : 'M') + sx(p[0]).toFixed(1) + ',' + sy(p[1]).toFixed(1)).join('')}" fill="none" stroke="${se.c}" stroke-width="2.5"/>`; });
  return s + '</svg>' + `<div class="pq-legend" style="border:0;padding:.2rem 0">${series.map(se => `<span><i style="background:${se.c}"></i>${esc(se.l)}</span>`).join('')}</div>`;
}
function runDC() {
  const c = gv('c') / 100, y = gv('y'), r = (gv('r') - gv('f')) / 100, g = gv('g') / 100, a = gv('a') / 100;
  let pot = 0, w = 1; const pts = [[0, 0]], pts0 = [[0, 0]]; let pot0 = 0; const r0 = gv('r') / 100;
  for (let t = 1; t <= y; t++) { pot = pot * (1 + r) + c * w; pot0 = pot0 * (1 + r0) + c * w; w *= (1 + g); pts.push([t, pot / w]); pts0.push([t, pot0 / w]); }
  const mult = pot / w, inc = mult * a, contrib = c * y;
  $('#dcOut').innerHTML = `<div><span>Pot at retirement</span><b>${fmt(mult, 1)}× final pay</b></div><div><span>Income from the pot</span><b>${fmt(inc * 100, 0)}% of final pay</b></div><div><span>Of which your own contributions</span><b>${fmt(contrib / mult * 100, 0)}%</b></div><div><span>Cost of the fee</span><b>${fmt((1 - pot / pot0) * 100, 0)}% of the pot</b></div>`;
  $('#dcChart').innerHTML = lineChart([{ pts: pts0, c: 'var(--muted)', l: 'With no fee' }, { pts, c: 'var(--navy)', l: 'After fee' }], { aria: 'Pot as multiple of salary', xl: 'years' });
  $('#dcIns').innerHTML = insight(`Saving ${fmt(c * 100, 1)}% for ${y} years at ${fmt(r * 100, 1)}% net builds about ${fmt(mult, 1)} times final pay, enough for roughly ${fmt(inc * 100, 0)}% of pay from an annuity. The guide’s rule of thumb: a 60% target needs about 12% of pay at a 3% real return. Try raising the fee from 0.5% to 1.5%: over 40 years it removes about a fifth of the pot, which is why fee caps matter (UK 0.75%, Australia’s performance test).`);
}
function runPG() {
  const c = byKey[$('#pgC').value], rr = gv('rr') / 100, cov = gv('cov') / 100, emp = gv('emp') / 100;
  const need = d => (d / 100) * cov / emp * rr * 100;
  const n24 = need(c.dep24), n54 = need(c.dep54);
  const pts = []; for (let t = 0; t <= 30; t++) { const d = c.dep24 + (c.dep54 - c.dep24) * t / 30; pts.push([2024 + t, need(d)]); }
  $('#pgOut').innerHTML = `<div><span>Older per 100 working-age, 2024 → 2054</span><b>${fmt(c.dep24)} → ${fmt(c.dep54)}</b></div><div><span>Contribution needed, 2024</span><b>${fmt(n24, 1)}% of pay</b></div><div><span>Contribution needed, 2054</span><b>${fmt(n54, 1)}% of pay</b></div><div><span>Or cut the pension to</span><b>${fmt(rr * 100 * n24 / n54, 0)}% of wage</b></div>`;
  $('#pgChart').innerHTML = lineChart([{ pts, c: 'var(--red)', l: 'Contribution needed' }], { aria: 'Required contribution rate', xl: 'year', refs: [{ v: n24, l: 'Today’s rate' }] });
  $('#pgIns').innerHTML = insight(`For ${esc(c.name)}, ageing alone pushes the pay-as-you-go cost from ${fmt(n24, 1)}% to ${fmt(n54, 1)}% of pay if the pension level stays at ${fmt(rr * 100, 0)}% of the wage. The only levers are in the equation: raise contributions, lower the pension level, raise the pension age (fewer pensioners), or get more people into formal jobs (more contributors). Every reform in the scorecard pulls one of these.`);
}
function runAN() {
  const pot = gv('pot'), n = gv('le'), i = gv('ir') / 100, g = gv('ix') / 100, ld = gv('ld') / 100;
  const af = (n, i, g) => { let s = 0; for (let t = 1; t <= n; t++) s += Math.pow(1 + g, t - 1) / Math.pow(1 + i, t); return s; };
  const f = af(n, i, g) * (1 + ld), inc = pot / f;
  const pts = []; for (let r = 0; r <= 8; r += .25) pts.push([r, pot / (af(n, r / 100, g) * (1 + ld))]);
  const pts2 = []; for (let r = 0; r <= 8; r += .25) pts2.push([r, pot / (af(n + 5, r / 100, g) * (1 + ld))]);
  $('#anOut').innerHTML = `<div><span>Annuity factor</span><b>${fmt(f, 1)}</b></div><div><span>Annual income</span><b>${fmt(inc, 1)}k</b></div><div><span>Income as % of pot</span><b>${fmt(inc / pot * 100, 1)}%</b></div><div><span>If you live 5 years longer, factor</span><b>${fmt(af(n + 5, i, g) * (1 + ld), 1)}</b></div>`;
  $('#anChart').innerHTML = lineChart([{ pts, c: 'var(--navy)', l: n + ' years' }, { pts: pts2, c: 'var(--red)', l: (n + 5) + ' years' }], { aria: 'Income against interest rate', xl: 'interest rate %' });
  $('#anIns').innerHTML = insight(`Each unit of lifetime income costs about ${fmt(f, 1)} units of capital here. Rates matter more than people expect: move the rate from 1% to 5% and the income rises by about half. That is why UK annuity sales jumped after 2022 and why Japan’s insurers have sold more annuities as yields rose. Adding a 3% annual increase cuts the starting income by roughly a quarter.`);
}
function runDB() {
  const fr = gv('fr') / 100, du = gv('du'), hr = gv('hr') / 100, gw = gv('gw') / 100, dy = gv('dy') / 100, eq = gv('eq') / 100, lv = gv('lv');
  const L0 = 100, A0 = fr * L0;
  const dL = -du * dy * L0 + .5 * du * du * dy * dy * L0 * .9; // with mild convexity
  const L1 = L0 + dL;
  const hedgeA = -hr * du * dy * L0; // hedging assets move with hedged share of liability
  const growth = gw * A0 * eq;
  const A1 = A0 + hedgeA + growth;
  const fr1 = A1 / L1;
  const ldiCap = hr * L0 / lv; // capital in leveraged LDI fund
  const loss = Math.max(0, -hedgeA);
  const call = loss / ldiCap * 100;
  $('#dbOut').innerHTML = `<div><span>Liabilities</span><b>${fmt(L0, 0)} → ${fmt(L1, 1)}</b></div><div><span>Assets</span><b>${fmt(A0, 0)} → ${fmt(A1, 1)}</b></div><div><span>Funding ratio</span><b>${fmt(fr * 100, 0)}% → ${fmt(fr1 * 100, 1)}%</b></div><div><span>Collateral call as % of LDI capital</span><b>${fmt(call, 0)}%</b></div>`;
  const pts = [], pts2 = []; for (let y = -2; y <= 3; y += .25) { const d = y / 100; const l = L0 - du * d * L0 + .45 * du * du * d * d * L0; const a = A0 - hr * du * d * L0 + growth; pts.push([y, a / l * 100]); const a0 = A0 + growth; pts2.push([y, a0 / l * 100]); }
  $('#dbChart').innerHTML = lineChart([{ pts: pts2, c: 'var(--muted)', l: 'Unhedged' }, { pts, c: 'var(--navy)', l: 'With hedge' }], { aria: 'Funding ratio against yield change', xl: 'yield change, pts', refs: [{ v: 100, l: 'Fully funded' }] });
  $('#dbIns').innerHTML = insight(`A ${fmt(dy * 100, 1)}-point yield move changes liabilities by about ${fmt(-du * dy * 100, 0)}% (duration ${du}). With a ${fmt(hr * 100, 0)}% hedge the funding ratio moves from ${fmt(fr * 100, 0)}% to ${fmt(fr1 * 100, 1)}%. ${dy > 0 ? `Rising yields improve funding, but at ${fmt(lv, 1)}× leverage the LDI fund must post collateral worth ${fmt(call, 0)}% of its capital. In September 2022 long gilt yields rose about 1.6 points in days: calls above 100% forced selling of gilts, which pushed yields higher still, until the Bank of England stepped in.` : 'Falling yields raise liabilities; the hedge protects the funding ratio, which is why UK schemes hedged so heavily after 2008.'}`);
}

/* REFORMS */
R.reforms = async () => {
  const el = $('#v-reforms');
  const norm = l => { l = l.toLowerCase(); if (l.startsWith('retirement age')) return 'Retirement age'; if (l.startsWith('contribution')) return 'Contribution rate'; return l.charAt(0).toUpperCase() + l.slice(1); };
  const LEV = ['Coverage', 'Contribution rate', 'Adequacy', 'Retirement age', 'Early access', 'Consolidation', 'Structure', 'Decumulation', 'Guarantee', 'Benefit levels', 'Preservation', 'Db to collective dc'];
  const cnt = {}; D.reforms.forEach(r => r.levers.forEach(l => { const n = norm(l); cnt[n] = (cnt[n] || 0) + 1; }));
  const levs = LEV.filter(l => cnt[l]).sort((a, b) => cnt[b] - cnt[a]);
  el.innerHTML = `<p class="pq-hint" style="margin-bottom:.8rem">Reform scorecard, January 2024 to October 2026, from Part 17 of the guide. Every reform pulls one of a small set of levers; seeing which ones each country pulls is the fastest way to understand where it is under pressure.</p>
  <div class="pq-grid2">${sec('rf-c', 'Which levers are being pulled', `${howto('Number of systems (out of 28 in the scorecard) whose 2024–26 reforms pull each lever.')}${hbars(levs.map(l => ({ label: l === 'Db to collective dc' ? 'DB to collective DC' : l, v: cnt[l], txt: cnt[l] })), { L: 140, d: 0, aria: 'Reform levers' })}`)}
  ${sec('rf-p', 'The pattern', `<div class="pq-box"><ul><li>Retirement ages are going up and, increasingly, are linked to life expectancy.</li><li>Contributions are rising where systems were under-saving (Korea, Chile, Mexico, Australia, Thailand).</li><li>Coverage is being widened through auto-enrolment, compulsion or new schemes for informal workers.</li><li>The policy focus is shifting from building pots to turning them into retirement income.</li></ul></div>${insight('France is the exception that proves the rule: its 2023 rise in pension age from 62 to 64 was suspended in late 2025, the only reversal in the scorecard.')}`)}</div>
  ${sec('rf-m', 'Scorecard matrix', `${howto('A dot means that system’s 2024–26 reforms pull that lever. Read a column to see who is doing the same thing; read a row for one country’s agenda. ↺ marks a reversal.')}<div class="pq-tw"><table class="pq-matrix"><thead><tr><th>System</th>${levs.map(l => `<th class="rot">${l === 'Db to collective dc' ? 'DB to collective DC' : l}</th>`).join('')}<th>Main measures</th></tr></thead><tbody>${D.reforms.map(r => { const c = byName[r.name.toLowerCase()]; const ls = r.levers.map(norm); return `<tr><td>${c ? `<a href="#c/${c.key}">${esc(r.name)}</a>` : esc(r.name)}</td>${levs.map(l => ls.includes(l) ? `<td class="on">${r.levers.some(x => x.includes('reversed')) && l === 'Retirement age' ? '↺' : '●'}</td>` : '<td class="off">·</td>').join('')}<td style="min-width:260px">${esc(r.measures)}</td></tr>`; }).join('')}</tbody></table></div>`)}
  ${sec('rf-d', 'Every reform in the country chapters', `<p class="pq-hint" id="rfL">Loading the detailed reform lists…</p><div id="rfD"></div>`)}`;
  const ds = await Promise.all(C.map(c => unit(c.key).catch(() => ({}))));
  const rows = []; C.forEach((c, i) => (ds[i].reforms || []).forEach(r => rows.push({ c, ...r })));
  const st = [...new Set(rows.map(r => (r.status || '').toLowerCase()))];
  $('#rfL').innerHTML = `${rows.length} measures across ${C.length} systems. Filter: <select id="rfS"><option value="">All statuses</option>${st.map(s => `<option>${esc(s)}</option>`).join('')}</select> <select id="rfR"><option value="">All regions</option>${REG.map(r => `<option>${r}</option>`).join('')}</select>`;
  const draw = () => { const s = $('#rfS').value, rg = $('#rfR').value; $('#rfD').innerHTML = `<div class="pq-tw"><table><thead><tr><th>System</th><th>When</th><th>Measure</th><th>Status</th><th>Lever</th></tr></thead><tbody>${rows.filter(r => (!s || (r.status || '').toLowerCase() === s) && (!rg || r.c.region === rg)).map(r => `<tr><td><a href="#c/${r.c.key}">${esc(r.c.name)}</a></td><td class="n">${esc(r.year)}</td><td>${esc(r.measure)}</td><td><span class="pq-st ${esc((r.status || '').toLowerCase().split(' ')[0])}">${esc(r.status)}</span></td><td>${esc(r.lever)}</td></tr>`).join('')}</tbody></table></div>`; };
  $('#rfS').addEventListener('change', draw); $('#rfR').addEventListener('change', draw); draw();
};

/* PATTERNS */
R.patterns = () => {
  const el = $('#v-patterns');
  const P = [
    ['dep54', 'sustain', 'Ageing against sustainability', 'Systems that will be oldest in 2054 (right) mostly score lower on sustainability. The exceptions above the trend (Switzerland, Sweden) have big funded pillars or automatic balancing.'],
    ['assets_gdp', 'score', 'Funded assets against the overall score', 'The more a country has saved in advance (right), the higher it tends to score. Denmark, the Netherlands and Switzerland sit top right; pay-as-you-go France and Germany score respectably with tiny funded pools because their adequacy is high.'],
    ['nrr', 'sustain', 'Generosity against sustainability', 'The classic trade-off: very high replacement rates (Brazil, China) come with weak sustainability, unless pre-funded like the Netherlands. Bottom right is the danger zone.'],
    ['adequacy', 'integrity', 'Adequacy against integrity', 'Good plumbing (integrity) does not guarantee generous pensions: Hong Kong and Singapore score high on integrity with middling adequacy.'],
    ['dep24', 'age_future_n', 'Ageing today against future pension age', 'The countries raising pension ages furthest (Denmark to 74, Sweden and the Netherlands to 70) are not the oldest; they are the ones that linked age to life expectancy early.']
  ];
  el.innerHTML = `<div class="pq-mapbar"><label>Across <select id="pX">${MET.map(m => `<option value="${m.k}">${esc(m.s)}</option>`).join('')}</select></label><label>Up <select id="pY">${MET.map(m => `<option value="${m.k}">${esc(m.s)}</option>`).join('')}</select></label></div><div class="pq-chips">${P.map((p, i) => `<button data-p="${i}">${esc(p[2])}</button>`).join('')}</div>${howto('Each dot is a system, coloured by family. Dashed lines mark the median of all systems on each axis, splitting the chart into four quadrants. Hover or tap a dot for its figures; click to open the country.')}<div class="pq-card"><div id="pqSc"></div></div><div id="pqScI"></div>`;
  const draw = (note) => {
    const xk = $('#pX').value, yk = $('#pY').value, mx = metByK[xk], my = metByK[yk];
    const pts = C.filter(c => c[xk] != null && c[yk] != null);
    const W = 700, H = 440, L = 54, B = 40, T = 14, Rr = 16;
    const xs = pts.map(c => c[xk]), ys = pts.map(c => c[yk]);
    const pad = (a, b) => [a - (b - a) * .06, b + (b - a) * .06];
    const [x0, x1] = pad(Math.min(...xs), Math.max(...xs)), [y0, y1] = pad(Math.min(...ys), Math.max(...ys));
    const sx = x => L + (W - L - Rr) * (x - x0) / (x1 - x0 || 1), sy = y => T + (H - T - B) * (1 - (y - y0) / (y1 - y0 || 1));
    let s = `<svg class="pq-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Scatter">`;
    for (let i = 0; i <= 4; i++) { const xv = x0 + (x1 - x0) * i / 4, yv = y0 + (y1 - y0) * i / 4; s += `<text x="${sx(xv)}" y="${H - B + 14}" text-anchor="middle" style="fill:var(--muted);font-size:10px">${fmt(xv, 0)}</text><text x="${L - 6}" y="${sy(yv) + 3}" text-anchor="end" style="fill:var(--muted);font-size:10px">${fmt(yv, 0)}</text>`; }
    s += `<line x1="${L}" x2="${W - Rr}" y1="${H - B}" y2="${H - B}" stroke="var(--rule)"/><line x1="${L}" x2="${L}" y1="${T}" y2="${H - B}" stroke="var(--rule)"/>`;
    const mxv = med(xk), myv = med(yk);
    s += `<line x1="${sx(mxv)}" x2="${sx(mxv)}" y1="${T}" y2="${H - B}" stroke="var(--muted)" stroke-dasharray="4 4"/><line x1="${L}" x2="${W - Rr}" y1="${sy(myv)}" y2="${sy(myv)}" stroke="var(--muted)" stroke-dasharray="4 4"/>`;
    s += `<text x="${(L + W) / 2}" y="${H - 6}" text-anchor="middle" style="font-weight:700">${esc(mx.l)}</text><text transform="translate(12 ${(T + H - B) / 2}) rotate(-90)" text-anchor="middle" style="font-weight:700">${esc(my.l)}</text>`;
    pts.forEach(c => { s += `<g class="pq-dot" data-k="${c.key}" style="cursor:pointer"><circle cx="${sx(c[xk])}" cy="${sy(c[yk])}" r="7" fill="${famColor(c.family)}" opacity=".9"><title>${esc(c.name)}: ${esc(mx.s)} ${fmt(c[xk])}, ${esc(my.s)} ${fmt(c[yk])}</title></circle><text x="${sx(c[xk]) + 9}" y="${sy(c[yk]) + 4}" style="font-size:10px">${esc(c.name)}</text></g>`; });
    $('#pqSc').innerHTML = s + `</svg><div class="pq-legend">${FAMS.map(f => `<span><i style="background:var(--f${f})"></i>${f}: ${esc(D.families[f][0])}</span>`).join('')}</div>`;
    $$('.pq-dot').forEach(g => g.addEventListener('click', () => location.hash = 'c/' + g.dataset.k));
    $('#pqScI').innerHTML = insight(note || `${esc(mx.s)}: ${esc(mx.why)} ${esc(my.s)}: ${esc(my.why)} Systems top right are above the median on both.`, note ? 'What happened here.' : 'Reading this pair.');
  };
  $$('#v-patterns .pq-chips button').forEach(b => b.addEventListener('click', () => { const p = P[+b.dataset.p]; $('#pX').value = p[0]; $('#pY').value = p[1]; $$('#v-patterns .pq-chips button').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); draw(p[3]); }));
  $('#pX').addEventListener('change', () => draw()); $('#pY').addEventListener('change', () => draw());
  $('#v-patterns .pq-chips button').click();
};

/* TABLE */
R.table = () => {
  const el = $('#v-table'); let sk = 'score', dir = -1;
  const draw = () => {
    const rows = C.slice().sort((a, b) => { const x = a[sk], y = b[sk]; if (typeof x === 'string' || typeof y === 'string') return String(x || '').localeCompare(String(y || '')) * dir; return ((x ?? -1e9) - (y ?? -1e9)) * dir; });
    const cols = [['name', 'System'], ['region', 'Region'], ['family', 'Family'], ['grade', 'Grade'], ...MET.map(m => [m.k, m.s])];
    const medRow = (lab, f) => `<tr class="med"><td>${lab}</td><td></td><td></td><td></td>${MET.map(m => `<td class="n">${fmt(med(m.k, f), m.d ?? 1)}</td>`).join('')}</tr>`;
    el.innerHTML = `${howto('Click a column heading to sort. Shaded rows are medians: all systems, then each region and family. Sources: Mercer CFA Institute Global Pension Index 2025; OECD Pensions at a Glance 2025; the guide’s Part 17 tables.')}<div class="pq-tw" style="max-height:75vh"><table><thead><tr>${cols.map(c => `<th class="${['name', 'region', 'family', 'grade'].includes(c[0]) ? '' : 'n'}"><button data-s="${c[0]}">${esc(c[1])}${sk === c[0] ? (dir < 0 ? ' ↓' : ' ↑') : ''}</button></th>`).join('')}</tr></thead><tbody>${rows.map(c => `<tr><td><a href="#c/${c.key}">${esc(c.name)}</a></td><td>${esc(c.region)}</td><td>${famTag(c.family)}</td><td>${esc(c.grade || '–')}</td>${MET.map(m => `<td class="n">${m.k === 'assets_usd_bn' && c.key === 'germany' ? '286–825' : fmt(c[m.k], m.d ?? 1)}</td>`).join('')}</tr>`).join('')}${medRow('Median, all systems')}${REG.map(r => medRow('Median, ' + r, c => c.region === r)).join('')}${FAMS.map(f => medRow('Median, family ' + f, c => c.family === f)).join('')}</tbody></table></div>`;
    $$('th button', el).forEach(b => b.addEventListener('click', () => { if (sk === b.dataset.s) dir = -dir; else { sk = b.dataset.s; dir = -1; } draw(); }));
  };
  draw();
};

/* GYM */
R.gym = () => {
  const el = $('#v-gym');
  el.innerHTML = `<p class="pq-hint" style="margin-bottom:.6rem">Five ways to make the numbers stick. Start with ladders (see the whole ranking and three anchors), then guess, then recall cards and quizzes from every page.</p><div class="pq-gymnav pq-chips"><button aria-pressed="true" data-g="lad">Number ladders</button><button aria-pressed="false" data-g="gs">Guess the number</button><button aria-pressed="false" data-g="rank">Who ranks higher</button><button aria-pressed="false" data-g="rc">Recall deck</button><button aria-pressed="false" data-g="qz">Quiz mix</button></div><div id="pqGym"></div>`;
  const G = { lad: gymLadder, gs: gymGuess, rank: gymRank, rc: gymRecall, qz: gymQuiz };
  $$('.pq-gymnav button', el).forEach(b => b.addEventListener('click', () => { $$('.pq-gymnav button', el).forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); G[b.dataset.g](); }));
  gymLadder();
};
function gymLadder() {
  const g = $('#pqGym');
  g.innerHTML = `<div class="pq-mapbar"><label>Measure <select id="glM">${MET.map(m => `<option value="${m.k}">${esc(m.l)}</option>`).join('')}</select></label></div>${howto('Every system ranked on one measure. Learn the three bold anchors (top, middle, bottom), then place any country by asking “above or below the middle, and nearer which end?”. That turns 29 numbers into three plus a position.')}<div class="pq-card" id="glL"></div>`;
  const draw = () => {
    const k = $('#glM').value, m = metByK[k]; const a = C.filter(c => c[k] != null).sort((x, y) => y[k] - x[k]); const mx = a[0][k] * 1.02; const mi = a.length >> 1;
    $('#glL').innerHTML = `<div class="pq-ladder">${a.map((c, i) => { const an = i === 0 || i === a.length - 1 || i === mi; return `<div class="${an ? 'anc' : ''}"><span>${esc(c.name)}${an ? (i === 0 ? ' (top)' : i === mi ? ' (middle)' : ' (bottom)') : ''}</span><div class="tr"><div class="fl" style="width:${Math.max(1, c[k] / mx * 100)}%;background:${famColor(c.family)}"></div></div><span>${fmt(c[k], m.d ?? 1)}${m.u}</span></div>`; }).join('')}</div>${insight(`Anchors: ${esc(a[0].name)} ${fmt(a[0][k], m.d ?? 1)}${m.u}, ${esc(a[mi].name)} ${fmt(a[mi][k], m.d ?? 1)}${m.u}, ${esc(a[a.length - 1].name)} ${fmt(a[a.length - 1][k], m.d ?? 1)}${m.u}. ${esc(m.why)}`, 'Three numbers to hold.')}`;
  };
  $('#glM').addEventListener('change', draw); draw();
}
let gScore = [0, 0];
function gymGuess() {
  const g = $('#pqGym');
  const ms = MET.filter(m => !['depchg', 'age_future_n', 'age_now_n'].includes(m.k));
  const m = ms[Math.floor(Math.random() * ms.length)]; const pool = C.filter(c => c[m.k] != null); const c = pool[Math.floor(Math.random() * pool.length)];
  const vs = vals(C, m.k); const lo = Math.floor(Math.min(...vs)), hi = Math.ceil(Math.max(...vs)); const step = hi - lo > 1000 ? 50 : hi - lo > 100 ? 1 : .5;
  g.innerHTML = `<div class="pq-card pq-gymcard"><p class="pq-eyebrow">Guess the number</p><h3>${esc(c.name)}: ${esc(m.l)}</h3><p class="pq-hint">Range across all systems: ${fmt(lo, 0)} to ${fmt(hi, 0)}. Median ${fmt(med(m.k), m.d ?? 1)}.</p><input type="range" id="ggR" min="${lo}" max="${hi}" step="${step}" value="${med(m.k)}" style="width:100%;margin-top:.8rem;accent-color:var(--navy)"><p class="big" id="ggV">${fmt(med(m.k), m.d ?? 1)}${m.u}</p><div class="pq-gymrow"><button class="pq-btn" id="ggGo">Check</button><button class="pq-btn ghost" id="ggN">Next</button></div><div id="ggA"></div><p class="pq-score">Within 10%: ${gScore[0]} of ${gScore[1]}</p></div>`;
  $('#ggR').addEventListener('input', e => $('#ggV').textContent = fmt(+e.target.value, m.d ?? 1) + m.u);
  $('#ggGo').addEventListener('click', () => { const v = +$('#ggR').value, t = c[m.k]; const ok = Math.abs(v - t) <= Math.abs(t) * .1; gScore[1]++; if (ok) gScore[0]++; const rk = rankOf(c, m.k); $('#ggA').innerHTML = insight(`Actual: <b>${fmt(t, m.d ?? 1)}${m.u}</b> (${ok ? 'within 10%, well done' : 'off by ' + fmt(Math.abs(v - t), 1)}). ${esc(c.name)} ranks ${rk[0]} of ${rk[1]}; family ${esc(c.family || '–')} median ${fmt(med(m.k, x => x.family === c.family), m.d ?? 1)}. ${esc(m.why)}`, 'Answer.'); $('#ggGo').disabled = true; $('.pq-score', g).textContent = `Within 10%: ${gScore[0]} of ${gScore[1]}`; });
  $('#ggN').addEventListener('click', gymGuess);
}
function gymRank() {
  const g = $('#pqGym');
  const ms = MET.filter(m => !['age_future_n', 'age_now_n'].includes(m.k));
  const m = ms[Math.floor(Math.random() * ms.length)]; const pool = C.filter(c => c[m.k] != null);
  let a = pool[Math.floor(Math.random() * pool.length)], b; do { b = pool[Math.floor(Math.random() * pool.length)]; } while (b === a || b[m.k] === a[m.k]);
  g.innerHTML = `<div class="pq-card pq-gymcard"><p class="pq-eyebrow">Who ranks higher</p><h3>${esc(m.l)}</h3><p class="pq-hint">${esc(m.why)}</p><div class="pq-gymrow"><button class="pq-btn ghost" data-w="a">${esc(a.name)}</button><button class="pq-btn ghost" data-w="b">${esc(b.name)}</button></div><div id="grA"></div><div class="pq-gymrow"><button class="pq-btn" id="grN">Next pair</button></div></div>`;
  $$('[data-w]', g).forEach(x => x.addEventListener('click', () => { const hiC = a[m.k] > b[m.k] ? a : b; const ok = (x.dataset.w === 'a' ? a : b) === hiC; $('#grA').innerHTML = insight(`${esc(a.name)} ${fmt(a[m.k], m.d ?? 1)}${m.u} against ${esc(b.name)} ${fmt(b[m.k], m.d ?? 1)}${m.u}. ${ok ? 'Correct.' : 'Not this time.'} ${a.family !== b.family ? `Different families (${esc(a.family || '–')} and ${esc(b.family || '–')}) often explain the gap.` : 'Same family, so the gap comes from country-specific choices: open both pages.'}`, 'Answer.'); }));
  $('#grN').addEventListener('click', gymRank);
}
async function allUnits() { const keys = [...UNITS, ...C].map(u => u.key); return Promise.all(keys.map(k => unit(k).then(d => [k, d]).catch(() => [k, {}]))); }
async function gymRecall() {
  const g = $('#pqGym'); g.innerHTML = '<p class="pq-hint">Loading cards from every page…</p>';
  const all = await allUnits(); const cards = []; all.forEach(([k, d]) => [...(d.recall || []), ...((d.B || {}).recall || [])].forEach(r => cards.push({ k, ...r })));
  const opts = [...UNITS, ...C].map(u => `<option value="${u.key}">${esc(u.title || u.name)}</option>`).join('');
  g.innerHTML = `<div class="pq-mapbar"><label>Deck <select id="grD"><option value="">All ${cards.length} cards</option>${opts}</select></label></div><div class="pq-card pq-gymcard"><p class="pq-eyebrow" id="grW"></p><p class="big" style="font-size:1.25rem" id="grQ"></p><p id="grAns" hidden style="margin-top:.6rem"></p><div class="pq-gymrow"><button class="pq-btn" id="grS">Show answer</button><button class="pq-btn ghost" id="grK">I knew it</button><button class="pq-btn ghost" id="grM">Missed it</button></div><p class="pq-score" id="grSc"></p></div>`;
  let deck = [], i = 0, kn = 0, ms = 0, miss = [];
  const build = () => { const f = $('#grD').value; deck = cards.filter(c => !f || c.k === f).sort(() => Math.random() - .5); i = 0; next(); };
  const next = () => { if (i >= deck.length) { if (miss.length) { deck = miss; miss = []; i = 0; } else { build(); return; } } const c = deck[i]; const u = unitByKey[c.k]; $('#grW').innerHTML = `<a href="#${byKey[c.k] ? 'c' : 't'}/${c.k}">${esc(u.title || u.name)}</a> · card ${i + 1} of ${deck.length}`; $('#grQ').textContent = c.q; $('#grAns').textContent = c.a; $('#grAns').hidden = true; $('#grSc').textContent = `Knew ${kn}, missed ${ms}. Missed cards come back at the end of the deck.`; };
  $('#grS').addEventListener('click', () => $('#grAns').hidden = false);
  $('#grK').addEventListener('click', () => { kn++; i++; next(); });
  $('#grM').addEventListener('click', () => { ms++; miss.push(deck[i]); i++; next(); });
  $('#grD').addEventListener('change', build); build();
}
async function gymQuiz() {
  const g = $('#pqGym'); g.innerHTML = '<p class="pq-hint">Loading questions…</p>';
  const all = await allUnits(); const qs = []; all.forEach(([k, d]) => [...(d.quiz || []), ...((d.B || {}).quiz || [])].forEach(q => qs.push({ k, ...q })));
  const pick = qs.sort(() => Math.random() - .5).slice(0, 10);
  g.innerHTML = `${howto(`Ten random questions from the ${qs.length} in the dashboard. Each shows where it came from; the explanation appears after you answer.`)}${quizBlock(pick)}<div class="pq-gymrow"><button class="pq-btn" id="gqN">Ten more</button></div>`;
  $$('.pq-qz', g).forEach((el, i) => { const u = unitByKey[pick[i].k]; el.insertAdjacentHTML('afterbegin', `<p class="pq-hint"><a href="#${byKey[pick[i].k] ? 'c' : 't'}/${pick[i].k}">${esc(u.title || u.name)}</a></p>`); });
  $('#gqN').addEventListener('click', gymQuiz);
}

/* CHAPTERS */
R.chapters = () => {
  const el = $('#v-chapters');
  const order = [...D.themes.filter(t => t.key !== 'p16sum'), ...D.regions.flatMap(r => [r, ...C.filter(c => c.start >= r.start && c.start < (D.regions.find(x => x.start > r.start) || { start: 227 }).start).sort((a, b) => a.start - b.start)]), ...D.themes.filter(t => t.key === 'p16sum')];
  el.innerHTML = `<p class="pq-hint" style="margin-bottom:.6rem">Every part and country chapter in book order, with page links into the guide PDF and audio that starts at the exact topic. The guide has ${D.totals.pages} pages; the audio series has ${D.totals.episodes} episodes, about ${D.totals.hours} hours. <a href="${D.pdf}" target="_blank" rel="noopener">Open the whole guide</a> · <a href="../index.html">Open the audio player</a></p>
  <div class="pq-tw"><table><thead><tr><th>Chapter</th><th class="n">Pages</th><th>Open the page</th><th>Listen from the exact point</th></tr></thead><tbody>${order.map(u => `<tr><td><a href="#${byKey[u.key] ? 'c' : 't'}/${u.key}"><b>${esc(u.title || u.name)}</b></a></td><td class="n">${u.start}–${u.end}</td><td><a href="${pdfUrl(u.start)}" target="_blank" rel="noopener">Page ${u.start}</a></td><td>${(u.audio || []).map(a => `<button class="pq-btn sm ghost" style="margin:.1rem" data-play="${a.ep}|${a.s}|${a.e}" data-t="${esc(a.t)}">Ep ${a.ep} · ${mmss(a.s)} ${esc(a.t.length > 40 ? a.t.slice(0, 39) + '…' : a.t)}</button>`).join('') || '<span class="pq-hint">–</span>'}</td></tr>`).join('')}</tbody></table></div>
  ${sec('ch-ep', 'Episodes', `<div class="pq-grid">${D.episodes.map(e => `<div class="pq-card"><p class="pq-eyebrow">Episode ${e.n} · ${Math.round(e.dur / 60)} min · ${esc(e.vol)}</p><h4>${esc(e.name)}</h4><div class="pq-alist" style="margin-top:.4rem">${e.ch.map(a => `<div class="pq-aitem"><button class="pq-play" data-play="${a.ep}|${a.s}|${a.e}" data-t="${esc(a.t)}" aria-label="Play ${esc(a.t)}">${PLAY}</button><div>${esc(a.t)}</div><span class="pq-muted" style="font-size:.75rem">${mmss(a.s)}</span></div>`).join('')}</div></div>`).join('')}</div>`)}`;
};

/* GUIDE */
R.guide = () => {
  $('#v-guide').innerHTML = `<div class="pq-grid2"><div class="pq-card"><h3>What each view does</h3><ul style="padding-left:1.1rem;font-size:.9rem">
  <li><b>Start here</b>: the global picture, the pillar vocabulary, who carries which risk, the big numbers with memory hooks.</li>
  <li><b>Country pages</b>: 29 systems, each covering only what is specific to it, set against family, regional and all-system medians.</li>
  <li><b>World map</b>: colour by family, grade or any measure; click a country.</li>
  <li><b>Families</b>: the seven designs, how to place any system, family medians.</li>
  <li><b>Country against country</b>: up to four systems side by side.</li>
  <li><b>Ideas</b>: the thematic parts (DB finance, annuities, LDI, risk transfer and more) and regional overviews.</li>
  <li><b>Labs</b>: four calculators for the core arithmetic.</li>
  <li><b>Reform tracker</b>: the 2024–26 scorecard as a matrix of levers, plus every reform in the chapters.</li>
  <li><b>Patterns</b>: scatter any two measures, with presets that explain what the picture shows.</li>
  <li><b>All systems</b>: one sortable table with medians.</li>
  <li><b>Memory gym</b>: ladders, guesses, pair ranking, recall deck and quizzes.</li>
  <li><b>Chapters and audio</b>: page links and exact audio start points.</li></ul></div>
  <div class="pq-card"><h3>Data, definitions and caveats</h3><ul style="padding-left:1.1rem;font-size:.88rem">
  <li>Index scores and grades: Mercer CFA Institute Global Pension Index 2025 (adequacy 40%, sustainability 35%, integrity 25%).</li>
  <li>Net replacement rates: OECD Pensions at a Glance 2025, full-career average earner, mandatory and quasi-mandatory schemes. China’s 103.6% covers the urban employee scheme only.</li>
  <li>Dependency: people aged 65+ per 100 aged 20–64, 2024 and 2054, from the guide’s Part 17 table.</li>
  <li>Assets: latest national regulator and fund figures in the guide, converted at 1 October 2026 exchange rates. Ratios to GDP come from different bases and are not always comparable. Germany shows a range (USD 286–825bn) depending on whether book reserves count; the dashboard uses the midpoint for ranking. Japan: 29% of GDP (OECD narrow) or about 81% (Thinking Ahead Institute). Norway’s oil fund is excluded.</li>
  <li>Italy has a chapter but is not in the Part 17 tables, so it has no index or comparison figures.</li>
  <li>Family placements for Peru, Colombia, Argentina, Norway and Italy are this dashboard’s closest fit; the guide does not place them.</li>
  <li>Medians, not averages, are used throughout, so one very large system does not distort the comparison.</li>
  <li>Labs are simplified teaching models, not forecasts.</li></ul>
  <p style="margin-top:.6rem;font-size:.88rem">All content is drawn from <a href="${D.pdf}" target="_blank" rel="noopener">Global Pension Systems: A Plain-English Guide</a> (October 2026) and its audio series.</p></div></div>
  ${sec('g-gl', 'Glossary of the whole guide', glossary(D.glossary))}`;
};

/* boot */
function kpis() {
  const tot = C.reduce((s, c) => s + (c.assets_usd_bn || 0), 0);
  const k = [
    ['Systems', '29', '28 in the comparison tables plus Italy'],
    ['Pension assets, 22 largest markets', 'USD 68tn', 'End-2025; the US holds about two-thirds'],
    ['Older people per 100 workers, median', `${fmt(med('dep24'), 0)} → ${fmt(med('dep54'), 0)}`, '2024 to 2054, systems in the guide'],
    ['Median index score', fmt(med('score'), 1), 'Netherlands top at 85.4; India 43.8'],
    ['Median replacement rate', fmt(med('nrr'), 0) + '%', 'OECD average 63%'],
    ['Guide and audio', `${D.totals.pages} pages · ${D.totals.hours} h`, `${D.totals.episodes} episodes`]
  ];
  $('#pqK').innerHTML = k.map(x => `<div class="pq-kpi"><span>${esc(x[0])}</span><b>${esc(x[1])}</b><small>${esc(x[2])}</small></div>`).join('');
}
$$('.pq-tabs button').forEach(b => b.addEventListener('click', () => { location.hash = b.dataset.view; }));
window.addEventListener('hashchange', () => { const h = location.hash.replace('#', ''); if (h.startsWith('compare/') && rendered.compare) { show('compare'); renderCompare(); return; } route(); });
kpis(); initPlayer(); route();
