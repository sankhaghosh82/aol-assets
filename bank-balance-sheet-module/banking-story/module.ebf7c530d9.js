/* Every volume: chapter browser and per-volume labs for the Bank Balance Sheet module */
(function () {
  'use strict';
  const MV = '111b4d9f37';
  const BASE = 'https://sankhaghosh82.github.io/aol-media/bank-balance-sheet-module/mod/';
  const q = (s, r = document) => r.querySelector(s);
  const qa = (s, r = document) => Array.from(r.querySelectorAll(s));
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const VLABEL = { P: 'Primer', ALM: 'ALM', '11': 'Vol 11' };
  const vlab = c => VLABEL[c] || ('Vol ' + c);
  const vshort = n => n.replace(/^Volume \d+: /, '').replace(/^Primer, /, 'Primer ');
  let IDX = null, cur = { v: null, c: null, tab: 'ideas' };
  const cache = {};

  async function loadIdx() {
    if (IDX) return IDX;
    const r = await fetch(BASE + 'index.json?v=' + MV);
    IDX = (await r.json()).vols; return IDX;
  }
  async function loadCh(code, num) {
    const k = code + '-' + num;
    if (!cache[k]) cache[k] = fetch(BASE + 'ch/' + k + '.json?v=' + MV).then(r => { if (!r.ok) throw new Error('missing'); return r.json(); });
    return cache[k];
  }
  const fdur = d => { d = +d; if (!d) return ''; const h = Math.floor(d / 3600), m = Math.round((d % 3600) / 60); return h ? `${h} h ${String(m).padStart(2, '0')} min` : `${m} min`; };
  const volBy = code => IDX.find(v => v.code === code);

  /* ---------- shell ---------- */
  function shell() {
    const el = q('#v-module');
    if (el.dataset.ready) return;
    el.dataset.ready = '1';
    el.innerHTML = `<div class="mod">
      <nav class="mrail" aria-label="Volumes"><p class="mrail__h">Volumes in book order</p><ol id="mrail"></ol></nav>
      <div class="mbody">
        <div class="mtools"><label class="msel">Volume <select id="mvsel"></select></label>
          <label class="mfind">Find a chapter <input id="mfind" type="search" placeholder="Topic, term or chapter title"></label></div>
        <div id="mfindres" class="mfindres" hidden></div>
        <div id="mmain" class="mmain" aria-live="polite"></div>
      </div></div>`;
    q('#mrail').innerHTML = `<li><a href="#m" data-v="">All volumes</a></li>` + IDX.map(v => `<li><a href="#m/${v.code}" data-v="${v.code}"><span class="mrail__c">${E(vlab(v.code))}</span><span class="mrail__n">${E(vshort(v.name))}</span></a></li>`).join('');
    q('#mvsel').innerHTML = `<option value="">All volumes</option>` + IDX.map(v => `<option value="${v.code}">${E(v.name)}</option>`).join('');
    q('#mvsel').onchange = e => { location.hash = e.target.value ? 'm/' + e.target.value : 'm'; };
    const fi = q('#mfind'), fr = q('#mfindres');
    fi.oninput = () => {
      const t = fi.value.trim().toLowerCase();
      if (t.length < 2) { fr.hidden = true; return; }
      const hits = [];
      IDX.forEach(v => v.chs.forEach(c => { const s = (c.title + ' ' + c.kq).toLowerCase(); if (s.includes(t)) hits.push([v, c]); }));
      fr.hidden = false;
      fr.innerHTML = hits.length ? `<p class="hint">${hits.length} chapter${hits.length > 1 ? 's' : ''}</p><ul>` + hits.slice(0, 40).map(([v, c]) => `<li><a href="${chHref(v, c)}">${E(vlab(v.code))} · Ch ${E(c.num)}: ${E(c.title)}</a></li>`).join('') + '</ul>' : '<p class="hint">No chapter matches that term.</p>';
    };
    fr.onclick = e => { if (e.target.closest('a')) { fr.hidden = true; fi.value = ''; } };
  }
  const chHref = (v, c) => c.cc ? '#' + c.cc : `#m/${v.code}/${c.num}`;

  function markRail() {
    qa('#mrail a').forEach(a => a.setAttribute('aria-current', a.dataset.v === (cur.v || '') ? 'true' : 'false'));
    q('#mvsel').value = cur.v || '';
  }

  /* ---------- overview ---------- */
  function overview() {
    const tot = IDX.reduce((a, v) => a + v.chs.length, 0);
    const lec = IDX.reduce((a, v) => a + v.chs.filter(c => c.lec).length, 0);
    q('#mmain').innerHTML = `<div class="mhead"><p class="eyebrow">The whole module</p><h2>Seventeen volumes, ${tot} chapters</h2>
      <p class="lede2">Each chapter page brings together its key question, the teaching slides grouped by section, its figures with explanations, the key formulas, the recap, worked examples, recall cards and links to its lecture, slides and primer pages. Each volume has an interactive model built on Meridian Bank Group, the running example of the book. ${lec} chapters have a recorded lecture.</p></div>
      <div class="vgrid">${IDX.map((v, i) => `<a class="vcard" href="#m/${v.code}"><span class="vcard__k">${i + 1}. ${E(vlab(v.code))}</span><b>${E(vshort(v.name))}</b><span class="vcard__m">${v.chs.length} chapters${LABS[v.code] ? ' · interactive model' : ''}</span><span class="vcard__l">${E(LABS[v.code] ? LABS[v.code].t : 'Map, patterns, liquidity and all banks')}</span></a>`).join('')}</div>`;
  }

  /* ---------- volume ---------- */
  function volume(v) {
    const lab = LABS[v.code];
    const cards = v.chs.map(c => {
      const country = !!c.cc;
      const meta = country ? 'Opens the country story' : [c.ns ? c.ns + ' slides' : '', c.nf ? c.nf + ' figures' : '', c.nw ? c.nw + ' worked examples' : '', c.lec ? 'lecture ' + fdur(c.lec.d) : ''].filter(Boolean).join(' · ');
      return `<a class="ccard${country ? ' ccard--country' : ''}" href="${chHref(v, c)}"><span class="ccard__n">Chapter ${E(c.num)}</span><b>${E(c.title)}</b>${c.kq && !country ? `<span class="ccard__q">${E(c.kq)}</span>` : ''}<span class="ccard__m">${E(meta)}</span></a>`;
    }).join('');
    const v11 = v.code === '11' ? `<div class="mnote"><p>Chapters 1 to 7 and 39 are general chapters with full pages here. Chapters 8 to 38 are the country chapters: each opens that banking system's story, banks and numbers.</p>
      <div class="mbtns"><button class="btn btn--ghost" data-go="map">World map</button><button class="btn btn--ghost" data-go="global">Global liquidity</button><button class="btn btn--ghost" data-go="patterns">Patterns across banks</button><button class="btn btn--ghost" data-go="table">All banks</button></div></div>` : '';
    q('#mmain').innerHTML = `<div class="mhead"><p class="eyebrow">${E(vlab(v.code))} · ${v.chs.length} chapters</p><h2>${E(v.name)}</h2>
      ${lab ? `<div class="mbtns"><a class="btn" href="#m/${v.code}/lab">Open the model: ${E(lab.t)}</a></div>` : ''}</div>${v11}
      <div class="cgrid">${cards}</div>`;
    qa('[data-go]').forEach(b => b.onclick = () => { history.replaceState(null, '', location.pathname); window.showView(b.dataset.go); });
  }

  function volLab(v) {
    const lab = LABS[v.code];
    q('#mmain').innerHTML = `<nav class="mcrumb"><a href="#m">All volumes</a> / <a href="#m/${v.code}">${E(v.name)}</a> / Model</nav>
      <div class="mhead"><p class="eyebrow">Interactive model · ${E(vlab(v.code))}</p><h2>${E(lab.t)}</h2></div><div id="mlab"></div>`;
    lab.f(q('#mlab'));
  }

  /* ---------- chapter ---------- */
  const TABS = [['ideas', 'Key ideas'], ['figs', 'Figures'], ['kf', 'Key formulas'], ['recap', 'Recap'], ['wx', 'Worked examples'], ['cards', 'Recall cards'], ['lab', 'Model']];
  async function chapter(v, num) {
    const ci = v.chs.findIndex(c => c.num === num);
    const c = v.chs[ci];
    if (!c) { volume(v); return; }
    if (c.cc) { window.openCountry(c.cc); volume(v); return; }
    q('#mmain').innerHTML = '<p class="hint">Loading the chapter…</p>';
    let d;
    try { d = await loadCh(v.code, num); } catch (e) { q('#mmain').innerHTML = '<p class="hint">This chapter could not be loaded. Please reload the page.</p>'; return; }
    if (cur.v !== v.code || cur.c !== num) return;
    const prev = v.chs[ci - 1], next = v.chs[ci + 1];
    const btns = [];
    if (c.lec) btns.push(`<a class="btn" href="${E(c.lec.u)}" target="_blank" rel="noopener">Watch the lecture (${E(fdur(c.lec.d))})</a>`);
    if (c.deck) btns.push(`<a class="btn btn--ghost" href="${/Slides-12-Volume-11/.test(c.deck[0]) ? 'https://github.com/sankhaghosh82/aol-media/releases/download/bank-media/' : 'https://sankhaghosh82.github.io/aol-media/bank-balance-sheet-module/pdf/slides/'}${E(c.deck[0])}#page=${c.deck[1]}" target="_blank" rel="noopener">Lecture slides</a>`);
    if (c.p0) btns.push(`<a class="btn btn--ghost" href="https://github.com/sankhaghosh82/aol-media/releases/download/bank-media/Bank-Balance-Sheet-Consolidated-Primer.pdf#page=${c.p0}" target="_blank" rel="noopener">Primer, page ${c.p0}</a>`);
    const avail = { ideas: d.slides.length, figs: d.figs.length, kf: d.kf.length, recap: d.recap.length + d.rt.length, wx: d.wx.length, cards: d.slides.filter(s => s.r || s.i).length, lab: !!LABS[v.code] };
    if (!avail[cur.tab]) cur.tab = 'ideas';
    q('#mmain').innerHTML = `<nav class="mcrumb"><a href="#m">All volumes</a> / <a href="#m/${v.code}">${E(v.name)}</a> / Chapter ${E(num)}</nav>
      <div class="mhead"><p class="eyebrow">${E(vlab(v.code))} · Chapter ${E(num)}</p><h2>${E(d.title)}</h2>
      ${d.kq ? `<p class="kq"><span>Key question</span>${E(d.kq)}</p>` : ''}
      <div class="mbtns">${btns.join('')}</div></div>
      <div class="ctabs" role="tablist">${TABS.filter(([k]) => avail[k]).map(([k, l]) => `<button role="tab" data-t="${k}" aria-selected="${k === cur.tab}">${l}${typeof avail[k] === 'number' ? ` <span class="ctabs__n">${avail[k]}</span>` : ''}</button>`).join('')}</div>
      <div id="cpanel" class="cpanel"></div>
      <nav class="cnext">${prev ? `<a href="${chHref(v, prev)}">← Chapter ${E(prev.num)}: ${E(prev.title)}</a>` : '<span></span>'}${next ? `<a href="${chHref(v, next)}">Chapter ${E(next.num)}: ${E(next.title)} →</a>` : ''}</nav>`;
    qa('.ctabs button').forEach(b => b.onclick = () => { cur.tab = b.dataset.t; qa('.ctabs button').forEach(x => x.setAttribute('aria-selected', x === b)); panel(v, c, d); });
    panel(v, c, d);
    if (window.AOL_ADDON) {
      try {
        const id = v.code + '-' + num, C = window.AOL_ADDON_CFG || {}, host = document.createElement('div');
        host.className = 'aoladd'; host.id = 'aoladd'; q('#mmain .cnext').before(host);
        const byId = {}; IDX.forEach(w => w.chs.forEach(x => { if (!x.cc) byId[w.code + '-' + x.num] = { code: vlab(w.code) + ' · Ch ' + x.num, t: x.title }; }));
        window.AOL_ADDON.mount(host, { id, title: d.title, code: vlab(v.code) + ' · Ch ' + num, byId, onGo: k => { location.hash = '#m/' + k.replace('-', '/'); }, pk: (C.pk || {})[id] });
      } catch (err) { console.error(err); }
    }
  }

  function panel(v, c, d) {
    const p = q('#cpanel');
    const t = cur.tab;
    if (t === 'ideas') p.innerHTML = ideas(d);
    else if (t === 'figs') p.innerHTML = `<div class="fgrid">${d.figs.map((f, i) => `<figure class="fcard"><a href="${BASE}fig/${f.src}" target="_blank" rel="noopener"><img loading="lazy" src="${BASE}fig/${f.src}" alt="${E(f.cap)}"></a>
        <figcaption><b>Figure ${i + 1}.</b> ${E(f.cap)}</figcaption>${f.shows ? `<p>${E(f.shows)}</p>` : ''}${f.notice && f.notice.length ? `<ul>${f.notice.map(n => `<li>${E(n)}</li>`).join('')}</ul>` : ''}${f.i ? `<p class="intu"><span>Intuition</span>${E(f.i)}</p>` : ''}</figure>`).join('')}</div>`;
    else if (t === 'kf') p.innerHTML = `<div class="tablewrap"><table class="grid kf"><thead><tr><th>Quantity</th><th>Formula</th><th>Worked number</th></tr></thead><tbody>${d.kf.map(r => `<tr><td>${E(r[0])}</td><td class="mono">${E(r[1])}</td><td>${E(r[2])}</td></tr>`).join('')}</tbody></table></div>`;
    else if (t === 'recap') p.innerHTML = `<div class="recap">${d.recap.map(([h, b]) => `<div class="rcard">${h ? `<h4>${E(h)}</h4>` : ''}<p>${E(b)}</p></div>`).join('')}</div>${d.rt.map(tb => `<div class="tablewrap"><table class="grid">${tb.cap ? `<caption>${E(tb.cap)}</caption>` : ''}<thead><tr>${tb.c.map(x => `<th>${E(x)}</th>`).join('')}</tr></thead><tbody>${tb.r.map(r => `<tr>${r.map(x => `<td>${E(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`).join('')}`;
    else if (t === 'wx') { p.innerHTML = d.wx.map((w, i) => wx(w, i)).join(''); wireWx(p); }
    else if (t === 'cards') { const cs = d.slides.filter(s => s.r || s.i); p.innerHTML = `<p class="hint">Read the title, recall the point, then tap the card to check.</p><div class="flips">${cs.map(s => `<button class="flip" aria-pressed="false"><span class="flip__f"><span class="flip__k">${E(s.s || '')}</span>${E(s.t)}</span><span class="flip__b">${s.r ? `<b>Remember.</b> ${E(s.r)}` : ''}${s.i ? `<br><b>Intuition.</b> ${E(s.i)}` : ''}</span></button>`).join('')}</div>`; qa('.flip', p).forEach(b => b.onclick = () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')); }
    else if (t === 'lab') { p.innerHTML = `<h3 class="labt">${E(LABS[v.code].t)}</h3><div id="mlab"></div>`; LABS[v.code].f(q('#mlab', p)); }
  }

  function ideas(d) {
    const pages = {}; (d.secs || []).forEach(([h, pg]) => { pages[h] = pg; });
    const groups = [];
    d.slides.forEach(s => { const k = s.s || ''; let g = groups.find(x => x.k === k); if (!g) groups.push(g = { k, s: [] }); g.s.push(s); });
    return groups.map(g => `<section class="isec"><h3>${E(g.k || 'Overview')}${pages[g.k] ? ` <a class="pg" href="https://github.com/sankhaghosh82/aol-media/releases/download/bank-media/Bank-Balance-Sheet-Consolidated-Primer.pdf#page=${pages[g.k]}" target="_blank" rel="noopener">primer p. ${pages[g.k]}</a>` : ''}</h3>
      <div class="icards" style="grid-template-columns:minmax(0,1fr)">${g.s.map(s => slide(s)).join('')}</div></section>`).join('');
  }
  function slide(s) {
    const more = [];
    if (s.p && s.p.length) more.push(`<ul>${s.p.map(x => `<li>${E(x)}</li>`).join('')}</ul>`);
    if (s.n) more.push(`<ol class="flow">${s.n.map(([h, t]) => `<li><b>${E(h)}</b><span>${E(t)}</span></li>`).join('')}</ol>`);
    if (s.tb) more.push(`<div class="tablewrap"><table class="grid"><thead><tr>${s.tb.c.map(x => `<th>${E(x)}</th>`).join('')}</tr></thead><tbody>${s.tb.r.map(r => `<tr>${(Array.isArray(r) ? r : [r]).map(x => `<td>${E(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
    if (s.e) more.push(`<p class="ex"><span>Example</span>${E(s.e)}</p>`);
    if (s.i) more.push(`<p class="intu"><span>Intuition</span>${E(s.i)}</p>`);
    if (s.r) more.push(`<p class="rem"><span>Remember</span>${E(s.r)}</p>`);
    return `<details class="icard"><summary><b>${E(s.t)}</b>${s.l ? `<span>${E(s.l)}</span>` : ''}</summary>${more.join('')}</details>`;
  }
  function wx(w, i) {
    return `<article class="wx" data-n="0"><h3>Example ${i + 1}. ${E(w.title)}</h3><p>${E(w.scenario)}</p><p class="wxq"><b>Question.</b> ${E(w.question)}</p>
      ${w.givens && w.givens.length ? `<div class="tablewrap"><table class="grid"><thead><tr><th>Given</th><th>Value</th><th>What it means</th></tr></thead><tbody>${w.givens.map(g => `<tr><td>${E(g[0])}</td><td class="mono">${E(g[1])}</td><td>${E(g[2] || '')}</td></tr>`).join('')}</tbody></table></div>` : ''}
      ${w.approach ? `<p><b>Approach.</b> ${E(w.approach)}</p>` : ''}${w.common_error ? `<p class="cerr"><span>Common error</span>${E(w.common_error)}</p>` : ''}
      <ol class="wxsteps">${(w.steps || []).map(s => `<li hidden><b>${E(s.step)}</b><div class="mono">${E(s.calc)}</div><div>= <b>${E(s.result)}</b></div>${s.meaning ? `<p>${E(s.meaning)}</p>` : ''}${s.check ? `<p class="hint">Calculator check: <span class="mono">${E(s.check)}</span></p>` : ''}</li>`).join('')}</ol>
      <p class="wxa" hidden><b>Answer.</b> ${E(w.answer)}</p>
      <div class="mbtns"><button class="btn wxnext">Show the first step</button><button class="btn btn--ghost wxall">Show all steps</button></div></article>`;
  }
  function wireWx(p) {
    qa('.wx', p).forEach(a => {
      const steps = qa('.wxsteps li', a), ans = q('.wxa', a), nb = q('.wxnext', a);
      const upd = n => { steps.forEach((s, i) => s.hidden = i >= n); ans.hidden = n < steps.length; a.dataset.n = n; nb.hidden = n >= steps.length; nb.textContent = n === 0 ? 'Show the first step' : 'Next step'; q('.wxall', a).hidden = n >= steps.length; };
      nb.onclick = () => upd(+a.dataset.n + 1); q('.wxall', a).onclick = () => upd(steps.length);
    });
  }

  /* ---------- routing ---------- */
  async function route() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (!(h === 'm' || h.startsWith('m/'))) return false;
    await loadIdx(); shell();
    window.showView('module');
    const [, vc, cn] = h.split('/');
    const v = vc ? volBy(vc) : null;
    cur.v = v ? v.code : null; cur.c = cn || null;
    markRail();
    if (!v) overview(); else if (cn === 'lab' && LABS[v.code]) volLab(v); else if (cn) await chapter(v, cn); else volume(v);
    const top = q('#v-module').getBoundingClientRect().top;
    if (top < 0) window.scrollTo({ top: window.scrollY + top - 8 });
    return true;
  }
  async function boot() {
    const tab = q('.tabs button[data-view="module"]');
    if (tab) tab.addEventListener('click', () => { if (!location.hash.startsWith('#m')) { history.replaceState(null, '', '#m'); route(); } });
    window.addEventListener('hashchange', route);
    const h = location.hash.slice(1);
    if (!h || h === 'm' || h.startsWith('m/')) { if (!h) history.replaceState(null, '', '#m'); await route(); }
    else { await loadIdx(); shell(); overview(); markRail(); }
  }

  /* =================== Models =================== */
  const pc = (x, d = 2) => (x * 100).toFixed(d) + '%';
  const bn = (x, d = 2) => (x < 0 ? '−' : '') + Math.abs(x).toFixed(d) + 'bn';
  const sg = (x, d = 2) => (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(d);
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

  function model(el, cfg) {
    const st = {}; cfg.inputs.forEach(i => st[i.k] = i.v);
    el.innerHTML = `<div class="lab">${cfg.intro ? `<p class="labi">${cfg.intro}</p>` : ''}
      <div class="lab__in">${cfg.inputs.map(i => `<label class="sl"><span class="sl__l">${i.l}</span><input type="range" min="${i.min}" max="${i.max}" step="${i.s}" value="${i.v}" data-k="${i.k}"><output data-o="${i.k}"></output></label>`).join('')}
        <button class="btn btn--ghost lab__reset">Reset to Meridian</button></div>
      <div class="lab__out"></div><div class="lab__ch"></div><p class="lab__note"></p></div>`;
    const draw = () => {
      cfg.inputs.forEach(i => q(`[data-o="${i.k}"]`, el).textContent = (i.f || (x => x))(st[i.k]));
      const r = cfg.calc(st);
      q('.lab__out', el).innerHTML = r.outs.map(([l, v, c]) => `<div class="lk${c ? ' lk--' + c : ''}"><span>${l}</span><b>${v}</b></div>`).join('');
      q('.lab__note', el).innerHTML = r.note || '';
      const ch = q('.lab__ch', el); ch.innerHTML = '';
      if (r.chart) r.chart(ch);
    };
    qa('input[type=range]', el).forEach(inp => inp.oninput = () => { st[inp.dataset.k] = +inp.value; draw(); });
    q('.lab__reset', el).onclick = () => { cfg.inputs.forEach(i => { st[i.k] = i.v; q(`[data-k="${i.k}"]`, el).value = i.v; }); draw(); };
    draw();
  }
  function multi(el, parts) {
    el.innerHTML = parts.map((p, i) => `<section class="labpart"><h4>${p.h}</h4><div data-part="${i}"></div></section>`).join('');
    parts.forEach((p, i) => model(q(`[data-part="${i}"]`, el), p));
  }

  /* charts with d3 */
  function chart(host, o) {
    const W = 640, H = o.h || 260, m = { l: 52, r: 16, t: 14, b: 38 };
    const svg = d3.select(host).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('class', 'lchart').attr('role', 'img').attr('aria-label', o.aria || 'Chart');
    const all = o.series.flatMap(s => s.pts);
    const xs = d3.scaleLinear().domain(o.xd || d3.extent(all, p => p[0])).range([m.l, W - m.r]);
    let yd = o.yd || d3.extent(all.map(p => p[1]).concat((o.hl || []).map(h => h.y)));
    if (!o.yd) { const pad = (yd[1] - yd[0]) * 0.08 || 1; yd = [yd[0] - pad, yd[1] + pad]; }
    const ys = d3.scaleLinear().domain(yd).range([H - m.b, m.t]);
    svg.append('g').attr('class', 'ax').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(xs).ticks(6).tickFormat(o.xf || null));
    svg.append('g').attr('class', 'ax').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(ys).ticks(5).tickFormat(o.yf || null));
    if (o.xl) svg.append('text').attr('class', 'axl').attr('x', W - m.r).attr('y', H - 6).attr('text-anchor', 'end').text(o.xl);
    if (o.yl) svg.append('text').attr('class', 'axl').attr('x', m.l + 4).attr('y', m.t + 4).text(o.yl);
    (o.hl || []).forEach(h => { svg.append('line').attr('class', 'hl ' + (h.c || '')).attr('x1', m.l).attr('x2', W - m.r).attr('y1', ys(h.y)).attr('y2', ys(h.y)); svg.append('text').attr('class', 'hlt').attr('x', W - m.r - 4).attr('y', ys(h.y) - 4).attr('text-anchor', 'end').text(h.l); });
    if (o.vl != null) svg.append('line').attr('class', 'vl').attr('x1', xs(o.vl)).attr('x2', xs(o.vl)).attr('y1', m.t).attr('y2', H - m.b);
    const line = d3.line().x(p => xs(p[0])).y(p => ys(p[1])).curve(o.step ? d3.curveStepAfter : d3.curveMonotoneX);
    o.series.forEach((s, i) => svg.append('path').attr('class', 'sr s' + (s.c != null ? s.c : i)).attr('d', line(s.pts)));
    (o.dots || []).forEach(dp => svg.append('circle').attr('class', 'dotp').attr('cx', xs(dp[0])).attr('cy', ys(dp[1])).attr('r', 5));
    const lg = o.series.filter(s => s.l);
    if (lg.length) d3.select(host).append('div').attr('class', 'lleg').html(lg.map((s, i) => `<span><i class="s${s.c != null ? s.c : o.series.indexOf(s)}"></i>${E(s.l)}</span>`).join(''));
  }
  function bars(host, o) {
    const narrow = host.clientWidth && host.clientWidth < 520;
    const W = 640, H = (o.h || 240) + (narrow ? 70 : 0), m = { l: 52, r: 12, t: 16, b: narrow ? 116 : 46 };
    const svg = d3.select(host).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('class', 'lchart').attr('role', 'img').attr('aria-label', o.aria || 'Bar chart');
    const xs = d3.scaleBand().domain(o.b.map(b => b.l)).range([m.l, W - m.r]).padding(0.28);
    const vals = o.b.flatMap(b => [b.v, b.ref || 0, 0]);
    const ys = d3.scaleLinear().domain(o.yd || [Math.min(0, d3.min(vals)), d3.max(vals) * 1.12 || 1]).range([H - m.b, m.t]);
    svg.append('g').attr('class', 'ax').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(ys).ticks(5).tickFormat(o.yf || null));
    const xa = svg.append('g').attr('class', 'ax axb').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(xs));
    if (narrow) xa.selectAll('text').attr('text-anchor', 'end').attr('transform', 'rotate(-40)').attr('dx', '-.4em').attr('dy', '.5em');
    o.b.forEach(b => {
      const y0 = ys(0), y1 = ys(b.v);
      svg.append('rect').attr('class', 'bar ' + (b.c || '')).attr('x', xs(b.l)).attr('width', xs.bandwidth()).attr('y', Math.min(y0, y1)).attr('height', Math.abs(y1 - y0));
      svg.append('text').attr('class', 'bt').attr('x', xs(b.l) + xs.bandwidth() / 2).attr('y', Math.min(y0, y1) - 4).attr('text-anchor', 'middle').text(b.t != null ? b.t : '');
      if (b.ref != null) svg.append('line').attr('class', 'refl').attr('x1', xs(b.l) - 4).attr('x2', xs(b.l) + xs.bandwidth() + 4).attr('y1', ys(b.ref)).attr('y2', ys(b.ref));
    });
  }

  /* normal distribution */
  const ncdf = x => { const t = 1 / (1 + 0.2316419 * Math.abs(x)); const d = 0.3989422804014327 * Math.exp(-x * x / 2); const p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return x > 0 ? 1 - p : p; };
  const ninv = p => {
    const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239], b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572], c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783], d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
    const pl = 0.02425; let qq, r;
    if (p < pl) { qq = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * qq + c[1]) * qq + c[2]) * qq + c[3]) * qq + c[4]) * qq + c[5]) / ((((d[0] * qq + d[1]) * qq + d[2]) * qq + d[3]) * qq + 1); }
    if (p <= 1 - pl) { qq = p - 0.5; r = qq * qq; return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * qq / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); }
    qq = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * qq + c[1]) * qq + c[2]) * qq + c[3]) * qq + c[4]) * qq + c[5]) / ((((d[0] * qq + d[1]) * qq + d[2]) * qq + d[3]) * qq + 1);
  };
  const irbK = (PD, LGD, M) => { const R = 0.12 * (1 - Math.exp(-50 * PD)) / (1 - Math.exp(-50)) + 0.24 * (1 - (1 - Math.exp(-50 * PD)) / (1 - Math.exp(-50))); const b = Math.pow(0.11852 - 0.05478 * Math.log(PD), 2); return LGD * (ncdf((ninv(PD) + Math.sqrt(R) * ninv(0.999)) / Math.sqrt(1 - R)) - PD) * (1 + (M - 2.5) * b) / (1 - 1.5 * b); };

  const M = { A: 500, RWA: 195.2, CET1: 22.47, T1: 27.47, TC: 33.46, TE: 30, LE: 525, P: 4.5, EA: 445, HQLA: 102.5, NCO: 55.5 };
  const bp = x => (x >= 0 ? '+' : '−') + Math.abs(x) + 'bp';

  const LABS = {
    P: { t: 'The balance-sheet machine: a rate shock and a credit loss', f: el => model(el, {
      intro: 'Move rates and losses and watch the three channels of the Primer at once: net interest income through the repricing gap, other comprehensive income through bonds held at fair value, and the CET1 ratio against the 9.34% trigger for limits on distributions (the maximum distributable amount, MDA).',
      inputs: [{ k: 'd', l: 'Parallel rate shock', min: -300, max: 300, s: 25, v: 100, f: bp }, { k: 'rsa', l: 'Assets repricing within a year (bn)', min: 150, max: 330, s: 1, v: 239 }, { k: 'rsl', l: 'Liabilities repricing within a year (bn)', min: 150, max: 330, s: 1, v: 223 }, { k: 'b', l: 'Share of the shock passed to those liabilities', min: 0, max: 1, s: 0.05, v: 1, f: x => pc(x, 0) }, { k: 'L', l: 'Credit loss before tax (bn)', min: 0, max: 20, s: 0.5, v: 0 }],
      calc: s => { const dr = s.d / 1e4, gap = s.rsa - s.b * s.rsl, nii = 11.34 + gap * dr, oci = -40 * 4 * dr * 0.75, cet = M.CET1 + oci - 0.75 * s.L, r = cet / M.RWA;
        return { outs: [['Net interest income', bn(nii)], ['Net interest margin', pc(nii / M.EA)], ['Bond revaluation after tax', bn(oci)], ['CET1', bn(cet)], ['CET1 ratio', pc(r), r < 0.0934 ? 'bad' : 'good'], ['Headroom to MDA trigger', bn(cet - 0.0934 * M.RWA), cet < 0.0934 * M.RWA ? 'bad' : '']],
          note: `The one-year gap is ${gap.toFixed(1)}bn, so each 100bp adds ${(gap / 100).toFixed(2)}bn of income. The same shock moves the 40bn of four-year bonds at fair value by ${bn(oci)} after tax, straight into CET1. ${r < 0.0934 ? 'The ratio is now below the MDA trigger: dividends, AT1 coupons and bonuses are restricted.' : 'The ratio stays above the 9.34% MDA trigger.'}`,
          chart: h => chart(h, { aria: 'Net interest income against the rate shock', series: [{ pts: d3.range(-300, 301, 25).map(x => [x, 11.34 + gap * x / 1e4]), l: 'Net interest income (bn)' }], dots: [[s.d, nii]], xl: 'Rate shock (bp)', yl: 'bn' }) };
      } }) },
    1: { t: 'Capital stack, buffers and the MDA trigger', f: el => model(el, {
      intro: 'Each tier of capital must cover Pillar 1, its share of the Pillar 2 requirement (P2R) and the combined buffer (CBR). The binding tier sets the distance to restrictions on distributions.',
      inputs: [{ k: 'rwa', l: 'Risk-weighted assets (bn)', min: 150, max: 260, s: 0.5, v: 195.2 }, { k: 'L', l: 'Loss before tax (bn)', min: 0, max: 20, s: 0.25, v: 0 }, { k: 'at1', l: 'Additional Tier 1 (bn)', min: 0, max: 10, s: 0.25, v: 5 }, { k: 't2', l: 'Tier 2 (bn)', min: 0, max: 12, s: 0.25, v: 5.99 }, { k: 'p2r', l: 'Pillar 2 requirement', min: 0, max: 4, s: 0.25, v: 1.5, f: x => x.toFixed(2) + '%' }, { k: 'ccyb', l: 'Countercyclical buffer', min: 0, max: 2.5, s: 0.25, v: 0.5, f: x => x.toFixed(2) + '%' }, { k: 'sys', l: 'Systemic buffer', min: 0, max: 3.5, s: 0.25, v: 1, f: x => x.toFixed(2) + '%' }],
      calc: s => { const cbr = 2.5 + s.ccyb + s.sys, cet = M.CET1 - 0.75 * s.L, t1 = cet + s.at1, tc = t1 + s.t2;
        const req = [4.5 + Math.round(56.25 * s.p2r) / 100 + cbr, 6 + 0.75 * s.p2r + cbr, 8 + s.p2r + cbr].map(x => x / 100), have = [cet, t1, tc];
        const hd = have.map((x, i) => x - req[i] * s.rwa), bi = hd.indexOf(Math.min(...hd)), names = ['CET1', 'Tier 1', 'Total capital'];
        return { outs: [['CET1 ratio', pc(cet / s.rwa), cet / s.rwa < req[0] ? 'bad' : ''], ['Tier 1 ratio', pc(t1 / s.rwa)], ['Total capital ratio', pc(tc / s.rwa)], ['CET1 MDA trigger', pc(req[0])], ['Binding tier', names[bi]], ['Headroom', bn(hd[bi]), hd[bi] < 0 ? 'bad' : 'good'], ['Leverage ratio', pc(t1 / M.LE)]],
          note: `Combined buffer ${cbr.toFixed(2)}%. The CET1 trigger is 4.5% + ${(Math.round(56.25 * s.p2r) / 100).toFixed(2)}% + ${cbr.toFixed(2)}% = ${pc(req[0])}. ${names[bi]} binds with ${bn(hd[bi])} of room${hd[bi] < 0 ? ': the bank is inside its buffers and its distributions are capped' : ''}. A shortfall in AT1 or Tier 2 must be filled with CET1, which is why thin AT1 makes the Tier 1 test bind.`,
          chart: h => bars(h, { aria: 'Capital ratios against requirements', b: names.map((n, i) => ({ l: n, v: have[i] / s.rwa * 100, ref: req[i] * 100, t: (have[i] / s.rwa * 100).toFixed(2) + '%', c: have[i] / s.rwa < req[i] ? 'neg' : '' })), yf: x => x + '%' }) };
      } }) },
    2: { t: 'The liquidity coverage and net stable funding ratios', f: el => model(el, {
      intro: 'High-quality liquid assets (HQLA) after haircuts and caps, against 30-day stressed net outflows; inflows count only up to 75% of outflows. The net stable funding ratio (NSFR) compares available with required stable funding.',
      inputs: [{ k: 'l1', l: 'Level 1 assets (bn)', min: 20, max: 140, s: 1, v: 84 }, { k: 'l2a', l: 'Level 2A assets before 15% haircut (bn)', min: 0, max: 80, s: 1, v: 20 }, { k: 'l2b', l: 'Level 2B assets before 50% haircut (bn)', min: 0, max: 40, s: 0.5, v: 3 }, { k: 'out', l: 'Stressed outflows (bn)', min: 40, max: 160, s: 0.5, v: 74.5 }, { k: 'inf', l: 'Inflows (bn)', min: 0, max: 100, s: 0.5, v: 19 }, { k: 'asf', l: 'Available stable funding (bn)', min: 250, max: 420, s: 0.5, v: 360.5 }, { k: 'rsf', l: 'Required stable funding (bn)', min: 180, max: 320, s: 0.25, v: 236.75 }],
      calc: s => { const A1 = s.l1, A2a = s.l2a * 0.85, A2b = s.l2b * 0.5;
        const adj15 = Math.max(A2b - 15 / 85 * (A1 + A2a), A2b - 15 / 60 * A1, 0), adj40 = Math.max(A2a + A2b - adj15 - 2 / 3 * A1, 0);
        const hq = A1 + A2a + A2b - adj15 - adj40, inc = Math.min(s.inf, 0.75 * s.out), nco = s.out - inc, lcr = hq / nco, nsfr = s.asf / s.rsf;
        return { outs: [['HQLA', bn(hq)], ['Cap adjustments', bn(adj15 + adj40)], ['Net outflows', bn(nco)], ['LCR', pc(lcr, 0), lcr < 1 ? 'bad' : 'good'], ['NSFR', pc(nsfr, 0), nsfr < 1 ? 'bad' : 'good'], ['Surplus over 100% LCR', bn(hq - nco)]],
          note: `${inc < s.inf ? 'The 75% inflow cap binds, so extra inflows no longer help. ' : ''}${adj15 + adj40 > 0 ? 'The Level 2 caps bind: more Level 2 assets add nothing until Level 1 grows. ' : ''}Meridian starts at 102.5 / 55.5 = 185% and 360.5 / 236.75 = 152%.`,
          chart: h => bars(h, { aria: 'HQLA by level and net outflows', b: [{ l: 'Level 1', v: A1, t: A1.toFixed(1) }, { l: 'Level 2A', v: A2a, t: A2a.toFixed(1) }, { l: 'Level 2B', v: A2b, t: A2b.toFixed(1) }, { l: 'HQLA', v: hq, t: hq.toFixed(1), c: 'pos' }, { l: 'Net outflows', v: nco, t: nco.toFixed(1), c: 'neg' }] }) };
      } }) },
    ALM: { t: 'Survival horizon and transfer pricing', f: el => multi(el, [
      { h: 'How many days can the bank survive?', intro: 'Cumulative stressed outflows rise fast in the first week and then at about 1.7bn a day. The counterbalancing capacity (CBC) is the buffer plus management actions that can be taken from day 21. The survival horizon is the first day outflows exceed capacity.',
        inputs: [{ k: 'cbc', l: 'Liquidity buffer (bn)', min: 50, max: 180, s: 0.5, v: 102.5 }, { k: 'sev', l: 'Severity of outflows', min: 0.5, max: 1.6, s: 0.05, v: 1, f: x => x.toFixed(2) + '×' }, { k: 'act', l: 'Management actions from day 21 (bn)', min: 0, max: 60, s: 1, v: 0 }, { k: 'tgt', l: 'Survival target (days)', min: 30, max: 120, s: 1, v: 60 }],
        calc: s => { const O = t => s.sev * (21.9 * (1 - Math.exp(-t / 1.5)) + 1.7 * t), C = t => s.cbc + (t >= 21 ? s.act * Math.min(1, (t - 20) / 30) : 0);
          let day = null; for (let t = 1; t <= 365; t++) if (O(t) > C(t)) { day = t; break; }
          return { outs: [['Day-7 outflow', bn(O(7), 1)], ['Day-30 outflow', bn(O(30), 1)], ['Front-loading (day 7 / day 30)', pc(O(7) / O(30), 0)], ['Survival horizon', day ? 'day ' + day : 'beyond a year', day && day < s.tgt ? 'bad' : 'good'], ['Buffer needed for target', bn(Math.max(0, O(s.tgt) - (C(s.tgt) - s.cbc)), 1)]],
            note: `With a 102.5bn buffer, no actions and the base severity the bank lasts to day 48, the chapter's answer. Each extra billion of outflow after day 30 costs about ${(0.6 / s.sev).toFixed(1)} days of survival.`,
            chart: h => chart(h, { aria: 'Cumulative outflows against capacity', series: [{ pts: d3.range(0, 121).map(t => [t, O(t)]), l: 'Cumulative stressed outflows' }, { pts: d3.range(0, 121).map(t => [t, C(t)]), l: 'Counterbalancing capacity', c: 1 }], vl: day && day <= 120 ? day : null, xl: 'Days', yl: 'bn' }) };
        } },
      { h: 'Funds transfer pricing (FTP) for a product', intro: 'FTP rate = reference rate + term liquidity premium + contingent liquidity charge. The contingent charge recovers the cost of the buffer a product needs: run-off × target LCR × carry cost of HQLA.',
        inputs: [{ k: 'T', l: 'Funding tenor (years)', min: 0.25, max: 10, s: 0.25, v: 5 }, { k: 'ref', l: 'Reference swap rate', min: 0, max: 6, s: 0.05, v: 3.25, f: x => x.toFixed(2) + '%' }, { k: 'lp5', l: 'Five-year liquidity premium (bp)', min: 0, max: 200, s: 5, v: 80 }, { k: 'ro', l: 'Stressed run-off', min: 0, max: 1, s: 0.005, v: 0.165, f: x => pc(x, 1) }, { k: 'lcr', l: 'Target LCR', min: 1, max: 2, s: 0.05, v: 1.3, f: x => pc(x, 0) }, { k: 'cy', l: 'HQLA negative carry (bp)', min: 0, max: 100, s: 1, v: 30 }],
        calc: s => { const lp = s.lp5 * Math.sqrt(s.T / 5), clc = s.ro * s.lcr * s.cy, ftp = s.ref + (lp + clc) / 100;
          return { outs: [['Term liquidity premium', lp.toFixed(1) + 'bp'], ['Contingent liquidity charge', clc.toFixed(1) + 'bp'], ['All-in FTP rate', ftp.toFixed(2) + '%'], ['Meridian buffer cost a year', bn(M.HQLA * s.cy / 1e4)]],
            note: `At 16.5% run-off, 130% target and 30bp carry the contingent charge is 6.4bp, as in the chapter. Products that run off in stress pay for the buffer; stable retail deposits earn a credit for the liquidity they bring.`,
            chart: h => chart(h, { aria: 'FTP curve by tenor', series: [{ pts: d3.range(0.25, 10.01, 0.25).map(t => [t, s.ref + (s.lp5 * Math.sqrt(t / 5) + clc) / 100]), l: 'FTP curve' }, { pts: [[0.25, s.ref], [10, s.ref]], l: 'Reference rate', c: 1 }], dots: [[s.T, ftp]], xl: 'Tenor (years)', yl: '%' }) };
        } }]) },
    3: { t: 'When leverage binds, and the large exposure limit', f: el => model(el, {
      intro: 'The leverage ratio needs Tier 1 of m × exposure regardless of risk; the risk-based test needs k × RWA. The leverage test binds whenever RWA density (RWA / exposure) is below m / k.',
      inputs: [{ k: 'dens', l: 'RWA density', min: 0.1, max: 0.8, s: 0.005, v: 195.2 / 525, f: x => pc(x, 1) }, { k: 'le', l: 'Leverage exposure (bn)', min: 400, max: 700, s: 1, v: 525 }, { k: 'k', l: 'Risk-based Tier 1 requirement', min: 6, max: 16, s: 0.125, v: 11.125, f: x => x.toFixed(3) + '%' }, { k: 'm', l: 'Leverage requirement', min: 3, max: 5, s: 0.125, v: 3, f: x => x.toFixed(3) + '%' }, { k: 'x', l: 'Largest single-name exposure (bn)', min: 0, max: 12, s: 0.1, v: 4 }],
      calc: s => { const rb = s.k / 100 * s.dens * s.le, lv = s.m / 100 * s.le, need = Math.max(rb, lv), be = s.m / s.k, loss = (M.T1 - s.m / 100 * s.le) / (1 - s.m / 100), lim = 0.25 * M.T1;
        return { outs: [['Tier 1 for risk-based test', bn(rb)], ['Tier 1 for leverage test', bn(lv)], ['Binding test', lv > rb ? 'Leverage' : 'Risk-based', lv > rb ? 'warn' : ''], ['Break-even density', pc(be, 1)], ['Headroom', bn(M.T1 - need), M.T1 < need ? 'bad' : 'good'], ['Loss to leverage minimum', bn(loss)], ['Exposure / Tier 1', pc(s.x / M.T1, 1), s.x > lim ? 'bad' : '']],
          note: `Below ${pc(be, 1)} density the leverage ratio binds and low-risk assets such as repo, mortgages and central bank reserves start to cost capital at the leverage rate. Large exposures are limited to 25% of Tier 1, ${bn(lim)} for Meridian${s.x > lim ? '; this exposure breaches it' : ''}.`,
          chart: h => chart(h, { aria: 'Tier 1 needed against density', series: [{ pts: d3.range(0.1, 0.81, 0.01).map(d => [d * 100, s.k / 100 * d * s.le]), l: 'Risk-based Tier 1 needed' }, { pts: [[10, lv], [80, lv]], l: 'Leverage Tier 1 needed', c: 1 }], hl: [{ y: M.T1, l: 'Tier 1 held 27.47', c: 'good' }], vl: s.dens * 100, xl: 'RWA density (%)', yl: 'bn' }) };
      } }) },
    4: { t: 'Stress severity and reverse stress', f: el => model(el, {
      intro: 'The chapter scales the severe scenario by a multiplier k. End-of-horizon CET1 falls by 10.8bn per unit of k and RWA rise by 12.8bn: CET1(k) = 28.995 − 10.8k, RWA(k) = 195.2 + 12.8k. Reverse stress asks which k breaks each threshold.',
      inputs: [{ k: 'k', l: 'Severity multiplier k', min: 0, max: 3, s: 0.01, v: 1 }, { k: 'pp', l: 'Change in pre-provision profit a year (bn)', min: -3, max: 3, s: 0.1, v: 0 }, { k: 'div', l: 'Extra distributions over the horizon (bn)', min: 0, max: 6, s: 0.1, v: 0 }],
      calc: s => { const c0 = 28.995 + 3 * 0.75 * s.pp - s.div, cet = k => c0 - 10.8 * k, rwa = k => 195.2 + 12.8 * k, r = cet(s.k) / rwa(s.k), kk = t => (c0 - 195.2 * t) / (10.8 + 12.8 * t);
        return { outs: [['CET1 at horizon', bn(cet(s.k))], ['RWA at horizon', bn(rwa(s.k))], ['CET1 ratio', pc(r), r < 0.0534 ? 'bad' : r < 0.0934 ? 'warn' : 'good'], ['k that hits the MDA trigger 9.34%', kk(0.0934).toFixed(2)], ['k that hits 5.34% (minimum + P2R)', kk(0.0534).toFixed(2)], ['k that hits 4.5%', kk(0.045).toFixed(2)]],
          note: `Both channels matter: losses cut the numerator and rating migration lifts RWA. At the base, k = 1.62 takes the ratio to 5.34% and k = 1.78 to 4.5%, as in the chapter.`,
          chart: h => chart(h, { aria: 'CET1 ratio against severity', series: [{ pts: d3.range(0, 3.01, 0.05).map(k => [k, cet(k) / rwa(k) * 100]), l: 'CET1 ratio at horizon (%)' }], hl: [{ y: 9.34, l: 'MDA trigger 9.34%' }, { y: 5.34, l: '5.34%', c: 'warn' }, { y: 4.5, l: '4.5%', c: 'bad' }], dots: [[s.k, r * 100]], xl: 'Severity multiplier k', yl: '%' }) };
      } }) },
    5: { t: 'The bail-in waterfall and loss-absorbing capacity', f: el => model(el, {
      intro: 'In resolution, losses are written down up the stack: CET1, then Additional Tier 1, Tier 2 and senior non-preferred debt. The next layers are then converted into new equity to recapitalise the bank. Meridian holds 55.47bn of total loss-absorbing capacity (TLAC).',
      inputs: [{ k: 'L', l: 'Loss in resolution (bn)', min: 0, max: 120, s: 0.5, v: 30 }, { k: 'tgt', l: 'CET1 target after resolution', min: 8, max: 16, s: 0.25, v: 13, f: x => x.toFixed(2) + '%' }, { k: 'rw', l: 'RWA after resolution (bn)', min: 120, max: 200, s: 1, v: 180 }, { k: 'snp', l: 'Senior non-preferred debt (bn)', min: 0, max: 50, s: 0.5, v: 22 }],
      calc: s => { const L = [['CET1', M.CET1], ['AT1', 5], ['Tier 2', 6], ['Senior non-preferred', s.snp], ['Senior preferred', 40], ['Uninsured deposits', 120], ['Insured deposits', 220]];
        let loss = s.L, recap = s.tgt / 100 * s.rw; const rows = L.map(([n, a]) => { const w = Math.min(a, loss); loss -= w; return { n, a, w, c: 0 }; });
        rows.forEach(r => { if (r.n === 'Insured deposits') return; const left = r.a - r.w, cv = Math.min(left, recap); if (r.n !== 'CET1') { r.c = cv; recap -= cv; } });
        const tlac = M.CET1 + 5 + 6 + s.snp, req = Math.max(0.18 * M.RWA, 0.0675 * M.LE), dep = rows.slice(5).reduce((a, r) => a + r.w + r.c, 0);
        return { outs: [['TLAC', bn(tlac)], ['TLAC requirement', bn(req)], ['TLAC / RWA', pc(tlac / M.RWA, 1), tlac < req ? 'warn' : ''], ['New CET1 created', bn(rows.reduce((a, r) => a + r.c, 0))], ['Recapitalisation still needed', bn(Math.max(0, recap)), recap > 0.001 ? 'bad' : 'good'], ['Depositors hit', bn(dep), dep > 0 ? 'bad' : 'good']],
          note: `${rows.filter(r => r.w > 0).map(r => r.n).join(', ') || 'No layer'} absorb the loss; ${rows.filter(r => r.c > 0).map(r => r.n).join(', ') || 'no layer'} convert into new equity of ${s.tgt}% × ${s.rw} = ${bn(s.tgt / 100 * s.rw)}. The requirement is the larger of 18% of RWA and 6.75% of the leverage exposure.`,
          chart: h => bars(h, { aria: 'Layers written down and converted', h: 260, b: rows.slice(0, 6).map(r => ({ l: r.n.replace('Senior non-preferred', 'SNP').replace('Senior preferred', 'Senior pref.').replace('Uninsured deposits', 'Uninsured dep.'), v: r.w + r.c, ref: r.a, t: (r.w + r.c).toFixed(1), c: r.w > 0 ? 'neg' : 'pos' })) }) };
      } }) },
    6: { t: 'What is the bank worth? P/TBV and the implied cost of equity', f: el => model(el, {
      intro: 'In steady state a bank is worth (ROTE − g) / (COE − g) times tangible book: return on tangible equity (ROTE) against the cost of equity (COE), with growth g. Read it backwards and the market price implies a cost of equity.',
      inputs: [{ k: 'rote', l: 'Sustainable ROTE', min: 4, max: 25, s: 0.25, v: 15, f: x => x.toFixed(2) + '%' }, { k: 'coe', l: 'Cost of equity', min: 7, max: 15, s: 0.25, v: 10.5, f: x => x.toFixed(2) + '%' }, { k: 'g', l: 'Long-run growth', min: 0, max: 5, s: 0.25, v: 3, f: x => x.toFixed(2) + '%' }, { k: 'mkt', l: 'Market P/TBV', min: 0.3, max: 3, s: 0.05, v: 1.5, f: x => x.toFixed(2) + '×' }],
      calc: s => { const m = (s.rote - s.g) / (s.coe - s.g), ic = s.g + (s.rote - s.g) / s.mkt, req = s.g + s.mkt * (s.coe - s.g);
        return { outs: [['Justified P/TBV', m.toFixed(2) + '×'], ['Value on 30bn tangible equity', bn(30 * m, 1)], ['Implied COE at market price', ic.toFixed(2) + '%'], ['ROTE the price requires', req.toFixed(2) + '%'], ['P/E at market P/TBV', (s.mkt / (s.rote / 100)).toFixed(1) + '×'], ['Equity duration 1/(COE − g)', (100 / (s.coe - s.g)).toFixed(1) + ' years']],
          note: `A bank trades above book only when ROTE beats COE. At ${s.rote}% ROTE and ${s.coe}% COE the multiple is ${m.toFixed(2)}×; one point of COE moves value by about ${(100 / (s.coe - s.g)).toFixed(0)}%.`,
          chart: h => chart(h, { aria: 'Justified P/TBV against ROTE', series: [9, 10.5, 12].map((k, i) => ({ pts: d3.range(4, 25.1, 0.5).map(r => [r, (r - s.g) / (k - s.g)]), l: 'COE ' + k + '%', c: i })), hl: [{ y: 1, l: 'Book value' }], dots: [[s.rote, m]], xl: 'ROTE (%)', yl: 'P/TBV' }) };
      } }) },
    7: { t: 'Deposit modelling: decay, beta, value and the replicating portfolio', f: el => multi(el, [
      { h: 'Decay: how long do balances stay?', intro: 'Behavioural survival S(t) = e^(−λt) on the non-core part, with a stable core share. Half-life ln 2 / λ; average life 1 / λ.',
        inputs: [{ k: 'lam', l: 'Decay rate λ a year', min: 0.02, max: 0.6, s: 0.002, v: 0.152, f: x => pc(x, 1) }, { k: 'core', l: 'Share treated as core', min: 0, max: 1, s: 0.05, v: 0.7, f: x => pc(x, 0) }, { k: 'B', l: 'Balance (bn)', min: 50, max: 400, s: 5, v: 340 }],
        calc: s => { const hl = Math.log(2) / s.lam, al = 1 / s.lam;
          return { outs: [['Half-life', hl.toFixed(2) + ' years'], ['Average life', al.toFixed(2) + ' years'], ['Left after 5 years', bn(s.B * Math.exp(-5 * s.lam), 0)], ['Core balance for hedging', bn(s.B * s.core, 0)]],
            note: `At λ = 15.2% the half-life is 4.56 years and the average life 6.58, as in the chapter. The faster the decay, the shorter the tenor the replicating portfolio can safely invest at.`,
            chart: h => chart(h, { aria: 'Surviving balance', series: [{ pts: d3.range(0, 15.1, 0.25).map(t => [t, s.B * Math.exp(-s.lam * t)]), l: 'Surviving balance' }, { pts: d3.range(0, 15.1, 0.25).map(t => [t, s.B * s.core * Math.exp(-s.lam * t)]), l: 'Core part', c: 1 }], xl: 'Years', yl: 'bn' }) };
        } },
      { h: 'Beta and value: what is the deposit worth?', intro: 'A deposit paying β × r with decay λ has present value B(λ + βr) / (λ + r). The gap to par is the franchise value; its duration is λ(1 − β) / ((λ + r)(λ + βr)).',
        inputs: [{ k: 'beta', l: 'Deposit beta β', min: 0, max: 1, s: 0.01, v: 0.4 }, { k: 'r', l: 'Market rate r', min: 0.25, max: 8, s: 0.05, v: 3.5, f: x => x.toFixed(2) + '%' }, { k: 'lam', l: 'Decay λ', min: 0.03, max: 0.5, s: 0.005, v: 0.15, f: x => pc(x, 1) }],
        calc: s => { const r = s.r / 100, pv = b => 100 * (s.lam + b * r) / (s.lam + r), dur = s.lam * (1 - s.beta) / ((s.lam + r) * (s.lam + s.beta * r));
          return { outs: [['PV of 100 of deposits', pv(s.beta).toFixed(1)], ['Franchise value per 100', (100 - pv(s.beta)).toFixed(1)], ['Effective duration', dur.toFixed(2) + ' years'], ['Hedge per 100 (1 − β)', (100 * (1 - s.beta)).toFixed(0)], ['On 340bn of deposits', bn(3.4 * (100 - pv(s.beta)), 1)]],
            note: `At β = 0, λ = 15% and r = 3.5% the deposit is worth 81.1 per 100; at β = 0.4 its duration is about 3.0 years. Higher beta means less value and shorter duration: the bank passes rates through, so there is less to hedge.`,
            chart: h => chart(h, { aria: 'Deposit value against beta', series: [{ pts: d3.range(0, 1.001, 0.02).map(b => [b, 100 - pv(b)]), l: 'Franchise value per 100' }], dots: [[s.beta, 100 - pv(s.beta)]], xl: 'Deposit beta', yl: 'per 100' }) };
        } },
      { h: 'Pass-through and the replicating portfolio', intro: 'Policy rate rises over a year. The deposit rate follows an error-correction path d_t = d_(t−1) + θ(βm_t + a − d_(t−1)), floored at zero. A tractor (replicating) portfolio invests the hedgeable balance in equal monthly tranches over N years.',
        inputs: [{ k: 'sh', l: 'Policy rate rise', min: -3, max: 5, s: 0.25, v: 3.25, f: x => sg(x) + 'pp' }, { k: 'beta', l: 'Long-run beta', min: 0, max: 1, s: 0.01, v: 0.49 }, { k: 'th', l: 'Speed of adjustment θ a month', min: 0.02, max: 1, s: 0.01, v: 0.15 }, { k: 'N', l: 'Tractor tenor (years)', min: 1, max: 10, s: 1, v: 5 }],
        calc: s => { const T = 60, m0 = 0.5 + Math.max(0, -s.sh), m = t => m0 + s.sh * Math.min(1, Math.max(0, t) / 12), a = 0.05, d = [Math.max(0, a + s.beta * m0)];
          for (let t = 1; t <= T; t++) d.push(Math.max(0, d[t - 1] + s.th * (s.beta * m(t) + a - d[t - 1])));
          const n = s.N * 12, ty = t => { let x = 0; for (let j = 0; j < n; j++) x += m(t - j) + 0.3; return x / n; };
          const cb = (d[12] - d[0]) / (m(12) - m(0) || 1);
          return { outs: [['Deposit rate after 12 months', d[12].toFixed(2) + '%'], ['Cumulative beta at 12 months', cb.toFixed(2)], ['Deposit rate after 5 years', d[T].toFixed(2) + '%'], ['Tractor yield after 12 months', ty(12).toFixed(2) + '%'], ['Overnight rate', m(T).toFixed(2) + '%']],
            note: `The lagged pass-through means early beta (${cb.toFixed(2)}) sits below the long-run ${s.beta}. The tractor smooths income: it lags the policy rate on the way up and protects margin on the way down. Longer tenors mean smoother income but more value at risk.`,
            chart: h => chart(h, { aria: 'Policy, deposit and tractor rates', series: [{ pts: d3.range(0, T + 1).map(t => [t, m(t)]), l: 'Policy rate' }, { pts: d3.range(0, T + 1).map(t => [t, d[t]]), l: 'Deposit rate', c: 1 }, { pts: d3.range(0, T + 1).map(t => [t, ty(t)]), l: 'Tractor yield (' + s.N + 'y)', c: 2 }], xl: 'Months', yl: '%' }) };
        } }]) },
    8: { t: 'IRRBB: the six supervisory shocks and the outlier test', f: el => model(el, {
      intro: 'A simplified Meridian ladder is revalued under the six Basel shocks (USD sizes: parallel 200bp, short 300bp, long 150bp). The supervisory outlier test (SOT) flags a loss of economic value of equity (EVE) above 15% of Tier 1.',
      inputs: [{ k: 'td', l: 'Behavioural maturity of core deposits (years)', min: 0.25, max: 7, s: 0.25, v: 4 }, { k: 'sw', l: 'Receive-fixed swaps, 5 years (bn; negative = pay fixed)', min: -100, max: 100, s: 5, v: 0 }, { k: 'r', l: 'Flat curve level', min: 0.5, max: 7, s: 0.25, v: 3.5, f: x => x.toFixed(2) + '%' }, { k: 'beta', l: 'Beta on repricing liabilities', min: 0, max: 1, s: 0.05, v: 0.5 }],
      calc: s => { const r = s.r / 100, A = [[0.5, 239], [3, 120], [7, 66], [10, 20]], L = [[0.25, 223], [s.td, 140], [5, 49]], W = [[5, s.sw], [0.25, -s.sw]];
        const shk = { 'Parallel up': t => 200, 'Parallel down': t => -200, 'Steepener': t => -0.65 * 300 * Math.exp(-t / 4) + 0.9 * 150 * (1 - Math.exp(-t / 4)), 'Flattener': t => 0.8 * 300 * Math.exp(-t / 4) - 0.6 * 150 * (1 - Math.exp(-t / 4)), 'Short up': t => 300 * Math.exp(-t / 4), 'Short down': t => -300 * Math.exp(-t / 4) };
        const pv = (cf, f) => cf.reduce((a, [t, x]) => a + x * Math.exp(-(r + f(t) / 1e4) * t), 0), eve = f => pv(A, f) - pv(L, f) + pv(W, f), e0 = eve(() => 0);
        const res = Object.entries(shk).map(([n, f]) => [n, e0 - eve(f)]), worst = res.reduce((a, b) => b[1] > a[1] ? b : a), sot = worst[1] / M.T1;
        const nii = (239 * 0.5 - 223 * s.beta * 0.75 - s.sw * 0.75) * 0.02;
        return { outs: [['Worst scenario', worst[0]], ['Largest EVE loss', bn(worst[1])], ['Outlier ratio (loss / Tier 1)', pc(sot, 1), sot > 0.15 ? 'bad' : 'good'], ['Year-one NII, +200bp', bn(nii)]],
          note: `${sot > 0.15 ? 'Above 15%: the supervisor treats the bank as an outlier and may require action.' : 'Within the 15% threshold.'} Lengthening the assumed life of core deposits lengthens liabilities and cuts the EVE loss in rising rates, which is why deposit assumptions are the most challenged numbers in IRRBB.`,
          chart: h => bars(h, { aria: 'EVE loss by scenario', b: res.map(([n, v]) => ({ l: n, v, t: v.toFixed(1), c: v > 0 ? 'neg' : 'pos' })), h: 250 }) };
      } }) },
    9: { t: 'The structural hedge: tractor roll and income', f: el => model(el, {
      intro: 'A tractor hedge of notional H and tenor T matures H / T each year and reinvests at the new swap rate. The roll uplift is (H / T)(y_new − y_maturing) a year, and the hedge yield converges to the new rate over T years.',
      inputs: [{ k: 'H', l: 'Hedge notional (bn)', min: 0, max: 300, s: 5, v: 210 }, { k: 'T', l: 'Tenor (years)', min: 1, max: 10, s: 1, v: 5 }, { k: 'old', l: 'Average yield on maturing swaps', min: 0, max: 5, s: 0.05, v: 1.5, f: x => x.toFixed(2) + '%' }, { k: 'nw', l: 'New swap rate', min: 0, max: 6, s: 0.05, v: 3.8, f: x => x.toFixed(2) + '%' }, { k: 'dy', l: 'Rate move for hedge reserve (bp)', min: -200, max: 200, s: 10, v: 100 }],
      calc: s => { const roll = s.H / s.T * (s.nw - s.old) / 100, q = t => s.old + Math.min(1, t / s.T) * (s.nw - s.old), dv = s.H * (s.T / 2) * 1e-4;
        return { outs: [['Roll uplift a year', bn(roll)], ['Hedge income now', bn(s.H * s.old / 100)], ['Hedge income when fully rolled', bn(s.H * s.nw / 100)], ['DV01', bn(dv, 3) + ' per bp'], ['Cash-flow hedge reserve after tax', bn(-dv * s.dy * 0.75)]],
          note: `Each year ${bn(s.H / s.T, 0)} matures and is reinvested ${(s.nw - s.old).toFixed(2)}pp higher, so income steps up by ${bn(roll)} a year for ${s.T} years. The swaps sit in a cash-flow hedge: their fair value moves through the reserve, which most regimes filter out of CET1.`,
          chart: h => chart(h, { aria: 'Hedge yield over time', series: [{ pts: d3.range(0, s.T + 3.01, 0.25).map(t => [t, q(t)]), l: 'Hedge yield' }, { pts: [[0, s.nw], [s.T + 3, s.nw]], l: 'New swap rate', c: 1 }], xl: 'Years', yl: '%' }) };
      } }) },
    10: { t: 'Structural FX: the ratio-neutral hedge and AOCI', f: el => model(el, {
      intro: 'Foreign capital and foreign RWA both move with the exchange rate. Hedging c_f − R × w_f of the net investment keeps the capital ratio flat whatever the currency does.',
      inputs: [{ k: 'cf', l: 'Capital in foreign currency (bn)', min: 0, max: 60, s: 1, v: 30 }, { k: 'wf', l: 'Foreign RWA (bn)', min: 50, max: 400, s: 5, v: 200 }, { k: 'h', l: 'Net investment hedge (bn)', min: 0, max: 40, s: 0.5, v: 0 }, { k: 'fx', l: 'Foreign currency move', min: -30, max: 30, s: 1, v: -10, f: x => sg(x, 0) + '%' }, { k: 'dy', l: 'Yield rise on FVOCI bonds (bp)', min: -200, max: 300, s: 10, v: 100 }],
      calc: s => { const Cd = 30, Wd = 300, R = (Cd + s.cf) / (Wd + s.wf), S = 1 + s.fx / 100, rat = h => (Cd + s.cf * S + h * (1 - S)) / (Wd + s.wf * S), hs = s.cf - R * s.wf, aoci = -40 * 4 * s.dy / 1e4 * 0.75;
        return { outs: [['Starting ratio', pc(R)], ['Ratio-neutral hedge', bn(hs, 1)], ['Ratio after the move', pc(rat(s.h)), Math.abs(rat(s.h) - R) > 0.001 ? 'warn' : 'good'], ['Unhedged ratio after the move', pc(rat(0))], ['AOCI on 40bn of 4-year bonds', bn(aoci)]],
          note: `Here R = ${pc(R)} and the ratio-neutral hedge is ${s.cf} − ${pc(R)} × ${s.wf} = ${hs.toFixed(1)}bn, as in the chapter's 30 − 0.12 × 200 = 6. Hedging all the capital would protect the CET1 amount but leave the ratio exposed through RWA.`,
          chart: h => chart(h, { aria: 'Capital ratio against FX', series: [[0, 'No hedge'], [hs, 'Ratio-neutral hedge'], [s.cf, 'Full hedge']].map(([hh, l], i) => ({ pts: d3.range(-30, 31, 1).map(x => [x, ((Cd + s.cf * (1 + x / 100) + hh * (-x / 100)) / (Wd + s.wf * (1 + x / 100))) * 100]), l, c: i })), vl: s.fx, xl: 'Foreign currency move (%)', yl: 'CET1 ratio %' }) };
      } }) },
    12: { t: 'Expected credit loss by stage and IRB capital', f: el => model(el, {
      intro: 'Stage 1 books 12-month expected credit loss (ECL), Stage 2 lifetime ECL after a significant increase in credit risk, and Stage 3 lifetime loss on defaulted loans. The internal ratings-based (IRB) formula sets capital for unexpected loss at the 99.9th percentile.',
      inputs: [{ k: 'pd', l: '12-month probability of default', min: 0.001, max: 0.2, s: 0.001, v: 0.01, f: x => pc(x, 1) }, { k: 'lgd', l: 'Loss given default', min: 0.05, max: 0.9, s: 0.01, v: 0.45, f: x => pc(x, 0) }, { k: 'ead', l: 'Exposure at default (m)', min: 10, max: 500, s: 10, v: 100 }, { k: 'n', l: 'Remaining life (years)', min: 1, max: 10, s: 1, v: 4 }, { k: 'mat', l: 'Effective maturity for IRB', min: 1, max: 5, s: 0.25, v: 2.5 }],
      calc: s => { const e12 = s.pd * s.lgd * s.ead, pl = 1 - Math.pow(1 - s.pd, s.n), el = pl * s.lgd * s.ead, K = irbK(s.pd, s.lgd, s.mat);
        return { outs: [['Stage 1 ECL (12 months)', e12.toFixed(2) + 'm'], ['Lifetime PD', pc(pl, 2)], ['Stage 2 ECL (lifetime)', el.toFixed(2) + 'm'], ['Stage 3 ECL', (s.lgd * s.ead).toFixed(1) + 'm'], ['IRB capital K', pc(K, 2)], ['Risk weight', pc(K * 12.5, 0)]],
          note: `Moving from Stage 1 to 2 multiplies the provision by ${(el / e12).toFixed(1)}: the cliff that makes IFRS 9 procyclical. At PD 1%, LGD 45% and maturity 2.5 years K is 7.39% and the risk weight 92%, as in the chapter.`,
          chart: h => chart(h, { aria: 'ECL by stage against PD', series: [{ pts: d3.range(0.001, 0.2, 0.002).map(p => [p * 100, p * s.lgd * s.ead]), l: 'Stage 1 ECL' }, { pts: d3.range(0.001, 0.2, 0.002).map(p => [p * 100, (1 - Math.pow(1 - p, s.n)) * s.lgd * s.ead]), l: 'Stage 2 ECL', c: 1 }], vl: s.pd * 100, xl: 'PD (%)', yl: 'm' }) };
      } }) },
    13: { t: 'The cost of the capital stack and loan RAROC', f: el => multi(el, [
      { h: 'Filling each bucket at least cost', intro: 'AT1 and Tier 2 buckets can be filled with cheaper instruments, or with CET1. Each point filled with AT1 instead of CET1 saves COE minus the coupon; Tier 2 coupons are tax deductible.',
        inputs: [{ k: 'coe', l: 'Cost of equity', min: 7, max: 15, s: 0.25, v: 10.5, f: x => x + '%' }, { k: 'at1c', l: 'AT1 coupon', min: 4, max: 12, s: 0.25, v: 7, f: x => x + '%' }, { k: 't2c', l: 'Tier 2 coupon', min: 3, max: 9, s: 0.25, v: 5.5, f: x => x + '%' }, { k: 'at1', l: 'AT1 held (bn)', min: 0, max: 8, s: 0.25, v: 5 }, { k: 't2', l: 'Tier 2 held (bn)', min: 0, max: 10, s: 0.25, v: 5.99 }],
        calc: s => { const need1 = 0.0178 * M.RWA, need2 = 0.02375 * M.RWA, fill1 = Math.max(0, need1 - s.at1), fill2 = Math.max(0, need2 - s.t2), cost = (M.CET1 + fill1 + fill2) * s.coe / 100 + s.at1 * s.at1c / 100 + s.t2 * s.t2c / 100 * 0.75;
          return { outs: [['AT1 bucket', bn(need1)], ['Tier 2 bucket', bn(need2)], ['CET1 used to fill gaps', bn(fill1 + fill2), fill1 + fill2 > 0 ? 'warn' : ''], ['Annual cost of the stack', bn(cost)], ['AT1 saving vs CET1', bn(s.at1 * (s.coe - s.at1c) / 100, 3)]],
            note: `The buckets are 1.5% + 0.28% for AT1 and 2% + 0.375% for Tier 2 of RWA. At a 10.5% COE and 7% coupon, 5bn of AT1 saves about 0.18bn a year, as in the chapter.` };
        } },
      { h: 'Is the loan worth making? RAROC', intro: 'Risk-adjusted return on capital (RAROC) = (margin + fees − cost − expected loss) × (1 − tax) / allocated capital. Compare with the cost of equity.',
        inputs: [{ k: 'mg', l: 'Loan margin over FTP', min: 0.2, max: 4, s: 0.05, v: 1.5, f: x => x.toFixed(2) + '%' }, { k: 'rw', l: 'Risk weight', min: 0.1, max: 1.5, s: 0.05, v: 0.7, f: x => pc(x, 0) }, { k: 'el', l: 'Expected loss', min: 0, max: 2, s: 0.05, v: 0.3, f: x => x.toFixed(2) + '%' }, { k: 'cs', l: 'Operating cost', min: 0, max: 2, s: 0.05, v: 0.5, f: x => x.toFixed(2) + '%' }, { k: 'tg', l: 'CET1 target', min: 8, max: 15, s: 0.25, v: 11.5, f: x => x + '%' }],
        calc: s => { const cap = s.rw * s.tg / 100, ra = (s.mg - s.el - s.cs) / 100 * 0.75 / cap;
          return { outs: [['Capital per 100 of loan', (cap * 100).toFixed(2)], ['RAROC', pc(ra, 1), ra < 0.105 ? 'bad' : 'good'], ['Break-even margin at 10.5% COE', ((0.105 * cap / 0.75 * 100) + s.el + s.cs).toFixed(2) + '%']],
            note: 'A loan creates value only if RAROC beats the cost of equity. The break-even margin rises with the risk weight and the capital target.' };
        } }]) },
    14: { t: 'From the income statement to ROTE and value', f: el => model(el, {
      intro: 'Meridian\'s income statement in billions: net interest income from margin × earning assets, plus fees, less costs, credit losses, tax and AT1 coupons. Then ROTE = return on RWA × RWA / tangible equity, and the justified P/TBV.',
      inputs: [{ k: 'nim', l: 'Net interest margin', min: 1.5, max: 3.5, s: 0.01, v: 2.55, f: x => x.toFixed(2) + '%' }, { k: 'fee', l: 'Fees and other income (bn)', min: 2, max: 10, s: 0.1, v: 5.8 }, { k: 'cost', l: 'Operating costs (bn)', min: 6, max: 13, s: 0.05, v: 9.46 }, { k: 'cor', l: 'Cost of risk on 270bn loans', min: 0, max: 1.5, s: 0.05, v: 0.45, f: x => x.toFixed(2) + '%' }, { k: 'coe', l: 'Cost of equity', min: 8, max: 14, s: 0.25, v: 10.5, f: x => x + '%' }],
      calc: s => { const nii = s.nim / 100 * M.EA, rev = nii + s.fee, ecl = s.cor / 100 * 270, pbt = rev - s.cost - ecl, np = pbt * 0.75 - 0.35, rote = np / M.TE, ptbv = (rote * 100 - 3) / (s.coe - 3);
        return { outs: [['Net interest income', bn(nii)], ['Cost-income ratio', pc(s.cost / rev, 1)], ['Profit to ordinary shareholders', bn(np), np < 0 ? 'bad' : ''], ['Return on RWA', pc(np / M.RWA)], ['ROTE', pc(rote, 1), rote < s.coe / 100 ? 'bad' : 'good'], ['Justified P/TBV', ptbv.toFixed(2) + '×']],
          note: `ROTE = ${pc(np / M.RWA)} × 6.51 (RWA / tangible equity) = ${pc(rote, 1)}. Ten basis points of margin is worth about 1.1 points of ROTE; ten basis points of cost of risk about 0.7.`,
          chart: h => bars(h, { aria: 'Income statement bridge', b: [{ l: 'NII', v: nii, t: nii.toFixed(2), c: 'pos' }, { l: 'Fees', v: s.fee, t: s.fee.toFixed(2), c: 'pos' }, { l: 'Costs', v: -s.cost, t: (-s.cost).toFixed(2), c: 'neg' }, { l: 'Credit losses', v: -ecl, t: (-ecl).toFixed(2), c: 'neg' }, { l: 'Tax and AT1', v: -(pbt - np), t: (-(pbt - np)).toFixed(2), c: 'neg' }, { l: 'Profit', v: np, t: np.toFixed(2) }] }) };
      } }) },
    15: { t: 'Distribution limits, double leverage and digital money', f: el => multi(el, [
      { h: 'Inside the buffer: how much can be paid out?', intro: 'Inside the combined buffer, the maximum distributable amount (MDA) is a factor of profits: 0.6 in the top quarter of the buffer, 0.4, 0.2 and 0 in the bottom quarter.',
        inputs: [{ k: 'r', l: 'CET1 ratio', min: 5, max: 13, s: 0.05, v: 9.0, f: x => x.toFixed(2) + '%' }, { k: 'cbr', l: 'Combined buffer', min: 2.5, max: 6, s: 0.25, v: 4, f: x => x + '%' }, { k: 'p', l: 'Profit not yet distributed (bn)', min: 0, max: 6, s: 0.1, v: 4.5 }],
        calc: s => { const lo = 4.5 + 0.84, hi = lo + s.cbr, f = s.r >= hi ? 1 : s.r < lo ? 0 : [0, 0.2, 0.4, 0.6][Math.min(3, Math.floor((s.r - lo) / (s.cbr / 4)))];
          return { outs: [['MDA trigger', hi.toFixed(2) + '%'], ['Position', s.r >= hi ? 'Above the buffer' : s.r < lo ? 'Below minimum + P2R' : 'Quartile ' + (Math.floor((s.r - lo) / (s.cbr / 4)) + 1), s.r >= hi ? 'good' : 'warn'], ['Payout factor', s.r >= hi ? 'no limit' : f.toFixed(1)], ['Maximum distributable', s.r >= hi ? 'not restricted' : bn(f * s.p)]],
            note: 'Dividends, AT1 coupons and variable pay all count against the MDA, which is why AT1 investors watch the distance to the trigger.' };
        } },
      { h: 'Double leverage and deposit migration', intro: 'Double leverage = parent investments in subsidiaries / parent equity; above 100% the parent funds equity in subsidiaries with debt. Deposits that move into stablecoins or a central bank digital currency (CBDC) drain reserves one-for-one, but only their run-off rate leaves outflows.',
        inputs: [{ k: 'inv', l: 'Parent investments in subsidiaries (bn)', min: 25, max: 50, s: 0.5, v: 37 }, { k: 'mig', l: 'Deposits migrating to digital money (bn)', min: 0, max: 60, s: 1, v: 10 }, { k: 'ro', l: 'Run-off rate on those deposits', min: 0.03, max: 0.4, s: 0.01, v: 0.1, f: x => pc(x, 0) }],
        calc: s => { const lcr = (M.HQLA - s.mig) / (M.NCO - s.ro * s.mig);
          return { outs: [['Double leverage', pc(s.inv / 33, 0), s.inv / 33 > 1.2 ? 'warn' : ''], ['Debt-funded equity in subsidiaries', bn(Math.max(0, s.inv - 33))], ['LCR after migration', pc(lcr, 0), lcr < 1 ? 'bad' : '']],
            note: `Each billion that leaves costs a billion of HQLA but saves only ${s.ro * 100}% in outflows, so the LCR falls from 185% to ${pc(lcr, 0)}. Meridian's parent holds 33bn of equity.` };
        } }]) }
  };

  window.__MOD__ = { route, LABS, irbK };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
