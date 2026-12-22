/* The reader and the PDFs: the complete book (3,886 pages, with contents for every part, chapter
   and section), the complete slide deck (1,282 slides), and each episode's own pages of the book
   and its own slides, rendered with PDF.js, which is stored with the site so it also works offline.
   Each PDF is read in 1 MB pieces, so any page opens without loading the whole file: pieces saved on
   this device are read from there, the rest from the network. An episode's PDFs keep the page and
   slide numbers they have in the complete book and deck, including slide sets whose slides are not
   consecutive in the deck. */
(() => {
  'use strict';

  const CAT = window.AOL_CATALOG;
  const OFF = window.FXOffline;
  if (!CAT || !OFF || !OFF.piece) return;

  const BASE = new URL('./', document.baseURI);
  const SCRIPT = document.currentScript;
  const LIB_URL = new URL(SCRIPT.dataset.pdfjs, BASE).href;
  const WORKER_URL = new URL(SCRIPT.dataset.worker, BASE).href;
  const FONTS_URL = new URL(SCRIPT.dataset.fonts, BASE).href;
  const $ = (s, r = document) => r.querySelector(s);
  const NUM = (n) => Number(n).toLocaleString('en-GB');
  const MB = (b) => (OFF.size ? OFF.size(b) : `${(b / 1e6).toFixed(1).replace(/\.0$/, '')}\u00a0MB`);
  const SERIES = (window.AOL_PAGE && window.AOL_PAGE.series) || 'Global Economy Weekly';
  const EPISODES = window.EPISODES || [];
  const EP_BY_DOC = new Map(EPISODES.map((e) => [e.doc, e]));
  const EP_BY_SLIDES = new Map(EPISODES.filter((e) => e.slides).map((e) => [e.slides, e]));
  /* The last page read in each PDF is kept with the player's other remembered state (Cache Storage). */
  const PLACE_CACHE = 'aol-state-v1';
  const placeKey = (id) => new URL(`__state/${id}-page.json`, BASE).href;
  const placeMem = new Map(); // doc id -> last page read
  let placeStore = false;
  const placeReady = (async () => {
    try {
      if (!window.isSecureContext || !('caches' in window)) return;
      await caches.open(PLACE_CACHE);
      placeStore = true;
    } catch (err) { /* not available here: the page is remembered only while the page is open */ }
  })();
  async function loadPlace(id) {
    await placeReady;
    if (!placeStore || placeMem.has(id)) return;
    try {
      const c = await caches.open(PLACE_CACHE);
      const r = await c.match(placeKey(id));
      if (r) placeMem.set(id, Math.round(Number((await r.json()).page)) || 0);
    } catch (err) { /* ignore */ }
  }

  /* Settings for each PDF. */
  function cfgFor(id) {
    const f = OFF.file(id);
    if (!f || f.kind !== 'doc') return null;
    if (id === 'book') {
      return { id, kind: 'The complete book', title: SERIES, unit: 'Page', noun: 'the complete book', maxWidth: 900, download: 'book', offset: 0, book: true };
    }
    if (id === 'slides') {
      return { id, kind: 'The complete slide deck', title: `${SERIES}: companion slides`, unit: 'Slide', noun: 'the slide deck', maxWidth: 1180, download: 'slides', offset: 0, book: false };
    }
    const sl = EP_BY_SLIDES.get(id) || null;
    if (sl) {
      return {
        id,
        kind: `${sl.tag} · deck`,
        title: sl.name,
        unit: 'Slide',
        noun: 'this deck',
        maxWidth: 1180,
        download: id,
        offset: Math.max(0, (Number(f.firstPage) || 1) - 1),
        labels: Array.isArray(f.labels) && f.labels.length === f.pages ? f.labels : null,
        vol: f.vol || '',
        ep: sl,
      };
    }
    const ep = EP_BY_DOC.get(id) || null;
    const n = ep ? ep.n : f.ep;
    return {
      id,
      kind: ep ? `${ep.tag} · ${ep.docKind || 'briefing'}` : `Episode ${n} · ${f.vol || ''}`.trim(),
      title: ep ? ep.name : f.label,
      unit: 'Page',
      noun: ep && ep.docKind ? `this ${ep.docKind}` : 'this briefing',
      maxWidth: 900,
      download: id,
      offset: Math.max(0, (Number(f.firstPage) || 1) - 1),
      vol: f.vol || '',
      ep,
    };
  }
  const nounFor = (id) => { const c = cfgFor(id); return c ? c.noun : 'this document'; };
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  /* ---------- Downloads ---------- */
  function saveBlob(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.rel = 'noopener';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 120000);
  }

  const pageToastEl = $('#page-toast');
  let pageToastTimer = 0;
  function pageToast(msg, ms) {
    if (!pageToastEl) return;
    clearTimeout(pageToastTimer);
    pageToastEl.textContent = msg || '';
    pageToastEl.hidden = !msg;
    if (msg && ms) pageToastTimer = setTimeout(() => pageToast(''), ms);
  }

  async function download(id, btn) {
    const f = OFF.file(id);
    if (!f || btn.getAttribute('aria-busy') === 'true') return;
    const label = btn.querySelector('.btn__label');
    const original = label ? label.textContent : '';
    const card = btn.closest('.doc');
    const note = card ? $('.doc__note', card) : null;
    const say = (msg) => {
      if (note) note.textContent = msg;
      else if (R.dlg && R.dlg.open) toast(msg, 6000);
      else pageToast(msg, 7000);
    };
    btn.setAttribute('aria-busy', 'true');
    if (note) note.replaceChildren();
    try {
      const blob = await OFF.getBlob(id, (p) => {
        if (label) label.textContent = `${Math.round(p * 100)}%`;
      });
      saveBlob(blob, f.name);
    } catch (err) {
      say(navigator.onLine === false
        ? `${cap(nounFor(id))} is not saved on this device yet. Connect to the internet, or save it for offline use first.`
        : 'The download could not be prepared. Check the connection and try again.');
    } finally {
      if (label) label.textContent = original;
      btn.removeAttribute('aria-busy');
    }
  }

  /* ---------- Reader ---------- */
  const R = {
    dlg: $('#reader'),
    kind: $('#reader-kind'),
    title: $('#reader-title'),
    page: $('#reader-page'),
    status: $('#reader-status'),
    toast: $('#reader-toast'),
    scroll: $('#reader-scroll'),
    pages: $('#reader-pages'),
    toc: $('#reader-toc'),
    tocBtn: $('#reader-toc-btn'),
    zoomIn: $('#reader-zoom-in'),
    zoomOut: $('#reader-zoom-out'),
    zoomVal: $('#reader-zoom'),
    dl: $('#reader-download'),
    close: $('#reader-close'),
  };
  if (!R.dlg) return;

  const ZOOMS = [0.5, 0.67, 0.8, 1, 1.25, 1.5, 2, 2.5, 3];
  const MAX_RENDERED = 8;
  const MAX_ACTIVE = 2;
  const CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  let lib = null;
  const destroyTask = (t) => {
    try {
      const p = t && t.destroy();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (err) { /* already closed */ }
  };
  let cur = null; // { id, cfg, doc, task, n, ratio, boxes, rendered: Map, zoom, token, page }
  let openToken = 0;
  let entries = []; // contents entries in page order: { p, btn, li, vol }
  let curEntry = null;
  let gotoInput = null;

  async function loadLib() {
    if (lib) return lib;
    const mod = await import(LIB_URL);
    mod.GlobalWorkerOptions.workerSrc = WORKER_URL;
    lib = mod;
    return lib;
  }

  function setStatus(msg) {
    R.status.textContent = msg || '';
    R.status.hidden = !msg;
  }

  let toastTimer = 0;
  function toast(msg, ms) {
    if (!R.toast) return;
    clearTimeout(toastTimer);
    R.toast.textContent = msg || '';
    R.toast.hidden = !msg;
    if (msg && ms) toastTimer = setTimeout(() => toast(''), ms);
  }

  const wide = () => window.matchMedia('(min-width: 60em)').matches;

  function showToc(open) {
    R.toc.hidden = !open;
    R.tocBtn.setAttribute('aria-expanded', String(open));
    R.dlg.classList.toggle('toc-open', open);
    if (open && curEntry) {
      revealEntry(curEntry);
      if (curEntry.btn) curEntry.btn.scrollIntoView({ block: 'center' });
    }
  }

  /* ---------- Contents ----------
     The complete book: volumes, then their front matter, parts and back matter, then chapters,
     then sections. Each level is built only when it is first opened. A chapter PDF lists its own
     sections. Every entry is also kept in one list in page order, to show where the reader is. */
  let nodes = []; // every contents entry: { t, p, label, kids, depth, parent, li, btn, sub, built, cls }
  function bookNodes() {
    const out = [];
    const add = (o) => { o.i = nodes.length; nodes.push(o); return o; };
    for (const g of CAT.bookToc || []) {
      const m = /^(Volume [IVXLC]+):\s*(.+)$/.exec(g.t);
      const vol = add({ t: m ? m[2] : g.t, label: m ? m[1] : g.v, p: g.p, depth: 0, parent: null, cls: 'toc__btn--main', kids: [] });
      for (const it of g.items || []) {
        const item = add({ t: it.t, p: it.p, depth: 1, parent: vol, cls: it.k === 'part' ? 'toc__btn--part' : 'toc__btn--sub', kids: [] });
        vol.kids.push(item);
        for (const s of it.sub || []) item.kids.push(add({ t: s.t, p: s.p, depth: 2, parent: item, cls: 'toc__btn--deep', kids: [] }));
        for (const c of it.ch || []) {
          const ch = add({ t: c.t, p: c.p, ep: c.ep, depth: 2, parent: item, cls: 'toc__btn--chapter', kids: [] });
          item.kids.push(ch);
          for (const s of c.s || []) ch.kids.push(add({ t: s.t, p: s.p, depth: 3, parent: ch, cls: 'toc__btn--deep', kids: [] }));
        }
      }
      out.push(vol);
    }
    return out;
  }
  function fileNodes(f) {
    return (f.toc || []).map((s) => {
      const o = { t: s.t, p: s.p, depth: 0, parent: null, cls: s.k === 'main' || /^\d+\.\d+/.test(s.t) ? 'toc__btn--main' : 'toc__btn--sub', kids: [] };
      o.i = nodes.length;
      nodes.push(o);
      return o;
    });
  }

  function mkBtn(node) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `toc__btn ${node.cls}`;
    b.dataset.page = String(node.p);
    const t = document.createElement('span');
    t.className = 'toc__text';
    if (node.label) {
      const v = document.createElement('span');
      v.className = 'toc__volnum';
      v.textContent = node.label;
      t.append(v);
    }
    t.append(document.createTextNode(node.t));
    const n = document.createElement('span');
    n.className = 'toc__page';
    n.textContent = NUM(pageLabel(node.p));
    b.append(t, n);
    b.setAttribute('aria-label', `${node.label ? `${node.label}: ` : ''}${node.t}, ${cfgUnit()} ${NUM(pageLabel(node.p))}`);
    node.btn = b;
    if (curEntry === node) {
      b.classList.add('is-current');
      b.setAttribute('aria-current', 'location');
    }
    return b;
  }

  function renderNodes(list, ol) {
    for (const node of list) {
      const li = document.createElement('li');
      li.className = `toc__item${node.depth === 0 && node.kids.length ? ' toc__vol' : ''}`;
      node.li = li;
      const b = mkBtn(node);
      if (node.kids.length) {
        const head = document.createElement('div');
        head.className = 'toc__volhead';
        const sub = document.createElement('ol');
        sub.className = `toc__sub toc__sub--${node.depth + 1}`;
        sub.id = `toc-node-${node.i}`;
        sub.hidden = true;
        const tg = document.createElement('button');
        tg.type = 'button';
        tg.className = 'toc__toggle';
        tg.dataset.node = String(node.i);
        tg.setAttribute('aria-expanded', 'false');
        tg.setAttribute('aria-controls', sub.id);
        tg.setAttribute('aria-label', `Contents of ${node.label ? `${node.label}: ` : ''}${node.t}`);
        tg.innerHTML = CHEV;
        head.append(b, tg);
        node.sub = sub;
        node.tg = tg;
        li.append(head, sub);
      } else {
        li.append(b);
      }
      ol.append(li);
    }
  }

  function expandNode(node, open) {
    if (!node || !node.sub) return;
    if (open && !node.built) {
      node.built = true;
      renderNodes(node.kids, node.sub);
    }
    node.tg.setAttribute('aria-expanded', String(open));
    node.sub.hidden = !open;
  }

  /* Open the contents down to the entry for the current page. */
  function revealEntry(node) {
    if (!node) return;
    const path = [];
    for (let a = node.parent; a; a = a.parent) path.unshift(a);
    for (const a of path) expandNode(a, true);
  }

  const cfgUnit = () => (cur && cur.cfg ? cur.cfg.unit.toLowerCase() : 'page');
  /* The printed page number of page k of the open PDF. */
  const labelIn = (cfg, k) => (cfg && cfg.labels ? (cfg.labels[k - 1] || k) : k + ((cfg && cfg.offset) || 0));
  const pageLabel = (k) => labelIn((cur && cur.cfg) || pending, k);
  /* The position in the open PDF of a printed page or slide number, or 0 if it is not in this PDF. */
  const indexOfLabel = (cfg, v) => {
    if (cfg.labels) return cfg.labels.indexOf(v) + 1;
    const k = v - cfg.offset;
    return k >= 1 && k <= ((cur && cur.n) || 0) ? k : 0;
  };
  const listLabels = (a) => (a.length > 1 ? `${a.slice(0, -1).map(NUM).join(', ')} or ${NUM(a[a.length - 1])}` : NUM(a[0]));
  let pending = null; // the settings of the PDF being opened, before it is ready

  function buildToc(cfg, f) {
    pending = cfg;
    nodes = [];
    curEntry = null;
    const first = labelIn(cfg, 1);
    const lastLabel = labelIn(cfg, (f && f.pages) || 1);
    const form = document.createElement('form');
    form.className = 'toc__goto';
    form.noValidate = true;
    const label = document.createElement('label');
    label.htmlFor = 'reader-goto';
    label.textContent = `Go to ${cfg.unit.toLowerCase()}`;
    gotoInput = document.createElement('input');
    gotoInput.id = 'reader-goto';
    gotoInput.type = 'number';
    gotoInput.inputMode = 'numeric';
    gotoInput.min = String(first);
    gotoInput.max = String(lastLabel);
    gotoInput.placeholder = cfg.labels ? listLabels(cfg.labels) : `${NUM(first)} to ${NUM(lastLabel)}`;
    gotoInput.setAttribute('enterkeyhint', 'go');
    const go = document.createElement('button');
    go.type = 'submit';
    go.className = 'btn-line btn-sm';
    go.textContent = 'Go';
    form.append(label, gotoInput, go);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!cur) return;
      const v = Math.round(Number(gotoInput.value));
      const p = Number.isFinite(v) ? indexOfLabel(cur.cfg, v) : 0;
      if (!p || p < 1 || p > cur.n) {
        gotoInput.setCustomValidity(cur.cfg.labels
          ? `Enter ${cur.cfg.unit.toLowerCase()} ${listLabels(cur.cfg.labels)}`
          : `Enter a ${cur.cfg.unit.toLowerCase()} from ${NUM(labelIn(cur.cfg, 1))} to ${NUM(labelIn(cur.cfg, cur.n))}`);
        gotoInput.reportValidity();
        return;
      }
      gotoInput.setCustomValidity('');
      gotoInput.blur();
      goTo(p);
      if (!wide()) showToc(false);
      else if (curEntry) {
        revealEntry(curEntry);
        if (curEntry.btn) curEntry.btn.scrollIntoView({ block: 'nearest' });
      }
    });
    gotoInput.addEventListener('input', () => gotoInput.setCustomValidity(''));

    const parts = [form];
    if (cfg.ep && window.PBPPlayer) {
      const row = document.createElement('div');
      row.className = 'toc__play';
      const ready = window.PBPPlayer.ready(cfg.ep.n);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn-line btn-sm';
      b.disabled = !ready;
      b.dataset.playChapter = String(cfg.ep.n);
      b.textContent = ready ? 'Listen to this episode' : 'Audio in production';
      row.append(b);
      parts.push(row);
    }
    const list = document.createElement('ol');
    list.className = 'toc__list';
    const top = cfg.book ? bookNodes() : fileNodes(f);
    if (!cfg.book && top.length) {
      const h = document.createElement('p');
      h.className = 'toc__group';
      h.textContent = 'Sections';
      parts.push(h);
    }
    renderNodes(top, list);
    parts.push(list);
    // Entries in page order; at the same page the deeper entry comes last, so it is the one shown.
    entries = nodes.slice().sort((a, b) => a.p - b.p || a.depth - b.depth || a.i - b.i);
    R.toc.replaceChildren(...parts);
  }

  /* The contents entry for a page: the last entry that starts on or before it. */
  function entryFor(p) {
    let lo = 0;
    let hi = entries.length - 1;
    let found = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (entries[mid].p <= p) { found = mid; lo = mid + 1; } else hi = mid - 1;
    }
    return found >= 0 ? entries[found] : null;
  }

  function markCurrent(p) {
    const e = entryFor(p);
    if (e === curEntry) return;
    if (curEntry && curEntry.btn) {
      curEntry.btn.classList.remove('is-current');
      curEntry.btn.removeAttribute('aria-current');
    }
    curEntry = e;
    if (e && e.btn) {
      e.btn.classList.add('is-current');
      e.btn.setAttribute('aria-current', 'location');
    }
  }

  /* Where a page sits, for the line under the title: the volume and chapter in the complete book,
     the section in a chapter PDF. */
  function placeText(p) {
    const e = entryFor(p);
    if (!e) return '';
    const chain = [];
    for (let a = e; a; a = a.parent) chain.unshift(a);
    if (cur && cur.cfg.book) {
      const vol = chain[0];
      const ch = chain.find((a) => a.ep);
      const epx = ch ? EPISODES.find((x) => x.n === Number(ch.ep)) : null;
      if (epx) return epx.tag;
      return [vol && vol.label, chain[1] && chain[1].t].filter(Boolean).join(' · ');
    }
    return e.t;
  }

  function pageWidth() {
    const avail = Math.max(240, R.scroll.clientWidth - (wide() ? 64 : 24));
    return Math.round(Math.min(avail, cur.cfg.maxWidth) * cur.zoom);
  }

  function layout() {
    R.pages.style.setProperty('--page-w', `${pageWidth()}px`);
    R.pages.style.setProperty('--page-ratio', String(cur.ratio));
    R.zoomVal.textContent = `${Math.round(cur.zoom * 100)}%`;
    R.zoomOut.disabled = cur.zoom <= ZOOMS[0];
    R.zoomIn.disabled = cur.zoom >= ZOOMS[ZOOMS.length - 1];
  }

  function currentPage() {
    if (!cur) return 1;
    const top = R.scroll.scrollTop + R.scroll.clientHeight * 0.3;
    let lo = 0;
    let hi = cur.boxes.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (cur.boxes[mid].offsetTop <= top) lo = mid;
      else hi = mid - 1;
    }
    return lo + 1;
  }

  let placeTimer = 0;
  function rememberPlace(n) {
    if (!cur) return;
    const id = cur.id;
    placeMem.set(id, n);
    clearTimeout(placeTimer);
    placeTimer = setTimeout(() => {
      if (!placeStore) return;
      try {
        const body = JSON.stringify({ page: n });
        caches.open(PLACE_CACHE)
          .then((c) => c.put(placeKey(id), new Response(body, { headers: { 'Content-Type': 'application/json' } })))
          .catch(() => {});
      } catch (err) { /* storage not available here */ }
    }, 600);
  }
  function rememberedPlace(id) {
    return placeMem.get(id) || 0;
  }

  function updatePageLabel() {
    if (!cur) return;
    const n = currentPage();
    const changed = n !== cur.page;
    cur.page = n;
    const where = placeText(n);
    R.page.textContent = cur.cfg.book
      ? `${cur.cfg.unit} ${NUM(n)} of ${NUM(cur.n)}${where ? ` · ${where}` : ''}`
      : `${cur.cfg.unit} ${NUM(pageLabel(n))} · ${n} of ${cur.n}${where ? ` · ${where}` : ''}`;
    markCurrent(n);
    queueAround(n);
    if (changed) rememberPlace(n);
  }

  function goTo(p, frac = 0) {
    const box = cur && cur.boxes[p - 1];
    if (!box) return;
    R.scroll.scrollTop = box.offsetTop - 12 + frac * box.offsetHeight;
    updatePageLabel();
  }

  /* Draw the pages near the view (the current one first), at most two at a time, and let go of
     far-away ones. A page that is still waiting for its piece of the book when it scrolls out of
     view is dropped, so it never holds up the pages that are wanted. */
  let queue = [];
  const active = new Map(); // page -> { task }
  function queueAround(n) {
    if (!cur) return;
    const want = [n, n + 1, n - 1, n + 2].filter((k) => k >= 1 && k <= cur.n);
    for (const [k, a] of active) {
      if (want.includes(k)) continue;
      if (a.task) { try { a.task.cancel(); } catch (err) { /* already done */ } }
      active.delete(k);
    }
    const w = pageWidth();
    queue = want.filter((k) => {
      if (active.has(k)) return false;
      const r = cur.rendered.get(k);
      return !r || r.w !== w;
    });
    pump();
  }

  function pump() {
    if (!cur) return;
    while (active.size < MAX_ACTIVE && queue.length) {
      const k = queue.shift();
      const token = cur.token;
      const a = { task: null };
      active.set(k, a);
      renderPage(k, token, a)
        .catch(() => { /* a page that fails to draw is tried again when scrolled to */ })
        .finally(() => {
          if (active.get(k) === a) active.delete(k);
          if (cur && cur.token === token) {
            trim();
            pump();
          }
        });
    }
  }

  async function renderPage(k, token, a) {
    const box = cur.boxes[k - 1];
    const w = pageWidth();
    const old = cur.rendered.get(k);
    if (old && old.w === w) return;
    const page = await cur.doc.getPage(k);
    if (!cur || cur.token !== token || active.get(k) !== a) return;
    const vp1 = page.getViewport({ scale: 1 });
    const scale = w / vp1.width;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const maxPx = 9e6;
    const px = vp1.width * scale * dpr * vp1.height * scale * dpr;
    if (px > maxPx) dpr *= Math.sqrt(maxPx / px);
    const vp = page.getViewport({ scale: scale * dpr });
    const canvas = document.createElement('canvas');
    canvas.width = Math.floor(vp.width);
    canvas.height = Math.floor(vp.height);
    canvas.className = 'reader__canvas';
    const ctx = canvas.getContext('2d', { alpha: false });
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    a.task = page.render({ canvasContext: ctx, viewport: vp, canvas });
    try {
      await a.task.promise;
    } catch (err) {
      canvas.width = 0;
      canvas.height = 0;
      throw err;
    }
    if (!cur || cur.token !== token || active.get(k) !== a) {
      canvas.width = 0;
      canvas.height = 0;
      return;
    }
    if (old) release(k);
    box.querySelector('.reader__canvas')?.remove();
    box.prepend(canvas);
    box.classList.add('is-drawn');
    cur.rendered.set(k, { canvas, w });
  }

  function release(k) {
    const r = cur && cur.rendered.get(k);
    if (!r) return;
    r.canvas.width = 0;
    r.canvas.height = 0;
    r.canvas.remove();
    cur.boxes[k - 1].classList.remove('is-drawn');
    cur.rendered.delete(k);
  }

  function trim() {
    if (!cur || cur.rendered.size <= MAX_RENDERED) return;
    const n = cur.page || 1;
    const far = Array.from(cur.rendered.keys()).sort((a, b) => Math.abs(b - n) - Math.abs(a - n));
    while (cur.rendered.size > MAX_RENDERED && far.length) release(far.shift());
  }

  function setZoom(z) {
    if (!cur) return;
    const p = currentPage();
    const box = cur.boxes[p - 1];
    const frac = box ? (R.scroll.scrollTop + 12 - box.offsetTop) / Math.max(1, box.offsetHeight) : 0;
    cur.zoom = z;
    layout();
    goTo(p, Math.max(0, frac));
  }

  function zoomStep(dir) {
    if (!cur) return;
    const i = ZOOMS.findIndex((z) => Math.abs(z - cur.zoom) < 0.001);
    const j = Math.max(0, Math.min(ZOOMS.length - 1, (i < 0 ? 3 : i) + dir));
    setZoom(ZOOMS[j]);
  }

  /* Pieces of the book for the reader. Each piece is read once and kept in memory while the reader
     is open (the reader's own copy of the data keeps what it needs). A piece that cannot be read is
     tried again until it arrives or the reader is closed: when offline, it waits for the connection. */
  function pieceSource(f, token, noun) {
    const mem = new Map();
    const live = () => token === openToken;
    let failures = 0;
    const onlineAgain = () => new Promise((resolve) => {
      const check = () => {
        if (navigator.onLine !== false || !live()) {
          window.removeEventListener('online', check);
          clearInterval(timer);
          resolve();
        }
      };
      const timer = setInterval(check, 2000);
      window.addEventListener('online', check);
    });
    async function load(k) {
      for (let attempt = 0; ; attempt++) {
        if (!live()) throw new Error('closed');
        try {
          const bytes = await OFF.piece(f.id, k);
          if (failures) {
            failures = 0;
            toast('');
          }
          return bytes;
        } catch (err) {
          if (!live()) throw new Error('closed');
          failures += 1;
          if (navigator.onLine === false) {
            if (cur) toast('Some pages are not saved on this device. They will appear when you are back online.');
            else setStatus(`${cap(noun)} is not saved on this device yet. It will open when you are back online.`);
            await onlineAgain();
            if (!cur && live()) setStatus(`Opening ${noun}…`);
          } else {
            if (attempt >= 1) toast('Loading is taking longer than usual. Check the connection.');
            await new Promise((r) => setTimeout(r, Math.min(10000, 1000 * 2 ** attempt)));
          }
        }
      }
    }
    return {
      get(k) {
        if (!mem.has(k)) {
          const p = load(k);
          mem.set(k, p);
          p.catch(() => mem.delete(k));
        }
        return mem.get(k);
      },
      drop(k) { mem.delete(k); },
    };
  }

  async function openReader(id, trigger, opts) {
    const cfg = cfgFor(id);
    const f = OFF.file(id);
    if (!cfg || !f) return;
    const token = ++openToken;
    closeDoc();
    R.kind.textContent = cfg.kind;
    R.title.textContent = cfg.title;
    R.page.textContent = '';
    R.dl.dataset.download = cfg.download;
    R.dl.setAttribute('aria-label', `Download ${f.label}, ${MB(f.size)}`);
    R.pages.replaceChildren();
    buildToc(cfg, f);
    showToc(false);
    toast('');
    R.returnFocus = trigger || null;
    if (!R.dlg.open) R.dlg.showModal();
    document.documentElement.classList.add('reader-open');
    setStatus(`Opening ${cfg.noun}…`);
    let pdfjs;
    try {
      pdfjs = await loadLib();
    } catch (err) {
      if (token !== openToken) return;
      setStatus(navigator.onLine === false
        ? 'The reader is not stored on this device yet. Open this page once while online, then try again.'
        : 'The reader could not be loaded. Check the connection and try again.');
      return;
    }
    if (token !== openToken) return;
    const src = pieceSource(f, token, cfg.noun);
    const P = f.piece;
    const last = f.parts.length - 1;
    // Start the pieces needed to open the book all at once.
    for (const k of f.warm || [0]) if (k >= 0 && k <= last) src.get(k).catch(() => {});
    let task = null;
    try {
      const first = await src.get(0);
      if (token !== openToken) return;
      const transport = new pdfjs.PDFDataRangeTransport(f.size, first);
      transport.requestDataRange = (begin, end) => {
        const k0 = Math.floor(begin / P);
        const k1 = Math.min(last, Math.ceil(Math.min(end, f.size) / P) - 1);
        const ks = [];
        for (let k = k0; k <= k1; k++) ks.push(k);
        Promise.all(ks.map((k) => src.get(k))).then((parts) => {
          if (token !== openToken) return;
          const size = parts.reduce((a, b) => a + b.byteLength, 0);
          const out = new Uint8Array(size);
          let at = 0;
          for (const part of parts) { out.set(part, at); at += part.byteLength; }
          transport.onDataRange(begin, begin === k0 * P ? out : out.subarray(begin - k0 * P));
          for (const k of ks) src.drop(k);
        }, () => { /* the reader was closed */ });
      };
      task = pdfjs.getDocument({
        range: transport,
        length: f.size,
        rangeChunkSize: P,
        disableAutoFetch: true,
        disableStream: true,
        standardFontDataUrl: FONTS_URL,
        useWasm: false,
        isEvalSupported: false,
        enableXfa: false,
      });
      const doc = await task.promise;
      if (token !== openToken) {
        destroyTask(task);
        return;
      }
      const first1 = await doc.getPage(1);
      if (token !== openToken) {
        destroyTask(task);
        return;
      }
      const vp = first1.getViewport({ scale: 1 });
      pending = null;
      cur = { id, cfg, doc, task, n: doc.numPages, ratio: vp.height / vp.width, boxes: [], rendered: new Map(), zoom: 1, token, page: 0 };
      const frag = document.createDocumentFragment();
      for (let k = 1; k <= cur.n; k++) {
        const box = document.createElement('div');
        box.className = 'reader__pagebox';
        box.setAttribute('role', 'img');
        box.setAttribute('aria-label', `${cfg.unit} ${NUM(labelIn(cfg, k))}`);
        const num = document.createElement('span');
        num.className = 'reader__num';
        num.textContent = NUM(labelIn(cfg, k));
        num.setAttribute('aria-hidden', 'true');
        box.append(num);
        cur.boxes.push(box);
        frag.append(box);
      }
      R.pages.append(frag);
      layout();
      setStatus('');
      await loadPlace(id);
      if (token !== openToken) return;
      const back = rememberedPlace(id);
      const at = opts && opts.page ? Math.min(cur.n, Math.max(1, opts.page)) : 0;
      if (at) {
        goTo(at);
      } else if (back > 1 && back <= cur.n) {
        goTo(back);
        toast(`Back at page ${NUM(pageLabel(back))}. Use Contents to go elsewhere.`, 4000);
      } else {
        R.scroll.scrollTop = 0;
        updatePageLabel();
      }
      R.scroll.focus({ preventScroll: true });
    } catch (err) {
      destroyTask(task);
      if (token !== openToken) return;
      setStatus(`${cap(cfg.noun)} could not be displayed. Use the download button instead.`);
    }
  }

  function closeDoc() {
    for (const a of active.values()) {
      if (a.task) { try { a.task.cancel(); } catch (err) { /* ignore */ } }
    }
    active.clear();
    queue = [];
    if (!cur) return;
    for (const k of Array.from(cur.rendered.keys())) release(k);
    destroyTask(cur.task);
    cur = null;
  }

  function closeReader() {
    openToken++;
    closeDoc();
    R.pages.replaceChildren();
    if (R.dlg.open) R.dlg.close();
  }

  R.dlg.addEventListener('close', () => {
    openToken++;
    closeDoc();
    R.pages.replaceChildren();
    toast('');
    document.documentElement.classList.remove('reader-open');
    if (R.returnFocus && document.contains(R.returnFocus)) R.returnFocus.focus();
  });
  R.close.addEventListener('click', closeReader);
  R.tocBtn.addEventListener('click', () => showToc(R.toc.hidden));
  R.toc.addEventListener('click', (e) => {
    const tg = e.target.closest('.toc__toggle');
    if (tg) {
      expandNode(nodes[Number(tg.dataset.node)], tg.getAttribute('aria-expanded') !== 'true');
      return;
    }
    const pc = e.target.closest('[data-play-chapter]');
    if (pc) {
      if (window.PBPPlayer) window.PBPPlayer.play(Number(pc.dataset.playChapter));
      closeReader();
      return;
    }
    const b = e.target.closest('.toc__btn');
    if (!b) return;
    goTo(Number(b.dataset.page));
    if (!wide()) showToc(false);
  });
  R.zoomIn.addEventListener('click', () => zoomStep(1));
  R.zoomOut.addEventListener('click', () => zoomStep(-1));
  R.dl.addEventListener('click', () => download(R.dl.dataset.download, R.dl));

  let ticking = false;
  R.scroll.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      updatePageLabel();
    });
  }, { passive: true });

  /* Re-fit the pages whenever the reading area changes width: window resize, rotation, or the
     contents panel opening beside the pages on a wide screen. */
  let resizeTimer = 0;
  let lastWidth = 0;
  const refit = () => {
    if (!cur) return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { if (cur) setZoom(cur.zoom); }, 120);
  };
  window.addEventListener('resize', refit);
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      const w = R.scroll.clientWidth;
      if (!w || w === lastWidth) return;
      lastWidth = w;
      refit();
    }).observe(R.scroll);
  }

  R.dlg.addEventListener('keydown', (e) => {
    if (!cur || e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.key === '+' || e.key === '=') { zoomStep(1); e.preventDefault(); }
    else if (e.key === '-' || e.key === '_') { zoomStep(-1); e.preventDefault(); }
    else if (e.key === 'ArrowRight' && tag !== 'BUTTON') { goTo(Math.min(cur.n, currentPage() + 1)); e.preventDefault(); }
    else if (e.key === 'ArrowLeft' && tag !== 'BUTTON') { goTo(Math.max(1, currentPage() - 1)); e.preventDefault(); }
  });

  /* The size of the complete book, from the catalog. */
  (() => {
    const f = OFF.file('book');
    const sz = $('#book-size');
    if (f && sz) sz.textContent = MB(f.size);
    const b = $('#book-download');
    if (f && b) b.setAttribute('aria-label', `Download the complete book as PDF, ${MB(f.size)}`);
    const d = OFF.file('slides');
    const dsz = $('#slides-size');
    if (d && dsz) dsz.textContent = MB(d.size);
    const db = $('#slides-download');
    if (d && db) db.setAttribute('aria-label', `Download the complete slide deck as PDF, ${MB(d.size)}`);
  })();

  /* ---------- Buttons on the page ---------- */
  document.addEventListener('click', (e) => {
    const r = e.target.closest('[data-read]');
    if (r) {
      openReader(r.dataset.read, r, r.dataset.page ? { page: Number(r.dataset.page) } : null);
      return;
    }
    const d = e.target.closest('[data-download]');
    if (d && d !== R.dl && !R.dlg.contains(d)) download(d.dataset.download, d);
  });
})();
