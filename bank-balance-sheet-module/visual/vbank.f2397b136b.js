/* Visual Dashboard for the Bank Balance Sheet Module (adapted from the commodities visual desk). The visual companion to the bank desk. It loads the desk's own scripts (data, films, library,
   widgets, deep dives and reader) without the desk engine, then shows the same content as pictures, flowcharts,
   cards and drills. State is kept in memory only (no web storage). */
(function () {
  'use strict';
  const VZ = window.VZ;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  const plain = s => String(s == null ? '' : s).replace(/\*\*/g, '');
  const src = s => !s ? '' : `<p class="src">${(Array.isArray(s) ? s : [s]).map(x => typeof x === 'string' ? esc(x) : `<a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.n)}</a>`).join(' · ')}</p>`;
  const mmss = t => { t = Math.round(t); const h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0'); };
  const cut = (s, n) => { s = plain(s); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s; };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const NAMES = { bank: 'Bank balance sheet', power: 'Power', gas: 'Natural gas', crude: 'Crude oil', gold: 'Gold', silver: 'Silver', pgm: 'Platinum-group metals', metals: 'Industrial metals', coal: 'Coal', ferrous: 'Iron ore and steel', freight: 'Freight', carbon: 'Carbon', grains: 'Grains', softs: 'Softs', uranium: 'Uranium', qis: 'Quantitative investment strategies', business: 'Business of commodities' };

  /* ---------- shims the desk widgets expect from the engine ---------- */
  function table(t) { return `<div class="tblwrap"><table class="t"><thead><tr>${t.h.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${t.r.map(r => `<tr class="${r.hl ? 'hl' : ''}">${(r.c || r).map(c => `<td>${md(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${t.cap ? `<p class="src">${esc(t.cap)}</p>` : ''}`; }
  function flow(f) { return `<div class="vz-flow">${f.map((x, i) => `${i ? '<span class="vz-ar" aria-hidden="true">→</span>' : ''}<div class="vz-st ${x[2] ? 'hi' : ''}"><b>${esc(x[0])}</b><span>${md(x[1])}</span></div>`).join('')}</div>`; }
  window.DeskUtil = { $, $$, esc, md, src, mmss };
  window.DeskTable = table; window.DeskFlow = flow;
  window.DeskOpen = id => openMod(id);
  window.DeskShow = k => show(({ learn: 'atlas', films: 'audio', library: 'audio', trades: 'start', weekly: 'charts' })[k] || k);
  window.DeskPlay = (fid, t) => playAt(fid, t);

  /* ---------- load the desk's own scripts, minus its engine ---------- */
  function loadScript(u) { return new Promise(res => { const s = document.createElement('script'); s.src = u; s.async = false; s.onload = () => res(true); s.onerror = () => res(false); document.body.appendChild(s); }); }
  async function boot() {
    let html = '';
    try { html = await (await fetch('index.html', { cache: 'no-cache' })).text(); } catch (e) { fail('The desk page could not be read.'); return; }
    [...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)].map(m => m[1])
      .filter(u => !/(^|\/)(style|addon|fonts)(\.[0-9a-f]{10})?\.css(\?|$)/.test(u))
      .forEach(u => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = u; document.head.appendChild(l); });
    const srcs = [...html.matchAll(/<script[^>]*\bsrc="([^"]+)"/g)].map(m => m[1])
      .filter(u => !/(^|\/)(engine|ge|biz)(\.[0-9a-f]{10})?\.js(\?|$)/.test(u));
    for (const u of srcs) await loadScript(u);
    if (VZ.d === 'bank') { await loadScript(VZ.here + 'media.js?v=1'); await loadScript(VZ.here + 'vstory.js?v=1'); if (window.VZSTORY) await window.VZSTORY.init(); }
    if (VZ.d === 'business') { await loadScript(VZ.here + 'vbiz.js?v=1'); if (window.VZBIZ) await window.VZBIZ(); }
    if (!window.DESK) { fail('The desk data did not load. Open the Full Depth Dashboard instead.'); return; }
    D = window.DESK; FILMS = window.DESK_FILMS || []; LIB = window.DESK_LIBRARY || null;
    CFG = window.AOL_ADDON_CFG || null; SEC = Object.fromEntries(D.sections.map(s => [s.id, s]));
    header(); show('start');
  }
  function fail(m) { $('#title').textContent = NAMES[VZ.d] || 'Desk'; $('#p-start').innerHTML = `<div class="card"><p>${esc(m)}</p><p><a class="btn pri" href="index.html">Open the Full Depth Dashboard</a></p></div>`; }

  let D = null, FILMS = [], LIB = null, CFG = null, SEC = {};
  const W = () => window.W || {}, V = () => window.V || {};
  const wl = s => s.w ? (Array.isArray(s.w) ? s.w : [s.w]) : [];
  const ddSet = () => new Set(CFG && CFG.dd && CFG.dd.b ? Object.keys(CFG.dd.b) : []);
  const chaptersOf = id => (CFG && CFG.map && CFG.map[id]) || [];
  const goSec = id => `data-sec="${esc(id)}"`;

  /* ---------- header ---------- */
  function header() {
    document.title = `Visual Dashboard · ${D.name}`;
    $('#eyebrow').textContent = 'Interactive companion · Visual · ' + (D.eyebrow || '');
    $('#title').textContent = D.name; $('#lede').textContent = D.lede || '';
    $('#kpis').innerHTML = (D.kpis || []).map(k => `<div class="kpi"><b>${esc(k.v)}</b><span>${esc(k.l)}</span>${k.lean ? `<span class="lean ${k.lean[0]}">${esc(k.lean[1])}</span>` : ''}${k.s ? `<span class="tiny"><a href="${esc(k.s.u)}" target="_blank" rel="noopener">${esc(k.s.n)}</a></span>` : ''}</div>`).join('');
    $('#asof').textContent = D.asof || '';
    if ($('#desknav')) $('#desknav').innerHTML = VZ.desks.map(d => `<a href="${VZ.here}desk.html?d=${d}" class="${d === VZ.d ? 'on' : ''}" ${d === VZ.d ? 'aria-current="page"' : ''}>${esc(NAMES[d])}</a>`).join('');
  }

  /* ---------- tabs ---------- */
  const built = {};
  function show(k) {
    if (!D) return;
    $$('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === k));
    $$('main .panel').forEach(p => p.hidden = p.id !== 'p-' + k);
    if (!built[k]) { built[k] = 1; try { R[k]($('#p-' + k)); } catch (e) { console.error(e); $('#p-' + k).innerHTML = '<div class="card">This view could not be drawn. The Full Depth Dashboard has the same content.</div>'; } }
  }
  $('#tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { show(b.dataset.tab); window.scrollTo({ top: $('#tabs').offsetTop - 2 }); } });
  document.addEventListener('click', e => {
    const s = e.target.closest('[data-sec]'); if (s && !e.target.closest('.widget')) { e.preventDefault(); openMod(s.dataset.sec, s.dataset.focus); return; }
    const t = e.target.closest('[data-go]'); if (t) { e.preventDefault(); show(t.dataset.go); window.scrollTo({ top: $('#tabs').offsetTop - 2 }); return; }
    const f = e.target.closest('[data-film]'); if (f) { e.preventDefault(); closeMod(); playAt(f.dataset.film, f.dataset.t); }
  });

  /* updates since the primer, deck, podcast or films were made (consistency register, 21 Dec 2026) */
  const UR = 'https://github.com/sankhaghosh82/aol-media/releases/download/cml-updates/';
  const UPD = {
    grains: { pdf: [['Updates and corrections to the grains primer, deck and podcast', UR + 'Grains-primer-IX-K-updates.pdf', '1 page']], notes: ['Updated since this was made: the primer (pages 175 and 180), deck slides 120 and 127 and podcast chapter 13 (Balances, USDA reports and stocks-to-use) use an illustrative corn balance with stocks-to-use of 11.9%. The desk now uses the December 2026 WASDE lines: use 16,155, stocks-to-use 11.5%, and a two-bushel cut takes it to 10.4% (about 482 cents on the illustrative curve).'] },
    carbon: { pdf: [['Updates and corrections to the carbon primer and deck', UR + 'carbon-primer-X1-updates.pdf', '1 page']], notes: ['Updated since this was made: the primer (page 125), the deck and Film 2, part 2 at 42:15 (Worked example: CBAM on 1,000 tonnes of steel) call the 2.5% charged in 2026 the “CBAM factor”. The CBAM factor is the 97.5% still covered by free allocation; 2.5% is the share charged. The numbers are unchanged.'] },
    ferrous: { pdf: [['Part 0 and updates and corrections to the ferrous primer', UR + 'Ferrous-primer-V2-updates.pdf', '45 pages']], notes: ['Updated since this was made: Part 0, Foundations from scratch (modules 0.1 to 0.10), is newer than the primer PDF and the decks; it is printed in the supplement. Module M10.1 now converts DCE iron ore at 6.674 yuan to the dollar (Fed H.10, 9 Dec 2026), giving US$93.8 a dry tonne, where the primer and podcast section 15 (Spread trading) used about 7.1 and US$88.2. The F11 term sheet (primer page 68 of the K-dossiers, K-dossiers deck slide 204) printed program code in its Correction row; it should read US$88.20 and US$5.29.'] },
    coal: { pdf: [['Part 0, Foundations from scratch (primer chapter 0)', UR + 'coal-primer-part0-V1.pdf', '46 pages']], notes: ['Part 0 (modules 0.1 to 0.11) is printed in its own PDF beside the main coal primer.'] }
  };
  const updCard = () => { const u = UPD[VZ.d]; if (!u) return ''; return `<div class="card vz-upd"><h3>Updates and corrections</h3>${u.notes.map(n => `<p class="small">${esc(n)}</p>`).join('')}<p>${u.pdf.map(x => `<a class="btn sm pri" href="${esc(x[1])}" target="_blank" rel="noopener">${esc(x[0])} (PDF, ${esc(x[2])})</a>`).join(' ')}</p></div>`; };
  const howNote = (what, tip) => `<p class="how"><b>${esc(what)}</b> ${tip}</p>`;
  const tile = (s, extra) => `<button class="vz-tile" ${goSec(s.id)}><span class="vz-code">${esc(s.code || '')}</span><b>${esc(s.t)}</b>${extra || ''}</button>`;

  /* ---------- views ---------- */
  const R = {};
  R.start = p => {
    const h = D.hero || {}, dd = ddSet(), labs = D.sections.filter(s => s.w), scenes = FILMS.reduce((a, f) => a + f.slides.length, 0);
    const groups = [...new Set(D.sections.map(s => s.g))];
    const book = D.book && D.book.group ? D.sections.filter(s => s.g === D.book.group) : [];
    const count = (n, l, go) => `<button class="vz-count" data-go="${go}"><b>${n}</b><span>${l}</span></button>`;
    p.innerHTML = `
    <div class="card vz-how"><h2>How to use this visual desk</h2>
      <p class="small">This page carries the same content as the <a href="index.html">Full Depth Dashboard</a> for ${esc(D.name)}, drawn as pictures, flowcharts, cards and drills. Tap any tile to open the full module (plain idea, what a professional knows, memory cue, numbers with sources, tables, calculators, the deep dive and the primer chapter) without leaving the page.</p>
      <div class="vz-tabguide">${[['deep', 'Deep dives', 'every deep dive and primer chapter'], ['flows', 'Flowcharts', 'every process and timeline'], ['charts', 'Charts', 'every picture, chart and the weekly board'], ['remember', 'Remember', 'memory aids: picture, idea, cue'], ['atlas', 'Chapter atlas', 'every module by part'], ['labs', 'Labs', 'every calculator, live'], ['audio', 'Chapters and audio', VZ.d === 'bank' ? 'primers, slides, lectures and episodes' : 'films, podcast, deck and primer']].map(x => `<button data-go="${x[0]}"><b>${x[1]}</b><span>${x[2]}</span></button>`).join('')}</div>
      <p class="small"><a class="btn sm" href="index.html">Open the Full Depth Dashboard</a> <a class="btn sm" href="../index.html">Module home</a></p></div>
    ${updCard()}
    ${window.VZSTORY ? window.VZSTORY.card() : ''}
    <div class="vz-counts">${count(D.sections.length, 'modules', 'atlas')}${count(dd.size, 'deep dives', 'deep')}${count(labs.length, 'labs', 'labs')}${VZ.d === 'bank' ? count(D.sections.length, 'lectures · 17 episodes', 'audio') : count(FILMS.length, 'films · ' + scenes + ' scenes', 'audio')}${count((D.mnemonics || []).length, 'memory aids', 'remember')}${count((D.glossary || []).length, 'glossary terms', 'glossary')}${count((D.quiz || []).length + (D.cards || []).length, 'drills and cards', 'gym')}${book.length ? count(book.length, 'bank trades', 'atlas') : ''}</div>
    ${h.q ? `<div class="card"><p class="eyebrow">The question this desk answers</p><h2>${esc(h.q)}</h2><p class="lede">${md(h.a)}</p></div>` : ''}
    ${D.arch ? `<div class="card"><h3>The architecture in one picture</h3><p class="small muted">${esc(D.arch.sub)}</p><div class="vz-arch">${D.arch.boxes.map((b, i) => `${i ? '<span class="vz-ar" aria-hidden="true">→</span>' : ''}<div class="vz-box"><h4>${esc(b.t)}</h4><ul>${b.p.map(x => `<li>${md(x)}</li>`).join('')}</ul></div>`).join('')}</div></div>` : ''}
    <div class="card"><h3>The learning path as a map</h3><p class="small muted">${esc(D.pathNote || 'Each column is a level; each tile is one module. Tap a tile to open it in full.')}</p>
      <div class="vz-levels">${(D.levels || []).map(L => `<div class="vz-level"><p class="eyebrow">${esc(L.code)}</p><h4>${esc(L.t)}</h4><p class="tiny muted">${esc(L.goal || '')}</p><div class="vz-lmods">${L.mods.map(id => SEC[id] ? `<button ${goSec(id)}><span class="vz-code">${esc(SEC[id].code || '')}</span>${esc(SEC[id].t)}${dd.has(id) ? '<i class="vz-dot" title="Has a deep dive"></i>' : ''}</button>` : '').join('')}</div>${L.exit ? `<p class="tiny"><b>Exit test:</b> ${esc(L.exit)}</p>` : ''}</div>`).join('')}</div></div>
    <div class="card"><h3>Every part of the desk</h3><p class="small muted">${groups.length} parts. Tap a part to see its modules in the Chapter atlas.</p><div class="vz-parts">${groups.map(g => { const n = D.sections.filter(s => s.g === g).length; return `<button data-part="${esc(g)}"><b>${esc(g)}</b><span>${n} module${n > 1 ? 's' : ''}</span></button>`; }).join('')}</div></div>
    ${D.book ? `<div class="card"><h3>${esc(D.book.t)}</h3><p class="small muted">${md(D.book.sub)}</p>${D.book.table ? table(D.book.table) : ''}<div class="vz-grid">${book.map(s => tile(s, `<span class="tiny muted">${esc(cut(s.sub, 110))}</span>`)).join('')}</div></div>` : ''}
    ${(D.howto || []).length ? `<div class="card"><h3>How to use this desk in a week</h3><div class="grid3">${D.howto.map(x => `<div><h4>${esc(x[0])}</h4><p class="small">${md(x[1])}</p></div>`).join('')}</div></div>` : ''}`;
    p.addEventListener('click', e => { const b = e.target.closest('[data-part]'); if (b) { show('atlas'); atlasPart(b.dataset.part); window.scrollTo({ top: $('#tabs').offsetTop - 2 }); } });
  };

  R.deep = p => {
    const dd = ddSet(), ch = (CFG && CFG.rd && CFG.rd.ch) || [];
    const inv = {}; Object.entries((CFG && CFG.map) || {}).forEach(([m, cs]) => cs.forEach(c => (inv[c] = inv[c] || []).push(m)));
    const groups = [...new Set(D.sections.map(s => s.g))];
    const extra = [...dd].filter(id => !SEC[id]);
    p.innerHTML = `<div class="card">${howNote('Deep dives.', `Every module with a “Go deeper” panel, grouped by part (${dd.size} in all), and every chapter of the primer in full (${ch.length}). Tap a tile: the module opens with its deep dive and its primer chapter underneath, with worked examples, formulas and sources.`)}
      <input type="search" class="vz-q" id="ddq" placeholder="Filter deep dives" aria-label="Filter deep dives"></div>
      <div id="ddl">${groups.map(g => { const ss = D.sections.filter(s => s.g === g && dd.has(s.id)); return ss.length ? `<div class="vz-grp"><h3>${esc(g)}</h3><div class="vz-grid">${ss.map(s => tile(s, `<span class="tiny muted">${esc(cut(s.idea || s.sub, 120))}</span>`).replace('<button', `<button data-focus="dd" data-q="${esc((s.t + ' ' + s.code + ' ' + plain(s.idea)).toLowerCase())}"`)).join('')}</div></div>` : ''; }).join('')}
      ${extra.length ? `<div class="vz-grp"><h3>More deep dives on this desk</h3><p class="small muted">These sit on desk views outside the module list. <a href="index.html">Open the Full Depth Dashboard</a> to read them.</p><div class="chips">${extra.map(x => `<span class="chip">${esc(x)}</span>`).join('')}</div></div>` : ''}</div>
      ${ch.length ? `<div class="card"><h3>The primer, chapter by chapter</h3><p class="small muted">Each chapter opens under the module it belongs to, with Read, Slides, Primer pages and Listen views.</p><div class="vz-chap">${ch.map(c => { const m = (inv[c.k] || []).find(id => SEC[id]); return m ? `<button ${goSec(m)} data-focus="rd"><span class="vz-code">${esc(c.lab || '·')}</span>${esc(c.t)}<span class="tiny muted">p. ${esc(c.p)}</span></button>` : `<a href="index.html" class="vz-chapx"><span class="vz-code">${esc(c.lab || '·')}</span>${esc(c.t)}<span class="tiny muted">p. ${esc(c.p)} · in the Full Depth Dashboard</span></a>`; }).join('')}</div></div>` : ''}`;
    $('#ddq').oninput = e => { const q = e.target.value.toLowerCase(); $$('#ddl .vz-tile').forEach(b => b.hidden = q && !(b.dataset.q || '').includes(q)); $$('#ddl .vz-grp').forEach(g => g.hidden = !$$('.vz-tile', g).some(b => !b.hidden) && !!$('.vz-tile', g)); };
  };

  R.jargon = p => {
    const G = (D.glossary || []).filter(g => g[0] && g[1]);
    if (G.length < 4) { p.innerHTML = '<div class="card">This desk has too few glossary terms for a drill.</div>'; return; }
    let mode = 'def', q = null, sc = 0, n = 0;
    p.innerHTML = `<div class="card">${howNote('Jargon trainer.', `Name the meaning of each term, or the term for each meaning. ${G.length} terms from this desk’s glossary. The score lasts for this visit only.`)}
      <div class="chips"><button aria-pressed="true" data-m="def">Term → meaning</button><button aria-pressed="false" data-m="term">Meaning → term</button></div></div>
      <div class="card"><p class="small muted" id="jsc"></p><div id="jq"></div></div>`;
    const next = () => {
      q = G[Math.floor(Math.random() * G.length)]; const opts = shuffle([q, ...shuffle(G.filter(g => g !== q)).slice(0, 3)]);
      $('#jq').innerHTML = `<h3 class="vz-jq">${mode === 'def' ? esc(q[0]) : md(q[1])}</h3><div class="vz-opts">${opts.map(o => `<button data-ok="${o === q ? 1 : 0}">${mode === 'def' ? md(cut(o[1], 220)) : esc(o[0])}</button>`).join('')}</div><p class="small" id="jwhy"></p><p><button class="btn pri" id="jnext">Next term</button></p>`;
      $('#jsc').textContent = `Score ${sc} of ${n}`;
    };
    p.addEventListener('click', e => {
      const m = e.target.closest('[data-m]'); if (m) { mode = m.dataset.m; $$('[data-m]', p).forEach(b => b.setAttribute('aria-pressed', b === m)); next(); return; }
      const o = e.target.closest('.vz-opts button'); if (o && !$('#jq').dataset.done) { $('#jq').dataset.done = 1; n++; if (o.dataset.ok === '1') sc++; $$('.vz-opts button', p).forEach(b => b.classList.add(b.dataset.ok === '1' ? 'ok' : b === o ? 'no' : 'x')); $('#jwhy').innerHTML = `<b>${esc(q[0])}</b>: ${md(q[1])}`; $('#jsc').textContent = `Score ${sc} of ${n}`; return; }
      if (e.target.id === 'jnext') { delete $('#jq').dataset.done; next(); }
    });
    next();
  };

  R.flows = p => {
    const items = [];
    if (D.arch) items.push({ t: 'The architecture of the desk', g: 'Overview', html: `<div class="vz-arch">${D.arch.boxes.map((b, i) => `${i ? '<span class="vz-ar" aria-hidden="true">→</span>' : ''}<div class="vz-box"><h4>${esc(b.t)}</h4><ul>${b.p.map(x => `<li>${md(x)}</li>`).join('')}</ul></div>`).join('')}</div>` });
    D.sections.forEach(s => {
      const v = s.v || {};
      if (v.flow) items.push({ s, html: flow(v.flow) });
      if (s.flow2) items.push({ s, html: flow(s.flow2) });
      if (v.tl) items.push({ s, html: `<div class="vz-tl">${v.tl.map(x => `<div><b>${esc(x[0])}</b><span>${md(x[1])}</span></div>`).join('')}</div>`, tl: 1 });
    });
    (D.levels || []).length && items.unshift({ t: 'The learning path, level by level', g: 'Overview', html: flow(D.levels.map(L => [L.code, L.t])) });
    p.innerHTML = `<div class="card">${howNote('Flowcharts.', `Every process chain and timeline on the desk (${items.length}). Steps read left to right; on a phone they stack top to bottom. Tap a title to open the module behind it.`)}
      <div class="chips"><button aria-pressed="true" data-f="all">All</button><button aria-pressed="false" data-f="flow">Process chains</button><button aria-pressed="false" data-f="tl">Timelines</button></div></div>
      ${items.map(x => `<div class="card vz-fc" data-k="${x.tl ? 'tl' : 'flow'}"><p class="eyebrow">${esc(x.s ? (x.s.code ? x.s.code + ' · ' : '') + x.s.g : x.g)}</p><h3>${x.s ? `<a href="#" ${goSec(x.s.id)}>${esc(x.s.t)}</a>` : esc(x.t)}</h3>${x.html}</div>`).join('')}`;
    p.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; $$('[data-f]', p).forEach(x => x.setAttribute('aria-pressed', x === b)); $$('.vz-fc', p).forEach(c => c.hidden = b.dataset.f !== 'all' && c.dataset.k !== b.dataset.f); });
  };

  R.charts = p => {
    const pics = D.sections.filter(s => s.v && (s.v.img || (s.v.svg && V()[s.v.svg])));
    const nums = D.sections.filter(s => s.nums && s.nums.length);
    const w = D.weekly;
    p.innerHTML = `<div class="card">${howNote('Charts.', `Every picture and chart on the desk (${pics.length}), the weekly trader board as gauges, and the key numbers of each module with their sources. Tap a picture to open its module.`)}</div>
      ${w && w.vars ? `<div class="card"><p class="eyebrow">Week of ${esc(w.week)}</p><h3>${esc(w.title)}</h3><p class="small">${md(w.sum)}</p><div class="vz-gauges">${w.vars.map(v => `<div class="vz-g ${v.sc > 0 ? 'p' : v.sc < 0 ? 'n' : ''}"><p class="eyebrow">${esc(v.m)}</p><b>${esc(v.n)}</b><span class="vz-gv">${esc(v.v)}</span>${v.d ? `<span class="tiny muted">${esc(v.d)}</span>` : ''}${v.g != null ? `<div class="gauge" aria-hidden="true"><i style="left:calc(${Math.max(0, Math.min(100, v.g))}% - .1rem)"></i></div><span class="tiny muted">${esc(v.gl || '')}</span>` : ''}${v.r ? `<span class="small">${md(v.r)}</span>` : ''}<span class="tiny">Score ${v.sc > 0 ? '+' : ''}${v.sc}: ${esc(v.why)}</span>${v.s ? `<span class="tiny"><a href="${esc(v.s.u)}" target="_blank" rel="noopener">${esc(v.s.n)}</a></span>` : ''}</div>`).join('')}</div><p class="src">A range and a lean, not a forecast or advice. ${esc(w.range || '')} ${w.watch ? '· Watch: ' + esc(w.watch) : ''}</p>${w.method ? `<details><summary class="small">How the board is built</summary><p class="small">${md(w.method)}</p></details>` : ''}</div>` : ''}
      <div class="card"><h3>Picture atlas</h3><div class="vz-gal">${pics.map(s => `<button class="vz-pic" ${goSec(s.id)}><span class="vz-pimg" data-pic="${esc(s.id)}"></span><span class="vz-code">${esc(s.code || '')}</span><b>${esc(s.t)}</b>${s.v.cap ? `<span class="tiny muted">${esc(cut(s.v.cap, 90))}</span>` : ''}</button>`).join('')}</div></div>
      <div class="card"><h3>Key numbers, module by module</h3><p class="small muted">${nums.length} modules carry dated numbers; each source sits beside its number.</p><div class="vz-nums">${nums.map(s => `<div class="vz-nrow"><a href="#" ${goSec(s.id)} class="vz-nh">${esc(s.code || '')} ${esc(s.t)}</a><div class="nums">${s.nums.map(n => `<div><b>${esc(n[0])}</b><span>${esc(n[1])}</span>${n[2] ? `<span class="tiny"><a href="${esc(n[2].u)}" target="_blank" rel="noopener">${esc(n[2].n)}</a></span>` : ''}</div>`).join('')}</div></div>`).join('')}</div></div>`;
    lazyPics(p);
    if (window.VZSTORY) window.VZSTORY.charts(p);
  };
  function picHtml(s) { const v = s.v || {}; if (v.img) return `<img src="${esc(v.img)}" alt="${esc(v.alt || s.t)}" loading="lazy">`; if (v.svg && V()[v.svg]) { try { return V()[v.svg](v.p || {}); } catch (e) { return ''; } } return ''; }
  function lazyPics(root) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const el = e.target; io.unobserve(el); el.innerHTML = picHtml(SEC[el.dataset.pic]); } }), { rootMargin: '300px' });
    $$('[data-pic]', root).forEach(el => io.observe(el));
  }

  const pic = m => { if (m.ic && window.QIS && window.QIS.icon) return window.QIS.icon(m.ic); const G = window.GI || {}; return G[m.pic] || esc(m.pic || '•'); };
  R.remember = p => {
    const M = D.mnemonics || [];
    p.innerHTML = `<div class="card">${howNote('Remember.', `The memory wall: ${M.length} aids, each a picture, a cue phrase and the idea behind it. Below it, the plain idea and memory cue of every module (${D.sections.length}), so a whole part can be revised in a few minutes.`)}</div>
      <div class="vz-mn">${M.map(m => `<div class="vz-m"><div class="vz-mp" aria-hidden="true">${pic(m)}</div><p class="vz-mc">${esc(m.cue)}</p><p class="small">${md(m.idea)}</p></div>`).join('')}</div>
      <div class="card"><h3>Every module: idea and cue</h3><select class="vz-q" id="remg" aria-label="Part">${[...new Set(D.sections.map(s => s.g))].map(g => `<option>${esc(g)}</option>`).join('')}</select><div class="vz-cues" id="remc"></div></div>`;
    const draw = () => { const g = $('#remg').value; $('#remc').innerHTML = D.sections.filter(s => s.g === g).map(s => `<div class="vz-cuec"><p class="eyebrow">${esc(s.code || '')}</p><h4><a href="#" ${goSec(s.id)}>${esc(s.t)}</a></h4>${s.idea ? `<p class="small"><b>Plain idea.</b> ${md(cut(s.idea, 260))}</p>` : ''}${s.cue ? `<p class="small vz-cue"><b>Memory cue.</b> ${md(s.cue)}</p>` : ''}</div>`).join(''); };
    $('#remg').onchange = draw; draw();
  };

  R.mem = p => {
    const C = D.cards || [];
    let deck = C.slice(), i = 0, flip = false;
    p.innerHTML = `<div class="card">${howNote('Memory lab.', `Flashcards from the desk (${C.length}) and a cue-to-module drill built from every module’s memory cue. Nothing is saved after you leave.`)}</div>
      <div class="grid2"><div class="card"><h3>Flashcards <span class="small muted" id="fcn"></span></h3>${C.length ? `<div class="vz-flash" id="flash" tabindex="0" role="button" aria-label="Flip card"></div><p><button class="btn" id="fprev">Back</button> <button class="btn pri" id="fnext">Next card</button> <button class="btn" id="fshuf">Shuffle</button></p>` : '<p class="muted">No cards on this desk.</p>'}</div>
      <div class="card"><h3>Which module is this cue from?</h3><div id="cq"></div></div></div>`;
    const fc = () => { const c = deck[i]; $('#flash').innerHTML = flip ? `<p class="small muted">${esc(c[0])}</p><p>${md(c[1])}</p>` : `<p class="vz-big">${esc(c[0])}</p><p class="tiny muted">Tap to reveal</p>`; $('#fcn').textContent = `${i + 1} of ${deck.length}`; };
    if (C.length) { $('#flash').onclick = () => { flip = !flip; fc(); }; $('#flash').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip = !flip; fc(); } }; $('#fnext').onclick = () => { i = (i + 1) % deck.length; flip = false; fc(); }; $('#fprev').onclick = () => { i = (i - 1 + deck.length) % deck.length; flip = false; fc(); }; $('#fshuf').onclick = () => { deck = shuffle(deck); i = 0; flip = false; fc(); }; fc(); }
    const S = D.sections.filter(s => s.cue); let sc = 0, n = 0;
    const cq = () => { const q = S[Math.floor(Math.random() * S.length)], o = shuffle([q, ...shuffle(S.filter(x => x !== q && x.g === q.g)).slice(0, 3)].concat(shuffle(S.filter(x => x !== q)).slice(0, 3))).filter((x, k, a) => a.indexOf(x) === k).slice(0, 4);
      if (!o.includes(q)) o[0] = q; const opts = shuffle(o);
      $('#cq').innerHTML = `<p class="vz-cue">${md(q.cue)}</p><div class="vz-opts">${opts.map(x => `<button data-ok="${x === q ? 1 : 0}" data-id="${esc(x.id)}">${esc(x.t)}</button>`).join('')}</div><p class="small muted">Score ${sc} of ${n}</p><p><button class="btn pri" id="cqn">Next cue</button> <a href="#" class="btn" ${goSec(q.id)}>Open the module</a></p>`; };
    $('#cq').addEventListener('click', e => { const o = e.target.closest('.vz-opts button'); if (o && !$('#cq').dataset.done) { $('#cq').dataset.done = 1; n++; if (o.dataset.ok === '1') sc++; $$('.vz-opts button', $('#cq')).forEach(b => b.classList.add(b.dataset.ok === '1' ? 'ok' : b === o ? 'no' : 'x')); } if (e.target.id === 'cqn') { delete $('#cq').dataset.done; cq(); } });
    if (S.length > 3) cq();
  };

  let atlasG = null;
  function atlasPart(g) { atlasG = g; const sel = $('#atg'); if (sel) { sel.value = g; sel.dispatchEvent(new Event('change')); } }
  R.atlas = p => {
    const groups = [...new Set(D.sections.map(s => s.g))], dd = ddSet();
    p.innerHTML = `<div class="card">${howNote('Chapter atlas.', `Every module on the desk (${D.sections.length}) in ${groups.length} parts, as cards with the plain idea and the cue. Badges show what each module carries: a deep dive, a calculator, a film scene, a table or a picture.`)}
      <div class="vz-filt"><select class="vz-q" id="atg" aria-label="Part"><option value="">All parts</option>${groups.map(g => `<option>${esc(g)}</option>`).join('')}</select><input type="search" class="vz-q" id="atq" placeholder="Filter by title, idea or cue" aria-label="Filter modules"></div><p class="small muted" id="atn"></p></div>
      <div id="atl"></div>`;
    const badges = s => [dd.has(s.id) ? 'Deep dive' : '', s.w ? 'Calculator' : '', (s.films || []).length ? 'Film' : '', s.table ? 'Table' : '', s.v && (s.v.img || s.v.svg) ? 'Picture' : '', s.v && (s.v.flow || s.v.tl) || s.flow2 ? 'Flowchart' : '', chaptersOf(s.id).length ? 'Primer chapter' : ''].filter(Boolean).map(b => `<span class="vz-b">${b}</span>`).join('');
    const draw = () => {
      const g = $('#atg').value, q = $('#atq').value.toLowerCase(); let n = 0;
      $('#atl').innerHTML = groups.filter(x => !g || x === g).map(x => { const ss = D.sections.filter(s => s.g === x && (!q || (s.t + ' ' + s.code + ' ' + s.sub + ' ' + s.idea + ' ' + s.cue).toLowerCase().includes(q))); n += ss.length; return ss.length ? `<div class="vz-grp"><h3>${esc(x)}</h3><div class="vz-grid">${ss.map(s => `<button class="vz-card" ${goSec(s.id)}><span class="vz-code">${esc(s.code || '')}</span><b>${esc(s.t)}</b><span class="small">${md(cut(s.idea || s.sub, 170))}</span>${s.cue ? `<span class="small vz-cue">${md(cut(s.cue, 120))}</span>` : ''}<span class="vz-bs">${badges(s)}</span></button>`).join('')}</div></div>` : ''; }).join('');
      $('#atn').textContent = `${n} module${n === 1 ? '' : 's'} shown`;
    };
    $('#atg').onchange = draw; $('#atq').oninput = draw; if (atlasG) $('#atg').value = atlasG; draw();
  };

  R.labs = p => {
    const L = D.sections.filter(s => s.w);
    p.innerHTML = `<div class="card">${howNote('Labs.', `Every calculator on the desk (${L.length}), live. Pick one; change the inputs and the outputs and chart update together. The checkpoints below show which labs make up each practical test.`)}
      <div class="chips vz-labnav" id="labnav">${L.map((s, i) => `<button aria-pressed="${i === 0}" data-lab="${esc(s.id)}">${esc(wl(s).map(w => w.name || w.type).join(' · '))}</button>`).join('')}</div></div>
      <div class="card" id="labbody"></div>
      ${(D.gates || []).length ? `<div class="card"><h3>Capstone checkpoints</h3><div class="grid2">${D.gates.map(g => `<div class="vz-gate"><h4>${esc(g.t)}</h4><p class="small">${md(g.d)}</p><ul class="small">${g.c.map(x => `<li>${md(x)}</li>`).join('')}</ul><div class="chips">${(g.w || []).map(id => SEC[id] ? `<button data-lab="${esc(id)}">${esc(SEC[id].t)}</button>` : '').join('')}</div></div>`).join('')}</div></div>` : ''}
      ${(window.VZ_EXTRA_LABS || []).length ? `<div class="card"><h3>Desk tools</h3><p class="small muted">The live tools of this desk, as on the Full Depth Dashboard.</p><div class="chips">${window.VZ_EXTRA_LABS.map((x, i) => `<button data-xlab="${i}">${esc(x[0])}</button>`).join('')}</div><div id="xlab"></div></div>` : ''}
      ${(window.VZ_FULL_ONLY || []).length ? `<div class="card"><h3>On the Full Depth Dashboard only</h3><p class="small">These views are drawn by the desk’s own engine: ${window.VZ_FULL_ONLY.map(esc).join('; ')}. <a href="index.html">Open the Full Depth Dashboard</a> and pick the tab of the same name.</p></div>` : ''}
      ${window.QISModels ? `<div class="card"><h3>Models</h3><p class="small muted">Each strategy from its mathematical model, run live on a simulated 16-commodity futures panel (illustrative), as on the Full Depth Models tab.</p><p><button class="btn pri" id="qism">Open the models here</button></p><div id="qismodels"></div></div>` : ''}`;
    const open = id => { const s = SEC[id]; if (!s) return; $$('#labnav button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lab === id)); const b = $('#labbody');
      b.innerHTML = `<p class="eyebrow">${esc(s.code || '')} · ${esc(s.g)}</p><h3>${esc(s.t)}</h3><p class="small muted">${md(s.sub)}</p>${wl(s).map((w, k) => `<div class="widget" data-k="${k}"></div>`).join('')}<p><a href="#" class="btn sm" ${goSec(s.id)}>Open the module behind this lab</a></p>`;
      wl(s).forEach((w, k) => { const host = b.querySelector(`.widget[data-k="${k}"]`); try { if (W()[w.type]) W()[w.type](host, w.p || {}); else host.textContent = 'This calculator is on the Full Depth Dashboard.'; } catch (e) { console.error(e); host.textContent = 'This calculator could not start here; open it on the Full Depth Dashboard.'; } }); };
    p.addEventListener('click', e => { const x = e.target.closest('[data-xlab]'); if (x) { $$('[data-xlab]', p).forEach(b => b.setAttribute('aria-pressed', b === x)); const h = $('#xlab'); h.innerHTML = ''; try { window.VZ_EXTRA_LABS[+x.dataset.xlab][1](h); } catch (er) { console.error(er); h.textContent = 'This tool could not start here; open it on the Full Depth Dashboard.'; } } });
    p.addEventListener('click', e => { const b = e.target.closest('[data-lab]'); if (b) { open(b.dataset.lab); if (b.closest('.vz-gate')) $('#labbody').scrollIntoView({ block: 'start' }); } });
    if ($('#qism')) $('#qism').onclick = () => { try { window.QISModels.render($('#qismodels')); $('#qism').hidden = true; } catch (e) { console.error(e); } };
    if (L.length) open(L[0].id); else $('#labbody').innerHTML = (window.VZ_EXTRA_LABS || []).length ? '<p class="muted">This desk’s calculators are the desk tools below.</p>' : '<p class="muted">No calculators on this desk.</p>';
  };

  R.glossary = p => {
    const G = (D.glossary || []).slice().sort((a, b) => a[0].localeCompare(b[0], 'en', { sensitivity: 'base' }));
    const L = [...new Set(G.map(g => (g[0][0] || '#').toUpperCase()))];
    let letter = '';
    p.innerHTML = `<div class="card">${howNote('Glossary A–Z.', `Every term on this desk (${G.length}), in plain English. Pick a letter or type to filter.`)}
      <input type="search" class="vz-q" id="glq" placeholder="Search terms and definitions" aria-label="Search glossary"><div class="vz-az" id="az"><button aria-pressed="true" data-l="">All</button>${L.map(l => `<button aria-pressed="false" data-l="${esc(l)}">${esc(l)}</button>`).join('')}</div><p class="small muted" id="gln"></p><dl class="vz-gl" id="gld"></dl></div>`;
    const draw = () => { const q = $('#glq').value.toLowerCase(); const r = G.filter(g => (!letter || (g[0][0] || '').toUpperCase() === letter) && (!q || (g[0] + ' ' + g[1]).toLowerCase().includes(q))); $('#gld').innerHTML = r.map(g => `<div><dt>${esc(g[0])}</dt><dd>${md(g[1])}</dd></div>`).join(''); $('#gln').textContent = `${r.length} of ${G.length} terms`; };
    $('#glq').oninput = draw; $('#az').onclick = e => { const b = e.target.closest('[data-l]'); if (!b) return; letter = b.dataset.l; $$('#az button').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); }; draw();
  };

  R.gym = p => {
    const Q = D.quiz || []; let i = 0, sc = 0, n = 0, order = shuffle(Q.map((_, k) => k));
    p.innerHTML = `<div class="card">${howNote('Memory gym.', `The desk’s quiz (${Q.length} questions) in short rounds, with the reasoning after each answer. Scores last for this visit only.`)}</div><div class="card" id="gq"></div>`;
    const draw = () => { if (!Q.length) { $('#gq').innerHTML = '<p class="muted">No quiz on this desk.</p>'; return; } const q = Q[order[i]];
      $('#gq').innerHTML = `<p class="small muted">Question ${i + 1} of ${Q.length} · score ${sc} of ${n}</p><h3 class="vz-jq">${esc(q.q)}</h3><div class="vz-opts">${q.o.map((o, k) => `<button data-k="${k}">${esc(o)}</button>`).join('')}</div><p class="small" id="gwhy"></p><p><button class="btn pri" id="gnext">Next question</button></p>`; };
    p.addEventListener('click', e => { const q = Q[order[i]]; const o = e.target.closest('.vz-opts button');
      if (o && !$('#gq').dataset.done) { $('#gq').dataset.done = 1; n++; const k = +o.dataset.k; if (k === q.a) sc++; $$('.vz-opts button', p).forEach((b, j) => b.classList.add(j === q.a ? 'ok' : j === k ? 'no' : 'x')); $('#gwhy').innerHTML = md(q.why || ''); }
      if (e.target.id === 'gnext') { delete $('#gq').dataset.done; i = (i + 1) % Q.length; if (!i) order = shuffle(order); draw(); } });
    draw();
  };

  /* ---------- chapters and audio: films, podcast, deck, primer ---------- */
  let film = 0, lastK = '';
  R.audio = p => {
    const scenes = FILMS.reduce((a, f) => a + f.slides.length, 0);
    p.innerHTML = `<div class="card">${howNote('Chapters and audio.', VZ.d === 'bank' ? 'The module’s primers, lecture slides, 249 full lectures and seventeen overview episodes, by volume. Watch and Listen open the episode; each lecture opens in the lectures player.' : `${FILMS.length} film${FILMS.length === 1 ? '' : 's'} with ${scenes} scenes you can jump to${LIB ? ', and the primer, the slide deck and the chaptered podcast' : ''}. The caption panel follows the film.`)}</div>${updCard()}
      ${FILMS.length ? `<div class="card"><h3>Films</h3><div class="chips" id="filmpick">${FILMS.map((f, i) => `<button aria-pressed="${i === 0}" data-i="${i}">${esc(f.name)} · ${Math.round(f.dur / 60)} min</button>`).join('')}</div>
        <div class="vz-viewer"><div><video id="vid" controls preload="none" playsinline></video><div class="vz-say" id="say"></div></div><div><input type="search" class="vz-q" id="scq" placeholder="Find a scene or term" aria-label="Find a scene"><div class="vz-scenes" id="scenes"></div></div></div></div>` : ''}
      ${LIB ? `<div class="card"><p class="eyebrow">${esc(LIB.items && LIB.items[0] ? LIB.items[0].code : '')}</p><h3>${esc(LIB.title || 'Primer, deck and podcast')}</h3><p class="small muted">${esc(LIB.sub || '')}</p>
        <div class="vz-lib">${(LIB.items || []).map(it => `<div class="vz-libi">${it.img ? `<img src="${esc(it.img)}" alt="" loading="lazy">` : ''}<div><p class="eyebrow">${esc(it.code)}</p><h4>${esc(it.t)}</h4><p class="tiny muted">${esc(it.meta || '')}</p><p class="small">${esc(it.d || '')}</p><p>${/\.pptx?($|\?)/i.test(it.href || '') ? `<span class="tiny muted">The PDF version of this deck is on its way; every slide is in the browser deck below.</span> ` : `<a class="btn sm pri" href="${esc(it.href)}" target="_blank" rel="noopener">Open</a> ${it.dl ? `<a class="btn sm" href="${esc(it.href)}" download="${esc(it.dl)}">Download</a> ` : ''}`}${it.tx ? `<a class="btn sm" href="${esc(it.tx)}" target="_blank" rel="noopener">Transcript</a>` : ''}</p></div></div>`).join('')}</div></div>
        ${LIB.audio ? `<div class="card"><h3>Podcast, chapter by chapter</h3><audio id="aud" controls preload="none" src="${esc(LIB.audio)}"></audio><div class="vz-scenes" id="pch">${(LIB.ch || []).map((c, i) => `<button data-c="${i}"><span class="tm">${mmss(c.s)}</span><span>${esc(c.t)}</span></button>`).join('')}</div></div>` : ''}
        ${(LIB.slides || []).length ? `<div class="card"><h3>Slide deck · ${LIB.slides.length} slides</h3><div class="vz-slide"><button class="btn" id="slp" aria-label="Previous slide">←</button><img id="slimg" alt=""><button class="btn" id="sln" aria-label="Next slide">→</button></div><p class="small" id="slt"></p><input type="search" class="vz-q" id="slq" placeholder="Find a slide by title" aria-label="Find a slide"><div class="vz-scenes" id="sll"></div></div>` : ''}
        ${(LIB.secs || []).length ? `<div class="card"><h3>Every section in three formats</h3><p class="small muted">Read the page, see the slide or hear the chapter.</p><div class="tblwrap"><table class="t"><thead><tr><th>§</th><th>Section</th><th>Primer</th><th>Deck</th><th>Podcast</th></tr></thead><tbody>${LIB.secs.map(x => { const c = (LIB.ch || []).findIndex(y => y.t.startsWith('§' + x.n + ' ')); return `<tr><td>${esc(x.n)}</td><td>${esc(x.t)}</td><td>${x.page && LIB.pdf ? `<a href="${esc(LIB.pdf)}#page=${x.page}" target="_blank" rel="noopener">p. ${x.page}</a>` : ''}</td><td>${x.slide && (LIB.slides || []).length ? `<button class="btn sm" data-slide="${x.slide}">${x.slide}</button>` : ''}</td><td>${c >= 0 && LIB.audio ? `<button class="btn sm" data-c="${c}">${mmss(LIB.ch[c].s)}</button>` : ''}</td></tr>`; }).join('')}</tbody></table></div></div>` : ''}` : ''}`;
    if (FILMS.length) {
      $('#filmpick').onclick = e => { const b = e.target.closest('button'); if (b) { film = +b.dataset.i; $$('#filmpick button').forEach(x => x.setAttribute('aria-pressed', x === b)); loadFilm(0); } };
      $('#scq').oninput = scenesList; $('#scenes').onclick = e => { const b = e.target.closest('button'); if (b) { const v = $('#vid'); v.currentTime = +b.dataset.t + .05; v.play().catch(() => {}); } };
      $('#vid').addEventListener('timeupdate', sync); loadFilm(0);
    }
    if (LIB && LIB.audio) p.onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; if (!b.closest('#pch')) $('#aud').scrollIntoView({ block: 'center' }); const a = $('#aud'), t = LIB.ch[+b.dataset.c].s + .05; const go = () => { a.currentTime = t; a.play().catch(() => {}); }; if (a.readyState > 0) go(); else { a.preload = 'metadata'; a.addEventListener('loadedmetadata', go, { once: true }); a.load(); } };
    if (LIB && (LIB.slides || []).length) {
      let cur = 1; const N = LIB.slides.length;
      const sdir = n => (n > 1999 && LIB.slideDir3) ? LIB.slideDir3 : (n > 999 && LIB.slideDir2) ? LIB.slideDir2 : LIB.slideDir;
      const go = n => { cur = Math.min(N, Math.max(1, n)); $('#slimg').src = `${sdir(cur)}s${String(cur).padStart(3, '0')}.webp`; $('#slimg').alt = `Slide ${cur}`; $('#slt').textContent = `Slide ${cur} of ${N}: ${LIB.slides[cur - 1].t || ''}`; };
      $('#slp').onclick = () => go(cur - 1); $('#sln').onclick = () => go(cur + 1);
      const list = () => { const q = $('#slq').value.toLowerCase(); $('#sll').innerHTML = q.length < 2 ? '<p class="tiny muted">Type two letters to list matching slides.</p>' : LIB.slides.filter(x => (x.t || '').toLowerCase().includes(q)).slice(0, 80).map(x => `<button data-s="${x.i}"><span class="tm">${x.i}</span><span>${esc(x.t)}</span></button>`).join(''); };
      $('#slq').oninput = list; p.addEventListener('click', e => { const b = e.target.closest('[data-s],[data-slide]'); if (b) { go(+(b.dataset.s || b.dataset.slide)); if (b.dataset.slide) $('#slimg').scrollIntoView({ block: 'center' }); } }); list(); go(1);
    }
    if (window.VZSTORY) window.VZSTORY.media(p);
  };
  function loadFilm(t) { const f = FILMS[film], v = $('#vid'); if (!v) return; if (!v.src.endsWith(f.video)) { v.src = f.video; v.poster = f.poster || ''; } lastK = ''; scenesList(); const go = () => { v.currentTime = t; }; if (v.readyState > 0) go(); else v.addEventListener('loadedmetadata', go, { once: true }); }
  function scenesList() {
    const f = FILMS[film], q = ($('#scq').value || '').toLowerCase(); let html = '', ch = -1;
    f.slides.forEach(s => { if (q && !(s.title + ' ' + s.say + ' ' + s.step).toLowerCase().includes(q)) return; if (s.ch !== ch) { ch = s.ch; html += `<p class="vz-chh">${esc(s.step)}</p>`; } html += `<button data-t="${s.t}" data-k="${esc(s.k)}"><span class="tm">${mmss(s.t)}</span><span>${esc(s.title)}</span></button>`; });
    $('#scenes').innerHTML = html; lastK = ''; sync();
  }
  function sync() {
    const f = FILMS[film], v = $('#vid'); if (!f || !v || !f.slides.length) return; const t = v.currentTime || 0;
    let s = f.slides[0]; for (const x of f.slides) if (x.t <= t + .2) s = x; if (s.k === lastK) return; lastK = s.k;
    $$('#scenes button').forEach(b => b.classList.toggle('on', b.dataset.k === s.k));
    $('#say').innerHTML = `<p class="eyebrow">${esc(s.step)}</p><h4>${esc(s.title)}</h4><p class="small">${esc(s.say)}</p>${s.src ? `<p class="src">${esc(s.src)}</p>` : ''}`;
  }
  function playAt(fid, t) {
    const i = FILMS.findIndex(f => f.id === fid); if (i < 0) return;
    if (isNaN(+t)) { const sl = FILMS[i].slides.find(x => x.k === t); t = sl ? sl.t : 0; } else t = +t;
    show('audio'); film = i; $$('#filmpick button').forEach((x, j) => x.setAttribute('aria-pressed', j === i)); loadFilm(t); const v = $('#vid'); if (v) { v.play().catch(() => {}); v.scrollIntoView({ block: 'start' }); }
  }

  R.guide = p => {
    p.innerHTML = `<div class="card"><h2>How to use the visual desk</h2><p>This is the visual half of a pair. The <a href="index.html">Full Depth Dashboard</a> for ${esc(D.name)} holds the same modules as long-form pages; here they are drawn as maps, cards, flowcharts, pictures and drills. Every tile opens the full module in place, so nothing is more than one tap away.</p>
      <div class="vz-gtab">${[['Overview', 'The question the desk answers, the architecture, the learning path as a map of tiles, every part, and the bank trading book.'], ['Deep dives', 'Every “Go deeper” panel and every chapter of the primer, opened under its module.'], ['Jargon trainer', 'A quick drill on the desk glossary, term to meaning and back.'], ['Flowcharts', 'Every process chain and timeline on the desk.'], ['Charts', 'Every picture and chart, the weekly trader board as gauges, and each module’s key numbers with sources.'], ['Remember', 'The memory wall (picture, cue, idea) and every module’s plain idea and memory cue.'], ['Memory lab', 'Flashcards and a cue-to-module drill.'], ['Chapter atlas', 'Every module as a card, by part, with badges for deep dives, calculators, films, tables and pictures.'], ['Labs', 'Every calculator, live, and the capstone checkpoints.'], ['Glossary A–Z', 'Every term in plain English.'], ['Memory gym', 'The desk quiz with reasons.'], ['Chapters and audio', 'The films with scene jumps and captions, the podcast by chapter, the slide deck and the primer.'], ['Search', 'One box across modules, film scenes, memory aids and the glossary.']].map(x => `<div><b>${x[0]}</b><span class="small">${x[1]}</span></div>`).join('')}</div>
      <p class="small muted">Progress and scores stay in this browser tab only and are cleared when you leave. Each module page has the same sources as the Full Depth Dashboard.</p></div>`;
  };

  R.search = p => {
    p.innerHTML = `<div class="card"><h2>Search this desk</h2><input type="search" class="vz-q" id="sq" placeholder="Try a term, a trade or a crisis" aria-label="Search"><div id="sres" class="vz-sres"></div></div>`;
    const idx = [];
    D.sections.forEach(s => idx.push({ k: 'Module ' + (s.code || ''), t: s.t, x: [s.sub, s.idea, s.cue, (s.pts || []).join(' ')].join(' '), go: () => openMod(s.id) }));
    FILMS.forEach(f => f.slides.forEach(s => idx.push({ k: f.name + ' · ' + mmss(s.t), t: s.title, x: s.say, go: () => playAt(f.id, s.t) })));
    (D.mnemonics || []).forEach(m => idx.push({ k: 'Memory aid', t: m.cue, x: m.idea, go: () => show('remember') }));
    if (window.VZSTORY) window.VZSTORY.idx().forEach(o => idx.push({ k: o.k, t: o.t, x: o.x, go: () => { location.href = o.href; } }));
    (D.glossary || []).forEach(g => idx.push({ k: 'Glossary', t: g[0], x: g[1], go: () => { show('glossary'); $('#glq').value = g[0]; $('#glq').dispatchEvent(new Event('input')); } }));
    $('#sq').oninput = () => { const q = $('#sq').value.toLowerCase().trim(); if (q.length < 2) { $('#sres').innerHTML = ''; return; }
      const hits = idx.filter(i => (i.t + ' ' + i.x).toLowerCase().includes(q)).slice(0, 60);
      $('#sres').innerHTML = hits.map((h, i) => `<button data-h="${i}"><span class="vz-b">${esc(h.k)}</span><b>${esc(plain(h.t))}</b><span class="small muted">${esc(cut(h.x, 200))}</span></button>`).join('') || '<p class="muted">No match.</p>';
      $('#sres').onclick = e => { const b = e.target.closest('[data-h]'); if (b) hits[+b.dataset.h].go(); }; };
  };

  /* ---------- the full module, in place ---------- */
  function visual(s) {
    const v = s.v || {};
    if (v.img || v.svg) return `<figure class="pic">${picHtml(s)}</figure>${v.cap ? `<p class="src">${esc(v.cap)}</p>` : ''}`;
    if (v.tl) return `<div class="vz-tl">${v.tl.map(x => `<div><b>${esc(x[0])}</b><span>${md(x[1])}</span></div>`).join('')}</div>`;
    if (v.flow) return flow(v.flow);
    if (s.ic && window.GI && window.GI[s.ic]) return `<div class="vz-mp vz-big">${window.GI[s.ic]}</div>`;
    return '';
  }
  function qisX(id, s) {
    const QQ = window.QIS; if (!QQ || !QQ.M || !QQ.M[id]) return ''; const Q = QQ.M[id];
    let pic = ''; try { pic = Q.pic ? Q.pic() : ''; } catch (e) { pic = ''; }
    return `<div class="vz-qis">${pic ? `<figure class="pic">${pic}</figure>${Q.cap ? `<p class="src">${Q.ev ? '' : 'Illustrative. '}${esc(Q.cap)}</p>` : ''}` : ''}
      ${Q.an ? `<div class="idea"><b>Think of it as</b>${md(Q.an)}</div>` : ''}${Q.take ? `<p><b>Takeaway.</b> ${md(Q.take)}</p>` : ''}
      ${Q.payer ? `<p class="small"><b>Who pays.</b> ${md(Q.payer)}</p>` : ''}
      ${(Q.why || []).length ? `<h4>Why it works</h4><div class="vz-grid">${Q.why.map(c => `<div class="vz-cuec"><span class="vz-mp" aria-hidden="true">${QQ.icon ? QQ.icon(c[0]) : ''}</span><b>${esc(c[1])}</b><p class="small">${md(c[2])}</p></div>`).join('')}</div>` : ''}
      ${Q.fx !== false && QQ.KEY && QQ.KEY[id] ? `<h4>${esc(Q.fxl || 'The key formula')}</h4><div class="vz-fx"><figure><img src="${String(QQ.KEY[id]).startsWith('data:') ? QQ.KEY[id] : 'fx/k_' + id + '.svg'}" alt="${esc(Q.fxa || 'Key formula')}" loading="lazy"></figure></div>` : ''}
      ${(Q.sym || []).length ? `<div class="tblwrap"><table class="t"><tbody>${Q.sym.map(x => `<tr><td>${x[0]}</td><td>${md(x[1])}</td></tr>`).join('')}</tbody></table></div>` : ''}</div>`;
  }
  let lastFocus = null;
  function openMod(id, focus) {
    const s = SEC[id]; if (!s) return; const i = D.sections.indexOf(s), prev = D.sections[i - 1], next = D.sections[i + 1];
    const fx = window.DESK_X && window.DESK_X.fx && window.DESK_X.fx[id];
    const b = $('#dbody'); lastFocus = lastFocus || document.activeElement;
    b.innerHTML = `<p class="eyebrow">${esc(s.g)}${s.code ? ' · ' + esc(s.code) : ''}</p><h2 id="dtitle">${esc(s.t)}</h2><p class="sub">${md(s.sub)}</p>
      <div class="triad"><div>${visual(s)}</div><div>${s.idea ? `<div class="idea"><b>Plain idea</b>${md(s.idea)}</div>` : ''}${s.cue ? `<div class="cue"><b>Memory cue</b>${md(s.cue)}</div>` : ''}
      ${s.nums ? `<div class="nums">${s.nums.map(n => `<div><b>${esc(n[0])}</b><span>${esc(n[1])}</span>${n[2] ? `<span class="tiny"><a href="${esc(n[2].u)}" target="_blank" rel="noopener">${esc(n[2].n)}</a></span>` : ''}</div>`).join('')}</div>` : ''}</div></div>
      ${qisX(id, s)}
      ${s.pts ? `<h4>What a professional knows</h4><ul class="pts">${s.pts.map(x => `<li>${md(x)}</li>`).join('')}</ul>` : ''}
      ${s.table ? table(s.table) : ''}${s.flow2 ? flow(s.flow2) : ''}${s.xhtml ? s.xhtml() : ''}
      ${fx ? `<h4>Formula cards</h4><div class="vz-fx">${fx.map(f => `<figure><img src="${esc(f.img)}" alt="${esc(f.l)}" loading="lazy"><figcaption class="small"><b>${esc(f.l)}</b> ${esc(f.e || '')}</figcaption></figure>`).join('')}</div>` : ''}
      ${s.src ? src(s.src) : ''}${window.VZSTORY ? window.VZSTORY.modLinks(s) : ''}
      <div class="filmrow">${(s.films || []).filter(f => FILMS.some(x => x.id === f[0])).map(f => `<button class="btn sm" data-film="${esc(f[0])}" data-t="${esc(f[1])}">▶ ${esc(f[2])}</button>`).join('')}${s.primer ? `<span class="tag">Primer ${esc(s.primer)}</span>` : ''}</div>
      ${wl(s).map((w, k) => `<div class="widget" data-k="${k}"></div>`).join('')}
      ${window.AOL_ADDON ? '<div class="aoladd" id="aoladd"></div>' : ''}
      <div class="filmrow vz-pn"><span>${prev ? `<button class="btn" data-sec="${esc(prev.id)}">← ${esc(prev.t)}</button>` : ''}</span><span>${next ? `<button class="btn pri" data-sec="${esc(next.id)}">${esc(next.t)} →</button>` : ''}</span></div>`;
    wl(s).forEach((w, k) => { const host = b.querySelector(`.widget[data-k="${k}"]`); try { if (W()[w.type]) W()[w.type](host, w.p || {}); else host.textContent = 'This calculator is on the Full Depth Dashboard.'; } catch (e) { console.error(e); } });
    if (window.AOL_ADDON) { try { window.AOL_ADDON.mount(b.querySelector('#aoladd'), { id, title: s.t, code: s.code, byId: Object.fromEntries(D.sections.map(x => [x.id, { code: x.code, t: x.t }])), onGo: x => openMod(x) }); } catch (e) { console.error(e); } }
    const d = $('#drawer'); d.hidden = false; document.body.classList.add('vz-open'); d.scrollTop = 0; $('#dclose').focus({ preventScroll: true });
    if (focus) setTimeout(() => { const el = b.querySelector('#aoladd'); if (el) el.scrollIntoView({ block: 'start' }); }, 400);
  }
  function closeMod() { const d = $('#drawer'); if (d.hidden) return; d.hidden = true; document.body.classList.remove('vz-open'); $('#dbody').innerHTML = ''; if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); lastFocus = null; }
  $('#dclose').onclick = closeMod;
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMod(); });

  boot();
})();
