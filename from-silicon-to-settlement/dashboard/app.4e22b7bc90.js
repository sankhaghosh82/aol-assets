/* Application: tabs, routing and renderers. In-memory state only. */
(function () {
  'use strict';
  const S = window.STS, F = window.FIG, $ = S.$, $$ = S.$$, esc = S.esc, md = S.md;
  const st = { tab: 'start', mod: null, seen: new Set(), quiz: {}, review: [], rq: 0, grp: null, lab: null, dd: null, trade: null, tfil: 'all', film: 0, scene: 0, stage: 'all', gl: '', glL: '', co: null };
  const TABS = [['start', 'Start'], ['path', 'Learning path'], ['fnd', 'Foundations'], ['learn', 'Learn'], ['deep', 'Deep dives'], ['films', 'Films'], ['atlas', 'Photo atlas'], ['labs', 'Labs'], ['trades', 'Trades'], ['cases', 'Credit cases'], ['visit', 'Site visit'], ['chips', 'Chip atlas'], ['controls', 'Controls'], ['companies', 'Companies'], ['remember', 'Remember'], ['numbers', 'Numbers to know'], ['glossary', 'Glossary'], ['search', 'Search'], ['library', 'Primer, deck and podcast']];
  const byId = {}; const gById = {};
  const fig = (spec) => { if (!spec) return ''; const [n, p] = Array.isArray(spec) ? spec : [spec, {}]; try { return F[n] ? F[n](p || {}) : ''; } catch (e) { console.warn('fig', n, e); return ''; } };
  const photo = id => (S.PH || []).find(p => p.id === id);
  /* cache-buster: changes whenever a film part is rebuilt (duration or scene count) */
  const FREV = '20261218c'; // bump when a film file is replaced without a change in length or scene count
  const fcb = (f, u) => u + (u.includes('?') ? '&' : '?') + 'v=' + Math.round(f.dur || 0) + '-' + ((f.slides || []).length) + '-r' + FREV;
  const phImg = (p, cls) => p ? `<img src="${esc(p.th || p.src)}" data-full="${esc(p.src)}" alt="${esc(p.alt || p.t)}" loading="lazy" decoding="async" ${cls ? `class="${cls}"` : ''}>` : '';
  const chap = c => S.BOOK.chs.find(x => x.c === String(c));
  const pageRange = m => { const c = chap(m.ch); if (!c) return null; let p0 = c.p, p1 = c.p1; if (m.sec) { const ss = String(m.sec).split(','); const i0 = c.s.findIndex(s => s[0] === ss[0].trim()); if (i0 >= 0) { p0 = c.s[i0][2]; const last = ss[ss.length - 1].trim(); const il = c.s.findIndex(s => s[0] === last); const nx = c.s[(il >= 0 ? il : i0) + 1]; p1 = nx ? Math.max(p0, nx[2]) : c.p1; } } if (m.pg) [p0, p1] = m.pg; return { c, p0, p1 }; };
  const refLine = m => { const r = pageRange(m); if (!r) return ''; const sl = ((S.SLM || {}).m || {})[m.id] || m.sl || r.c.sl; return `<span class="tag">Primer Ch ${esc(r.c.c)}, pp. ${r.p0}–${r.p1}</span> ${S.slideBtn(sl, m.t)}${r.c.ep ? ` <a class="tag" href="#" data-go="tab:library" data-ep="${r.c.ep}">Podcast episode ${r.c.ep}</a>` : ''}`; };

  /* ---------- header ---------- */
  const H = S.HEAD || {};
  const header = () => {
    $('#eyebrow').textContent = H.eyebrow || 'Interactive dashboard';
    $('#title').textContent = H.title || 'From Silicon to Settlement';
    $('#lede').innerHTML = md(H.lede || '');
    $('#topq').innerHTML = H.q ? `<b>The question this answers</b>${md(H.q)}` : '';
    $('#kpis').innerHTML = (H.kpis || []).map(k => `<div class="kpi"><b>${esc(k[0])}</b><span>${md(k[1])}</span><span class="src">${S.src(k[2])}</span></div>`).join('');
    $('#asof').innerHTML = md(H.asof || '');
    $('#tabs').innerHTML = TABS.map(([k, l]) => `<button role="tab" id="tab-${k}" aria-controls="p-${k}" aria-selected="false" data-tab="${k}">${esc(l)}</button>`).join('');
  };


  /* ---------- routing ---------- */
  const rendered = {};
  const show = (tab, push = true) => {
    if (!TABS.find(x => x[0] === tab)) tab = 'start';
    st.tab = tab;
    TABS.forEach(([k]) => { const p = $('#p-' + k); if (p) p.hidden = k !== tab; const b = $('#tab-' + k); if (b) b.setAttribute('aria-selected', k === tab); });
    if (!rendered[tab]) { try { R[tab](); } catch (e) { console.error(e); $('#p-' + tab).innerHTML = '<div class="card"><p>This section could not be drawn.</p></div>'; } rendered[tab] = 1; }
    const b = $('#tab-' + tab); if (b && b.scrollIntoView) { try { b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {} }
    if (push) setHash(tab);
    S.tex($('#p-' + tab));
  };
  const setHash = h => { try { history.replaceState(null, '', '#' + h); } catch (e) {} };
  const go = (k, extra) => {
    const [kind, id, x] = k.split(':');
    if (kind === 'tab') { show(id); if (id === 'library' && extra) { const el = $('#ep-' + extra); if (el) el.scrollIntoView({ block: 'center' }); } }
    else if (kind === 'm') openMod(id);
    else if (kind === 'g') { show('learn'); const g = gById[id]; if (g) openMod(S.M.find(m => m.g === id).id); }
    else if (kind === 'gi') { if (st.tab !== 'learn') show('learn', false); if (gById[id]) { renderGroupIntro(id); setHash('g/' + id); top($('#p-learn')); } }
    else if (kind === 'd') openDD(id);
    else if (kind === 'l') openLab(id);
    else if (kind === 't') openTrade(id);
    else if (kind === 'x') openCase(id);
    else if (kind === 'v') openTour(id);
    else if (kind === 'ch') openChip(id);
    else if (kind === 'sv') { show('visit'); const el = $('#sv-' + id); if (el) el.scrollIntoView({ block: 'start' }); }
    else if (kind === 'f') openFilm(id, x);
    else if (kind === 'p') { show('atlas'); lightbox(id); }
    else if (kind === 'c') { show('companies'); openCo(id); }
    else if (kind === 'fc') { show('fnd'); if (S.fndOpen) S.fndOpen(id); }
    else if (kind === 'gl') { show('glossary'); st.gl = id; R.glossary(); }
  };
  const top = el => { try { (el || $('#main')).scrollIntoView({ block: 'start' }); } catch (e) {} };

  /* ================= START ================= */
  const R = {};
  const ddFor = m => { const out = []; const a = m.dd && S.DEEP.find(x => x.id === m.dd); if (a) out.push(a); S.DEEP.forEach(d => { if (out.length < 2 && !out.includes(d) && (d.mods || []).includes(m.id)) out.push(d); }); return out; };
  /* ---------- learning path: ten sessions of about two hours ---------- */
  const PATH = [
    ['A,B', 'Why compute is an electricity business', 'Trace the stored-program idea to the tensor core, then learn the four electrical quantities every later session reuses: volts, amps, watts and heat.'],
    ['QZ,C,D', 'Quantum physics, semiconductors and the transistor', 'Start from zero with the quantum ideas of 1900 to 1932 (Chapter 1A), then see why silicon conducts only when told to, and how a transistor turns that into a switch whose size and leakage set chip economics.'],
    ['E,F', 'How a chip is made', 'Follow a wafer through lithography, deposition and etch, and learn why a leading-edge fab costs more than most infrastructure projects.'],
    ['G,H,I', 'Packaging, memory and processors', 'Understand advanced packaging, high-bandwidth memory and why the GPU beat the CPU for AI, which is where today\u2019s supply bottlenecks sit.'],
    ['J,K', 'AI models and accelerators', 'Learn what training and inference actually demand of hardware, and how that demand shapes the shelf life of a GPU.'],
    ['L,M,N', 'Servers, racks and networks', 'Build the system from the board up: servers, rack-scale machines and the networks that make thousands of GPUs act as one.'],
    ['O,P', 'Power from grid to chip', 'Walk the power chain from substation to voltage regulator, including backup generation and batteries, the part lenders most often under-price.'],
    ['Q,R', 'Cooling and the physics of heat', 'Learn why air runs out near 40 kW a rack, how direct liquid cooling and immersion work, and what water and PUE (power usage effectiveness) tell a lender.'],
    ['S,T', 'Data-centre buildings and markets', 'Connect site, build and operation to contracts, pricing and the Asian markets where the deals are being written.'],
    ['U,V', 'Financing, controls and rules', 'Put it together: GPU-backed loans, residual values, export controls and the covenants that protect a lender when the technology moves.']
  ];
  const pathRecall = (gs, seed) => { const pool = []; (S.REM.bank || []).filter(b => gs.includes(b.g)).forEach(b => b.items.forEach(x => pool.push(x))); const out = []; let s = seed * 7919 + 13; const used = new Set(); while (out.length < Math.min(8, pool.length)) { s = (s * 1103515245 + 12345) % 2147483648; const i = s % pool.length; if (!used.has(i)) { used.add(i); out.push(pool[i]); } } return out; };
  const drawPathRecall = (i) => { const p = PATH[i]; const gs = p[0].split(','); st.pq = st.pq || {}; st.pq[i] = (st.pq[i] || 0); const TL = { number: 'Number', mechanism: 'Mechanism', 'explain-back': 'Explain back' }; const el = $('#pr-' + i); if (!el) return; el.innerHTML = pathRecall(gs, i * 31 + st.pq[i]).map(x => `<details class="rb"><summary><span class="tag">${esc(TL[x[0]] || x[0])}</span> ${md(x[1])}</summary><div><p><b>${md(x[2])}</b></p>${x[3] ? S.paras(x[3]) : ''}</div></details>`).join(''); S.tex(el); };
  R.fnd = () => S.renderFnd($('#p-fnd'));
  R.path = () => {
    st.pdone = st.pdone || new Set();
    const ses = PATH.map((p, i) => {
      const gs = p[0].split(','); const mods = S.M.filter(m => gs.includes(m.g)); const ids = new Set(mods.map(m => m.id));
      const dds = (S.DEEP || []).filter(d => (d.mods || []).some(x => ids.has(x)) || gs.includes(d.g)).slice(0, 3);
      const labs = (S.LABS || []).filter(l => (l.mods || []).some(x => ids.has(x))).slice(0, 3);
      const films = (window.DESK_FILMS || []).filter(f => (f.mods || []).some(x => ids.has(x)));
      const ccs = CC().filter(c => (c.mods || []).some(x => ids.has(x))).slice(0, 2); const tps = Object.keys(S.HOT || {}).filter(k => photo(k) && S.HOT[k].hs.some(h => ids.has(h[5]))).slice(0, 2); const chs = ((S.CHIPS || {}).chips || []).filter(c => (c.mods || []).some(x => ids.has(x)));
      const mins = mods.length * 4 + dds.length * 10 + labs.length * 6 + 15;
      return `<article class="card ses" id="ses-${i}"><div class="sesh"><span class="sesn">${i + 1}</span><div><h3>Session ${i + 1}: ${esc(p[1])}</h3><p class="small">${md(p[2])}</p></div><span class="tag">About ${Math.round(mins / 10) * 10} min</span></div>
      <div class="sesg"><div><h4>Modules, in order (${mods.length})</h4><ol class="sesm">${mods.map(m => `<li><button class="lnk" data-go="m:${esc(m.id)}">${esc(m.t)}</button> <span class="small">${esc(gById[m.g] ? gById[m.g].t : '')}</span></li>`).join('')}</ol></div>
      <div><h4>Then go deeper</h4><ul class="sesx">${dds.map(d => `<li><span class="tag">Deep dive</span> <button class="lnk" data-go="d:${esc(d.id)}">${esc(d.t)}</button></li>`).join('')}${labs.map(l => `<li><span class="tag">Lab</span> <button class="lnk" data-go="l:${esc(l.id)}">${esc(l.t)}</button></li>`).join('')}${ccs.map(c => `<li><span class="tag">Credit case</span> <button class="lnk" data-go="x:${esc(c.id)}">${esc(c.title)}</button></li>`).join('')}${tps.map(k => `<li><span class="tag">Photo tour</span> <button class="lnk" data-go="v:${esc(k)}">${esc(S.HOT[k].t)}</button></li>`).join('')}${chs.length ? `<li><span class="tag">Chip atlas</span> <button class="lnk" data-go="tab:chips">${chs.length} chips covered in this session</button></li>` : ''}${films.map(f => `<li><span class="tag">Film</span> <button class="lnk" data-go="f:${esc(f.id)}">${esc(f.name)}</button></li>`).join('')}</ul>
      <h4>Recall check</h4><p class="small">Answer each aloud before opening it. If you miss more than two, reread the modules you missed and try a fresh set.</p><div id="pr-${i}"></div><p><button class="btn" data-pq="${i}">Fresh questions</button> <button class="btn ${st.pdone.has(i) ? 'on' : ''}" data-pd="${i}">${st.pdone.has(i) ? 'Session done' : 'Mark session done'}</button></p></div></div></article>`;
    }).join('');
    $('#p-path').innerHTML = `<div class="card"><h2>Learning path</h2><p class="small">Ten sessions of about two hours take you from the physics of a transistor to the covenants on a GPU loan. Each session ends with a recall check drawn from the memory bank; progress is kept only while this page is open.</p><div class="pbar"><span id="pbar" style="width:${st.pdone.size * 10}%"></span></div><p class="small" id="ptxt">${st.pdone.size} of 10 sessions done</p><nav class="pnav">${PATH.map((p, i) => `<a href="#ses-${i}" data-sj="${i}">${i + 1}. ${esc(p[1])}</a>`).join('')}</nav></div>${ses}`;
    PATH.forEach((p, i) => drawPathRecall(i));
  };
  R.start = () => {
    const A = S.START || {};
    const lay = A.stack || [];
    const W = 760, rh = 30;
    const svgStack = `<div class="stk" role="list" aria-label="The stack from physics to settlement">${lay.map((l, i) => { const c = l[3] || (i < 6 ? '#12305A' : i < 11 ? '#0F4C5C' : i < 14 ? '#1E4276' : '#D4A129'); const gold = c === '#D4A129'; return `<button class="lay${gold ? ' g' : ''}" role="listitem" data-go="${esc(l[2])}" style="--w:${(62 + 38 * i / Math.max(1, lay.length - 1)).toFixed(1)}%;background:${c}"><b>${esc(l[0])}</b><span>${esc(l[1])}</span></button>`; }).join('')}</div>`;
    const mind = mindMap(A.mind || []);
    $('#p-start').innerHTML = `
      <div class="card"><h2>The whole stack on one page</h2><p class="small">${md(A.stackSub || 'Click any layer to open its first module. Read top to bottom: physics at the top, settlement at the bottom.')}</p><div class="stackmap">${svgStack}</div></div>
      <div class="card"><h2>How to use this dashboard</h2><div class="howg"><div class="rcard" data-go="tab:path" tabindex="0" role="link"><span class="ic">${S.ic('book')}</span><div><b>Follow the learning path</b><span>Ten two-hour sessions, in order, each ending with a recall check.</span></div></div><div class="rcard" data-go="tab:cases" tabindex="0" role="link"><span class="ic">${S.ic('book')}</span><div><b>Sit a credit committee</b><span>Sixteen cases: term sheet, sourced facts, questions with working, pre-filled calculators and a model verdict.</span></div></div>${(A.how || []).map(h => `<div class="rcard" data-go="${esc(h[2])}" tabindex="0" role="link"><span class="ic">${S.ic(h[3] || 'book')}</span><div><b>${esc(h[0])}</b><span>${md(h[1])}</span></div></div>`).join('')}</div></div>
      <div class="card"><h2>The journey in eighteen steps</h2><p class="small">${md(A.journeySub || '')}</p><div class="journey">${(A.journey || []).map((j, i) => `<button class="jstep" data-go="${esc(j[2])}"><i>${i + 1}</i><b>${esc(j[0])}</b><span>${esc(j[1])}</span></button>`).join('')}</div></div>
      <div class="card"><h2>What changed in 2026</h2><p class="small">${md(A.changesSub || '')}</p><div class="changes">${(A.changes || []).map(c => `<div class="chg"><span class="d">${esc(c[0])}</span><h4>${esc(c[1])}</h4><p>${md(c[2])}</p><p class="src">${S.src(c[3])}${c[4] ? ` · <a href="#" data-go="${esc(c[4])}">open</a>` : ''}</p></div>`).join('')}</div></div>
      <div class="card"><h2>Mind map</h2><p class="small">${md(A.mindSub || 'Every node opens its module group. The four colours are the four worlds: physics and chips, systems, buildings and power, money and rules.')}</p><div class="mind">${mind}</div></div>
      <div class="card"><h2>Suggested routes</h2><p class="small">Three ways through, depending on how much time you have.</p><div class="route">${(A.routes || []).map(r => `<div class="rcard" tabindex="0" role="link" data-go="${esc(r[2])}"><span class="ic">${S.ic(r[3] || 'target')}</span><div><b>${esc(r[0])}</b><span>${md(r[1])}</span></div></div>`).join('')}</div></div>`;
  };
  const mindMap = (nodes) => {
    if (!nodes.length) return '';
    const W = [['Physics and chips', '#12305A'], ['Systems', '#0F4C5C'], ['Buildings and power', '#A23B2A'], ['Money and rules', '#8A6512']];
    return `<div class="mm"><div class="mmc">From silicon to settlement</div><div class="mmw">${W.map((w, wi) => `<div class="mmcol" style="--c:${w[1]}"><h4>${esc(w[0])}</h4>${nodes.filter(n => n.w === wi).map(n => `<div class="mmh"><button class="mmn" data-go="${esc(n.go)}">${esc(n.t)}</button><div class="mml">${(n.k || []).map(k => `<button data-go="${esc(k[1])}">${esc(k[0])}</button>`).join('')}</div></div>`).join('')}</div>`).join('')}</div></div>`;
  };

  /* ================= LEARN ================= */
  R.learn = () => {
    $('#p-learn').innerHTML = `<div class="learn"><aside class="side" aria-label="Modules"><label class="sel"><span class="small">Jump to a module</span><select id="modsel">${S.G.map(g => `<optgroup label="${esc(g.n + '. ' + g.t)}">${S.M.filter(m => m.g === g.id).map(m => `<option value="${m.id}">${esc(m.t)}</option>`).join('')}</optgroup>`).join('')}</select></label><div class="list">${S.G.map(g => `<div class="grp"><button class="gh" data-grp="${g.id}" aria-expanded="false"><b>${esc(g.n)}</b> ${esc(g.t)} <span class="dn">${S.M.filter(m => m.g === g.id).length}</span></button><div class="glist" id="gl-${g.id}" hidden>${S.M.filter(m => m.g === g.id).map(m => `<button class="m" data-m="${m.id}"><span class="c">${st.seen.has(m.id) ? '✓' : ''}</span>${esc(m.t)}</button>`).join('')}</div></div>`).join('')}</div></aside><article class="mod" id="modv"></article></div>`;
    $('#modsel').addEventListener('change', e => openMod(e.target.value));
    if (!st.mod) renderGroupIntro(S.G[0].id); else renderMod(st.mod);
  };
  const renderGroupIntro = gid => {
    const g = gById[gid]; const ms = S.M.filter(m => m.g === gid);
    expandGrp(gid);
    $('#modv').innerHTML = `<p class="eyebrow">Group ${esc(g.n)} of ${S.G.length}</p><h2>${esc(g.t)}</h2><p class="lede">${md(g.sub || '')}</p>${g.fig ? `<figure class="fig">${fig(g.fig)}</figure>` : ''}<div class="msec"><h3>In this group</h3><div class="labgrid">${ms.map((m, i) => `<button class="lcard" data-go="m:${m.id}"><b>${i + 1}. ${esc(m.t)}</b><span>${md(m.sub || '')}</span></button>`).join('')}</div></div>${g.parts ? `<p class="small">Covers primer ${esc(g.parts)}</p>` : ''}${g.panel && S[g.panel] ? S[g.panel](g) : ''}`;
    if (g.panel && S.FNDX) S.FNDX.bind($('#modv'));
    S.tex($('#modv'));
  };
  const expandGrp = gid => { $$('.side .gh').forEach(b => { const on = b.dataset.grp === gid; b.setAttribute('aria-expanded', on); const l = $('#gl-' + b.dataset.grp); if (l) l.hidden = !on; }); };
  const openMod = id => { if (!byId[id]) return; st.mod = id; if (st.tab !== 'learn') show('learn', false); renderMod(id); setHash('m/' + id); top($('#p-learn')); };
  const SECS = [['pic', 'Picture'], ['idea', 'Plain idea'], ['maths', 'Physics and maths'], ['worked', 'Worked numbers'], ['nums', 'Key numbers'], ['fin', "Financier's lens"], ['mem', 'Memory cue'], ['lab', 'Try it'], ['quiz', 'Check yourself']];
  const renderMod = id => {
    const m = byId[id]; if (!m) return; st.seen.add(id); const g = gById[m.g]; expandGrp(m.g);
    $$('.side button.m').forEach(b => { b.setAttribute('aria-current', b.dataset.m === id); if (st.seen.has(b.dataset.m)) b.querySelector('.c').textContent = '✓'; });
    const sel = $('#modsel'); if (sel) sel.value = id;
    const ms = S.M.filter(x => x.g === m.g), i = ms.indexOf(m), all = S.M.indexOf(m);
    const prev = S.M[all - 1], next = S.M[all + 1];
    const ph = m.ph ? photo(m.ph) : null;
    const has = { pic: 1, idea: 1, maths: m.d && m.d.length, worked: m.w && m.w.length, nums: m.n && m.n.length, fin: m.fin, mem: m.cue, lab: m.lab, quiz: (m.q && m.q.length) || (m.qa && m.qa.length) };
    let h = `<p class="eyebrow"><a href="#" data-go="g:${g.id}">${esc(g.n)}. ${esc(g.t)}</a> · module ${i + 1} of ${ms.length}</p><div class="mhead"><h2>${esc(m.t)}</h2><p class="sub">${md(m.sub || '')}</p><p class="mlinks">${refLine(m)}${(m.films || []).map(f => ` <a class="tag ev" href="#" data-go="f:${f[0]}:${f[1] || ''}">Watch in film: ${esc(f[2] || 'scene')}</a>`).join('')}${ddFor(m).map(d => ` <a class="tag" href="#" data-go="d:${d.id}" title="${esc(d.t)}">Deep dive: ${esc(d.t.length > 38 ? d.t.slice(0, 36) + '…' : d.t)}</a>`).join('')}${tourFor(m.id).map(pid => ` <a class="tag" href="#" data-go="v:${pid}">Photo tour: ${esc(S.HOT[pid].t)}</a>`).join('')}${((S.CHIPS || {}).chips || []).filter(c => (c.mods || []).includes(m.id)).slice(0, 4).map(c => ` <a class="tag" href="#" data-go="ch:${c.id}">Chip atlas: ${esc(c.name)}</a>`).join('')}</p></div>`;
    h += `<nav class="mstrip" aria-label="Module sections">${SECS.filter(s => has[s[0]]).map(s => `<button data-jump="ms-${s[0]}">${s[1]}</button>`).join('')}</nav>`;
    const PB = S.plainBox ? S.plainBox(m) : ''; h += PB;
    // 1 picture
    const AN = (F.ANIM || {})[m.id];
    h += `<section class="msec" id="ms-pic"><h3><span class="n">1</span>The picture</h3>${AN ? `<figure class="fig anim">${fig(AN)}<figcaption>Animated. ${AN[0] === 'powerflow' ? (AN[1].mode === 'dc' ? 'Power flowing from the grid to the GPU with 800 V DC distribution: fewer conversions, fewer losses.' : 'Power flowing from the grid to the GPU: at every conversion some energy turns into heat, and the current rises as the voltage falls.') : AN[0] === 'coolflow' ? 'Two water loops meet at the coolant distribution unit: the rack loop picks heat off the cold plates; the facility loop carries it outdoors.' : AN[0] === 'heatpath' ? 'Heat crossing each layer from the transistor to the coolant. Each layer adds a temperature step equal to power times its thermal resistance.' : 'Cold air rises from the floor into the cold aisle, through the servers, and out as hot exhaust to the cooling units.'} Losses and temperatures are Illustrative.</figcaption></figure>` : ''}<div class="picrow${ph && m.fig ? '' : ' one'}">${m.fig ? `<figure class="fig">${fig(m.fig)}${m.cap ? `<figcaption>${md(m.cap)}</figcaption>` : ''}</figure>` : ''}${ph ? `<figure class="fig ph1">${phImg(ph)}<figcaption>${md(ph.t)}. <span class="src">${md(ph.cr)}</span></figcaption></figure>` : ''}</div>${m.see ? `<div class="notice"><b>What to notice</b><ul>${m.see.map(x => `<li>${md(x)}</li>`).join('')}</ul></div>` : ''}</section>`;
    // 2 idea
    h += `<section class="msec" id="ms-idea"><h3><span class="n">2</span>The plain idea</h3><div class="idea">${S.paras(m.idea)}</div>${m.an && !PB ? `<p class="an"><b>Analogy.</b> ${md(m.an)}</p>` : ''}${m.pts ? `<ul class="pts">${m.pts.map(p => `<li>${md(p)}</li>`).join('')}</ul>` : ''}${m.tbl ? table(m.tbl) : ''}</section>`;
    let n = 3;
    if (has.maths) h += `<section class="msec" id="ms-maths"><h3><span class="n">${n++}</span>Physics and maths, step by step</h3>${stepper(m.d, id)}</section>`;
    if (has.worked) h += `<section class="msec" id="ms-worked"><h3><span class="n">${n++}</span>Worked numbers</h3><ol class="worked">${m.w.map(w => `<li><b>${md(w[0])}</b> ${md(w[1])}${w[2] ? ` <span class="r">${md(w[2])}</span>` : ''}</li>`).join('')}</ol>${m.wn ? `<p class="small">${md(m.wn)}</p>` : ''}</section>`;
    if (has.nums) h += `<section class="msec" id="ms-nums"><h3><span class="n">${n++}</span>Key numbers</h3><div class="nums">${m.n.map(x => `<div class="num"><b>${esc(x[0])}</b><span>${md(x[1])}</span><span class="s">${S.src(x[2])}</span></div>`).join('')}</div></section>`;
    if (has.fin) h += `<section class="msec fin" id="ms-fin"><h3><span class="n">${n++}</span>Financier's lens</h3>${Array.isArray(m.fin) ? `<ul>${m.fin.map(x => `<li>${md(x)}</li>`).join('')}</ul>` : S.paras(m.fin)}</section>`;
    if (has.mem) h += `<section class="msec" id="ms-mem"><h3><span class="n">${n++}</span>Memory cue</h3><div class="mem"><div class="pic">${S.ic(m.cue[0])}</div><div><p class="k">${md(m.cue[1])}</p><p class="cue">${md(m.cue[2])}</p><button class="btn sm" data-addrev="${id}">Add to review queue</button></div></div></section>`;
    if (has.lab) { const L = S.LABS.find(l => l.id === m.lab); if (L) h += `<section class="msec" id="ms-lab"><h3><span class="n">${n++}</span>Try it${m.labRel ? ' (related lab)' : ''}: ${esc(L.t)}</h3>${S.tryBox ? S.tryBox('l', L.id) : ''}<div id="mlab"></div><p class="small"><a href="#" data-go="l:${L.id}">Open in the Labs tab</a></p></section>`; }
    if (has.quiz) h += `<section class="msec" id="ms-quiz"><h3><span class="n">${n++}</span>Check yourself</h3>${quiz(m.q || [], id)}${m.qa && m.qa.length ? `<p class="small">${m.q && m.q.length ? 'Then try these without options.' : 'Answer aloud before opening each card.'}</p><div class="fdeck">${m.qa.map((x, k) => `<details class="fcard"><summary><span class="tag">${k + 1}</span> ${md(x[0])}</summary><p>${md(x[1])}</p></details>`).join('')}</div>` : ''}</section>`;
    if (m.rel) h += `<p class="small">Related: ${m.rel.filter(r => byId[r]).map(r => `<a href="#" data-go="m:${r}">${esc(byId[r].t)}</a>`).join(' · ')}</p>`;
    h += `<nav class="pnav">${prev ? `<button class="btn" data-go="m:${prev.id}">← ${esc(prev.t)}</button>` : '<span></span>'}${next ? `<button class="btn pri" data-go="m:${next.id}">${esc(next.t)} →</button>` : ''}</nav>`;
    const v = $('#modv'); v.innerHTML = h;
    if (has.lab) { const L = S.LABS.find(l => l.id === m.lab); if (L) mountLab(L, $('#mlab')); }
    S.tex(v);
    if (S.jargonize) { const js = new Set(); v.querySelectorAll('.plainbox, #ms-idea .idea, #ms-idea .pts, #ms-fin').forEach(x => S.jargonize(x, 6, js)); }
  };
  const table = tb => `<div class="tw"><table><thead><tr>${tb[0].map(c => `<th>${md(c)}</th>`).join('')}</tr></thead><tbody>${tb.slice(1).map(r => `<tr>${r.map(c => `<td>${md(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  S.table = table;
  const stepper = (d, id) => `<div class="stepper" data-sid="${id}" data-i="0"><div class="sh"><div class="dots">${d.map((x, i) => `<button data-step="${i}" class="${i === 0 ? 'on' : ''}" aria-label="Step ${i + 1}">${i + 1}</button>`).join('')}</div><div class="row"><button class="btn sm" data-sp="-1">Back</button><button class="btn sm pri" data-sp="1">Next step</button><button class="btn sm" data-sall="1">Show all</button></div></div>${d.map((x, i) => `<div class="sb" ${i ? 'hidden' : ''}><p class="st">Step ${i + 1}. ${md(x[0])}</p>${x[1] ? `<div class="tex dsp" data-tex="${esc(x[1])}">${esc(x[1])}</div>` : ''}<p class="ex">${md(x[2] || '')}</p></div>`).join('')}</div>`;
  const stepTo = (el, i) => { const sbs = $$('.sb', el); i = Math.max(0, Math.min(sbs.length - 1, i)); el.dataset.i = i; el.classList.remove('all'); sbs.forEach((b, k) => b.hidden = k !== i); $$('.dots button', el).forEach((b, k) => { b.className = k === i ? 'on' : k < i ? 'past' : ''; }); S.tex(el); };
  const quiz = (qs, id) => qs.map((q, i) => `<div class="quiz" data-q="${id}-${i}"><p class="q"><b>Q${i + 1}.</b> ${md(q[0])}</p><div class="opts">${q[1].map((o, k) => `<button data-ans="${k}" data-ok="${q[2]}">${md(o)}</button>`).join('')}</div><p class="why" hidden>${md(q[3] || '')}</p></div>`).join('');
  S.quiz = quiz;

  /* ================= LABS ================= */
  const mountLab = (L, root) => {
    if (L.mount) { try { L.mount(root); } catch (e) { console.error(e); root.innerHTML = '<p class="small">This lab could not start.</p>'; } S.tex(root); return; }
    const v = {}; (L.ins || []).forEach(x => v[x[0]] = x[5]); (L.sel || []).forEach(x => v[x[0]] = x[3] != null ? x[3] : x[2][0][0]);
    const fmt = (x, val) => x[7] ? x[7](val) : (+val).toLocaleString('en-GB', { maximumFractionDigits: 4 });
    root.innerHTML = `<div class="lab"><div class="labg"><div class="ctl">${(L.ins || []).map(x => `<label><span class="lv">${esc(x[1])} <b id="${L.id}-${x[0]}-v">${fmt(x, x[5])}${x[6] ? ' ' + esc(x[6]) : ''}</b></span><input type="range" min="${x[2]}" max="${x[3]}" step="${x[4]}" value="${x[5]}" data-k="${x[0]}" aria-label="${esc(x[1])}"></label>`).join('')}${(L.sel || []).map(x => `<label><span class="lv">${esc(x[1])}</span><select data-k="${x[0]}">${x[2].map(o => `<option value="${esc(o[0])}" ${o[0] == v[x[0]] ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select></label>`).join('')}</div><div><div class="outs" id="${L.id}-o"></div><div class="chart" id="${L.id}-c"></div></div></div><div class="labnote" id="${L.id}-n"></div></div>`;
    const run = () => { let r; try { r = L.run(Object.assign({}, v)); } catch (e) { console.error(e); r = { outs: [['Error', e.message]] }; }
      $('#' + L.id + '-o', root).innerHTML = (r.outs || []).map(o => `<div class="out ${o[2] || ''}"><span>${md(o[0])}</span><b>${o[1]}</b></div>`).join('');
      $('#' + L.id + '-c', root).innerHTML = r.chart || '';
      $('#' + L.id + '-n', root).innerHTML = (r.note ? md(r.note) : '') + (r.html || ''); S.tex(root); };
    root.addEventListener('input', e => { const k = e.target.dataset.k; if (!k) return; const spec = (L.ins || []).find(x => x[0] === k); v[k] = spec ? +e.target.value : e.target.value; if (spec) { const lv = $('#' + L.id + '-' + k + '-v', root); if (lv) lv.textContent = fmt(spec, v[k]) + (spec[6] ? ' ' + spec[6] : ''); } run(); });
    root.__set = o => { Object.entries(o || {}).forEach(([k, x]) => { if (!(k in v)) return; const spec = (L.ins || []).find(y => y[0] === k); const el = root.querySelector(`[data-k="${k}"]`); if (spec) { const n = +x; v[k] = n; if (el) { if (n < +el.min) el.min = n; if (n > +el.max) el.max = n; el.value = n; } const lv = $('#' + L.id + '-' + k + '-v', root); if (lv) lv.textContent = fmt(spec, n) + (spec[6] ? ' ' + spec[6] : ''); } else { const s = typeof x === 'boolean' ? (x ? '1' : '0') : String(x); v[k] = s; if (el) el.value = s; } }); run(); };
    run();
  };
  R.labs = () => {
    const cats = [...new Set(S.LABS.map(l => l.g))];
    $('#p-labs').innerHTML = `<div class="card"><h2>Labs</h2><p class="small">${S.LABS.length} calculators. Move a slider and watch the physics or the money respond. Every lab says which inputs are illustrative.</p><div class="chips" id="labcats"><button class="chip on" data-lc="all">All</button>${cats.map(c => `<button class="chip" data-lc="${esc(c)}">${esc(c)}</button>`).join('')}</div><div class="labgrid" id="labgrid"></div></div><div id="labv"></div>`;
    drawLabGrid('all'); if (st.lab) openLab(st.lab);
  };
  const drawLabGrid = c => { $('#labgrid').innerHTML = S.LABS.filter(l => c === 'all' || l.g === c).map(l => `<button class="lcard" data-go="l:${l.id}"><b>${esc(l.t)}</b><span>${md(l.sub || '')}</span></button>`).join(''); $$('#labcats .chip').forEach(b => b.classList.toggle('on', b.dataset.lc === c)); };
  const openLab = id => { const L = S.LABS.find(l => l.id === id); if (!L) return; st.lab = id; if (st.tab !== 'labs') show('labs', false); const v = $('#labv'); v.innerHTML = `<div class="card" id="labcard"><p class="eyebrow">${esc(L.g)}</p><h2>${esc(L.t)}</h2><p class="lede">${md(L.sub || '')}</p>${L.how ? `<div class="idea">${S.paras(L.how)}</div>` : ''}${L.f ? `<div class="texb dsp" data-tex="${esc(L.f)}">${esc(L.f)}</div>` : ''}${S.tryBox ? S.tryBox('l', L.id) : ''}<div id="labmount"></div>${L.mods ? `<p class="small">Learn the idea: ${L.mods.filter(x => byId[x]).map(x => `<a href="#" data-go="m:${x}">${esc(byId[x].t)}</a>`).join(' · ')}</p>` : ''}</div>`; mountLab(L, $('#labmount')); S.tex(v); if (S.jargonize && /^f-/.test(L.id)) S.jargonize(v.querySelector('.idea'), 8); setHash('l/' + id); top(v); };

  /* ================= DEEP DIVES ================= */
  R.deep = () => {
    const cats = [...new Set(S.DEEP.map(d => d.g))];
    $('#p-deep').innerHTML = `<div class="card"><h2>Deep dives</h2><p class="small">${S.DEEP.length} dossiers. Each starts with the big picture, then works down to the physics, the numbers and the financing consequences.</p><div class="chips" id="ddcats"><button class="chip on" data-dc="all">All</button>${cats.map(c => `<button class="chip" data-dc="${esc(c)}">${esc(c)}</button>`).join('')}</div><div class="ddgrid" id="ddgrid"></div></div><div id="ddv"></div>`;
    drawDD('all'); if (st.dd) openDD(st.dd);
  };
  const drawDD = c => { $('#ddgrid').innerHTML = S.DEEP.filter(d => c === 'all' || d.g === c).map(d => { const p = d.ph && photo(d.ph); return `<button class="ddc" data-go="d:${d.id}"><span class="th">${p ? phImg(p) : S.ic(d.ic || 'book')}</span><span class="bd"><b>${esc(d.t)}</b><span>${md(d.sub || '')}</span></span></button>`; }).join(''); $$('#ddcats .chip').forEach(b => b.classList.toggle('on', b.dataset.dc === c)); };
  const openDD = id => {
    const d = S.DEEP.find(x => x.id === id); if (!d) return; st.dd = id; if (st.tab !== 'deep') show('deep', false);
    let h = `<article class="card dd"><p class="eyebrow">Deep dive · ${esc(d.g)}</p><h2>${esc(d.t)}</h2><p class="lede">${md(d.sub || '')}</p>${d.ch ? `<p class="mlinks">${refLine({ ch: d.ch, sec: d.sec })}</p>` : ''}`;
    if (d.big) h += `<div class="idea big">${S.paras(d.big)}</div>`;
    h += `<nav class="toc">${(d.s || []).map((s, i) => `<button class="btn sm" data-jump="dd-${i}">${esc(s[0])}</button>`).join('')}</nav>`;
    (d.s || []).forEach((s, i) => { const [ttl, body, fg, ph, extra] = s; const p = ph && photo(ph); h += `<section class="dsec" id="dd-${i}"><h3>${esc(ttl)}</h3><div class="dbody${fg || p ? '' : ' full'}"><div>${S.paras(body)}${extra ? extraBlock(extra) : ''}</div>${fg || p ? `<div>${fg ? `<figure class="fig">${fig(fg)}</figure>` : ''}${p ? `<figure class="fig">${phImg(p)}<figcaption>${md(p.t)}. <span class="src">${md(p.cr)}</span></figcaption></figure>` : ''}</div>` : ''}</div></section>`; });
    if (d.n) h += `<section class="dsec"><h3>Key numbers</h3><div class="nums">${d.n.map(x => `<div class="num"><b>${esc(x[0])}</b><span>${md(x[1])}</span><span class="s">${S.src(x[2])}</span></div>`).join('')}</div></section>`;
    if (d.mem && d.mem[1]) h += `<section class="dsec"><h3>Memory aid</h3><div class="mem"><div class="pic">${S.ic(d.ic || 'brain')}</div><div><p class="small">${md(d.mem[0])}</p><p class="k">${md(d.mem[1])}</p><p class="cue">${md(d.mem[2])}</p></div></div></section>`;
    if (d.lessons && d.lessons.length) h += `<section class="dsec"><h3>${esc(d.lt || 'What a financier takes away')}</h3><ul class="lessons">${d.lessons.map(x => `<li>${md(x)}</li>`).join('')}</ul></section>`;
    if (d.q) h += `<section class="dsec"><h3>Check yourself</h3>${quiz(d.q, 'dd-' + id)}</section>`;
    if (d.rq && d.rq.length) h += `<section class="dsec"><h3>Recall</h3><p class="small">Answer aloud, then open the answer.</p>${d.rq.map(r => `<details class="rb"><summary>${md(r[0])}</summary><div>${S.paras(r[1])}</div></details>`).join('')}</section>`;
    if (d.src && d.src.length) h += `<section class="dsec"><h3>Sources</h3><ul class="small srcl">${d.src.map(r => `<li><a href="${esc(r[1])}" target="_blank" rel="noopener">${esc(r[0])}</a></li>`).join('')}</ul></section>`;
    const links = [...(d.mods || []).filter(x => byId[x]).map(x => `<a href="#" data-go="m:${x}">${esc(byId[x].t)}</a>`), ...(d.labs || []).map(x => { const L = S.LABS.find(l => l.id === x); return L ? `<a href="#" data-go="l:${x}">Lab: ${esc(L.t)}</a>` : ''; }), ...(d.films || []).map(f => `<a href="#" data-go="f:${f[0]}:${f[1] || ''}">Film: ${esc(f[2] || f[0])}</a>`)].filter(Boolean);
    if (links.length) h += `<p class="small">Go further: ${links.join(' · ')}</p>`;
    h += `</article>`;
    const v = $('#ddv'); v.innerHTML = h; S.tex(v); setHash('d/' + id); top(v);
  };
  const extraBlock = x => { if (typeof x === 'string') return md(x); if (x.tbl) return table(x.tbl); if (x.d) return stepper(x.d, 'x' + Math.random().toString(36).slice(2, 7)); if (x.pts) return `<ul class="pts">${x.pts.map(p => `<li>${md(p)}</li>`).join('')}</ul>`; if (x.tex) return `<div class="texb dsp" data-tex="${esc(x.tex)}">${esc(x.tex)}</div>`; return ''; };
  S.extraBlock = extraBlock;

  /* ================= FILMS ================= */
  let filmSayDone = false;
  document.addEventListener('error', e => { const im = e.target; if (im && im.tagName === 'IMG' && im.dataset.p2 && im.src !== im.dataset.p2) { const u = im.dataset.p2; im.removeAttribute('data-p2'); im.src = u; } }, true);
  const FILMS = () => { const F = window.DESK_FILMS || []; if (!filmSayDone && window.DESK_FILMSAY) { filmSayDone = true; F.forEach(f => { const a = window.DESK_FILMSAY[f.id] || []; (f.slides || []).forEach((s, k) => { if (s.say == null) s.say = a[k] || ''; }); }); } return F; };
  const fgroups = () => { const out = []; FILMS().forEach((f, i) => { const t = String(f.name || '').replace(/,?\s*part \d+ of \d+\s*$/i, ''); let g = out.find(x => x.t === t); if (!g) { const m = /^f0*(\d+)(a?)p/.exec(f.id || ''); g = { t, parts: [], n: m ? +m[1] + (m[2] ? 0.5 : 0) : out.length + 1, lab: m ? m[1] + (m[2] ? 'A' : '') : String(out.length + 1) }; out.push(g); } g.parts.push(i); }); return out.sort((a, b) => a.n - b.n); };
  /* Films overview: what each film teaches, with matching modules and deep dives */
  const FOV = [
    { s: ['Charge, voltage, current and Ohm\'s law: why every calculation costs energy and ends as heat.', 'Band gaps, doping and the p–n junction turn silicon into a switch; the MOSFET (metal-oxide-semiconductor field-effect transistor) is that switch.', 'Why Dennard scaling ended, so power and cooling now cap performance and drive data-centre cost.'], m: ['charge', 'ohm', 'bands', 'mosfet', 'dennard', 'dynpower', 'leakage'], d: ['band-gaps-and-doping', 'mosfet-and-end-of-dennard', 'backside-power-delivery'] },
    { s: ['From quartz sand to a 300 mm wafer, and the cleanroom it is processed in.', 'Lithography with deep and extreme ultraviolet light (DUV, EUV, High-NA), deposition, etch, implant and polishing, repeated over hundreds of steps.', 'Yield, defect density and wafer prices set the cost of each good die and the foundry\'s pricing power.'], m: ['sand', 'ingot', 'euv', 'etch', 'cmp', 'yield', 'fabecon'], d: ['wafer1000', 'euvscanner', 'finfet-gaa-cfet', 'yield-and-defect-density', 'foundry-economics-wafer-pricing'] },
    { s: ['Gates and adders build arithmetic; number formats from 32-bit to 4-bit floating point (FP32 to FP4) trade precision for throughput.', 'The multiply-accumulate is the heart of AI; CPUs, GPUs, tensor cores and custom chips organise it differently.', 'CUDA, the roofline and the NVL72 rack explain why NVIDIA\'s platform is hard to displace.'], m: ['gates', 'adders', 'numfmt', 'mac', 'tensorcore', 'cuda', 'roofline'], d: ['tensor-cores-and-number-formats', 'roofline-and-arithmetic-intensity', 'gb300rack'] },
    { s: ['Static and dynamic RAM (SRAM, DRAM) and high-bandwidth memory (HBM): why memory bandwidth, not arithmetic, often limits an AI chip.', 'TSMC\'s CoWoS (chip-on-wafer-on-substrate) and hybrid bonding join logic and HBM in one package; packaging capacity is a bottleneck.', 'NVLink inside the rack, InfiniBand or Ethernet between racks, and the optics that carry the traffic.'], m: ['dram', 'hbm', 'cowos', 'hybrid', 'nvlink', 'ibeth', 'optics'], d: ['hbmdeep', 'cowosdeep', 'reticle-and-chiplets', 'netdd', 'infiniband-vs-ethernet', 'cpo-and-silicon-photonics'] },
    { s: ['Neurons, backpropagation and attention: what a transformer actually computes.', 'Training compute (about 6 × parameters × tokens) versus inference: prefill, decode and the key–value (KV) cache.', 'Batching, utilisation, quantisation and mixture-of-experts set the cost of each token.'], m: ['neuron', 'attention', 'transformer', 'train6nd', 'prefill', 'kvcache', 'tokencost'], d: ['inferencedd', 'trainingdd', 'training-vs-inference-economics'] },
    { s: ['The physics of heat, from the heat equation to air, rear-door, direct-to-chip and immersion cooling.', 'Cooling towers, chillers, water use and power usage effectiveness (PUE): what a 135 kW rack demands of the building.', 'The power chain from grid to gate, 800 V direct current, batteries, gas turbines and on-site generation.'], m: ['thermal', 'dlc', 'immersion', 'pue', 'water', 'gridgate', 'btmgas'], d: ['heat-transfer-basics', 'coolingdd', 'pue-and-wue', 'chillers-and-free-cooling', 'gridgatedd', '800v-dc-and-solid-state-transformers', 'btmdd'] },
    { s: ['The chokepoints, from sand and Japanese materials to ASML\'s lithography scanners and TSMC\'s foundries.', 'US export controls from 2022 to the 19 November 2026 remote-access rule, and the total processing performance (TPP) arithmetic.', 'China\'s domestic response, the rules in Asian jurisdictions and a lender\'s compliance checklist.'], m: ['chokepoints', 'asml', 'taiwan', 'exportbasics', 'tpp', 'remoteaccess', 'chinaindig', 'asiarules'], d: ['tpp-and-performance-density', 'remoteaccessdd', 'chinastackdd', 'licence-decision-walkthroughs', 'asian-jurisdictions-for-ai-infrastructure'] },
    { s: ['The unit economics of a GPU-hour, neoclouds and the decision to buy or rent.', 'GPU-backed loans: borrowing bases, sizing on the debt service coverage ratio (DSCR), covenants, residual value and its insurance (RVI), and depreciation lives.', 'Vendor financing, special-purpose vehicles (SPVs) and joint ventures, asset-backed securities (ABS), ratings, slotting, recoveries and the landmark trades.'], m: ['neocloud', 'buyrent', 'sizing', 'dscr', 'rv', 'deplife', 'vendorfin', 'abs', 'ratings'], d: ['gpu-backed-loan-anatomy', 'delayed-draw-term-loans-borrowing-bases', 'rvdd', 'vendor-financing-circularity', 'data-centre-abs-cmbs', 'rating-agencies-bank-capital-slotting', 'recoveries-repossession-running-cluster'] },
    { s: ['Seven layers of the value chain, from lithography and chip-design software to foundries, memory and packaging.', 'Chip designers (NVIDIA, AMD, custom chips and China\'s champions) and the networking and optics suppliers.', 'Data-centre owners, neoclouds and AI labs: who earns what, how markets value them and what to watch.'], m: ['valuechain', 'compare', 'foundrylandscape', 'amd', 'customasic', 'neocloud', 'capexfcf'], d: ['valuing-the-value-chain', 'sell-side-versus-buy-side-view', 'memory-supercycle-economics', 'capex-versus-operating-cash-flow', 'neocloud-credit-coreweave-capital-stack'] }
  ];
  const FOV1A = { s: ['Why physics broke around 1900: the black-body glow, the photoelectric effect, the collapsing atom, line spectra and specific heats.', 'The double-slit experiment, de Broglie\'s matter waves, Heisenberg\'s uncertainty principle and Schrödinger\'s equation with Born\'s probabilities.', 'The core ideas, the interpretations and the Bohr–Einstein debates, and why a financier should care: band gaps, EUV photons, tunnelling and leakage.'], m: ['qz-blackbody', 'qz-photo', 'qz-bohr', 'qz-slit', 'qz-debroglie', 'qz-heisenberg', 'qz-schrodinger', 'qz-core'], d: ['quantum-from-zero', 'band-gaps-and-doping'] };
  const DEEPBY = () => { const o = {}; (S.DEEP || []).forEach(d => { o[d.id] = d; }); return o; };
  const fndFov = n => { const c = ((S.FND || {}).chs || []).find(x => x.film === n); if (!c) return { s: [], m: [], d: [] };
    return { s: (c.topics || []).slice(0, 4).map(t => String(t).replace(/\*\*/g, '').replace(/<[^>]+>/g, '')), m: (S.M || []).filter(m => m.g === c.id).slice(0, 6).map(m => m.id), d: (S.DEEP || []).filter(d => d.fch === c.id).map(d => d.id) }; };
  const filmsOverview = () => { const fl = FILMS(); const db = DEEPBY(); const gs = fgroups();
    return `<div class="card"><h2>Films overview</h2><p class="small">${gs.length} films. Films 1 to 9${gs.some(x => x.n === 1.5) ? ', with Film 1A on quantum physics from zero placed after Film 1,' : ''} run from the physics of a transistor to the valuation of the companies; Films 10 onwards teach the Foundations chapters from first principles. Each card says what the film teaches and where to go deeper.</p><div class="fov">${gs.map((g, gi) => { const o = (g.n === 1.5 ? FOV1A : Number.isInteger(g.n) && g.n <= FOV.length ? FOV[g.n - 1] : null) || fndFov(g.n); const qa = g.n === 1 ? gs.find(x => x.n === 1.5) : null; const f0 = fl[g.parts[0]]; const mins = Math.round(g.parts.reduce((a, x) => a + (+fl[x].dur || 0), 0) / 60);
      const ms = o.m.filter(x => byId[x]), ds = o.d.filter(x => db[x]);
      return `<article class="fovc">${f0.poster ? `<button class="fovp" data-film="${g.parts[0]}" aria-label="Watch ${esc(g.t)}, part 1"><img src="${esc(fcb(f0, f0.poster))}"${f0.poster2 ? ` data-p2="${esc(fcb(f0, f0.poster2))}"` : ''} alt="" loading="lazy" decoding="async"></button>` : ''}<p class="eyebrow">Film ${esc(g.lab || g.n)} · ${mins} min · ${g.parts.length} parts</p><h3>${esc(g.t)}</h3><ul class="fovs">${o.s.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${qa ? `<p class="fovq"><button class="lnk" data-film="${qa.parts[0]}">New to quantum ideas? Watch Film 1A first.</button></p>` : ''}${ms.length ? `<p class="fovk">Learn modules</p><div class="fovl">${ms.map(x => `<a href="#" data-go="m:${x}">${esc(byId[x].t)}</a>`).join('')}</div>` : ''}${ds.length ? `<p class="fovk">Deep dives</p><div class="fovl">${ds.map(x => `<a href="#" data-go="d:${x}">${esc(db[x].t)}</a>`).join('')}</div>` : ''}<button class="chip fovw" data-film="${g.parts[0]}">Watch part 1</button></article>`; }).join('')}</div></div>`; };
  R.films = () => {
    const fl = FILMS();
    if (!fl.length) { $('#p-films').innerHTML = '<div class="card"><h2>Films</h2><p>The films are being produced and will appear here.</p></div>'; return; }
    $('#p-films').innerHTML = filmsOverview() + `<div class="card"><h2>Films</h2><p class="small">${fgroups().length} narrated films in ${fl.length} parts, about ${Math.round(fl.reduce((a, f) => a + (+f.dur || 0), 0) / 3600)} hours in all, with visual explanations. Pick a part, jump to any scene, and read along with the transcript.</p><div class="fgrp">${fgroups().map((g, gi) => `<div class="fgr"><p class="fgt"><span class="eyebrow">Film ${esc(g.lab || String(gi + 1))} · ${Math.round(g.parts.reduce((a, x) => a + (+fl[x].dur || 0), 0) / 60)} min</span><b>${esc(g.t)}</b></p><div class="flist">${g.parts.map((x, k) => `<button class="chip" data-film="${x}" aria-label="${esc(fl[x].name)}">Part ${k + 1} · ${Math.round((+fl[x].dur || 0) / 60)} min</button>`).join('')}</div></div>`).join('')}</div></div><div class="card"><div class="films"><div class="player" id="player"></div><div><h3 id="ftitle"></h3><p class="small" id="fsub"></p><div class="scenes" id="scenes"></div></div></div><h3>Transcript</h3><div class="transcript" id="transcript"></div></div>`;
    loadFilm(st.film);
  };
  const fmtT = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const loadFilm = (i, sceneKey) => {
    const f = FILMS()[i]; if (!f) return; st.film = i;
    $$('.flist .chip').forEach(b => { const on = +b.dataset.film === i; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    $('#ftitle').textContent = f.name; $('#fsub').innerHTML = md(f.sub || '') + (f.dur ? ` · ${fmtT(f.dur)}` : '') + ((f.mods || []).length ? ` · Modules: ${f.mods.filter(x => byId[x]).map(x => `<a href="#" data-go="m:${x}">${esc(byId[x].t)}</a>`).join(', ')}` : '');
    { const h = $('#ffhint'); if (h) h.remove(); } $('#player').innerHTML = f.video ? `<video id="fvid" controls preload="metadata" playsinline webkit-playsinline ${f.poster ? `poster="${esc(fcb(f, f.poster))}"` : ''}><source src="${esc(fcb(f, f.video))}" type="video/mp4">${f.video2 ? `<source src="${esc(fcb(f, f.video2))}" type="video/mp4">` : ''}</video>` : `<div class="ph0">${f.poster ? `<img src="${esc(f.poster)}" alt="">` : S.ic('film')}<p>Video file pending</p></div>`;
    $('#scenes').innerHTML = (f.slides || []).map((s, k) => `<button data-scene="${k}"><span class="t">${fmtT(s.t)}</span>${esc(s.title)}</button>`).join('');
    $('#transcript').innerHTML = (f.slides || []).map((s, k) => `<p data-tp="${k}"><b>${fmtT(s.t)} ${esc(s.title)}.</b> ${md(s.say || '')}${s.mod && byId[s.mod] ? ` <a href="#" data-go="m:${s.mod}">Module</a>` : ''}</p>`).join('');
    const vid = $('#fvid');
    if (vid) filmFallback(f, vid);
    if (vid) vid.addEventListener('timeupdate', () => { const t = vid.currentTime; let k = 0; (f.slides || []).forEach((s, j) => { if (t >= s.t) k = j; }); markScene(k); });
    if (sceneKey) { const k = (f.slides || []).findIndex(s => s.k === sceneKey); if (k >= 0) seek(k); }
  };
  const filmFallback = (f, vid) => {
    let done = false;
    const fail = () => { if (done) return; done = true; const box = vid.closest('#player'); if (!box) return;
      const steps = []; (f.slides || []).forEach(x => { const n = x.step || x.title; if (n && !steps.some(y => y.n === n)) steps.push({ n, t: x.t }); });
      box.innerHTML = `<div class="ffb" role="status"><p><b>This film could not play here.</b> Some browsers and phones will not stream it inside the page. You can open it directly instead, or read the chapters and narration below.</p><p><a class="btn" href="${esc(fcb(f, f.video))}" target="_blank" rel="noopener">Open the film in a new tab</a>${f.video2 ? ` <a class="btn" href="${esc(fcb(f, f.video2))}" target="_blank" rel="noopener">Try the second copy</a>` : ''}</p>${steps.length ? `<p class="fovk">Chapters</p><ol class="ffch">${steps.map(x => `<li><span class="t">${fmtT(x.t)}</span> ${esc(x.n.replace(/^\d+\.\s*/, ''))}</li>`).join('')}</ol>` : ''}<details><summary>Read the narration</summary>${(f.slides || []).map(x => `<p><b>${fmtT(x.t)} ${esc(x.title)}.</b> ${md(x.say || '')}</p>`).join('')}</details></div>`; };
    const srcs = [...vid.querySelectorAll('source')];
    if (srcs.length) srcs[srcs.length - 1].addEventListener('error', fail);
    vid.addEventListener('error', fail);
    if (vid.error) fail();
    let tm = 0; const hint = () => { if (done || vid.readyState >= 1 || $('#ffhint')) return; const box = vid.closest('#player'); if (!box) return;
      box.insertAdjacentHTML('afterend', `<p class="ffhint" id="ffhint" role="status">Film not starting? <a href="${esc(fcb(f, f.video))}" target="_blank" rel="noopener">Open the film in a new tab</a>, or read the chapters and narration below.</p>`); };
    const arm = () => { clearTimeout(tm); tm = setTimeout(hint, 12000); };
    vid.addEventListener('play', arm); vid.addEventListener('loadstart', arm);
    vid.addEventListener('loadedmetadata', () => { clearTimeout(tm); const h = $('#ffhint'); if (h) h.remove(); });
  };
  const markScene = k => { if (st.scene === k && $('#scenes .on')) return; st.scene = k; $$('#scenes button').forEach((b, j) => b.classList.toggle('on', j === k)); $$('#transcript p').forEach((p, j) => p.classList.toggle('on', j === k)); };
  const seek = k => { const f = FILMS()[st.film]; const s = f.slides[k]; const vid = $('#fvid'); if (vid) { try { vid.currentTime = s.t; } catch (e) {} } markScene(k); };
  const openFilm = (id, key) => { show('films', false); const i = FILMS().findIndex(f => f.id === id); if (i >= 0) loadFilm(i, key); setHash('f/' + id); top($('#p-films')); };

  /* ================= PHOTO ATLAS ================= */
  R.atlas = () => {
    const P = S.PH || [], stg = S.STAGES || [];
    $('#p-atlas').innerHTML = `<div class="card"><h2>Photo atlas</h2><p class="small">${P.length} photographs arranged from sand to the grid. Each says what to notice and the physics behind it. Click a photograph to enlarge it, or take a guided tour with numbered points.</p><div class="chips stages"><button class="chip on" data-stage="all">All</button>${stg.map(s => `<button class="chip" data-stage="${s[0]}">${esc(s[1])} <span class="dn">${P.filter(p => p.st === s[0]).length}</span></button>`).join('')}</div></div><div id="tourv"></div><div class="card"><h2>Guided photo tours</h2><p class="small">${Object.keys(S.HOT || {}).length} photographs with ${Object.values(S.HOT || {}).reduce((a, h) => a + h.hs.length, 0)} numbered points. Each point says what you are looking at, gives a number with its source where one helps, and links to the module that explains it.</p><div class="tgrid2">${Object.entries(S.HOT || {}).filter(([k]) => photo(k)).map(([k, h]) => `<button class="tcard" data-go="v:${k}"><img src="${esc(photo(k).th || photo(k).src)}" alt="" loading="lazy"><span class="tn">${h.hs.length} points</span><b>${esc(h.t)}</b></button>`).join('')}</div></div><div id="atl"></div><div class="lb" id="lb" hidden role="dialog" aria-modal="true" aria-label="Photograph"><button class="x" data-lbx="1" aria-label="Close">Close</button><div class="li"><img id="lbimg" alt=""></div><div class="lt" id="lbt"></div></div>`;
    drawAtlas('all');
  };
  const drawAtlas = s => { const P = S.PH || [], stg = S.STAGES || []; st.stage = s; $$('.stages .chip').forEach(b => b.classList.toggle('on', b.dataset.stage === s));
    $('#atl').innerHTML = stg.filter(x => s === 'all' || x[0] === s).map(x => { const ps = P.filter(p => p.st === x[0]); if (!ps.length) return ''; return `<div class="card"><h3>${esc(x[1])}</h3><p class="small">${md(x[2] || '')}</p><div class="pgrid">${ps.map(p => `<figure class="ph"><button class="im" data-go="p:${p.id}" aria-label="Enlarge: ${esc(p.t)}">${phImg(p)}</button><figcaption class="bd"><b>${esc(p.t)}</b>${p.see ? `<span>${md(p.see)}</span>` : ''}<span class="cr">${md(p.cr)}</span></figcaption></figure>`).join('')}</div></div>`; }).join(''); };
  const lightbox = id => { const p = photo(id); if (!p) return; if (!$('#lb')) R.atlas(); const lb = $('#lb'); $('#lbimg').src = p.src; $('#lbimg').alt = p.alt || p.t; $('#lbt').innerHTML = `<h3>${esc(p.t)}</h3>${p.see ? `<p><b>What to notice.</b> ${md(p.see)}</p>` : ''}${p.phys ? `<p><b>The physics.</b> ${md(p.phys)}</p>` : ''}${(S.HOT || {})[p.id] ? `<p><a href="#" class="btn" data-go="v:${p.id}" data-lbx="1">Take the guided tour (${S.HOT[p.id].hs.length} points)</a></p>` : ''}${p.mod && byId[p.mod] ? `<p><a href="#" data-go="m:${p.mod}" data-lbx="1">Open the module</a></p>` : ''}<p class="src">${md(p.cr)}</p>`; lb.hidden = false; S.tex(lb); const x = $('.x', lb); if (x) x.focus(); };

  /* ================= TRADES ================= */
  R.trades = () => {
    const T = S.TRADES, types = S.TTYPES || [...new Set(T.map(t => t.type))].map(x => [x, x, '']);
    $('#p-trades').innerHTML = `<div class="card"><h2>Trades</h2><p class="small">${md(S.TRADES_SUB || '')} ${T.length} transactions. Filter by structure type, then open a dossier.</p><div class="chips tfil" id="tfil"><button class="chip on" data-tf="all">All</button>${types.map(t => `<button class="chip" data-tf="${esc(t[0])}">${esc(t[1])} <span class="dn">${T.filter(x => x.type === t[0]).length}</span></button>`).join('')}</div><div id="ttype"></div><div class="tgrid" id="tgrid"></div></div><div id="tv"></div>`;
    drawTrades('all'); if (st.trade) openTrade(st.trade);
  };
  const drawTrades = f => { st.tfil = f; const types = S.TTYPES || []; $$('#tfil .chip').forEach(b => b.classList.toggle('on', b.dataset.tf === f)); const ty = types.find(x => x[0] === f); $('#ttype').innerHTML = ty && ty[2] ? `<div class="idea"><p>${md(ty[2])}</p></div>${ty[3] ? `<figure class="fig">${fig(ty[3])}</figure>` : ''}` : '';
    $('#tgrid').innerHTML = S.TRADES.filter(t => f === 'all' || t.type === f).map(t => `<button class="tc" data-go="t:${t.id}"><span class="m">${esc(t.date || '')} · ${esc((types.find(x => x[0] === t.type) || [0, t.type])[1])}</span><b>${esc(t.name)}</b><span class="sz">${esc(t.size || '')}</span></button>`).join(''); };
  const openTrade = id => { const t = S.TRADES.find(x => x.id === id); if (!t) return; st.trade = id; if (st.tab !== 'trades') show('trades', false);
    const rows = [['Date', t.date], ['Parties', t.parties], ['Size', t.size], ['Structure', t.structure], ['Pricing and tenor', t.pricing], ['Collateral and offtake', t.collateral], ['Residual-value bearer', t.rv], ['Accounting', t.acct], ['Who earns what', t.earn], ['Risks', t.risks]].filter(r => r[1]);
    $('#tv').innerHTML = `<article class="card dd"><p class="eyebrow">Trade dossier · ${esc((S.TTYPES || []).find(x => x[0] === t.type)?.[1] || t.type)}</p><h2>${esc(t.name)}</h2>${t.sub ? `<p class="lede">${md(t.sub)}</p>` : ''}${(S.TCASE || {})[t.id] ? `<p class="mlinks"><span class="tag">Primer Ch 38A, Case ${S.TCASE[t.id][0]}, p. ${S.TCASE[t.id][2]}</span> ${S.slideBtn(((S.SLM || {}).t || {})[t.id], t.name)}</p>` : (((S.SLM || {}).t || {})[t.id] ? `<p class="mlinks">${S.slideBtn(S.SLM.t[t.id], t.name)}</p>` : '')}<div class="dbody"><div><div class="terms">${rows.map(r => `<div><span>${esc(r[0])}</span><b>${md(Array.isArray(r[1]) ? r[1].join('; ') : r[1])}</b></div>`).join('')}</div></div><div class="struct">${t.fig ? fig(t.fig) : tradeFig(t)}</div></div>${t.why ? `<div class="dsec"><h3>Why it matters</h3>${S.paras(t.why)}</div>` : ''}${t.lessons ? `<div class="dsec"><h3>Lessons</h3><ul class="lessons">${[].concat(t.lessons).map(x => `<li>${md(x)}</li>`).join('')}</ul></div>` : ''}<p class="src">Sources: ${S.src(t.src)}</p>${t.ch ? `<p class="small">${refLine({ ch: t.ch })}</p>` : ''}</article>`;
    S.tex($('#tv')); setHash('t/' + id); top($('#tv')); };
  /* generic structure diagram built from party roles */
  const shortT = (x, n) => { x = String(x || '').replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s+/g, ' ').trim(); x = x.split(/[;,]/)[0].trim(); return x.length > n ? x.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : x; };
  const tradeFig0 = t => { const st = (t.structure || '').toLowerCase(); const inv = /convertible/.test(st) ? 'Convertible investors' : /abs|cmbs|securitis/.test(st) ? 'Securitisation investors' : /bond|notes/.test(st) ? 'Bond investors' : /loan|facility|bridge|credit/.test(st) ? 'Banks and lenders' : /equity/.test(st) ? 'Equity investors' : /insurance/.test(st) ? 'Insurer' : 'Capital providers';
    const nodes = [{ id: 'i', x: 20, y: 10, w: 400, h: 56, t: inv, s: shortT(t.size, 56), c: '#12305A' }, { id: 'x', x: 20, y: 140, w: 400, h: 60, t: 'Borrower or issuer', s: shortT(t.parties, 56), c: '#FBF1D6', k: 1 }, { id: 'c', x: 10, y: 280, w: 205, h: 56, t: 'Collateral', s: shortT(t.collateral, 30), c: '#0F4C5C' }, { id: 'r', x: 225, y: 280, w: 205, h: 56, t: 'Residual-value risk', s: shortT(t.rv, 30), c: '#fff' }, { id: 'a', x: 20, y: 400, w: 400, h: 50, t: 'Accounting', s: shortT(t.acct, 56), c: '#fff' }];
    const edges = [['i', 'x', 'cash in', { anim: 1, off: [-60, 0], lx: -10 }], ['x', 'i', 'interest and principal', { c: '#D4A129', off: [60, 0], lx: 10 }], ['c', 'x', 'secures', { c: '#0F4C5C' }], ['x', 'r', 'tail risk', { d: 1 }], ['x', 'a', '', { d: 1 }]];
    return '<div class="sfig">' + F.flow({ w: 440, h: 460, nodes, edges, al: 'Transaction structure: who funds, what secures, who bears residual value' }) + '</div><p class="figcap">How to read it: money flows down from the funders to the borrower and comes back as interest and principal (gold). The collateral is what lenders can take if payments stop; the residual-value box shows who loses if the asset is worth less at the end. Details are in the term table.</p>'; };
  const tradeFig = t => { const P = (t.roles || []).slice(0, 6); if (!P.length) return tradeFig0(t); const nodes = [{ id: 'x', x: 270, y: 150, w: 180, h: 60, t: t.vehicle || 'Borrower / issuer', s: '', c: '#FBF1D6', k: 1 }]; const pos = [[20, 30], [520, 30], [20, 270], [520, 270], [270, 10], [270, 300]]; const edges = []; P.forEach((p, i) => { nodes.push({ id: 'p' + i, x: pos[i][0], y: pos[i][1], w: 180, h: 50, t: p[0], s: p[1] || '', c: i % 2 ? '#0F4C5C' : '#12305A' }); edges.push(p[3] ? ['x', 'p' + i, p[2] || '', { c: '#D4A129' }] : ['p' + i, 'x', p[2] || '', { anim: 1 }]); }); return F.flow({ w: 720, h: 370, nodes, edges, al: 'Transaction structure' }); };

  /* ================= CONTROLS ================= */
  R.controls = () => {
    const C = S.CTRL || {};
    $('#p-controls').innerHTML = `<div class="card"><h2>${esc(C.t || 'Export controls')}</h2><p class="lede">${md(C.sub || '')}</p>${C.fig ? `<figure class="fig">${fig(C.fig)}</figure>` : ''}</div>
      <div class="card"><h2>Does my financing need a licence?</h2><p class="small">${md(C.treeSub || 'Answer each question. The result is a screening view, not legal advice.')}</p><div class="tree" id="tree"></div></div>
      <div class="card"><h2>The 19 November 2026 rule, clause by clause</h2><div class="stack">${(C.clauses || []).map(c => `<details><summary><b>${esc(c[0])}</b> ${esc(c[1] || '')}</summary><div>${S.paras(c[2])}<p class="src">${S.src(c[3])}</p></div></details>`).join('')}</div></div>
      <div class="card"><h2>Timeline</h2><div class="timeline">${(C.timeline || []).map(x => `<div class="tl${x[4] ? ' k' : ''}"><span class="d">${esc(x[0])}</span><b>${esc(x[1])}</b><p>${md(x[2])}</p><p class="src">${S.src(x[3])}</p></div>`).join('')}</div></div>
      ${C.tppTbl ? `<div class="card"><h2>Counting TPP</h2>${S.paras(C.tppTxt || '')}${table(C.tppTbl)}<p class="small"><a href="#" data-go="l:tpp">Open the TPP and remote-access calculator</a></p></div>` : ''}
      <div class="card"><h2>Country panels</h2><p class="small">${md(C.ctrySub || '')}</p><div class="ctry grid3">${(C.ctry || []).map(c => `<div class="card"><h4>${esc(c.c)}</h4><p><span class="tag ${c.tag === 'licence' ? 'red' : c.tag === 'new' ? 'new' : ''}">${esc(c.st || '')}</span></p>${S.paras(c.b)}${c.fin ? `<p><b>For a lender.</b> ${md(c.fin)}</p>` : ''}<p class="src">${S.src(c.src)}</p></div>`).join('')}</div></div>
      ${(C.more || []).map(m => `<div class="card"><h2>${esc(m[0])}</h2>${S.paras(m[1])}${m[2] ? extraBlock(m[2]) : ''}${m[3] ? `<p class="src">${S.src(m[3])}</p>` : ''}</div>`).join('')}`;
    treeStep(C.tree ? C.tree.start : null, []);
  };
  const treeStep = (nid, path) => { const C = S.CTRL || {}, T = (C.tree || {}).n || {}; const el = $('#tree'); if (!el || !nid) return; const n = T[nid];
    const crumbs = path.map(p => `<span class="tag">${esc(p)}</span>`).join(' → ');
    if (n.r) { el.innerHTML = `<div class="path">${crumbs}</div><div class="res ${n.cls || 'chk'}"><b>${esc(n.r)}</b>${S.paras(n.b || '')}${n.src ? `<p class="src">${S.src(n.src)}</p>` : ''}</div><button class="btn" data-tree="${C.tree.start}" data-reset="1">Start again</button>`; S.tex(el); return; }
    el.innerHTML = `<div class="path">${crumbs}</div><p class="qn"><b>${esc(n.q)}</b></p>${n.h ? `<p class="small">${md(n.h)}</p>` : ''}<div class="row">${n.o.map(o => `<button class="btn" data-tree="${o[1]}" data-lbl="${esc(o[0])}">${esc(o[0])}</button>`).join('')}</div>`;
    el._path = path; };

  /* ================= COMPANIES ================= */
  R.companies = () => {
    const C = S.COS || {};
    $('#p-companies').innerHTML = `<div class="card"><h2>${esc(C.t || 'The ecosystem')}</h2><p class="lede">${md(C.sub || '')}</p>${C.fig ? `<figure class="fig">${fig(C.fig)}</figure>` : ''}${C.n ? `<div class="nums">${C.n.map(x => `<div class="num"><b>${esc(x[0])}</b><span>${md(x[1])}</span><span class="s">${S.src(x[2])}</span></div>`).join('')}</div>` : ''}</div><div class="layers">${(C.layers || []).map((l, li) => `<div class="layer card"><b>${esc(l.t)}</b><p class="small">${md(l.sub || '')}</p>${l.bm ? `<p><b>Business model.</b> ${md(l.bm)}</p>` : ''}<div class="cos">${l.cos.map((c, ci) => `<button class="co" data-co="${li}-${ci}">${esc(c.n)}</button>`).join('')}</div><div class="codet" id="cod-${li}"></div></div>`).join('')}</div>${(C.more || []).map(m => `<div class="card"><h2>${esc(m[0])}</h2>${S.paras(m[1])}${m[2] ? extraBlock(m[2]) : ''}${m[3] ? `<p class="src">${S.src(m[3])}</p>` : ''}</div>`).join('')}`;
    S.tex($('#p-companies'));
  };
  const openCo = key => { const C = S.COS || {}; let li, ci; if (/^\d+-\d+$/.test(key)) [li, ci] = key.split('-').map(Number); else { (C.layers || []).forEach((l, a) => l.cos.forEach((c, b) => { if (c.id === key || c.n === key) { li = a; ci = b; } })); } if (li == null) return; const c = C.layers[li].cos[ci]; $$('.co').forEach(b => b.classList.toggle('on', b.dataset.co === li + '-' + ci)); const el = $('#cod-' + li); el.innerHTML = `<div class="card"><h4>${esc(c.n)}${c.hq ? ` <span class="tag">${esc(c.hq)}</span>` : ''}</h4>${S.paras(c.d || '')}${c.k ? `<div class="nums">${c.k.map(x => `<div class="num"><b>${esc(x[0])}</b><span>${md(x[1])}</span><span class="s">${S.src(x[2])}</span></div>`).join('')}</div>` : ''}${c.fin ? `<p><b>Credit angle.</b> ${md(c.fin)}</p>` : ''}</div>`; S.tex(el); el.scrollIntoView({ block: 'nearest' }); };

  /* ================= REMEMBER ================= */
  R.remember = () => {
    const Rm = S.REM || {};
    const parts = S.G;
    $('#p-remember').innerHTML = `<div class="card"><h2>Remember</h2><p class="lede">Recall beats rereading. Flip a card, say the answer out loud, then check. Cards you add go into a review queue for this visit.</p><div class="row"><button class="btn pri" data-rv="start">Start review queue (<span id="rqn">${st.review.length}</span>)</button><button class="btn" data-rv="rand">Ten random cards</button></div><div class="review" id="review"></div></div>
      <div class="card"><h2>Flip cards by group</h2><div class="chips" id="fgc">${parts.map((g, i) => `<button class="chip${i === 0 ? ' on' : ''}" data-fg="${g.id}">${esc(g.n)}. ${esc(g.t)}</button>`).join('')}</div><div class="rgrid" id="flips"></div></div>
      <div class="card"><h2>Mnemonics</h2><div class="rgrid">${(Rm.mnem || []).map(m => `<div class="mem"><div class="pic">${S.ic(m[0])}</div><div><p class="k">${md(m[1])}</p><p class="cue">${md(m[2])}</p></div></div>`).join('')}</div></div>
      <div class="card"><h2>Formula sheet</h2><div class="fsheet">${(Rm.formulas || []).map(f => `<div class="f"><b>${esc(f[0])}</b><div class="dsp" data-tex="${esc(f[1])}">${esc(f[1])}</div><span>${md(f[2])}</span></div>`).join('')}</div></div>
      <div class="card"><h2>One-page aide-mémoire per part</h2><div class="stack">${(Rm.aide || []).map(a => `<details class="aide"><summary><b>${esc(a.t)}</b></summary><div class="cols">${a.cols.map(c => `<div><b>${esc(c[0])}</b><ul>${c[1].map(x => `<li>${md(x)}</li>`).join('')}</ul></div>`).join('')}</div></details>`).join('')}</div></div>
      <div class="card"><h2>Recall quiz</h2><p class="small">Twelve questions drawn from every group. Each answer is explained.</p><div class="row"><button class="btn pri" data-rq="1">New quiz</button></div><div id="rquiz"></div></div>
      ${(Rm.bank || []).length ? `<div class="card"><h2>Recall drill</h2><p class="small">${Rm.bank.reduce((a, g) => a + g.items.length, 0)} questions in ${Rm.bank.length} groups: numbers to know, mechanisms and explain-back prompts. Answer aloud first, then reveal.</p><div class="chips" id="rbc">${Rm.bank.map((g, i) => `<button class="chip${i === 0 ? ' on' : ''}" data-rb="${i}">${esc(g.g)}. ${esc(g.t)}</button>`).join('')}</div><div class="row"><label class="small">Type <select id="rbt"><option value="">All</option><option value="number">Numbers</option><option value="mechanism">Mechanisms</option><option value="explain-back">Explain back</option></select></label></div><div class="stack" id="rbl"></div></div>` : ''}
      <div class="card"><h2>Explain it back</h2><p class="small">Pick a prompt, explain it aloud in under a minute to an imaginary credit committee, then compare with the model answer.</p><div class="row"><button class="btn" data-eb="1">Give me a prompt</button></div><div id="eb"></div></div>`;
    drawFlips(parts[0].id); newQuiz(); if ((Rm.bank || []).length) drawBank(0);
  };
  const drawBank = i => { const Rm = S.REM || {}; const g = Rm.bank[i]; if (!g) return; st.rb = i; $$('#rbc .chip').forEach(b => b.classList.toggle('on', +b.dataset.rb === i)); const ty = ($('#rbt') || {}).value || ''; const TL = { number: 'Number', mechanism: 'Mechanism', 'explain-back': 'Explain back' }; $('#rbl').innerHTML = g.items.filter(x => !ty || x[0] === ty).map(x => `<details class="rb"><summary><span class="tag">${esc(TL[x[0]] || x[0])}</span> ${md(x[1])}</summary><div><p><b>${md(x[2])}</b></p>${x[3] ? S.paras(x[3]) : ''}</div></details>`).join(''); S.tex($('#rbl')); };
  const card = m => `<button class="flip" data-flip="${m.id}" aria-label="Flip card: ${esc(m.t)}"><span class="in"><span class="fa">${S.ic(m.cue ? m.cue[0] : 'question')}<b>${esc(m.t)}</b><span class="small">What is the one idea?</span></span><span class="fb"><b>${md(m.cue ? m.cue[1] : m.sub)}</b><span>${md(m.cue ? m.cue[2] : '')}</span></span></span></button>`;
  const drawFlips = gid => { $$('#fgc .chip').forEach(b => b.classList.toggle('on', b.dataset.fg === gid)); $('#flips').innerHTML = S.M.filter(m => m.g === gid).map(card).join(''); S.tex($('#flips')); };
  const showReview = ids => { st.rlist = ids; st.ri = 0; drawReview(); };
  const drawReview = () => { const el = $('#review'); const ids = st.rlist || []; if (!ids.length) { el.innerHTML = '<p class="small">The queue is empty. Add cards from any module’s memory cue, or take ten random cards.</p>'; return; } if (st.ri >= ids.length) { el.innerHTML = `<p><b>Done.</b> ${ids.length} cards reviewed. Cards marked “again” return to the end of the queue.</p>`; return; } const m = byId[ids[st.ri]]; el.innerHTML = `<p class="small">Card ${st.ri + 1} of ${ids.length}</p>${card(m)}<div class="row"><button class="btn rbtn" data-rr="again">Again</button><button class="btn rbtn pri" data-rr="good">Got it</button><a class="btn" href="#" data-go="m:${m.id}">Open module</a></div>`; S.tex(el); };
  const newQuiz = () => { const pool = S.M.filter(m => m.q && m.q.length); const pick = []; const used = new Set(); for (let i = 0; i < 12 && pool.length; i++) { const m = pool[Math.floor(Math.random() * pool.length)]; if (used.has(m.id)) { i--; if (used.size >= pool.length) break; continue; } used.add(m.id); pick.push([m, m.q[Math.floor(Math.random() * m.q.length)]]); } $('#rquiz').innerHTML = pick.map(([m, q], i) => `<div class="quiz"><p class="q"><b>Q${i + 1}.</b> ${md(q[0])} <a class="small" href="#" data-go="m:${m.id}">(${esc(m.t)})</a></p><div class="opts">${q[1].map((o, k) => `<button data-ans="${k}" data-ok="${q[2]}">${md(o)}</button>`).join('')}</div><p class="why" hidden>${md(q[3] || '')}</p></div>`).join(''); S.tex($('#rquiz')); };
  const explainBack = () => { const E = (S.REM || {}).eb || []; if (!E.length) return; const e = E[Math.floor(Math.random() * E.length)]; $('#eb').innerHTML = `<div class="idea"><p><b>${md(e[0])}</b></p></div><details><summary>Model answer</summary>${S.paras(e[1])}</details>`; S.tex($('#eb')); };

  /* ================= GLOSSARY ================= */
  R.glossary = () => {
    const GL = S.GL || []; const q = st.gl.toLowerCase();
    if (!$('#glq')) $('#p-glossary').innerHTML = `<div class="card"><h2>Glossary</h2><p class="small">${GL.length.toLocaleString("en-GB")} terms in plain English. Type to filter, or pick a letter.</p><input type="search" id="glq" placeholder="Filter terms, for example HBM, DSCR or TPP" aria-label="Filter glossary"><div class="az">${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l => `<button data-az="${l}">${l}</button>`).join('')}<button data-az="">All</button></div><div class="gl" id="gll"></div></div>`;
    const inp = $('#glq'); if (inp.value !== st.gl) inp.value = st.gl;
    const L = st.glL; const items = GL.filter(g => (!q || (g[0] + ' ' + g[1]).toLowerCase().includes(q)) && (!L || g[0].toUpperCase().startsWith(L)));
    if (q) { const rk = g => { const n = g[0].toLowerCase(); return n.startsWith(q) ? 0 : n.includes(q) ? 1 : 2; }; items.sort((a, b) => rk(a) - rk(b)); }
    $('#gll').innerHTML = items.slice(0, 700).map(g => `<div class="gi"><b>${esc(g[0])}</b><span>${md(g[1])}</span>${g[2] ? `<span class="x">${esc(S.glSrc ? S.glSrc(g[2]) : g[2])}</span>` : ''}</div>`).join('') || '<p>No matching terms.</p>';
  };

  /* ================= SEARCH ================= */
  let IDX = null;
  const buildIdx = () => { IDX = []; const strip = s => String(s || '').replace(/\$[^$]*\$/g, ' ').replace(/[*_{}|[\]()]/g, ' ');
    S.M.forEach(m => IDX.push(['Module', m.t, m.sub, 'm:' + m.id, strip([m.t, m.sub, [].concat(m.idea).join(' '), m.an, [].concat(m.fin || []).join(' '), (m.n || []).map(x => x.join(' ')).join(' '), (m.d || []).map(x => x[0] + ' ' + x[2]).join(' ')].join(' ')).toLowerCase()]));
    S.DEEP.forEach(d => IDX.push(['Deep dive', d.t, d.sub, 'd:' + d.id, strip([d.t, d.sub, [].concat(d.big || []).join(' '), (d.s || []).map(s => s[0] + ' ' + [].concat(s[1]).join(' ')).join(' ')].join(' ')).toLowerCase()]));
    ((S.CASES || {}).cases || []).forEach(c => IDX.push(['Credit case', c.title, c.subtitle, 'x:' + c.id, strip([c.title, c.subtitle, c.summary, c.situation, c.questions.map(q => q.q + ' ' + q.answer).join(' ')].join(' ')).toLowerCase()]));
    ((S.CHIPS || {}).chips || []).forEach(c => IDX.push(['Chip atlas', c.name, c.vendor + ' · ' + (c.status || ''), 'ch:' + c.id, strip([c.name, c.vendor, c.family, c.process_and_foundry, c.export_control && c.export_control.eccn_3a090, c.memory && c.memory.type].join(' ')).toLowerCase()]));
    Object.entries(S.HOT || {}).forEach(([k, h]) => IDX.push(['Photo tour', h.t, h.i, 'v:' + k, strip([h.t, h.i, h.hs.map(x => x[3] + ' ' + x[4]).join(' ')].join(' ')).toLowerCase()]));
    ((S.SITE || {}).st || []).forEach(s => IDX.push(['Site visit', s.title, s.why_it_matters, 'sv:' + s.id, strip([s.title, s.why_it_matters, s.what_to_look_for.join(' '), s.questions.join(' '), s.red_flags.join(' ')].join(' ')).toLowerCase()]));
    ((S.NUMS || {}).n || []).forEach(n => IDX.push(['Number', n.label, n.value + ' ' + n.unit + '. ' + n.intuition, 'tab:numbers', strip([n.label, n.value, n.unit, n.intuition, n.domain].join(' ')).toLowerCase()]));
    S.LABS.forEach(l => IDX.push(['Lab', l.t, l.sub, 'l:' + l.id, strip(l.t + ' ' + l.sub + ' ' + [].concat(l.how || []).join(' ')).toLowerCase()]));
    S.TRADES.forEach(t => IDX.push(['Trade', t.name, t.size, 't:' + t.id, strip([t.name, t.parties, t.structure, t.why, t.type].join(' ')).toLowerCase()]));
    (S.GL || []).forEach(g => IDX.push(['Glossary', g[0], g[1], 'gl:' + g[0], (g[0] + ' ' + g[1]).toLowerCase()]));
    (S.PH || []).forEach(p => IDX.push(['Photo', p.t, p.see, 'p:' + p.id, strip(p.t + ' ' + p.see + ' ' + (p.phys || '')).toLowerCase()]));
    (S.COS && S.COS.layers || []).forEach((l, li) => l.cos.forEach((c, ci) => IDX.push(['Company', c.n, l.t, 'c:' + li + '-' + ci, strip(c.n + ' ' + l.t + ' ' + (c.d || '')).toLowerCase()])));
    FILMS().forEach(f => (f.slides || []).forEach(s => IDX.push(['Film scene', f.name + ': ' + s.title, '', 'f:' + f.id + ':' + s.k, strip(s.title + ' ' + s.say).toLowerCase()])));
    S.BOOK.chs.forEach(c => c.s.forEach(s => IDX.push(['Primer section', `Ch ${c.c} ${s[0]} ${s[1]}`, `${c.t}, p. ${s[2]}`, 'tab:library', (c.t + ' ' + s[1]).toLowerCase()])));
  };
  R.search = () => { $('#p-search').innerHTML = `<div class="card"><h2>Search everything</h2><p class="small">Modules, deep dives, labs, trades, credit cases, photo tours, site-visit stations, numbers, companies, photographs, film scenes, glossary and every primer section.</p><input type="search" id="sq" placeholder="Try: CoWoS, KV cache, DSCR, remote access, PUE" aria-label="Search"><div class="res" id="sres"></div></div>`; $('#sq').addEventListener('input', e => runSearch(e.target.value)); };
  const runSearch = q => { if (!IDX) buildIdx(); q = q.trim().toLowerCase(); const el = $('#sres'); if (q.length < 2) { el.innerHTML = ''; return; } const ws = q.split(/\s+/); const sc = IDX.map(r => { let s = 0; const tl = r[1].toLowerCase(); for (const w of ws) { if (!r[4].includes(w) && !tl.includes(w)) return [r, 0]; s += (tl.includes(w) ? 10 : 1) + (tl.startsWith(w) ? 5 : 0); } if (r[0] === 'Module') s += 3; return [r, s]; }).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 60);
    el.innerHTML = sc.length ? sc.map(([r]) => `<button class="ri" data-go="${esc(r[3])}"><span class="k">${esc(r[0])}</span><b>${esc(r[1])}</b><span>${md(String(r[2] || '').slice(0, 160))}</span></button>`).join('') : '<p>No results.</p>'; };



  /* ================= PHOTO TOURS ================= */
  const tourFor = mid => Object.keys(S.HOT || {}).filter(k => photo(k) && S.HOT[k].hs.some(h => h[5] === mid)).slice(0, 1);
  const hnum = n => { if (!n) return ''; const lab = n.label ? ` <span class="tag">${esc(n.label)}</span>` : ''; const src = n.source ? ` <a href="${esc(n.source.url)}" target="_blank" rel="noopener">${esc(n.source.name)}</a>` : ''; return `<span class="hnum"><b>${md(n.value)}</b>${lab}${src}${n.note ? ` <span class="small">(${md(n.note)})</span>` : ''}</span>`; };
  const tourHTML = (pid, big) => { const p = photo(pid), H = (S.HOT || {})[pid]; if (!p || !H) return '';
    return `<div class="tour${big ? ' big' : ''}" data-tour="${esc(pid)}"><div class="tim"><img src="${esc(p.src)}" alt="${esc(p.alt || p.t)}" loading="lazy">${H.hs.map(h => `<button class="hs" style="left:${Math.min(97, Math.max(3, h[1]))}%;top:${Math.min(96, Math.max(4, h[2]))}%" data-hs="${h[0]}" aria-label="Point ${h[0]}: ${esc(h[3])}">${h[0]}</button>`).join('')}</div>
      <div class="hcap" aria-live="polite"></div><ol class="tl">${H.hs.map(h => `<li data-hsi="${h[0]}"><span class="n">${h[0]}</span><div><b>${esc(h[3])}</b><p>${md(h[4])}</p>${hnum(h[6])}${h[5] && byId[h[5]] ? `<a href="#" class="tag" data-go="m:${h[5]}">${esc(byId[h[5]].t)}</a>` : ''}</div></li>`).join('')}</ol><p class="cr small">${md(p.cr)}</p></div>`; };
  const openTour = pid => { const H = (S.HOT || {})[pid]; if (!H || !photo(pid)) return; if (st.tab !== 'atlas') show('atlas', false); const ks = Object.keys(S.HOT).filter(k => photo(k)), i = ks.indexOf(pid);
    const stg = (S.STAGES || []).find(s => s[0] === H.st);
    $('#tourv').innerHTML = `<article class="card"><p class="eyebrow">Photo tour ${i + 1} of ${ks.length}${stg ? ' · ' + esc(stg[1]) : ''}</p><h2>${esc(H.t)}</h2><p class="lede">${md(H.i)}</p><p class="small">Press a numbered point on the photograph, or read the list in order.</p>${tourHTML(pid, 1)}<div class="pnav"><button class="btn" data-go="v:${ks[(i - 1 + ks.length) % ks.length]}">Previous tour</button><button class="btn" data-go="v:${ks[(i + 1) % ks.length]}">Next tour</button></div></article>`;
    S.tex($('#tourv')); setHash('v/' + pid); top($('#tourv')); };
  const hsOn = (tour, n) => { $$('.hs,[data-hsi]', tour).forEach(e => e.classList.toggle('on', (e.dataset.hs || e.dataset.hsi) === n)); const li = $(`[data-hsi="${n}"]`, tour), ol = $('.tl', tour); const cap = $('.hcap', tour), H = (S.HOT || {})[tour.dataset.tour], h = H && H.hs.find(x => String(x[0]) === n); if (cap && h) cap.innerHTML = `<span class="n">${h[0]}</span><div><b>${esc(h[3])}</b> ${md(h[4])}</div>`; if (li && ol && ol.scrollHeight > ol.clientHeight + 4) ol.scrollTop = li.offsetTop - ol.offsetTop - 8; };
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-hs],[data-hsi]'); if (!t || e.target.closest('a')) return; const tour = t.closest('.tour'); if (tour) hsOn(tour, t.dataset.hs || t.dataset.hsi); });

  /* ================= SITE VISIT ================= */
  R.visit = () => { const V = S.SITE || { st: [] };
    $('#p-visit').innerHTML = `<div class="card"><h2>Site visit</h2><p class="lede">${md(V.how)}</p>
      <div class="svroute" role="list">${V.st.map((s, i) => `<button class="svs" role="listitem" data-go="sv:${s.id}"><i>${i + 1}</i><b>${esc(s.title)}</b></button>`).join('')}</div></div>
      ${V.st.map((s, i) => { const tp = s.photo_ids.find(x => (S.HOT || {})[x] && photo(x)); const rest = s.photo_ids.filter(x => x !== tp && photo(x));
        return `<article class="card sv" id="sv-${s.id}"><p class="eyebrow">Station ${i + 1} of ${V.st.length}</p><h2>${esc(s.title)}</h2><p class="lede">${md(s.why_it_matters)}</p>
        ${tp ? tourHTML(tp) : ''}${rest.length ? `<div class="svmore">${rest.map(x => { const p = photo(x); return `<button class="svth" data-go="${(S.HOT || {})[x] ? 'v:' : 'p:'}${x}" aria-label="${esc(p.t)}"><img src="${esc(p.th || p.src)}" alt="" loading="lazy"><span>${esc(p.t)}${(S.HOT || {})[x] ? ' · tour' : ''}</span></button>`; }).join('')}</div>` : ''}
        <div class="sv3"><div><h3>Look for</h3><ul class="svl">${s.what_to_look_for.map(x => `<li><label><input type="checkbox"> <span>${md(x)}</span></label></li>`).join('')}</ul></div><div><h3>Ask</h3><ol class="svq">${s.questions.map(x => `<li>${md(x)}</li>`).join('')}</ol></div><div class="svr"><h3>Red flags</h3><ul>${s.red_flags.map(x => `<li>${md(x)}</li>`).join('')}</ul></div></div>
        ${s.key_numbers && s.key_numbers.length ? `<h3>Numbers to carry in</h3><div class="tblw"><table class="tbl"><thead><tr><th>Number</th><th>Value</th><th>Source</th></tr></thead><tbody>${s.key_numbers.map(n => `<tr><td>${esc(n.label)}</td><td><b>${esc(n.value)}</b></td><td>${n.source && n.source.url ? `<a href="${esc(n.source.url)}" target="_blank" rel="noopener">${esc(n.source.name)}</a>` : `<span class="tag">${esc((n.source && n.source.name) || 'Model')}</span>`}</td></tr>`).join('')}</tbody></table></div>` : ''}
        ${s.fab_variant ? `<div class="idea"><p><b>At a semiconductor fab.</b> ${md(s.fab_variant)}</p></div>` : ''}
        <p class="mlinks">${s.mods.filter(x => byId[x]).map(x => `<a href="#" class="tag" data-go="m:${x}">${esc(byId[x].t)}</a>`).join(' ')}</p></article>`; }).join('')}`; };

  /* ================= NUMBERS TO KNOW ================= */
  const DOMN = { chips: 'Chips', memory: 'Memory', fab: 'Fabs', packaging: 'Packaging', network: 'Network', rack: 'Racks', cooling: 'Cooling', efficiency: 'Efficiency', power: 'Power', grid: 'Grid', sites: 'Sites', operations: 'Operations', markets: 'Markets' };
  R.numbers = () => { const N = S.NUMS || { n: [], dom: [] }; st.nd = st.nd || 'all'; st.nt = st.nt || 0;
    $('#p-numbers').innerHTML = `<div class="card"><h2>Numbers to know</h2><p class="lede">${N.n.length} numbers that anchor a conversation about chips, power and money, each with the intuition that makes it stick.</p><p class="small">Unmarked numbers come from a primary or official source. <span class="tag">Secondary</span> means trade press or an analyst, <span class="tag">Forecast</span> a plan or projection, and <span class="tag">Model</span> our own arithmetic from the cited inputs.</p>
      <div class="chips" id="nmode"><button class="chip" data-nt="0">Browse</button><button class="chip" data-nt="1">Test yourself</button><button class="chip" data-nshuf="1">Shuffle</button></div>
      <div class="chips" id="ndom"><button class="chip" data-nd="all">All <span class="dn">${N.n.length}</span></button>${N.dom.map(d => `<button class="chip" data-nd="${d}">${esc(DOMN[d] || d)} <span class="dn">${N.n.filter(n => n.domain === d).length}</span></button>`).join('')}</div><p class="small" id="nscore"></p></div><div class="ngrid" id="ngrid"></div>`;
    drawNums(); };
  const drawNums = () => { const N = S.NUMS || { n: [] }; $$('#ndom .chip').forEach(b => b.classList.toggle('on', b.dataset.nd === st.nd)); $$('#nmode [data-nt]').forEach(b => b.classList.toggle('on', +b.dataset.nt === st.nt));
    let L = N.n.filter(n => st.nd === 'all' || n.domain === st.nd); if (st.nord) L = st.nord.map(i => N.n[i]).filter(n => L.includes(n));
    st.nrev = st.nrev || {}; const sc = $('#nscore'); if (sc) sc.textContent = st.nt ? `Say the number aloud, then reveal it. Revealed ${L.filter(n => st.nrev[n.id]).length} of ${L.length}.` : '';
    $('#ngrid').innerHTML = L.map(n => { const hid = st.nt && !st.nrev[n.id]; return `<div class="ncard${hid ? ' hid' : ''}"><span class="m">${esc(DOMN[n.domain] || n.domain)} · ${esc(n.date || '')}${n.tag ? ` <span class="tag">${esc(n.tag)}</span>` : ''}</span><b class="nl">${esc(n.label)}</b>${hid ? `<button class="btn" data-nrev="${n.id}">Reveal</button>` : `<span class="nv">${esc(n.value)} <small>${esc(n.unit || '')}</small></span><p>${md(n.intuition)}</p><p class="small">${n.source && n.source.url ? `<a href="${esc(n.source.url)}" target="_blank" rel="noopener">${esc(n.source.name)}</a>` : esc((n.source && n.source.name) || '')}${(n.mods || []).filter(x => byId[x]).slice(0, 2).map(x => ` · <a href="#" data-go="m:${x}">${esc(byId[x].t)}</a>`).join('')}</p>`}</div>`; }).join(''); };
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-nd],[data-nt],[data-nrev],[data-nshuf]'); if (!t) return; e.preventDefault();
    if (t.dataset.nd) st.nd = t.dataset.nd; else if (t.dataset.nt != null) { st.nt = +t.dataset.nt; st.nrev = {}; } else if (t.dataset.nrev) st.nrev[t.dataset.nrev] = 1; else if (t.dataset.nshuf) { const a = (S.NUMS.n || []).map((_, i) => i); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } st.nord = a; }
    drawNums(); });

  /* ================= CREDIT CASES ================= */
  const CC = () => (S.CASES || { cases: [] }).cases;
  const ccLab = l => { const id = l.spec_lab || l.lab; return S.LABS.find(x => x.id === id) || S.LABS.find(x => x.id === id + '-calc'); };
  const ccSrc = s => !s || typeof s === 'string' ? `<span class="tag">${esc(s || 'Model')}</span>` : `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>`;
  const THEME = { finance: 'Finance', tech: 'Technology', power: 'Power', policy: 'Policy' };
  R.cases = () => { const C = CC(), cv = (S.CASES || {}).conv || {};
    $('#p-cases').innerHTML = `<div class="card"><h2>Credit cases</h2><p class="lede">Sixteen committee exercises: read the term sheet, work the numbers, decide, then compare with a model verdict.</p>
      <ol class="ccsteps"><li><b>Read</b><span>Situation, term sheet and sourced facts</span></li><li><b>Work</b><span>Answer the questions; hints and full working on demand</span></li><li><b>Run</b><span>Open the calculators with the case inputs already set</span></li><li><b>Decide</b><span>Pick approve, approve with conditions or decline</span></li><li><b>Compare</b><span>See the verdict, conditions and what to monitor</span></li></ol>
      <p class="small">${md(cv.numbers || '')} ${md(cv.disclaimer || '')}</p>
      <div class="chips" id="ccfil"><button class="chip on" data-ccf="all">All <span class="dn">${C.length}</span></button>${Object.entries(THEME).map(([k, n]) => `<button class="chip" data-ccf="${k}">${n} <span class="dn">${C.filter(c => c.themes.includes(k)).length}</span></button>`).join('')}</div>
      <div class="ccgrid" id="ccgrid"></div></div><div id="ccv"></div>`;
    drawCases('all'); if (st.ccase) openCase(st.ccase); };
  const drawCases = f => { $$('#ccfil .chip').forEach(b => b.classList.toggle('on', b.dataset.ccf === f));
    $('#ccgrid').innerHTML = CC().filter(c => f === 'all' || c.themes.includes(f)).map(c => { const p = photo(c.photo_id); return `<button class="ccc" data-go="x:${c.id}">${p ? `<img src="${esc(p.th || p.src)}" alt="" loading="lazy">` : ''}<span class="m">${c.themes.map(x => THEME[x] || x).join(' · ')} · <span class="dif" aria-label="Difficulty ${c.difficulty} of 3">${'●'.repeat(c.difficulty)}${'○'.repeat(Math.max(0, 3 - c.difficulty))}</span></span><b>${esc(c.title)}</b><span class="sz">${esc(c.subtitle)}</span></button>`; }).join(''); };
  const openCase = id => { const c = CC().find(x => x.id === id); if (!c) return; st.ccase = id; if (st.tab !== 'cases') show('cases', false);
    const p = photo(c.photo_id), v = c.verdict;
    const labs = c.labs.map((l, i) => { const L = ccLab(l); if (!L) return ''; const ins = Object.entries(l.inputs || {}); return `<div class="cclab"><div><b>${esc(L.t)}</b><span class="small">${ins.length ? 'Case inputs: ' + ins.map(([k, x]) => { const sp = (L.ins || []).find(y => y[0] === k); const val = sp && sp[7] ? sp[7](+x) : typeof x === 'number' ? x.toLocaleString('en-GB', { maximumFractionDigits: 4 }) + (sp && sp[6] ? ' ' + sp[6] : '') : String(x); return `${esc(sp ? sp[1] : k)} <b>${esc(val)}</b>`; }).join(' · ') : esc(L.sub || '')}</span></div><button class="btn" data-ccl="${esc(c.id)}|${i}">${ins.length ? 'Run with case inputs' : 'Open the lab'}</button></div>`; }).join('');
    $('#ccv').innerHTML = `<article class="card dd" id="ccart"><p class="eyebrow">Credit case · ${c.themes.map(x => THEME[x] || x).join(' · ')}</p><h2>${esc(c.title)}</h2><p class="lede">${md(c.subtitle)}</p>${((S.SLM || {}).x || {})[c.id] ? `<p class="mlinks">${S.slideBtn(S.SLM.x[c.id], c.title)}</p>` : ''}
      <div class="cchead">${p ? `<figure class="ccph"><img src="${esc(p.src)}" alt="${esc(p.alt || p.t)}" loading="lazy" data-go="p:${esc(p.id)}"><figcaption class="small">${esc(p.t)}. ${md(p.cr || '')}</figcaption></figure>` : ''}<div><h3>The situation</h3><p><b>${md(c.summary)}</b></p>${S.paras(c.situation)}</div></div>
      <div class="ccgrid2"><div><h3>Term sheet</h3><div class="tblw"><table class="tbl cct"><tbody>${c.term_sheet.map(r => `<tr><th scope="row">${esc(r.term)}</th><td>${md(r.value)}</td></tr>`).join('')}</tbody></table></div></div>
      <div><h3>Facts and sources</h3><div class="tblw"><table class="tbl cct"><thead><tr><th>Item</th><th>Value</th><th>Source</th></tr></thead><tbody>${c.facts.map(f => `<tr><td>${esc(f.label)}</td><td>${esc(f.value)}${f.unit ? ' <span class="small">' + esc(f.unit) + '</span>' : ''}</td><td>${ccSrc(f.source)}</td></tr>`).join('')}</tbody></table></div></div></div>
      <div class="dsec"><h3>Work the case</h3><p class="small">Answer each question before opening it. Hints narrow the method; the answer shows the working.</p><ol class="ccq">${c.questions.map(q => `<li><p class="q">${md(q.q)}</p><details class="cch"><summary>Hint</summary><p>${md(q.hint)}</p></details><details class="cca"><summary>Answer and working</summary><p><b>${md(q.answer)}</b></p><p>${md(q.working)}</p></details></li>`).join('')}</ol></div>
      <div class="dsec"><h3>Run the numbers</h3><p class="small">Each calculator opens in the Labs tab with this case's inputs set. Values outside a slider's usual range widen the slider.</p>${labs}</div>
      <div class="dsec"><h3>Key risk and mitigant</h3><div class="ccrm"><div class="wbx"><b>Key risk.</b> ${md(c.key_risk.text)}</div><div class="idea"><p><b>Mitigant.</b> ${md(c.mitigant.text)}</p></div></div></div>
      <div class="dsec"><h3>Your decision</h3><p class="small">Choose before you read the model verdict.</p><div class="chips ccdec">${['Approve', 'Approve with conditions', 'Decline'].map(x => `<button class="chip" data-ccd="${esc(x)}">${x}</button>`).join('')}</div><div id="ccverd" hidden></div></div>
      <div class="dsec"><h3>Go deeper</h3><p class="mlinks">${c.mods.filter(x => byId[x]).map(x => `<a href="#" class="tag" data-go="m:${x}">${esc(byId[x].t)}</a>`).join(' ')} ${c.dives.map(x => S.DEEP.find(d => d.id === x)).filter(Boolean).map(d => `<a href="#" class="tag" data-go="d:${d.id}">Deep dive: ${esc(d.t)}</a>`).join(' ')}</p>
      <p class="small">Sources: ${c.sources.map(s => ccSrc(s)).join(' · ')}</p></div></article>`;
    const vd = $('#ccverd'); vd.innerHTML = `<div class="ccvd"><p class="eyebrow">Model verdict</p><h4 id="ccvh">${esc(v.decision)}</h4><p id="ccvm" class="small"></p><p>${md(v.rationale)}</p>${v.conditions && v.conditions.length ? `<h4>Conditions</h4><ul class="lessons">${v.conditions.map(x => `<li>${md(x)}</li>`).join('')}</ul>` : ''}<h4>What to monitor</h4><ul class="lessons">${v.watch.map(x => `<li>${md(x)}</li>`).join('')}</ul></div>`;
    S.tex($('#ccv')); setHash('x/' + id); top($('#ccv')); };
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-ccf],[data-ccd],[data-ccl]'); if (!t) return; e.preventDefault();
    if (t.dataset.ccf) return drawCases(t.dataset.ccf);
    if (t.dataset.ccd) { const c = CC().find(x => x.id === st.ccase); if (!c) return; $$('.ccdec .chip').forEach(b => b.classList.toggle('on', b === t)); const pick = t.dataset.ccd, ans = c.verdict.decision; const vd = $('#ccverd'); vd.hidden = false;
      $('#ccvm').textContent = pick === ans ? 'You chose the same decision as the model verdict.' : `You chose “${pick}”. The model verdict is “${ans}”; compare your reasons with the rationale and conditions below.`; return; }
    const [cid, i] = t.dataset.ccl.split('|'); const c = CC().find(x => x.id === cid); if (!c) return; const l = c.labs[+i], L = ccLab(l); if (!L) return; openLab(L.id);
    const mount = $('#labmount'); if (l.inputs && mount && mount.__set) mount.__set(l.inputs);
    const card = $('#labcard'); if (card) card.insertAdjacentHTML('afterbegin', `<div class="ccban"><span>${l.inputs ? 'Inputs set from the credit case' : 'Opened from the credit case'} “${esc(c.title)}”.</span> <button class="btn" data-go="x:${esc(c.id)}">Back to the case</button></div>`); });

  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-chl]'); if (!t) return; e.preventDefault(); const c = chipById(t.dataset.chl); if (!c) return;
    const fl = (c.peak_flops || []).filter(f => f.kind !== 'sparse' && f.bits).sort((a, b) => b.tflops * b.bits - a.tflops * a.bits)[0]; if (!fl) return;
    openLab('tpp'); const mount = $('#labmount'); if (mount && mount.__set) mount.__set({ tf: fl.tflops, bits: fl.bits, area: (c.applicable_die_area || {}).mm2 || c.die_area_mm2 || c.die_area_assumed_mm2 || 814, n: need12(c) || 1000 });
    const card = $('#labcard'); if (card) card.insertAdjacentHTML('afterbegin', `<div class="ccban"><span>Inputs set from the chip atlas entry “${esc(c.name)}” (${esc(fl.format)} dense${((c.applicable_die_area || {}).mm2 || c.die_area_mm2) ? '' : ', die area assumed'}).</span> <button class="btn" data-go="ch:${esc(c.id)}">Back to the chip</button></div>`); });

  /* ================= LIBRARY ================= */
  R.library = () => {
    const B = S.BOOK, L = S.LIB || {};
    $('#p-library').innerHTML = `<div class="card"><h2>Primer, deck and podcast</h2><p class="lede">${md(L.sub || 'The dashboard is the visual front door. The primer, the slide deck and the audio series hold the full text.')}</p><div class="row">${(L.links || []).map(l => `<a class="btn ${l[2] || ''}" href="${esc(l[1])}">${esc(l[0])}</a>`).join('')}</div></div>
      ${deckParts(B)}
      ${deckFnd()}
      <div class="card"><h2>Section map</h2><p class="small">Every part and chapter, with primer pages, deck slides, the matching podcast episode and the dashboard modules that cover it.</p>${B.parts.map((p, pi) => { const chs = B.chs.filter(c => c.pt === pi); if (!chs.length) return ''; return `<details ${pi === 1 ? 'open' : ''}><summary><b>${esc(p.t)}</b> <span class="small">from p. ${p.p}</span></summary><div class="tw"><table><thead><tr><th>Chapter</th><th>Pages</th><th>Slides</th><th>Audio</th><th>Modules</th></tr></thead><tbody>${chs.map(c => { const mods = S.M.filter(m => String(m.ch) === c.c || (m.chs || []).includes(c.c)); const dds = S.DEEP.filter(d => String(d.ch) === c.c); return `<tr><td><b>${esc(c.c)}</b> ${esc(c.t)}<details><summary class="small">${c.s.length} sections</summary><ul class="small">${c.s.map(s => `<li>${esc(s[0])} ${esc(s[1])} · p. ${s[2]}</li>`).join('')}</ul></details></td><td>${c.p}–${c.p1}</td><td>${c.sl ? S.slideBtn(c.sl, 'Chapter ' + c.c + ': ' + c.t, (S.slideLab || String)(c.sl[0]) + '–' + (S.slideLab || String)(c.sl[1])) : ''}</td><td>${c.ep ? `<a href="#ep-${c.ep}" data-ep="${c.ep}">Ep. ${c.ep}</a>` : ''}</td><td>${mods.map(m => `<a href="#" data-go="m:${m.id}">${esc(m.t)}</a>`).concat(dds.map(d => `<a href="#" data-go="d:${d.id}">Deep dive: ${esc(d.t)}</a>`)).join('<br>')}</td></tr>`; }).join('')}</tbody></table></div></details>`; }).join('')}</div>
      <div class="card"><h2>Podcast episodes</h2><p class="small">${S.EPS.length} episodes. Players load only when you press play.</p><div class="stack">${S.EPS.map(e => `<div class="ep" id="ep-${e.n}"><div><b>${e.n}. ${esc(e.name)}</b><span class="small"> ${esc(e.grp)} · ${Math.round(e.dur / 60)} min</span><div class="small">${(e.ch || []).map(c => `<a href="#" data-seek="${e.n}:${c[1]}">${esc(c[0])}</a>`).join(' · ')}</div></div><audio controls preload="none" src="${esc(e.src)}"></audio></div>`).join('')}</div></div>`;
  };

  const deckParts = B => { const M = S.SLM; if (!M) return ''; const ks = Object.keys(M.p), ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
    const rows = ks.map((k, i) => { const a = M.p[k], b = i + 1 < ks.length ? M.p[ks[i + 1]] - 1 : M.n; const pt = (B.parts || [])[ROM.indexOf(k) + 1]; const t = pt ? pt.t.replace(/^Part [IVX]+: /, '') : 'Part ' + k; const nch = (B.chs || []).filter(c => c.pt === ROM.indexOf(k) + 1).length;
      return `<div class="svpart"><button class="svpb" data-sl="${a}-${b}" data-sll="Part ${k}: ${esc(t)}"><img loading="lazy" decoding="async" src="${esc(slideUrl(a))}" alt="" width="1334" height="750"></button><div><p class="eyebrow">Part ${k} · slides ${a}–${b}</p><b>${esc(t)}</b><p class="small">${(S.slideSeq ? S.slideSeq(a, b).length : b - a + 1).toLocaleString('en-GB')} slides across ${nch} chapters.</p></div></div>`; }).join('');
    return `<div class="card"><h2>The deck, part by part</h2><p class="small">All ${(M.tot || M.n).toLocaleString('en-GB')} slides open here without leaving the dashboard. Every module, trade dossier, credit case and chapter row in the section map has a Deck slides button that opens just its own slides. Move with the arrow buttons, the arrow keys, a swipe or the thumbnail strip.</p><div class="svparts">${rows}</div></div>`; };
  const deckFnd = () => { const F = (S.SLM || {}).f; if (!F) return ''; const chs = (S.FND || {}).chs || []; const ids = Object.keys(F.c).filter(k => /^F\d+$/.test(k));
    const tot = ids.reduce((a, k) => a + F.c[k][1] - F.c[k][0] + 1, 0);
    return `<div class="card"><h2>The Foundations deck, chapter by chapter</h2><p class="small">A companion deck of ${tot.toLocaleString('en-GB')} slides teaches chapters F0 to F14, slides ${F.c[ids[0]][0].toLocaleString('en-GB')} to ${F.c[ids[ids.length - 1]][1].toLocaleString('en-GB')}. Each chapter reader in Foundations also has a slides button for every numbered section.</p><div class="svparts">${ids.map(k => { const r = F.c[k], c = chs.find(x => x.id === k); const t = c ? c.t : k; return `<div class="svpart"><button class="svpb" data-sl="${r[0]}-${r[1]}" data-sll="${esc(k + ' ' + t)}"><img loading="lazy" decoding="async" src="${esc(slideUrl(r[0]))}" alt="" width="1334" height="750"></button><div><p class="eyebrow">${k} · slides ${r[0]}–${r[1]}</p><b>${esc(t)}</b><p class="small">${r[1] - r[0] + 1} slides.</p></div></div>`; }).join('')}</div></div>`; };
  const slideUrl = n => { if (S.slideUrl) return S.slideUrl(n); const r = ((S.SLM || {}).rel || []).find(x => n >= x[0] && n <= x[1]); return r ? 'https://github.com/sankhaghosh82/aol-media/releases/download/' + r[2] + '/s' + String(n).padStart(3, '0') + '.webp' + (S.SLM.ver ? '?v=' + S.SLM.ver : '') : ''; };

  /* ================= EVENTS ================= */
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-go],[data-tab],[data-m],[data-grp],[data-step],[data-sp],[data-sall],[data-ans],[data-jump],[data-addrev],[data-lc],[data-dc],[data-film],[data-scene],[data-stage],[data-lbx],[data-tf],[data-tree],[data-co],[data-fg],[data-flip],[data-rv],[data-rr],[data-rq],[data-rb],[data-eb],[data-az],[data-seek],[data-ep]');
    if (!t) { if (e.target.id === 'lb') $('#lb').hidden = true; return; }
    const d = t.dataset;
    if (d.lbx) { $('#lb').hidden = true; if (!d.go) { e.preventDefault(); return; } }
    if (d.go) { e.preventDefault(); go(d.go, d.ep); return; }
    if (d.tab) { show(d.tab); return; }
    if (d.m) { openMod(d.m); return; }
    if (d.grp) { renderGroupIntro(d.grp); setHash('g/' + d.grp); return; }
    if (d.step != null) { stepTo(t.closest('.stepper'), +d.step); return; }
    if (d.sp) { const s = t.closest('.stepper'); stepTo(s, +s.dataset.i + +d.sp); return; }
    if (d.sall) { const s = t.closest('.stepper'); s.classList.add('all'); $$('.sb', s).forEach(b => b.hidden = false); S.tex(s); return; }
    if (d.ans != null) { const q = t.closest('.quiz'); const ok = +d.ok; $$('.opts button', q).forEach((b, k) => { b.classList.toggle('ok', k === ok); b.classList.toggle('no', b === t && k !== ok); }); const w = $('.why', q); w.hidden = false; w.innerHTML = (+d.ans === ok ? '<b>Correct.</b> ' : '<b>Not quite.</b> ') + w.innerHTML.replace(/^<b>(Correct|Not quite)\.<\/b> /, ''); S.tex(q); return; }
    if (d.jump) { const el = document.getElementById(d.jump); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
    if (d.addrev) { if (!st.review.includes(d.addrev)) st.review.push(d.addrev); t.textContent = 'In the review queue'; t.disabled = true; const n = $('#rqn'); if (n) n.textContent = st.review.length; return; }
    if (d.lc) { drawLabGrid(d.lc); return; }
    if (d.dc) { drawDD(d.dc); return; }
    if (d.film != null) { loadFilm(+d.film); const pl = $('#player'); if (pl && pl.getBoundingClientRect().top > innerHeight * 0.6) pl.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (d.scene != null) { seek(+d.scene); return; }
    if (d.stage) { drawAtlas(d.stage); return; }
    if (d.tf) { drawTrades(d.tf); return; }
    if (d.tree) { const el = $('#tree'); const p = d.reset ? [] : (el._path || []).concat(d.lbl ? [d.lbl] : []); treeStep(d.tree, p); return; }
    if (d.co) { openCo(d.co); return; }
    if (d.fg) { drawFlips(d.fg); return; }
    if (d.flip) { t.classList.toggle('on'); return; }
    if (d.rv) { if (d.rv === 'start') showReview(st.review.slice()); else { const a = S.M.slice().sort(() => Math.random() - .5).slice(0, 10).map(m => m.id); showReview(a); } return; }
    if (d.rr) { if (d.rr === 'again') st.rlist.push(st.rlist[st.ri]); st.ri++; drawReview(); return; }
    if (d.rq) { newQuiz(); return; }
    if (d.rb != null) { drawBank(+d.rb); return; }
    if (d.pq != null) { st.pq[+d.pq] = (st.pq[+d.pq] || 0) + 1; drawPathRecall(+d.pq); return; }
    if (d.pd != null) { const i = +d.pd; if (st.pdone.has(i)) st.pdone.delete(i); else st.pdone.add(i); t.classList.toggle('on', st.pdone.has(i)); t.textContent = st.pdone.has(i) ? 'Session done' : 'Mark session done'; $('#pbar').style.width = st.pdone.size * 10 + '%'; $('#ptxt').textContent = st.pdone.size + ' of 10 sessions done'; return; }
    if (d.sj != null) { e.preventDefault(); const el = $('#ses-' + d.sj); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (d.eb) { explainBack(); return; }
    if (d.az != null) { st.glL = d.az; R.glossary(); return; }
    if (d.seek) { e.preventDefault(); const [n, s] = d.seek.split(':'); const a = $('#ep-' + n + ' audio'); if (a) { a.preload = 'metadata'; try { a.currentTime = +s; } catch (er) {} a.addEventListener('loadedmetadata', () => { a.currentTime = +s; }, { once: true }); a.play().catch(() => {}); } return; }
    if (d.ep) { e.preventDefault(); show('library'); const el = $('#ep-' + d.ep); if (el) el.scrollIntoView({ block: 'center' }); return; }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#lb') && !$('#lb').hidden) $('#lb').hidden = true; if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('g[data-go],div[data-go]')) { e.preventDefault(); go(e.target.dataset.go); } });
  document.addEventListener('change', e => { if (e.target.id === 'rbt') drawBank(st.rb || 0); });
  document.addEventListener('input', e => { if (e.target.id === 'glq') { st.gl = e.target.value; st.glL = ''; R.glossary(); } });

  /* ---------- Chip atlas ---------- */
  const CH = () => (S.CHIPS || { chips: [], cmp: {} });
  const chipById = id => CH().chips.find(c => c.id === id);
  const CGRP = [['all', 'All'], ['nv', 'Nvidia'], ['amd', 'AMD'], ['cust', 'Hyperscaler custom'], ['start', 'Start-ups'], ['cn', 'China'], ['cpu', 'CPUs'], ['hbm', 'Memory (HBM)']];
  const cgrp = c => c.category === 'HBM' ? 'hbm' : c.category === 'CPU' ? 'cpu' : c.vendor === 'NVIDIA' ? 'nv' : c.vendor === 'AMD' ? 'amd' : /Huawei|Cambricon|Hygon/.test(c.vendor) ? 'cn' : /Cerebras|Groq|Tenstorrent/.test(c.vendor) ? 'start' : 'cust';
  const CCOL = { nv: '#12305A', amd: '#0F4C5C', cust: '#D4A129', start: '#5B7B4A', cn: '#9B3D2E', cpu: '#6B7280', hbm: '#6B7280' };
  const fmtN = (x, d = 0) => x == null ? '–' : Number(x).toLocaleString('en-GB', { maximumFractionDigits: d });
  const eccnTag = e => { const k = /3A090\.a/.test(e) ? 'a' : /3A090\.c/.test(e) ? 'c' : /Not 3A090/.test(e) ? 'n' : 'u'; return `<span class="ectag ec-${k}">${esc(e || '–')}</span>`; };
  const chipMap = () => { const pts = CH().chips.filter(c => c.export_control && c.export_control.tpp && c.memory && c.memory.bandwidth_tbs);
    const W = 720, H = 410, L = 64, Rr = 700, T = 44, B = 360, lx = v => L + (Math.log10(v) - 3) / (Math.log10(3e6) - 3) * (Rr - L), ly = v => B - (Math.log10(Math.min(v, 40)) - Math.log10(0.15)) / (Math.log10(40) - Math.log10(0.15)) * (B - T);
    const lab = { h20: [9, 4], h100: [9, 4], b200: [-9, -9, 1], b300: [9, -8], rubin: [-9, 4, 1], mi455x: [9, 4], ascend910c: [-9, 12, 1], a100: [9, 4], wse3: [-9, 4, 1], groq3: [9, 4], tpuv5e: [9, 4], mi355x: [9, 20] };
    let b = `<rect x="${L}" y="${T}" width="${Rr - L}" height="${B - T}" fill="#FFFEFA" stroke="#12305A" stroke-opacity=".2"/>`;
    b += `<rect x="${L}" y="${ly(6.5)}" width="${lx(21000) - L}" height="${B - ly(6.5)}" fill="#E3EFF1" opacity=".8"/><text x="${L + 8}" y="${ly(6.5) + 16}" class="ts" style="fill:#0F4C5C;font-weight:700">China: case-by-case review</text><text x="${lx(21000) + 8}" y="${B - 10}" class="ts" style="fill:#9B3D2E;font-weight:700">China: presumption of denial</text>`;
    [[1600, '1,600'], [4800, '4,800 (3A090.a)'], [21000, '21,000']].forEach(([v, s]) => { b += `<line x1="${lx(v)}" y1="${T}" x2="${lx(v)}" y2="${B}" stroke="${v === 21000 ? '#9B3D2E' : '#12305A'}" stroke-dasharray="5 4" stroke-opacity=".6"/><text x="${lx(v)}" y="${T - 10}" class="ts" text-anchor="middle" style="fill:${v === 21000 ? '#9B3D2E' : '#12305A'};font-weight:600">TPP ${s}</text>`; });
    b += `<line x1="${L}" y1="${ly(6.5)}" x2="${Rr}" y2="${ly(6.5)}" stroke="#9B3D2E" stroke-dasharray="5 4" stroke-opacity=".6"/><text x="${Rr - 4}" y="${ly(6.5) - 5}" class="ts" text-anchor="end" style="fill:#9B3D2E">6.5 TB/s memory bandwidth</text>`;
    [1e3, 1e4, 1e5, 1e6].forEach(v => { b += `<text x="${lx(v)}" y="${B + 16}" class="ts" text-anchor="middle">${fmtN(v)}</text>`; });
    [0.2, 0.5, 1, 2, 5, 10, 20].forEach(v => { b += `<text x="${L - 6}" y="${ly(v) + 4}" class="ts" text-anchor="end">${v}</text>`; });
    b += `<text x="${(L + Rr) / 2}" y="${B + 36}" class="ts" text-anchor="middle" style="font-weight:700">Total processing performance (TPP), log scale</text><g><text x="18" y="${(T + B) / 2}" class="ts" text-anchor="middle" transform="rotate(-90 18 ${(T + B) / 2})" style="font-weight:700">Memory bandwidth, TB/s (log)</text></g>`;
    pts.forEach(c => { const g = cgrp(c), x = lx(c.export_control.tpp), sr = c.memory.bandwidth_tbs > 40, y = sr ? T : ly(c.memory.bandwidth_tbs); b += `<g class="cpt" data-go="ch:${c.id}" tabindex="0" role="button" aria-label="${esc(c.name)}"><title>${esc(c.name)}: TPP ${fmtN(c.export_control.tpp)}, ${sr ? 'on-chip SRAM' : c.memory.bandwidth_tbs + ' TB/s'}</title><circle cx="${x}" cy="${y}" r="6.5" fill="${CCOL[g]}" stroke="#fff" stroke-width="1.5"/>${lab[c.id] ? `<text x="${x + lab[c.id][0]}" y="${y + lab[c.id][1]}" class="ts" text-anchor="${lab[c.id][2] ? 'end' : 'start'}" style="fill:#12305A;font-weight:600">${esc(c.name.replace(/ \(.*\)/, '').replace(/ 80GB SXM| SXM/, ''))}</text>` : ''}</g>`; });
    return `<svg viewBox="0 0 ${W} ${H}" class="fx chipmap" role="img" aria-label="Chips plotted by total processing performance and memory bandwidth against the export-control lines">${b}</svg>`; };
  const need12 = c => { const t = (c.export_control || {}).tpp; return t ? Math.floor(12e6 / t) + 1 : 0; };
  const pdMap = () => { const pts = CH().chips.filter(c => c.export_control && c.export_control.tpp && c.export_control.performance_density);
    const W = 720, H = 420, L = 84, Rr = 700, T = 40, B = 360, x0 = Math.log10(1000), x1 = Math.log10(3e6), y0 = Math.log10(1), y1 = Math.log10(200);
    const lx = v => L + (Math.log10(v) - x0) / (x1 - x0) * (Rr - L), ly = v => B - (Math.log10(v) - y0) / (y1 - y0) * (B - T);
    let b = `<rect x="${L}" y="${T}" width="${Rr - L}" height="${B - T}" fill="#FFFEFA" stroke="#12305A" stroke-opacity=".2"/>`;
    b += `<rect x="${lx(4800)}" y="${T}" width="${Rr - lx(4800)}" height="${B - T}" fill="#FBEFD0"/><rect x="${lx(1600)}" y="${T}" width="${lx(4800) - lx(1600)}" height="${ly(5.92) - T}" fill="#FBEFD0"/>`;
    b += `<rect x="${lx(1600)}" y="${ly(5.92)}" width="${lx(4800) - lx(1600)}" height="${ly(3.2) - ly(5.92)}" fill="#E3EFF1"/><rect x="${lx(2400)}" y="${ly(3.2)}" width="${lx(4800) - lx(2400)}" height="${ly(1.6) - ly(3.2)}" fill="#E3EFF1"/>`;
    b += `<text x="${lx(30000)}" y="${B - 12}" class="ts" text-anchor="middle" style="fill:#7A5A0E;font-weight:700">3A090.a: TPP 4,800 or more</text><text x="${lx(2770)}" y="${T + 16}" class="ts" text-anchor="middle" style="fill:#7A5A0E;font-weight:700">3A090.a</text><text x="${lx(2770)}" y="${ly(4.4)}" class="ts" text-anchor="middle" style="fill:#0F4C5C;font-weight:700">3A090.b</text><text x="${(L + lx(1600)) / 2}" y="${ly(2)}" class="ts" text-anchor="middle" style="fill:#4A5568;font-weight:600">Not 3A090</text>`;
    [[1600, '1,600', 'end'], [2400, '2,400', 'start'], [4800, '4,800', 'middle']].forEach(([v, t, an]) => { b += `<line x1="${lx(v)}" y1="${T}" x2="${lx(v)}" y2="${B}" stroke="#12305A" stroke-dasharray="5 4" stroke-opacity=".5"/><text x="${lx(v) + (an === 'end' ? -3 : an === 'start' ? 3 : 0)}" y="${T - 8}" class="ts" text-anchor="${an}" style="fill:#12305A;font-weight:600">${t}</text>`; });
    [[5.92, '5.92'], [3.2, '3.2'], [1.6, '1.6']].forEach(([v, t]) => { b += `<line x1="${L}" y1="${ly(v)}" x2="${lx(4800)}" y2="${ly(v)}" stroke="#0F4C5C" stroke-dasharray="3 3" stroke-opacity=".6"/><text x="${L - 6}" y="${ly(v) + 4}" class="ts" text-anchor="end" style="fill:#0F4C5C;font-weight:700">${t}</text>`; });
    [10, 30, 100].forEach(v => { b += `<text x="${L - 6}" y="${ly(v) + 4}" class="ts" text-anchor="end">${v}</text>`; });
    [1e3, 1e4, 1e5, 1e6].forEach(v => { b += `<text x="${lx(v)}" y="${B + 16}" class="ts" text-anchor="middle">${fmtN(v)}</text>`; });
    b += `<text x="${(L + Rr) / 2}" y="${B + 36}" class="ts" text-anchor="middle" style="font-weight:700">TPP, log scale</text><g><text x="22" y="${(T + B) / 2}" class="ts" text-anchor="middle" transform="rotate(-90 22 ${(T + B) / 2})" style="font-weight:700">Density, TPP per mm² (log)</text></g>`;
    const lab = { tpuv5e: [-9, 4, 1], h20: [9, 4], mtia2i: [-9, 10, 1], a100: [9, 4], h100: [9, 4], mi300x: [9, 12], tpu7x: [9, -6], rubin: [-9, -6, 1], wse3: [-9, 4, 1], rubin_ultra: [-9, 4, 1] };
    pts.forEach(c => { const e = c.export_control, x = lx(e.tpp), y = ly(Math.min(Math.max(e.performance_density, 1.05), 190)), est = c.applicable_die_area && c.applicable_die_area.mm2; b += `<g class="cpt" data-go="ch:${c.id}" tabindex="0" role="button" aria-label="${esc(c.name)}"><title>${esc(c.name)}: TPP ${fmtN(e.tpp)}, density ${fmtN(e.performance_density, 2)}${est ? ' (die area estimate)' : ''}</title><circle cx="${x}" cy="${y}" r="6.5" fill="${est ? '#fff' : CCOL[cgrp(c)]}" stroke="${CCOL[cgrp(c)]}" stroke-width="${est ? 3 : 1.5}"/>${lab[c.id] ? `<text x="${x + lab[c.id][0]}" y="${y + lab[c.id][1]}" class="ts" text-anchor="${lab[c.id][2] ? 'end' : 'start'}" style="fill:#12305A;font-weight:600">${esc(c.name.replace(/ \(.*\)/, '').replace(/ 80GB SXM| SXM/, ''))}</text>` : ''}</g>`; });
    return `<svg viewBox="0 0 ${W} ${H}" class="fx chipmap" role="img" aria-label="Chips plotted by TPP and performance density against the 3A090.a and 3A090.b bands">${b}</svg>`; };
  const chipBars = k => { const t = CH().cmp[k]; if (!t) return ''; const rows = t.rows, mx = Math.max(...rows.map(r => r.value));
    return `<div class="hbars" role="list" aria-label="${esc(t.title)}">${rows.map(r => { const c = chipById(r.id); return `<button class="hbar" role="listitem" data-go="ch:${r.id}"><span class="hbn">${esc(r.name)}</span><span class="hbt"><i style="width:${Math.max(r.value / mx * 100, 1).toFixed(1)}%;background:${CCOL[c ? cgrp(c) : 'cust']}"></i></span><b>${fmtN(r.value, r.value < 10 ? 2 : 1)}</b></button>`; }).join('')}</div>`; };
  const chipLegend = () => `<p class="chleg">${CGRP.slice(1, 6).map(([k, n]) => `<span><i style="background:${CCOL[k]}"></i>${n}</span>`).join('')}</p>`;
  R.chips = () => { const D = CH(); st.cm = st.cm || 'flops_per_watt'; st.cf = st.cf || 'all';
    const ks = Object.keys(D.cmp); const t = D.cmp[st.cm] || {};
    const list = D.chips.filter(c => st.cf === 'all' || cgrp(c) === st.cf);
    $('#p-chips').innerHTML = `<div class="card"><h2>Chip atlas</h2><p class="lede">${D.chips.length} accelerators, processors and memory generations on one page, so you can see what each costs, how much it computes per watt and per dollar, and where the export-control lines fall. ${md(D.note || '')}</p></div>
      <div class="card"><h3>Where each chip sits against the export rules</h3><p class="sub">Most chips sold since 2023 sit above the 4,800 line; only a few low-bandwidth parts would get case-by-case review for China.</p>${chipLegend()}<div class="fig chscroll">${chipMap()}</div><p class="small chswipe">Swipe sideways to see the whole chart.</p>
      <p class="figcap">How to read it: each dot is a chip; click it for the full card. Moving right means more raw computing power, measured as total processing performance (TPP: dense trillions of operations per second times the bit length, the yardstick in US rule 3A090). Moving up means faster memory (dots on the top edge, such as Cerebras and Groq, keep data in on-chip SRAM, static memory on the die, which is off this scale). Chips right of the 4,800 line are 3A090.a, so they need a licence for many destinations. Under the November 2026 rule, China exports get case-by-case review only inside the shaded box (TPP below 21,000 and memory bandwidth below 6.5 TB/s); everything else faces a presumption of denial. TPP and class are Model arithmetic from published specs, not legal classifications.</p>
      <details class="dsec"><summary>The rules behind the lines</summary><ul class="lessons">${['tpp', 'pd', '3a090a', '3a090b', '3a090c', 'nov2026'].filter(k => D.rules[k]).map(k => `<li>${md(D.rules[k])}</li>`).join('')}</ul><p class="small">Sources: ${(D.rules.sources || []).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>`).join(' · ')}</p></details></div>
      <div class="card"><h3>Performance density and the 3A090 bands</h3><p class="sub">Die area matters only for chips below TPP 4,800; above it, every chip is 3A090.a whatever its size.</p><div class="fig chscroll">${pdMap()}</div><p class="small chswipe">Swipe sideways to see the whole chart.</p>
      <p class="figcap">How to read it: performance density is TPP divided by the applicable die area, the area of logic dies made on a non-planar (FinFET or later) process; HBM memory dies do not count. Gold areas are 3A090.a: TPP of 4,800 or more, or TPP of 1,600 or more with density of at least 5.92. Teal areas are 3A090.b: TPP of 2,400 to 4,800 with density of 1.6 to 5.92, or TPP of 1,600 or more with density of 3.2 to 5.92. So a small, efficient chip such as Google's TPU v5e (TPP 3,152, density about 9.7 on an estimated 325 mm² die) is 3A090.a, while a chip with the same TPP on a larger die could fall to 3A090.b or outside the class. The cluster at TPP 5,000–13,000 and density about 10 is Tenstorrent Blackhole, Groq and Huawei Ascend chips; tap any dot for its card. Hollow dots use Secondary die-area estimates; filled dots use the designer's figures. Classes are Model arithmetic, not legal classifications (<a href="https://www.federalregister.gov/documents/2026/11/19/2026-23529/addressing-remote-access-to-advanced-semiconductors" target="_blank" rel="noopener">Federal Register, 91 FR 74970</a>).</p></div>
      <div class="card"><h3>Compare the chips</h3><div class="chips" role="tablist">${ks.map(k => `<button class="chip" data-cm="${k}" aria-pressed="${k === st.cm}">${esc(D.cmp[k].title)}</button>`).join('')}</div>
      <p class="sub"><b>${esc(t.title || '')}</b>: ${esc(t.unit || '')} <span class="tag">${esc(t.label || 'Model')}</span></p>${chipBars(st.cm)}
      <p class="figcap">How to read it: longer bars are better on this measure; colours follow the legend above. ${md(t.method || '')}${t.sram_rows ? ` Chips that keep their model in on-chip SRAM (static memory on the die) are off this scale: ${t.sram_rows.map(r => `${esc(r.name)} ${fmtN(r.value)}`).join(', ')}.` : ''}</p></div>
      <div class="card"><h3>All entries</h3><div class="chips">${CGRP.map(([k, n]) => `<button class="chip" data-cf="${k}" aria-pressed="${k === st.cf}">${n}</button>`).join('')}</div>
      <div class="chgrid">${list.map(c => `<button class="chcard" data-go="ch:${c.id}" style="border-left-color:${CCOL[cgrp(c)]}"><span class="small">${esc(c.vendor)}${c.forecast ? ' · Forecast' : ''}</span><b>${esc(c.name)}</b><span class="small">${c.export_control && c.export_control.tpp ? 'TPP ' + fmtN(c.export_control.tpp) : c.memory && c.memory.bandwidth_tbs ? c.memory.bandwidth_tbs + ' TB/s per stack' : esc(c.family || '')}${c.tdp_w ? ' · ' + fmtN(c.tdp_w) + ' W' : ''}</span></button>`).join('')}</div></div>
      <div id="chipv"></div>`;
    $$('#p-chips [data-cm]').forEach(b => b.onclick = () => { st.cm = b.dataset.cm; R.chips(); const el = $('#p-chips [data-cm="' + st.cm + '"]'); if (el) el.focus(); });
    $$('#p-chips [data-cf]').forEach(b => b.onclick = () => { st.cf = b.dataset.cf; R.chips(); const el = $('#p-chips [data-cf="' + st.cf + '"]'); if (el) el.focus(); });
    $$('#p-chips g.cpt').forEach(g => g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(g.dataset.go); } });
    if (st.chip) openChip(st.chip, true);
    S.build($('#p-chips'));
  };
  const openChip = (id, quiet) => { const c = chipById(id); if (!c) return; st.chip = id; if (st.tab !== 'chips') show('chips', false); const v = $('#chipv'); if (!v) return;
    const ec = c.export_control || {}, nr = c.november_2026_rule || {}, dv = c.derived || {}, m = c.memory || {}, pr = c.price || {};
    const rows = [['Status', c.status], ['Process and foundry', c.process_and_foundry], ['Die or chiplets', c.die_or_chiplets], ['Transistors', c.transistors_bn ? fmtN(c.transistors_bn, 1) + ' billion' : null], ['Memory', [m.type, m.capacity_gb ? fmtN(m.capacity_gb) + ' GB' : '', m.bandwidth_tbs ? m.bandwidth_tbs + ' TB/s' : '', m.note || ''].filter(Boolean).join(' · ')], ['Interconnect', c.interconnect], ['Power (TDP, thermal design power)', c.tdp_w ? fmtN(c.tdp_w) + ' W' + (c.tdp_note ? ' (' + c.tdp_note + ')' : '') : c.tdp_note], ['Launch', c.launch], ['System form', c.system_form], ['Indicative price', pr.indicative_usd ? 'US$' + fmtN(pr.indicative_usd) + (pr.label ? ' (' + pr.label + ')' : '') + (pr.note ? '. ' + pr.note : '') : pr.note], ['Rental', pr.rent_usd_per_hour ? 'US$' + pr.rent_usd_per_hour + ' per hour' + (pr.rent_label ? ' (' + pr.rent_label + ')' : '') : null]].filter(r => r[1]);
    const dvr = [['8-bit-equivalent dense TFLOPS', dv.fp8_equivalent_dense_tflops], ['TFLOPS per watt (8-bit)', dv.tflops_per_watt_8bit], ['TFLOPS per watt (16-bit)', dv.tflops_per_watt_16bit], ['TFLOPS per US$1,000 (8-bit)', dv.tflops_per_1000usd_8bit], ['TFLOP-hours per rental dollar', dv.tflop_hours_per_usd_rent], ['Bytes of bandwidth per 1,000 FLOP', dv.bytes_per_1000_flop_8bit], ['Ridge point (FLOP per byte)', dv.flop_per_byte_ridge]].filter(r => r[1] != null);
    const mods = (c.mods || []).filter(x => byId[x]);
    v.innerHTML = `<article class="card dd" id="chipart"><p class="eyebrow">Chip atlas · ${esc(c.vendor)} · ${esc(c.family || c.category)}</p><h2>${esc(c.name)}</h2>${c.forecast ? '<p><span class="tag">Forecast</span></p>' : ''}
      <div class="ddgrid"><div><div class="tblw"><table class="tbl"><tbody>${rows.map(r => `<tr><th>${esc(r[0])}</th><td>${md(String(r[1]))}</td></tr>`).join('')}</tbody></table></div>
      ${(c.peak_flops || []).length ? `<h3>Peak throughput</h3><div class="tblw"><table class="tbl"><thead><tr><th>Format</th><th>TFLOPS</th><th>Kind</th></tr></thead><tbody>${c.peak_flops.map(f => `<tr><td>${esc(f.format)}</td><td><b>${fmtN(f.tflops, 1)}</b></td><td>${esc(f.kind)}</td></tr>`).join('')}</tbody></table></div><p class="small">Sparse figures assume half the numbers are zero, so they double the headline; the export rule ignores them.</p>` : ''}</div>
      <div><div class="ecbox"><h3>Export control</h3><p>${eccnTag(ec.eccn_3a090)}</p>${ec.tpp ? `<p>TPP <b>${fmtN(ec.tpp)}</b> <span class="tag">${esc(ec.tpp_label || 'Model')}</span><br><span class="small">${esc(ec.tpp_basis || '')}</span></p>` : ''}${ec.performance_density ? `<p>Performance density <b>${fmtN(ec.performance_density, 2)}</b> <span class="small">(${esc(ec.pd_label || 'Model')})</span></p>` : ''}${c.applicable_die_area ? `<p class="small">Applicable die area: ${c.applicable_die_area.mm2 ? `<b>${fmtN(c.applicable_die_area.mm2)} mm²</b>${c.applicable_die_area.range ? ' (' + esc(c.applicable_die_area.range) + ')' : ''} <span class="tag">${esc(c.applicable_die_area.label || 'Secondary')}</span>` : esc(c.applicable_die_area.label || 'Not disclosed')}${c.applicable_die_area.basis ? '. ' + esc(c.applicable_die_area.basis) : ''}${c.applicable_die_area.source && c.applicable_die_area.source.url ? `. <a href="${esc(c.applicable_die_area.source.url)}" target="_blank" rel="noopener">${esc(c.applicable_die_area.source.name)}</a>` : ''}. Only logic dies on a non-planar process count; HBM memory dies are excluded${c.applicable_die_area.rule && c.applicable_die_area.rule.url ? ` (<a href="${esc(c.applicable_die_area.rule.url)}" target="_blank" rel="noopener">3A090 Technical Note 4</a>)` : ''}.</p>` : ''}<p class="small">${md(ec.reason || '')}${ec.die_area_thresholds ? ' ' + md(String(ec.die_area_thresholds)) : ''}</p></div>
      <div class="ecbox"><h3>The November 2026 rule</h3>${need12(c) ? `<p><b>${fmtN(need12(c))}</b> chips needed to exceed the 12,000,000 aggregate-TPP remote-access threshold <span class="tag">Model</span><br><span class="small">12,000,000 ÷ ${fmtN(ec.tpp)}, rounded down, plus one. The threshold is summed across all D:5- or Macau-headquartered customers of the site, not per customer.</span></p>` : ''}<ul class="lessons">${[['Remote access', nr.remote_access], ['Indonesia, Malaysia, Singapore, Thailand, Brazil', nr.five_countries], ['China', nr.china], ['Note', nr.note]].filter(r => r[1]).map(r => `<li><b>${esc(r[0])}.</b> ${md(r[1])}</li>`).join('')}</ul></div>
      ${dvr.length ? `<h3>Ratios <span class="tag">Model</span></h3><div class="tblw"><table class="tbl"><tbody>${dvr.map(r => `<tr><th>${esc(r[0])}</th><td><b>${fmtN(r[1], 2)}</b></td></tr>`).join('')}</tbody></table></div><p class="small">8-bit-equivalent means TPP ÷ 8, so chips quoted in different number formats are compared on the same basis. The ridge point is how many operations the chip must do on each byte it fetches before memory stops being the bottleneck: the higher it is, the more a workload must reuse data to use the chip fully. Bytes per 1,000 FLOP is the inverse view.</p>` : ''}</div></div>
      ${mods.length ? `<p class="mlinks">${mods.map(x => `<a class="tag ev" href="#" data-go="m:${x}">Module: ${esc(byId[x].t)}</a>`).join(' ')}${ec.tpp ? ' <a class="tag ev" href="#" data-go="tab:controls">Controls</a>' : ''}</p>` : ''}${ec.tpp && (c.peak_flops || []).some(f => f.kind !== 'sparse' && f.bits) ? `<p><button class="btn" data-chl="${esc(c.id)}">Run this chip in the TPP lab</button> <span class="small">Sets the lab to this chip's dense throughput, bit length and die area, with just enough chips to exceed the 12,000,000 remote-access threshold.</span></p>` : ''}
      <p class="small">Sources: ${(c.sources || []).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>`).join(' · ')}</p></article>`;
    setHash('ch/' + id); if (!quiet) { const a = $('#chipart'); if (a) a.scrollIntoView({ block: 'start' }); } };
  const route = () => { let h = ''; try { h = decodeURIComponent(location.hash.slice(1)); } catch (e) {} const [k, id] = h.split('/');
    if (k === 'm' && byId[id]) openMod(id); else if (k === 'g' && gById[id]) { show('learn', false); renderGroupIntro(id); } else if (k === 'd') { show('deep', false); openDD(id); } else if (k === 'l') { show('labs', false); openLab(id); } else if (k === 't') { show('trades', false); openTrade(id); } else if (k === 'x') { show('cases', false); openCase(id); } else if (k === 'v') { show('atlas', false); openTour(id); } else if (k === 'ch') { st.chip = id; show('chips', false); openChip(id); } else if (k === 'f') { openFilm(id); } else if (k === 'fc') { show('fnd', false); if (S.fndOpen) S.fndOpen(id); } else show(TABS.find(x => x[0] === k) ? k : 'start', false); };

  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('bwait'); e.target.classList.add('bin'); io.unobserve(e.target); } }), { threshold: .15 }) : null;
  S.build = root => { if (!io || !root) return; (root.querySelectorAll ? root : document).querySelectorAll('.fig svg.fx:not([data-b])').forEach(s => { s.dataset.b = 1; if (s.querySelector('animateMotion')) return; let i = 0; [...s.children].forEach(c => { if (c.tagName.toLowerCase() !== 'defs') c.style.setProperty('--i', Math.min(i++, 45)); }); s.classList.add('bwait'); io.observe(s); }); };
  const init = () => {
    const tex0 = S.tex; S.tex = el => { const r = tex0 ? tex0(el) : null; try { S.build(el); } catch (e) {} return r; };
    S.G.forEach((g, i) => { gById[g.id] = g; g.n = g.n || String(i + 1); });
    S.M.forEach(m => byId[m.id] = m);
    S.byId = byId;
    header();
    route();
    window.addEventListener('hashchange', route);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
