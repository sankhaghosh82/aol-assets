/* Offline saving for Global Economy Weekly.
   Every file (the audio of each episode, its pages of the book and its slides, the complete book
   and the complete deck) is read in
   fixed-size pieces from the collection's companion stores, which allow this app to read them; the
   catalog lists every piece with its address and SHA-256, and every piece is checked before it is
   used or kept. Audio is kept whole in the browser's Cache Storage; PDFs are kept piece by piece, so
   the reader can open any page without loading the whole file and an interrupted save carries on
   where it stopped. Saved audio is played from an in-memory copy (a blob URL), the most dependable
   way to play stored audio on iPhone. Listening positions are kept in the same storage so they
   survive the app being closed.
   Saving works at three levels (an episode, a part, everything). What has been asked for is
   remembered on this device, so saving can be paused, resumed after the page was closed, retried
   after a dropped connection, or cancelled. */
(() => {
  'use strict';

  const CAT = window.AOL_CATALOG;
  const EPISODES = window.EPISODES || [];
  const FILES = CAT ? CAT.files : [];
  const BY_ID = new Map(FILES.map((f) => [f.id, f]));
  const AUDIO = FILES.filter((f) => f.kind === 'audio');
  const DOCS = FILES.filter((f) => f.kind === 'doc');
  const BOOK = BY_ID.get('book') || null;
  const BASE = new URL('./', document.baseURI);
  const WORKERS = Math.max(1, Math.min(4, Number(CAT && CAT.workers) || 2));
  const PAGE = window.AOL_PAGE || {};
  const FILE_CACHE = PAGE.fileCache || 'aol-ge-files-v1';
  const ROOT = PAGE.root || '../';
  const STATE_CACHE = 'aol-state-v1';
  const STATE_KEY = new URL('__state/player.json', BASE).href;
  const keyFor = (f) => new URL(`__saved/${f.id}-${f.sha256.slice(0, 12)}`, BASE).href;
  const pieceKey = (f, k) => `${keyFor(f)}/${k}`;
  const partUrl = (f, p) => new URL(p.u, BASE).href;
  const epId = (n) => { const e = EPISODES.find((x) => x.n === Number(n)); return e ? e.id : ''; };
  const MB = (b) => {
    if (b >= 1e9) return `${(b / 1e9).toFixed(2).replace(/0$/, '').replace(/\.0$/, '')}\u00a0GB`;
    if (b < 1e5) return `${Math.max(1, Math.round(b / 1e3))}\u00a0KB`;
    return `${Math.max(0.1, b / 1e6).toFixed(b >= 1e8 ? 0 : 1).replace(/\.0$/, '')}\u00a0MB`;
  };
  const $ = (s) => document.querySelector(s);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* Order in which files are saved: episode by episode (its book pages, its slides, then its
     audio), the complete editions last. Each episode is then usable offline as soon as its turn is done. */
  const RANK = new Map();
  FILES.forEach((f) => {
    const r = f.id === 'book' ? 1e6 : f.id === 'slides' ? 1e6 + 1 : (Number(f.ep) || 0) * 3 + (f.kind === 'audio' ? 2 : /^sl-/.test(f.id) ? 1 : 0);
    RANK.set(f.id, r);
  });
  const byRank = (a, b) => RANK.get(a) - RANK.get(b);

  /* Files that belong to a chapter, to a volume, and to everything. */
  const EP_FILES = new Map(); // ep number -> [file ids]
  for (const f of FILES) {
    if (f.ep == null) continue;
    const n = Number(f.ep);
    if (!EP_FILES.has(n)) EP_FILES.set(n, []);
    EP_FILES.get(n).push(f.id);
  }
  for (const ids of EP_FILES.values()) ids.sort(byRank);
  const VOL_FILES = new Map(); // volume number -> [file ids]
  for (const ep of EPISODES) {
    const v = Number(ep.volNum);
    if (!VOL_FILES.has(v)) VOL_FILES.set(v, []);
    VOL_FILES.get(v).push(...(EP_FILES.get(ep.n) || []));
  }
  const ALL_IDS = FILES.map((f) => f.id).sort(byRank);

  let supported = false;
  let saved = new Set(); // file ids with a complete, verified copy on this device
  const havePieces = new Map(DOCS.map((f) => [f.id, new Set()])); // doc id -> piece numbers kept
  let stateSnapshot = null;

  /* ---------- Feature check ---------- */
  async function probe() {
    try {
      if (!CAT || !window.isSecureContext || !('caches' in window) || !window.crypto || !crypto.subtle) return false;
      if (!/^https?:$/.test(location.protocol)) return false;
      const c = await caches.open(FILE_CACHE);
      await c.keys();
      return true;
    } catch (err) {
      return false;
    }
  }

  async function refreshSaved() {
    const next = new Set();
    for (const s of havePieces.values()) s.clear();
    if (supported) {
      try {
        const c = await caches.open(FILE_CACHE);
        const keys = new Set((await c.keys()).map((r) => r.url));
        for (const f of FILES) {
          if (f.kind === 'doc') {
            const have = havePieces.get(f.id);
            f.parts.forEach((p, k) => { if (keys.has(pieceKey(f, k))) have.add(k); });
            if (keys.has(keyFor(f)) && have.size === f.parts.length) next.add(f.id);
          } else if (keys.has(keyFor(f))) {
            next.add(f.id);
          }
        }
      } catch (err) { /* treat as nothing saved */ }
    }
    saved = next;
    return saved;
  }

  /* ---------- Small preferences (kept on this device in Cache Storage) ---------- */
  const PREFS_KEY = new URL('__state/prefs.json', BASE).href;
  let prefs = {};
  async function loadPrefs() {
    prefs = {};
    if (!supported) return;
    try {
      const c = await caches.open(STATE_CACHE);
      const r = await c.match(PREFS_KEY);
      const v = r ? await r.json() : null;
      if (v && typeof v === 'object') prefs = v;
    } catch (err) { /* nothing remembered */ }
  }
  let prefsTimer = 0;
  function writePrefs() {
    prefsTimer = 0;
    if (!supported) return;
    const body = JSON.stringify(prefs);
    caches.open(STATE_CACHE)
      .then((c) => c.put(PREFS_KEY, new Response(body, { headers: { 'Content-Type': 'application/json' } })))
      .catch(() => {});
  }
  function setPref(key, value) {
    if (value == null) delete prefs[key];
    else prefs[key] = value;
    if (!prefsTimer) prefsTimer = setTimeout(writePrefs, 200);
  }

  /* ---------- What has been asked for (kept on this device) ---------- */
  const want = new Set();
  function loadWant() {
    want.clear();
    const ids = prefs.wanted;
    if (Array.isArray(ids)) for (const id of ids) if (BY_ID.has(id)) want.add(id);
  }
  function storeWant() {
    const ids = [...want].filter((id) => !saved.has(id));
    setPref('wanted', ids.length ? ids : null);
  }
  const missing = () => [...want].filter((id) => !saved.has(id)).sort(byRank);

  /* ---------- Remembered positions ---------- */
  async function loadState() {
    if (!supported) return null;
    try {
      const c = await caches.open(STATE_CACHE);
      const r = await c.match(STATE_KEY);
      return r ? await r.json() : null;
    } catch (err) {
      return null;
    }
  }
  let saveTimer = 0;
  let pendingState = null;
  function writeState() {
    saveTimer = 0;
    if (!supported || !pendingState) return;
    const body = JSON.stringify(pendingState);
    pendingState = null;
    caches.open(STATE_CACHE)
      .then((c) => c.put(STATE_KEY, new Response(body, { headers: { 'Content-Type': 'application/json' } })))
      .catch(() => {});
  }
  window.PlayerStore = {
    pref(key) { return prefs[key]; },
    setPref,
    load() { return stateSnapshot; },
    save(s) {
      stateSnapshot = s;
      pendingState = s;
      if (document.visibilityState === 'hidden') { writeState(); return; }
      if (!saveTimer) saveTimer = setTimeout(writeState, 400);
    },
  };

  /* ---------- Pieces ---------- */
  async function sha256Hex(buf) {
    const d = await crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(d), (x) => x.toString(16).padStart(2, '0')).join('');
  }

  /* Fetch one piece and check it. Bytes are reported as they arrive; if the piece fails, the bytes
     reported for it are taken back, so progress never runs ahead of what was really received. */
  async function fetchPiece(f, p, onBytes, signal, cacheMode) {
    let got = 0;
    try {
      const res = await fetch(partUrl(f, p), {
        cache: cacheMode || (f.kind === 'audio' ? 'no-store' : 'default'),
        signal,
        mode: 'cors',
        credentials: 'omit',
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      let bytes;
      if (res.body && res.body.getReader) {
        const chunks = [];
        const rd = res.body.getReader();
        for (;;) {
          const { done, value } = await rd.read();
          if (done) break;
          chunks.push(value);
          got += value.byteLength;
          if (onBytes) onBytes(value.byteLength);
        }
        bytes = new Uint8Array(got);
        let at = 0;
        for (const c of chunks) { bytes.set(c, at); at += c.byteLength; }
      } else {
        bytes = new Uint8Array(await res.arrayBuffer());
        got = bytes.byteLength;
        if (onBytes) onBytes(got);
      }
      if (bytes.byteLength !== p.n) throw new Error('Incomplete download');
      if ((await sha256Hex(bytes)) !== p.h) throw new Error('Check failed');
      return bytes;
    } catch (err) {
      if (onBytes && got) onBytes(-got);
      throw err;
    }
  }

  /* Fetch a piece, trying again after a pause if it fails. */
  async function fetchPieceRetry(f, p, onBytes, signal, cacheMode, delays) {
    for (let i = 0; ; i++) {
      try {
        return await fetchPiece(f, p, onBytes, signal, cacheMode);
      } catch (err) {
        if ((signal && signal.aborted) || i >= delays.length) throw err;
        await wait(delays[i]);
        if (signal && signal.aborted) throw err;
      }
    }
  }

  /* Fetch a whole file from its pieces, a few at a time, as one Blob. If any piece fails for good,
     the others stop too. */
  async function fetchAll(f, onBytes, signal, opts = {}) {
    const out = new Array(f.parts.length);
    const conc = Math.max(1, Math.min(opts.conc || 1, f.parts.length));
    const inner = new AbortController();
    const onAbort = () => inner.abort();
    if (signal) {
      if (signal.aborted) inner.abort();
      else signal.addEventListener('abort', onAbort, { once: true });
    }
    let next = 0;
    const one = async () => {
      while (next < f.parts.length) {
        if (inner.signal.aborted) throw new Error('stopped');
        const k = next++;
        if (opts.local) {
          const b = await opts.local(k);
          if (b) {
            if (onBytes) onBytes(b.size);
            out[k] = b;
            continue;
          }
        }
        const bytes = await fetchPieceRetry(f, f.parts[k], onBytes, inner.signal, opts.cacheMode, opts.delays || []);
        out[k] = new Blob([bytes]);
      }
    };
    try {
      await Promise.all(Array.from({ length: conc }, one));
    } catch (err) {
      inner.abort();
      throw err;
    } finally {
      if (signal) signal.removeEventListener('abort', onAbort);
    }
    const blob = new Blob(out, { type: f.type });
    if (blob.size !== f.size) throw new Error('Incomplete download');
    return blob;
  }

  /* One piece of a document, for the reader: from this device if it is kept here, otherwise from the
     network (and then the browser's own cache helps when the same pages are opened again). */
  async function readPiece(id, k, signal) {
    const f = BY_ID.get(id);
    const p = f && f.parts[k];
    if (!p) throw new Error('Unknown piece');
    const have = havePieces.get(id);
    if (supported && have && have.has(k)) {
      try {
        const c = await caches.open(FILE_CACHE);
        const r = await c.match(pieceKey(f, k));
        if (r) {
          const bytes = new Uint8Array(await r.arrayBuffer());
          if (bytes.byteLength === p.n) return bytes;
        }
        have.delete(k);
      } catch (err) { /* read it from the network instead */ }
    }
    return fetchPiece(f, p, null, signal, 'default');
  }

  async function savedPieceBlob(f, k) {
    const have = havePieces.get(f.id);
    if (!supported || !have || !have.has(k)) return null;
    try {
      const c = await caches.open(FILE_CACHE);
      const r = await c.match(pieceKey(f, k));
      if (!r) return null;
      const b = await r.blob();
      return b.size === f.parts[k].n ? b : null;
    } catch (err) {
      return null;
    }
  }

  /* ---------- Reading saved files ---------- */
  async function savedBlob(id) {
    const f = BY_ID.get(id);
    if (!f || !supported || !saved.has(id)) return null;
    try {
      if (f.kind === 'doc') {
        const blobs = [];
        for (let k = 0; k < f.parts.length; k++) {
          const b = await savedPieceBlob(f, k);
          if (!b) { saved.delete(id); return null; }
          blobs.push(b);
        }
        return new Blob(blobs, { type: f.type });
      }
      const c = await caches.open(FILE_CACHE);
      const r = await c.match(keyFor(f));
      if (!r) { saved.delete(id); return null; }
      const b = await r.blob();
      return b.type === f.type ? b : new Blob([b], { type: f.type });
    } catch (err) {
      return null;
    }
  }

  /* Public helper for downloads: the whole file, from this device or from the network. */
  async function getBlob(id, onProgress) {
    const f = BY_ID.get(id);
    if (!f) throw new Error('Unknown file');
    const local = await savedBlob(id);
    if (local) return local;
    let done = 0;
    return fetchAll(f, (n) => {
      done += n;
      if (onProgress) onProgress(Math.max(0, Math.min(1, done / f.size)));
    }, null, {
      conc: 3,
      cacheMode: 'default',
      delays: navigator.onLine === false ? [] : [800, 2000],
      local: f.kind === 'doc' ? (k) => savedPieceBlob(f, k) : null,
    });
  }

  /* ---------- Audio source for the player ---------- */
  const urls = new Map(); // ep number -> blob URL of the saved copy
  const loading = new Map(); // ep number -> Promise<string|null>

  /* An in-memory copy of a chapter's audio that is not saved, read from the store's pieces. iPhone
     and iPad cannot jump around reliably in the streamed version but can in a copy held in memory.
     Only the current chapter's copy is kept, and it is never written to the device. */
  const copy = { n: 0, url: '', promise: null, ctrl: null, got: 0, size: 0, listeners: new Set() };
  const retired = [];

  function dropCopy() {
    if (copy.ctrl) copy.ctrl.abort();
    if (copy.url) retired.push(copy.url);
    copy.n = 0;
    copy.url = '';
    copy.promise = null;
    copy.ctrl = null;
    copy.got = 0;
    copy.size = 0;
    copy.listeners = new Set();
    revokeRetired();
  }
  function revokeRetired() {
    const el = document.getElementById('audio');
    const inUse = el ? el.getAttribute('src') : '';
    for (let i = retired.length - 1; i >= 0; i--) {
      if (retired[i] !== inUse) {
        URL.revokeObjectURL(retired[i]);
        retired.splice(i, 1);
      }
    }
  }

  const AudioSource = {
    online() { return navigator.onLine !== false; },
    has(n) { return saved.has(epId(n)); },
    urlFor(n) { return urls.get(n) || null; },
    load(n) {
      if (urls.has(n)) return Promise.resolve(urls.get(n));
      if (loading.has(n)) return loading.get(n);
      const p = savedBlob(epId(n)).then((b) => {
        loading.delete(n);
        if (!b) return null;
        const u = URL.createObjectURL(b);
        urls.set(n, u);
        return u;
      }, () => { loading.delete(n); return null; });
      loading.set(n, p);
      return p;
    },
    /* Keep the current and next chapters ready so the next one can start the moment this one ends,
       even with the screen locked; let go of the rest to save memory. */
    prefetch(n, next) {
      const after = next || n + 1;
      const keep = new Set([n, after]);
      for (const [k, u] of urls) {
        if (!keep.has(k)) { URL.revokeObjectURL(u); urls.delete(k); }
      }
      if (this.has(after)) this.load(after);
    },
    release() {
      for (const u of urls.values()) URL.revokeObjectURL(u);
      urls.clear();
    },
    forget(n) {
      const u = urls.get(n);
      if (u) { URL.revokeObjectURL(u); urls.delete(n); }
    },
    /* Start (or join) making the in-memory copy of chapter n. Resolves to its blob URL, or null if
       it could not be made. */
    copy(n, onProgress) {
      if (copy.n === n && copy.url) {
        if (onProgress) onProgress(1);
        return Promise.resolve(copy.url);
      }
      if (copy.n === n && copy.promise) {
        if (onProgress) {
          copy.listeners.add(onProgress);
          if (copy.size) onProgress(copy.got / copy.size);
        }
        return copy.promise;
      }
      const f = BY_ID.get(epId(n));
      if (!f || !this.online()) return Promise.resolve(null);
      dropCopy();
      const ctrl = new AbortController();
      copy.n = n;
      copy.size = f.size;
      copy.ctrl = ctrl;
      if (onProgress) copy.listeners.add(onProgress);
      const live = () => copy.ctrl === ctrl;
      copy.promise = fetchAll(f, (b) => {
        if (!live()) return;
        copy.got += b;
        const frac = Math.max(0, Math.min(1, copy.got / copy.size));
        for (const l of copy.listeners) { try { l(frac); } catch (err) { /* ignore */ } }
      }, ctrl.signal, { conc: 3, cacheMode: 'default', delays: [800, 2000, 4000, 8000] }).then((blob) => {
        if (!live()) return null;
        copy.url = URL.createObjectURL(blob);
        copy.promise = null;
        copy.listeners = new Set();
        return copy.url;
      }, () => {
        if (!live()) return null;
        copy.n = 0;
        copy.promise = null;
        copy.ctrl = null;
        copy.got = 0;
        copy.listeners = new Set();
        return null;
      });
      return copy.promise;
    },
    copyUrl(n) { return copy.n === n && copy.url ? copy.url : null; },
    isCopyUrl(u) { return !!u && u === copy.url; },
    /* Keep only chapter n's copy; let go of any other. */
    keepCopy(n) {
      if (copy.n && copy.n !== n) dropCopy();
      else revokeRetired();
    },
  };
  window.FXAudioSource = AudioSource;

  /* ---------- Saving ---------- */
  const ui = {
    card: $('#offline'),
    text: $('#offline-text'),
    detail: $('#offline-detail'),
    storage: $('#offline-storage'),
    bar: $('#offline-bar'),
    fill: $('#offline-fill'),
    save: $('#offline-save'),
    cancel: $('#offline-cancel'),
    remove: $('#offline-remove'),
    note: $('#library-note'),
  };
  const TOTAL = FILES.reduce((a, f) => a + f.size, 0);
  const job = {
    running: false,
    stop: false,
    ctrls: new Set(),
    error: '',
    phase: '',
    scope: new Set(), // ids this run (or this paused request) is about, for its progress bar
    active: new Map(), // id -> { got: bytes received for the file so far, ctrl }
    failed: new Set(), // ids that failed in this run; tried again on the next run
    promise: null,
  };

  const fileBytes = (id) => {
    const f = BY_ID.get(id);
    if (!f) return 0;
    if (saved.has(id)) return f.size;
    let b = 0;
    if (f.kind === 'doc') for (const k of havePieces.get(id)) b += f.parts[k].n;
    const a = job.active.get(id);
    if (a) b += a.got;
    return Math.min(f.size, b);
  };
  const sizeOf = (ids) => ids.reduce((a, id) => a + ((BY_ID.get(id) || {}).size || 0), 0);

  function savedBytes() {
    let b = 0;
    for (const f of FILES) {
      if (saved.has(f.id)) b += f.size;
      else if (f.kind === 'doc') for (const k of havePieces.get(f.id)) b += f.parts[k].n;
    }
    return b;
  }

  /* The state of a set of files, for a chapter, a volume or everything. */
  function status(ids) {
    const s = { count: ids.length, saved: 0, bytes: 0, have: 0, queued: 0, active: 0, wanted: 0 };
    for (const id of ids) {
      const f = BY_ID.get(id);
      if (!f) continue;
      s.bytes += f.size;
      s.have += fileBytes(id);
      if (saved.has(id)) s.saved += 1;
      else if (want.has(id)) {
        s.wanted += 1;
        if (job.active.has(id)) s.active += 1;
        else if (job.running) s.queued += 1;
      }
    }
    s.all = s.count > 0 && s.saved === s.count;
    s.any = s.have > 0;
    s.frac = s.bytes ? s.have / s.bytes : 0;
    s.running = job.running && (s.active > 0 || s.queued > 0);
    s.paused = !job.running && s.wanted > 0;
    return s;
  }

  let changeTimer = 0;
  function changed(now) {
    const fire = () => {
      changeTimer = 0;
      render();
      document.dispatchEvent(new CustomEvent('fx:offline-change'));
    };
    if (now) { clearTimeout(changeTimer); fire(); return; }
    if (!changeTimer) changeTimer = setTimeout(fire, 250);
  }
  function markSaved() {
    document.querySelectorAll('[data-saved-for]').forEach((elm) => {
      const ids = elm.getAttribute('data-saved-for').split(' ');
      elm.hidden = !ids.every((id) => saved.has(id));
    });
    document.dispatchEvent(new CustomEvent('fx:saved-change'));
    changed(true);
  }

  function setBar(fraction) {
    if (!ui.bar) return;
    const pct = Math.max(0, Math.min(100, Math.round(fraction * 100)));
    ui.bar.hidden = false;
    ui.bar.setAttribute('aria-valuenow', String(pct));
    ui.fill.style.width = `${pct}%`;
  }

  const audioCount = () => AUDIO.filter((f) => saved.has(f.id)).length;
  const WHOLE = new Set(['book', 'slides']);
  const docCount = () => DOCS.filter((f) => !WHOLE.has(f.id) && saved.has(f.id)).length;
  const CH_DOCS = DOCS.filter((f) => !WHOLE.has(f.id)).length;

  function partly() {
    const bits = [];
    const a = audioCount();
    const d = docCount();
    if (a) bits.push(`${a} of ${AUDIO.length} episodes’ audio`);
    if (d) bits.push(`${d} of ${CH_DOCS} briefings and decks`);
    if (BOOK && saved.has('book')) bits.push('the complete book');
    if (BY_ID.get('slides') && saved.has('slides')) bits.push('the complete slide deck');
    return bits.length ? bits.join(', ') : 'part of a file';
  }

  function currentLabel() {
    const ids = [...job.active.keys()].sort(byRank);
    if (!ids.length) return '';
    const f = BY_ID.get(ids[0]);
    if (!f) return '';
    if (f.id === 'book') return 'Saving the complete book';
    if (f.id === 'slides') return 'Saving the complete slide deck';
    const ep = EPISODES.find((e) => e.n === Number(f.ep));
    return `Saving the ${ep ? ep.short : `episode ${f.ep}`} ${f.kind === 'audio' ? 'audio' : /^sl-/.test(f.id) ? 'deck' : 'briefing'}${ids.length > 1 ? ` and ${ids.length - 1} more` : ''}`;
  }

  function render() {
    if (!ui.card) return;
    const have = savedBytes();
    const all = FILES.length > 0 && FILES.every((f) => saved.has(f.id));
    const left = missing();
    ui.card.classList.toggle('is-saved', all);
    ui.card.classList.toggle('is-busy', job.running);
    if (!supported) {
      ui.text.textContent = 'Offline saving is not available in this view. Open the-art-of-learning.pplx.app directly in Safari, Chrome or Edge to save this page.';
      ui.detail.textContent = '';
      ui.save.hidden = true;
      ui.cancel.hidden = true;
      ui.remove.hidden = true;
      if (ui.storage) ui.storage.hidden = true;
      if (ui.bar) ui.bar.hidden = true;
      return;
    }
    if (job.running) {
      const scope = [...job.scope];
      const total = sizeOf(scope);
      const got = scope.reduce((a, id) => a + fileBytes(id), 0);
      ui.text.textContent = job.phase === 'connecting'
        ? 'Connecting…'
        : `Saving ${MB(got)} of ${MB(total)}. Keep this page open until it finishes.`;
      ui.detail.textContent = job.phase === 'connecting' ? '' : currentLabel();
      setBar(total ? got / total : 0);
      ui.save.hidden = false;
      ui.save.textContent = 'Pause';
      ui.cancel.hidden = false;
      ui.remove.hidden = true;
      return;
    }
    ui.remove.hidden = have === 0;
    ui.cancel.hidden = left.length === 0;
    ui.save.hidden = false;
    if (all) {
      ui.text.textContent = AUDIO.length < EPISODES.length
        ? `Saved on this device. The ${AUDIO.length} episodes finished so far and all ${EPISODES.length} episodes’ briefings and decks now work without internet. New episodes appear in the list as they are finished.`
        : `Saved on this device. All ${EPISODES.length} episodes, their briefings and their decks now work without internet.`;
      ui.detail.textContent = `${MB(TOTAL)} stored`;
      if (ui.bar) ui.bar.hidden = true;
      ui.save.hidden = true;
    } else if (left.length) {
      const scope = [...new Set([...job.scope, ...left])];
      const total = sizeOf(scope);
      const got = scope.reduce((a, id) => a + fileBytes(id), 0);
      ui.text.textContent = `Paused with ${MB(Math.max(0, total - got))} still to save. Whatever is saved already works without internet.`;
      ui.detail.textContent = job.error || `${left.length} ${left.length === 1 ? 'file' : 'files'} waiting`;
      setBar(total ? got / total : 0);
      ui.save.textContent = job.error ? 'Try again' : 'Resume saving';
    } else if (have > 0) {
      ui.text.textContent = `Partly saved: ${partly()} (${MB(have)} of ${MB(TOTAL)}). Whatever is saved already works without internet.`;
      ui.detail.textContent = job.error || '';
      if (ui.bar) ui.bar.hidden = true;
      ui.save.textContent = `Save everything (${MB(TOTAL - have)} more)`;
    } else {
      ui.text.textContent = AUDIO.length < EPISODES.length
        ? `Save the audio of the ${AUDIO.length} episodes finished so far and all ${EPISODES.length} episodes’ briefings and decks on this device (${MB(TOTAL)}), or save single episodes and groups from the list. Saved episodes work without internet; new episodes appear in the list as they are finished.`
        : `Save all ${EPISODES.length} episodes’ audio, briefings and decks on this device (${MB(TOTAL)}), or save single episodes and groups from the list. Saved episodes work without internet.`;
      ui.detail.textContent = job.error || '';
      if (ui.bar) ui.bar.hidden = true;
      ui.save.textContent = 'Save everything';
    }
  }

  /* Space on this device, as far as the browser will say. */
  let storageTimer = 0;
  function showStorage() {
    clearTimeout(storageTimer);
    storageTimer = setTimeout(async () => {
      if (!ui.storage || !supported || !navigator.storage || !navigator.storage.estimate) {
        if (ui.storage) ui.storage.hidden = true;
        return;
      }
      try {
        const est = await navigator.storage.estimate();
        let kept = false;
        try { kept = navigator.storage.persisted ? await navigator.storage.persisted() : false; } catch (err) { /* unknown */ }
        const used = est.usage || 0;
        const quota = est.quota || 0;
        let msg = `Storage on this device: ${MB(used)} used`;
        if (quota) msg += `, about ${MB(Math.max(0, quota - used))} free for this site`;
        msg += kept ? '. Saved files are kept until you remove them.' : '.';
        ui.storage.textContent = msg;
        ui.storage.hidden = false;
      } catch (err) {
        ui.storage.hidden = true;
      }
    }, 300);
  }

  function waitForOnlineAndVisible() {
    if (navigator.onLine !== false && document.visibilityState === 'visible') return Promise.resolve();
    return new Promise((resolve) => {
      const check = () => {
        if (job.stop || (navigator.onLine !== false && document.visibilityState === 'visible')) {
          window.removeEventListener('online', check);
          document.removeEventListener('visibilitychange', check);
          clearInterval(timer);
          resolve();
        }
      };
      const timer = setInterval(check, 1000);
      window.addEventListener('online', check);
      document.addEventListener('visibilitychange', check);
    });
  }

  /* The stores can take a few seconds to wake up after a quiet spell. Every store that holds a file
     about to be saved is woken before saving starts. */
  const HEALTH = (CAT && Array.isArray(CAT.health)) ? CAT.health : [];
  function healthFor(ids) {
    const origins = new Set();
    for (const id of ids) {
      const f = BY_ID.get(id);
      if (!f) continue;
      for (const p of f.parts) {
        try { origins.add(new URL(p.u, BASE).origin); } catch (err) { /* ignore */ }
      }
    }
    const list = HEALTH.filter((u) => {
      try { return origins.has(new URL(u, BASE).origin); } catch (err) { return false; }
    });
    return list.length ? list : HEALTH;
  }
  async function connect(ids) {
    const delays = [0, 1500, 3000, 5000, 8000, 12000];
    const left = new Set(healthFor(ids));
    for (const d of delays) {
      if (!left.size) return;
      if (job.stop) throw new Error('stopped');
      if (d) await wait(d);
      await waitForOnlineAndVisible();
      await Promise.all([...left].map(async (u) => {
        const ctrl = new AbortController();
        job.ctrls.add(ctrl);
        const t = setTimeout(() => ctrl.abort(), 20000);
        try {
          const r = await fetch(new URL(u, BASE).href, { cache: 'no-store', mode: 'cors', credentials: 'omit', signal: ctrl.signal });
          if (r.ok) left.delete(u);
        } catch (err) {
          /* tried again below */
        } finally {
          clearTimeout(t);
          job.ctrls.delete(ctrl);
        }
      }));
      if (job.stop) throw new Error('stopped');
    }
    if (left.size) throw new Error('unreachable');
  }

  /* Run one step of saving a file, trying again a few times if the connection drops. */
  async function attempt(id, step) {
    for (let n = 1; ; n++) {
      if (job.stop) throw new Error('stopped');
      if (!want.has(id)) throw new Error('removed');
      await waitForOnlineAndVisible();
      if (job.stop) throw new Error('stopped');
      const ctrl = new AbortController();
      job.ctrls.add(ctrl);
      const a = job.active.get(id);
      if (a) a.ctrl = ctrl;
      try {
        return await step(ctrl.signal);
      } catch (err) {
        if (job.stop) throw new Error('stopped');
        if (!want.has(id)) throw new Error('removed');
        if (err && (err.name === 'QuotaExceededError' || /quota/i.test(err.message || ''))) throw new Error('space');
        if (n >= 5) throw err;
        await wait(800 * n * n);
      } finally {
        job.ctrls.delete(ctrl);
      }
    }
  }

  async function saveAudio(f, cache) {
    const a = job.active.get(f.id);
    await attempt(f.id, async (signal) => {
      a.got = 0;
      try {
        const blob = await fetchAll(f, (b) => { a.got += b; changed(); }, signal, { conc: 1, cacheMode: 'no-store' });
        if (!want.has(f.id)) throw new Error('removed');
        await cache.put(keyFor(f), new Response(blob, { headers: { 'Content-Type': f.type, 'Content-Length': String(f.size) } }));
      } finally {
        a.got = 0;
      }
    });
  }

  /* A document is kept piece by piece; pieces already on this device are skipped, so an interrupted
     save carries on where it stopped. A small marker written last says the whole file is here. */
  async function saveDoc(f, cache) {
    const a = job.active.get(f.id);
    const have = havePieces.get(f.id);
    const todo = f.parts.map((p, k) => k).filter((k) => !have.has(k));
    let next = 0;
    const one = async () => {
      while (next < todo.length) {
        if (job.stop) throw new Error('stopped');
        const k = todo[next++];
        await attempt(f.id, async (signal) => {
          let part = 0;
          try {
            const bytes = await fetchPiece(f, f.parts[k], (b) => { part += b; a.got += b; changed(); }, signal, 'default');
            if (!want.has(f.id)) throw new Error('removed');
            await cache.put(pieceKey(f, k), new Response(bytes, { headers: { 'Content-Type': 'application/octet-stream', 'Content-Length': String(bytes.byteLength) } }));
            have.add(k);
          } finally {
            a.got -= part;
          }
        });
      }
    };
    await Promise.all(todo.length > 1 ? [one(), one()] : [one()]);
    await cache.put(keyFor(f), new Response('complete', { headers: { 'Content-Type': 'text/plain' } }));
  }

  async function saveFile(id, cache) {
    const f = BY_ID.get(id);
    job.active.set(id, { got: 0, ctrl: null });
    changed();
    try {
      if (f.kind === 'doc') await saveDoc(f, cache);
      else await saveAudio(f, cache);
      if (!want.has(id)) {
        // Removed while it was being saved: do not keep it.
        await dropKeys(f, cache);
        throw new Error('removed');
      }
      saved.add(id);
      want.delete(id);
      storeWant();
      markSaved();
    } finally {
      job.active.delete(id);
      changed();
    }
  }

  async function run() {
    if (job.running || !supported) return;
    let left = missing().filter((id) => !job.failed.has(id));
    if (!left.length) { job.failed.clear(); left = missing(); }
    if (!left.length) { render(); return; }
    job.running = true;
    job.stop = false;
    job.error = '';
    job.phase = '';
    job.failed.clear();
    for (const id of left) job.scope.add(id);
    changed(true);
    let resolveRun;
    job.promise = new Promise((r) => { resolveRun = r; });
    try {
      if (navigator.storage && navigator.storage.persist) {
        try { await navigator.storage.persist(); } catch (err) { /* optional */ }
      }
      const need = left.reduce((a, id) => a + BY_ID.get(id).size - fileBytes(id), 0);
      if (navigator.storage && navigator.storage.estimate) {
        try {
          const est = await navigator.storage.estimate();
          if (est && est.quota && est.quota - (est.usage || 0) < need * 1.05) throw new Error('space');
        } catch (err) {
          if (err.message === 'space') throw err;
        }
      }
      const cache = await caches.open(FILE_CACHE);
      job.phase = 'connecting';
      changed(true);
      await connect(left);
      job.phase = 'saving';
      changed(true);
      const errors = [];
      const nextId = () => missing().find((id) => !job.active.has(id) && !job.failed.has(id));
      const worker = async () => {
        while (!job.stop) {
          const id = nextId();
          if (!id) break;
          job.scope.add(id);
          try {
            await saveFile(id, cache);
          } catch (err) {
            const m = err && err.message;
            if (m === 'removed') continue;
            if (m === 'stopped') break;
            job.failed.add(id);
            errors.push(err);
            if (m === 'space') { pause(); break; }
          }
        }
      };
      await Promise.all(Array.from({ length: WORKERS }, worker));
      const spaceErr = errors.find((e) => e && e.message === 'space');
      if (spaceErr) throw spaceErr;
      if (errors.length && !job.stop) throw errors[0];
      if (job.stop) throw new Error('stopped');
      // Clear copies of older versions of any file.
      const keep = new Set(FILES.map(keyFor));
      for (const f of DOCS) f.parts.forEach((p, k) => keep.add(pieceKey(f, k)));
      for (const r of await cache.keys()) if (!keep.has(r.url)) await cache.delete(r);
    } catch (err) {
      const m = err && err.message;
      if (m === 'stopped') job.error = job.cancelled ? '' : 'Paused. Everything saved so far stays on this device.';
      else if (m === 'space') job.error = 'There is not enough free space on this device. Free some space, then try again.';
      else if (m === 'unreachable') job.error = 'Could not reach the stores. Check the connection, then tap Try again.';
      else job.error = 'Some files could not be saved because the connection dropped. Tap Try again to continue.';
    } finally {
      for (const c of job.ctrls) c.abort();
      job.ctrls.clear();
      job.running = false;
      job.phase = '';
      job.cancelled = false;
      await refreshSaved();
      for (const id of [...want]) if (saved.has(id)) want.delete(id);
      storeWant();
      if (!missing().length) {
        if (!job.error && job.scope.size) announce('Saved. These files now work without internet.');
        job.scope.clear();
      }
      markSaved();
      showStorage();
      resolveRun();
      job.promise = null;
    }
  }

  function pause() {
    job.stop = true;
    for (const c of job.ctrls) c.abort();
  }
  async function stopAndWait() {
    if (!job.running) return;
    pause();
    if (job.promise) await job.promise;
  }

  async function dropKeys(f, cache) {
    try {
      await cache.delete(keyFor(f));
      if (f.kind === 'doc') {
        await Promise.all(f.parts.map((p, k) => cache.delete(pieceKey(f, k))));
        havePieces.get(f.id).clear();
      }
    } catch (err) { /* ignore */ }
    saved.delete(f.id);
  }

  /* Ask for files to be kept on this device; saving starts (or carries on) at once. */
  function request(ids) {
    if (!supported) return;
    let added = 0;
    for (const id of ids) {
      if (!BY_ID.has(id) || saved.has(id)) continue;
      want.add(id);
      job.scope.add(id);
      job.failed.delete(id);
      added += 1;
    }
    storeWant();
    if (!added && !missing().length) { changed(true); return; }
    if (!job.running) run();
    else changed(true);
  }

  /* Remove files from this device (and from what is waiting to be saved). */
  async function remove(ids) {
    if (!supported) return;
    const set = new Set(ids);
    for (const id of set) { want.delete(id); job.scope.delete(id); }
    storeWant();
    for (const [id, a] of job.active) if (set.has(id) && a.ctrl) a.ctrl.abort();
    try {
      const cache = await caches.open(FILE_CACHE);
      for (const id of set) {
        const f = BY_ID.get(id);
        if (f) await dropKeys(f, cache);
      }
    } catch (err) { /* ignore */ }
    for (const id of set) {
      const f = BY_ID.get(id);
      if (f && f.kind === 'audio') AudioSource.forget(Number(f.ep));
    }
    await refreshSaved();
    markSaved();
    showStorage();
  }

  async function removeAll() {
    job.cancelled = true;
    want.clear();
    storeWant();
    await stopAndWait();
    job.scope.clear();
    try { await caches.delete(FILE_CACHE); } catch (err) { /* ignore */ }
    AudioSource.release();
    await refreshSaved();
    job.error = '';
    markSaved();
    showStorage();
    announce('Removed every saved file of this page from this device.');
  }

  /* Stop saving and forget what was waiting; what is saved already stays. */
  async function cancel() {
    job.cancelled = true;
    want.clear();
    storeWant();
    await stopAndWait();
    job.scope.clear();
    job.error = '';
    await refreshSaved();
    markSaved();
    announce('Saving cancelled. What was saved already stays on this device.');
  }

  function announce(msg) {
    if (ui.detail) ui.detail.textContent = msg;
  }

  if (ui.save) {
    ui.save.addEventListener('click', () => {
      if (job.running) { pause(); return; }
      if (missing().length) run();
      else request(ALL_IDS);
    });
  }
  if (ui.cancel) ui.cancel.addEventListener('click', cancel);
  if (ui.remove) {
    ui.remove.addEventListener('click', () => {
      if (window.confirm('Remove all saved audio and PDFs of this page from this device? You can save them again at any time.')) removeAll();
    });
  }
  window.addEventListener('online', () => changed(true));
  window.addEventListener('offline', () => changed(true));

  /* ---------- App shell for offline opening ---------- */
  function registerShell() {
    try {
      if (!supported || !('serviceWorker' in navigator)) return;
      navigator.serviceWorker.register(new URL(`${ROOT}sw.js`, BASE).href, { scope: new URL(ROOT, BASE).href })
        .then((reg) => reg.update())
        .catch(() => {});
    } catch (err) { /* not available here */ }
  }

  /* ---------- A newer version of this page ---------- */
  // The copy of this page kept for offline use can be older than the live page, for example when
  // the network was slow as it opened or the tab was left open. Compare it with the live page.
  let freshAt = 0;
  // Let a newly published version finish storing itself, ask the stored-copy keeper to wait for
  // the network on the next opening, then open the page again.
  async function openLatest(btn) {
    btn.disabled = true;
    btn.textContent = 'Opening the latest version…';
    try {
      const reg = await navigator.serviceWorker.getRegistration(new URL(ROOT, BASE).href);
      if (reg) {
        await reg.update().catch(() => {});
        const next = reg.installing || reg.waiting;
        if (next) {
          await new Promise((resolve) => {
            const done = () => { if (next.state === 'activated' || next.state === 'redundant') resolve(); };
            next.addEventListener('statechange', done);
            done();
            setTimeout(resolve, 20000);
          });
        }
        const sw = navigator.serviceWorker.controller;
        if (sw) {
          await new Promise((resolve) => {
            const ch = new MessageChannel();
            ch.port1.onmessage = () => resolve();
            sw.postMessage({ type: 'aol-latest' }, [ch.port2]);
            setTimeout(resolve, 1000);
          });
        }
      }
    } catch (err) { /* open the page again regardless */ }
    window.location.reload();
  }
  async function checkFresh() {
    const now = Date.now();
    if (now - freshAt < 60000 || !navigator.onLine || document.getElementById('fresh-bar')) return;
    freshAt = now;
    try {
      const own = /^(?:episodes\.js\?v=[0-9a-f]+|https:\/\/[^"\s]+\/episodes\.[0-9a-f]{10}\.js)$/;
      const mine = [...document.scripts].find((s) => own.test(s.getAttribute('src') || ''));
      if (!mine) return;
      const res = await fetch(new URL(`index.html?fresh=${now}`, BASE).href, { cache: 'no-store', credentials: 'same-origin' });
      if (!res.ok) return;
      const live = (await res.text()).match(/src="(episodes\.js\?v=[0-9a-f]+|https:\/\/[^"\s]+\/episodes\.[0-9a-f]{10}\.js)"/);
      if (!live || live[1] === mine.getAttribute('src')) return;
      const bar = document.createElement('div');
      bar.id = 'fresh-bar';
      bar.className = 'fresh-bar';
      bar.setAttribute('role', 'status');
      const text = document.createElement('span');
      text.textContent = 'This page has been updated since your device stored it.';
      const show = document.createElement('button');
      show.type = 'button';
      show.className = 'fresh-bar__btn';
      show.textContent = 'Show the latest version';
      show.addEventListener('click', () => { openLatest(show); });
      const later = document.createElement('button');
      later.type = 'button';
      later.className = 'fresh-bar__later';
      later.textContent = 'Not now';
      later.addEventListener('click', () => bar.remove());
      bar.append(text, show, later);
      document.body.prepend(bar);
    } catch (err) { /* offline or blocked: keep this copy */ }
  }
  window.addEventListener('pageshow', (e) => { if (e.persisted) checkFresh(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkFresh(); });
  window.addEventListener('online', () => { checkFresh(); });

  /* ---------- Start-up ---------- */
  async function boot() {
    supported = await probe();
    if (supported) {
      await refreshSaved();
      await loadPrefs();
      loadWant();
      for (const id of [...want]) if (saved.has(id)) want.delete(id);
      storeWant();
      for (const id of missing()) job.scope.add(id);
      stateSnapshot = await loadState();
    }
    if (ui.note) {
      ui.note.textContent = supported
        ? 'Your place in each episode is remembered on this device.'
        : 'Your place in each episode is kept while this page stays open.';
    }
    // Have the episode you were last on ready to play straight away.
    if (supported) {
      const last = stateSnapshot && Number(stateSnapshot.ep);
      if (last && saved.has(epId(last))) {
        try { await Promise.race([AudioSource.load(last), wait(2500)]); } catch (err) { /* fall back to streaming */ }
      }
    }
    render();
    markSaved();
    showStorage();
    registerShell();
    checkFresh();
  }

  window.FXOffline = {
    isSaved: (id) => saved.has(id),
    supported: () => supported,
    file: (id) => BY_ID.get(id),
    getBlob,
    piece: readPiece,
    filesFor: (n) => (EP_FILES.get(n) || []).slice(),
    volumeFiles: (v) => (VOL_FILES.get(v) || []).slice(),
    allFiles: () => ALL_IDS.slice(),
    status,
    request,
    remove,
    size: MB,
  };
  window.FX_READY = boot();
})();
