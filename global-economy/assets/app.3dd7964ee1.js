/* Global Economy Weekly: audio player and episode list, adapted from the collection player.
   Plain JavaScript with no external dependencies. One episode per chapter of the primer (with
   a Start here episode of its own);
   inside an episode the markers are its sections. Episodes saved on this device play from the
   saved copy (see offline.js); otherwise they stream. Jumps are held as a target and checked until
   playback is there (see settleSeek); on iPhone and iPad, jumps within a streamed episode are made
   in a copy of it held in memory (see waitForCopy). The rows of a part are only built when the part
   is opened. */
(() => {
  'use strict';
  function start() {

  const EPISODES = window.EPISODES || [];
  if (!EPISODES.length) return;
  const STORE = window.PlayerStore || null; // remembers positions on this device
  const SRC = window.FXAudioSource || null; // saved copies, when present
  const OFF = window.FXOffline || null; // saving for offline use

  const PAGE = window.AOL_PAGE || {};
  const SERIES = PAGE.series || 'Global Economy Weekly';
  const ALBUM = PAGE.album || 'Global Economy Weekly';
  const BACK = 15;
  const FWD = 30;
  const RATE_MIN = 0.5;
  const RATE_MAX = 3;
  const PRESETS = [0.75, 1, 1.25, 1.5, 1.75, 2];
  const OPEN_KEY = 'openVolumes';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  const audio = $('#audio');
  const ui = {
    eyebrow: $('#np-eyebrow'),
    title: $('#np-title'),
    chapter: $('#np-chapter'),
    seek: $('#seek'),
    seekInput: $('#seek-input'),
    fill: $('#seek-fill'),
    buffer: $('#seek-buffer'),
    ticks: $('#seek-ticks'),
    thumb: $('#seek-thumb'),
    bubble: $('#seek-bubble'),
    bubbleTime: $('#seek-bubble-time'),
    bubbleCh: $('#seek-bubble-ch'),
    elapsed: $('#t-elapsed'),
    remaining: $('#t-remaining'),
    status: $('#t-status'),
    play: $('#btn-play'),
    back: $('#btn-back'),
    fwd: $('#btn-fwd'),
    prevCh: $('#btn-prev-ch'),
    nextCh: $('#btn-next-ch'),
    speedDown: $('#speed-down'),
    speedUp: $('#speed-up'),
    speedValue: $('#speed-value'),
    chips: $$('#speed-chips .chip'),
    leftAtSpeed: $('#left-at-speed'),
    helpBtn: $('#btn-help'),
    help: $('#help'),
    helpClose: $('#help-close'),
    groups: $('#groups'),
    transport: $('#transport'),
    player: $('#player'),
    mini: $('#mini'),
    miniInfo: $('#mini-info'),
    miniTitle: $('#mini-title'),
    miniChapter: $('#mini-chapter'),
    miniPlay: $('#mini-play'),
    miniBack: $('#mini-back'),
    miniFwd: $('#mini-fwd'),
    miniSpeed: $('#mini-speed'),
    miniProgress: $('#mini-progress'),
    heroPlay: $('#hero-play'),
    heroPlayLabel: $('#hero-play-label'),
    heroPlaySub: $('#hero-play-sub'),
    heroSave: $('#hero-save'),
    libraryHint: $('#library-ready'),
  };

  /* ---------- Data ---------- */
  EPISODES.forEach((ep) => {
    ep.ready = !ep.pending && !!ep.src;
    ep.label = `${ep.short}: ${ep.title}`;
    ep.ch.forEach((c, i) => {
      c.num = null;
      c.title = c.t;
      c.e = i + 1 < ep.ch.length ? ep.ch[i + 1].s : ep.dur;
      c.i = i;
    });
  });
  const BY_N = new Map(EPISODES.map((e) => [e.n, e]));
  const byNum = (n) => BY_N.get(n);
  const READY = EPISODES.filter((e) => e.ready);
  const nextReady = (n) => READY.find((e) => e.n > n) || null;
  const prevReady = (n) => {
    for (let i = READY.length - 1; i >= 0; i -= 1) if (READY[i].n < n) return READY[i];
    return null;
  };
  const nextNum = (n) => { const e = nextReady(n); return e ? e.n : n + 1; };

  const VOLS = [];
  for (const ep of EPISODES) {
    let v = VOLS.find((x) => x.num === ep.volNum);
    if (!v) VOLS.push((v = { num: ep.volNum, label: ep.vol, title: ep.volTitle, badge: ep.badge, eps: [] }));
    v.eps.push(ep);
  }
  const volOf = (ep) => VOLS.find((v) => v.num === ep.volNum);

  /* ---------- Formatting ---------- */
  const pad = (v) => String(v).padStart(2, '0');
  function clock(t) {
    t = Math.max(0, Math.floor(t || 0));
    const h = Math.floor(t / 3600);
    const m = Math.floor((t % 3600) / 60);
    const s = t % 60;
    return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
  }
  function human(t) {
    const mins = Math.round(t / 60);
    if (mins < 1) return 'under a minute';
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h ? `${h} h ${pad(m)} min` : `${m} min`;
  }
  function spoken(t) {
    t = Math.max(0, Math.floor(t || 0));
    const h = Math.floor(t / 3600);
    const m = Math.floor((t % 3600) / 60);
    const s = t % 60;
    const parts = [];
    if (h) parts.push(`${h} ${h === 1 ? 'hour' : 'hours'}`);
    if (m) parts.push(`${m} ${m === 1 ? 'minute' : 'minutes'}`);
    if (s || !parts.length) parts.push(`${s} ${s === 1 ? 'second' : 'seconds'}`);
    return parts.join(' ');
  }
  const roundRate = (r) => Math.round(r * 100) / 100;
  const rateText = (r) => `${roundRate(r)}×`;
  const chapterLabel = (c) => (c.num != null ? `${c.num} · ${c.title}` : c.title);
  const escapeHtml = (s) =>
    String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
  const size = (b) => (OFF && OFF.size ? OFF.size(b) : `${(b / 1e6).toFixed(1)}\u00a0MB`);
  const range = (v) => {
    if (v.eps[0].volRange) return v.eps[0].volRange;
    const a = v.eps[0].n;
    const b = v.eps[v.eps.length - 1].n;
    return a === b ? `Episode ${a}` : `Episodes ${a}–${b}`;
  };

  /* ---------- State ---------- */
  const state = {
    ep: READY[0] || EPISODES[0],
    rate: 1,
    chIndex: -1,
    pendingSeek: null,
    dragTime: null,
    positions: new Map(),
    retries: 0,
    wantPlay: false,
    srcKind: 'stream', // where the chapter plays from: 'saved', 'copy' (in memory) or 'stream'
    srcPending: false,
    lastGood: 0,
  };
  const els = new Map(); // ep number -> row elements (only for volumes that have been opened)
  const volEls = new Map(); // volume number -> group elements

  const epDur = () => state.ep.dur;
  const mediaDur = () => (Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : state.ep.dur);
  function cur() {
    if (state.dragTime != null) return state.dragTime;
    if (state.pendingSeek != null) return state.pendingSeek;
    return audio.currentTime || 0;
  }

  /* Where listening has really got to: the last point reached by ordinary playback or by a jump
     this player made, and when it was reached. The clock stops while paused. WebKit can report the
     end of an episode that was never reached (around a jump, a change of source or a cut stream);
     an end only counts when playback could have got there from this point (see the 'ended'
     listener), so a false end never moves on to the next episode. */
  const END_TOL = 4; // seconds before the end that count as the end
  const heard = { t: 0, at: Date.now(), paused: true };
  function noteHeard(t) {
    heard.t = Math.max(0, t || 0);
    heard.at = Date.now();
  }
  function heardReach() {
    const rate = Math.max(0.5, state.rate || 1, audio.playbackRate || 0);
    const secs = heard.paused ? 0 : Math.max(0, (Date.now() - heard.at) / 1000);
    return heard.t + secs * rate * 1.5 + 2;
  }
  const quietMoment = () => !audio.seeking && !audio.ended && state.pendingSeek == null && !copyWait.on;

  function chapterAt(ep, t) {
    let idx = 0;
    for (let k = 0; k < ep.ch.length; k += 1) {
      if (ep.ch[k].s <= t + 0.3) idx = k;
      else break;
    }
    return idx;
  }

  let statusTimer = 0;
  function setStatus(msg, sticky) {
    clearTimeout(statusTimer);
    ui.status.textContent = msg || '';
    if (msg && !sticky) statusTimer = setTimeout(() => { ui.status.textContent = ''; }, 3500);
  }

  /* ---------- Chapter list ---------- */
  const ICON_PLAY =
    '<svg class="icon i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.2-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" fill="currentColor"/></svg>';
  const ICON_PAUSE =
    '<svg class="icon i-pause" viewBox="0 0 24 24" aria-hidden="true"><rect x="6.4" y="5" width="3.9" height="14" rx="1.1" fill="currentColor"/><rect x="13.7" y="5" width="3.9" height="14" rx="1.1" fill="currentColor"/></svg>';
  const ICON_SAVED =
    '<svg class="ep__saved-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ICON_CHEV =
    '<svg class="ep__chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ICON_SOON =
    '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 7.6V12l2.9 1.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ICON_READ =
    '<svg class="icon icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 6.5c3-1.6 6.3-1.6 9.5.6 3.2-2.2 6.5-2.2 9.5-.6v12c-3-1.6-6.3-1.6-9.5.6-3.2-2.2-6.5-2.2-9.5-.6z"/><path d="M12 7.1v12"/></svg>';
  const ICON_SLIDES =
    '<svg class="icon icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4.5" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16.5V20"/><path d="M7.5 12.5l3-3 2.5 2.5 3.5-4"/></svg>';
  const ICON_DL =
    '<svg class="icon icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5v11"/><path d="m7.5 10 4.5 4.5 4.5-4.5"/><path d="M5 19.5h14"/></svg>';
  const ICON_SAVE =
    '<svg class="icon icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v11"/><path d="m7.5 10 4.5 4.5 4.5-4.5"/><path d="M5 17.5v1.25A2.25 2.25 0 0 0 7.25 21h9.5A2.25 2.25 0 0 0 19 18.75V17.5"/></svg>';
  const ICON_BIN =
    '<svg class="icon icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 7h15"/><path d="M9.5 7V4.75h5V7"/><path d="M6.5 7l.8 12.25h9.4L17.5 7"/></svg>';

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v == null || v === false) continue;
        if (k === 'class') node.className = v;
        else if (k === 'text') node.textContent = v;
        else if (k === 'html') node.innerHTML = v;
        else node.setAttribute(k, v === true ? '' : String(v));
      }
    }
    if (children) for (const c of [].concat(children)) if (c != null) node.append(c);
    return node;
  }

  const docFile = (ep) => (OFF && ep.doc ? OFF.file(ep.doc) : null);
  const slidesFile = (ep) => (OFF && ep.slides ? OFF.file(ep.slides) : null);
  const sectionCount = (ep) => ep.ch.filter((c) => c.k === 'section').length;

  function renderEpisode(ep) {
    const chId = `sections-${ep.n}`;
    const doc = docFile(ep);
    const toggle = el('button', {
      class: 'ep__toggle',
      type: 'button',
      'aria-expanded': 'false',
      'aria-controls': chId,
      'data-ep': ep.n,
    });
    const nSec = sectionCount(ep);
    const durText = ep.ready ? human(ep.dur) : `about ${human(ep.dur)}`;
    toggle.innerHTML =
      `<span class="ep__num${String(ep.num || ep.n).length > 2 ? ' ep__num--long' : ''}"><span class="ep__num-text">${escapeHtml(ep.num || String(ep.n))}</span>` +
      '<span class="eq" aria-hidden="true"><span></span><span></span><span></span></span></span>' +
      `<span class="ep__main"><span class="ep__vol"><span class="sr-only">${escapeHtml(ep.tag)}, </span>${nSec} ${nSec === 1 ? 'section' : 'sections'}<span class="ep__dur-inline"> · ${durText}</span>` +
      `<span class="ep__saved">${ICON_SAVED}Saved</span><span class="ep__offline"></span>` +
      `${ep.ready ? '' : '<span class="ep__soon-tag">Audio in production</span>'}</span>` +
      `<span class="ep__name">${escapeHtml(ep.name)}</span></span>` +
      `<span class="ep__dur">${durText}</span>${ICON_CHEV}`;

    const play = ep.ready
      ? el('button', {
        class: 'ep__play',
        type: 'button',
        'data-ep': ep.n,
        'aria-label': `Play ${ep.label}`,
        html: ICON_PLAY + ICON_PAUSE,
      })
      : el('span', {
        class: 'ep__play ep__play--soon',
        role: 'img',
        'aria-label': `Audio for ${ep.short} is in production`,
        title: 'Audio in production',
        html: ICON_SOON,
      });

    const progressFill = el('span');
    const progress = el('div', { class: 'ep__progress', hidden: true, 'aria-hidden': 'true' }, progressFill);

    const panel = el('div', { class: 'ep__panel', id: chId, hidden: true });
    const actions = el('div', { class: 'ep__actions' });
    let saveBtn = null;
    let removeBtn = null;
    if (doc) {
      actions.append(
        el('button', { class: 'btn-line btn-sm', type: 'button', 'data-read': doc.id, html: `${ICON_READ}<span class="btn__label">${escapeHtml(ep.readLabel || 'Read the chapter')}</span>` }),
        el('button', {
          class: 'btn-line btn-sm',
          type: 'button',
          'data-download': doc.id,
          'aria-label': `Download the ${ep.short} ${ep.docKind || 'briefing'} as PDF, ${size(doc.size)}`,
          html: `${ICON_DL}<span class="btn__label">PDF</span><span class="btn__size">${size(doc.size)}</span>`,
        }),
      );
    }
    const slides = slidesFile(ep);
    if (slides) {
      const pair = el('span', { class: 'ep__dl', role: 'group', 'data-deckdl': 'own', 'aria-label': `Download the ${ep.short} deck` }, [
        el('span', { class: 'ep__dl-label', 'aria-hidden': 'true', text: 'Download:' }),
        ' ',
        el('button', {
          class: 'ep__dl-link',
          type: 'button',
          'data-download': slides.id,
          title: `PDF, ${size(slides.size)}`,
          'aria-label': `Download the ${ep.short} deck as PDF, ${size(slides.size)}`,
          html: '<span class="btn__label">PDF</span>',
        }),
      ]);
      if (ep.pptx) {
        pair.append(
          ' ',
          el('span', { class: 'ep__dl-sep', 'aria-hidden': 'true', text: '·' }),
          ' ',
          el('a', {
            class: 'ep__dl-link',
            href: ep.pptx,
            target: '_blank',
            rel: 'noopener',
            title: `PowerPoint, ${size(ep.pptxSize)}`,
            'aria-label': `Download the ${ep.short} deck as PowerPoint, ${size(ep.pptxSize)}`,
            text: 'PowerPoint',
          }),
        );
      }
      actions.append(
        el('button', { class: 'btn-line btn-sm', type: 'button', 'data-read': slides.id, html: `${ICON_SLIDES}<span class="btn__label">Read the deck</span>` }),
        pair,
      );
    }
    if (OFF && OFF.supported()) {
      const ids = OFF.filesFor(ep.n);
      const bytes = ids.reduce((a, id) => a + ((OFF.file(id) || {}).size || 0), 0);
      if (ids.length) {
        saveBtn = el('button', {
          class: 'btn-line btn-sm',
          type: 'button',
          'data-save-ep': ep.n,
          'aria-label': `Save ${ep.short} for offline use, ${size(bytes)}`,
          html: `${ICON_SAVE}<span class="btn__label">${ep.ready ? 'Save offline' : 'Save the PDFs offline'}</span><span class="btn__size">${size(bytes)}</span>`,
        });
        removeBtn = el('button', {
          class: 'btn-line btn-sm',
          type: 'button',
          'data-remove-ep': ep.n,
          hidden: true,
          'aria-label': `Remove the saved copy of ${ep.short} from this device`,
          html: `${ICON_BIN}<span class="btn__label">Remove</span>`,
        });
        actions.append(saveBtn, removeBtn);
      }
    }
    panel.append(actions);
    const note = el('p', { class: 'ep__note', role: 'status' });
    if (!ep.ready) note.textContent = 'The audio for this episode is still in production. Its briefing and deck are ready to read now.';
    panel.append(note);

    const chapters = el('ol', { class: 'chapters', role: 'list', 'aria-label': `Sections in ${ep.label}` });
    const chButtons = ep.ch.map((c) => {
      let b;
      if (ep.ready) {
        b = el('button', {
          class: 'ch',
          type: 'button',
          'data-ep': ep.n,
          'data-i': c.i,
          'aria-label': `${c.num != null ? `Section ${c.num}: ` : ''}${c.title}. Starts at ${clock(c.s)}, ${human(c.e - c.s)}`,
        });
        b.innerHTML =
          `<span class="ch__time">${clock(c.s)}</span>` +
          `<span class="ch__title">${c.num != null ? `<span class="ch__n">${escapeHtml(c.num)}</span>` : ''}<span class="ch__text">${escapeHtml(c.title)}</span></span>` +
          `<span class="ch__len">${human(c.e - c.s)}</span>`;
      } else {
        b = el('div', { class: 'ch ch--soon' });
        b.innerHTML =
          `<span class="ch__time" aria-hidden="true">–</span>` +
          `<span class="ch__title">${c.num != null ? `<span class="ch__n">${escapeHtml(c.num)}</span>` : ''}<span class="ch__text">${escapeHtml(c.title)}</span></span>` +
          '<span class="ch__len"></span>';
      }
      chapters.append(el('li', null, b));
      return b;
    });
    panel.append(chapters);

    const li = el('li', { class: `ep${ep.ready ? '' : ' is-soon'}`, id: `ep-${ep.n}` }, [el('div', { class: 'ep__head' }, [toggle, play]), progress, panel]);
    els.set(ep.n, { li, toggle, play, progress, progressFill, panel, chapters, chButtons, saveBtn, removeBtn, note, offline: $('.ep__offline', toggle) });
    return li;
  }

  /* Which volumes are open is remembered on this device. */
  function loadOpen() {
    const v = STORE && STORE.pref ? STORE.pref(OPEN_KEY) : null;
    return Array.isArray(v) ? new Set(v.map(Number)) : null;
  }
  function storeOpen() {
    if (!STORE || !STORE.setPref) return;
    const open = [...volEls.entries()].filter(([, g]) => g.open).map(([n]) => n);
    STORE.setPref(OPEN_KEY, open);
  }

  function renderVolumeBody(v) {
    const g = volEls.get(v.num);
    if (!g || g.built) return;
    g.built = true;
    const list = el('ol', { class: 'ep-list', role: 'list' });
    let part = '';
    for (const ep of v.eps) {
      if (ep.part && ep.part !== part) {
        part = ep.part;
        list.append(el('li', { class: 'ep-part', 'aria-hidden': 'false' }, el('h4', { class: 'ep-part__title', text: part })));
      }
      list.append(renderEpisode(ep));
    }
    g.body.append(list);
    for (const ep of v.eps) syncRow(ep);
    paintOffline();
  }

  function setVolumeOpen(num, open, opts = {}) {
    const g = volEls.get(num);
    if (!g) return;
    if (open) renderVolumeBody(g.v);
    g.open = open;
    g.toggle.setAttribute('aria-expanded', String(open));
    g.body.hidden = !open;
    g.sec.classList.toggle('is-open', open);
    if (!opts.quiet) storeOpen();
  }

  function renderList() {
    const frag = document.createDocumentFragment();
    let remembered = loadOpen();
    if (!remembered) remembered = new Set([state.ep.volNum]);
    for (const v of VOLS) {
      const total = v.eps.reduce((a, e) => a + e.dur, 0);
      const ready = v.eps.filter((e) => e.ready).length;
      const headId = `vol-${v.num}-title`;
      const bodyId = `vol-${v.num}-body`;
      const toggle = el('button', {
        class: 'vol__toggle',
        type: 'button',
        'aria-expanded': 'false',
        'aria-controls': bodyId,
        'data-vol': v.num,
      });
      const roman = v.badge || v.label.replace(/^Volume\s+/, '');
      toggle.innerHTML =
        `<span class="vol__num" aria-hidden="true">${escapeHtml(roman)}</span>` +
        `<span class="vol__main"><span class="vol__label">${escapeHtml(v.label)}</span>` +
        `<span class="vol__title" id="${headId}">${escapeHtml(v.title)}</span>` +
        `<span class="vol__meta">${range(v)}<span class="dot" aria-hidden="true">·</span>${ready === v.eps.length ? human(total) : `about ${human(total)}`}` +
        `<span class="vol__state"></span></span></span>${ICON_CHEV}`;
      const body = el('div', { class: 'vol__body', id: bodyId, hidden: true });
      const bar = el('div', { class: 'vol__bar' });
      const info = el('p', { class: 'vol__info', role: 'status' });
      const acts = el('div', { class: 'vol__actions' });
      let save = null;
      let remove = null;
      if (OFF && OFF.supported()) {
        save = el('button', { class: 'btn-line btn-sm', type: 'button', 'data-save-vol': v.num, html: `${ICON_SAVE}<span class="btn__label">Save group</span><span class="btn__size"></span>` });
        remove = el('button', { class: 'btn-line btn-sm', type: 'button', 'data-remove-vol': v.num, hidden: true, html: `${ICON_BIN}<span class="btn__label">Remove group</span>` });
        acts.append(save, remove);
      }
      bar.append(info, acts);
      // The bar carries only the offline-saving status and buttons, so it stays out of sight where saving is unavailable.
      bar.hidden = !(OFF && OFF.supported());
      body.append(bar);
      if (ready < v.eps.length) {
        body.append(el('p', {
          class: 'vol__soon',
          text: ready
            ? `Audio is ready for ${ready} of the ${v.eps.length} episodes in this group; the rest is in production. Every episode’s briefing and deck are ready to read.`
            : 'The audio for this group is in production. Every episode’s briefing and deck are ready to read now.',
        }));
      }
      const sec = el('section', { class: 'group vol', id: `vol-${v.num}`, 'aria-labelledby': headId }, [
        el('h3', { class: 'vol__heading' }, toggle),
        body,
      ]);
      volEls.set(v.num, { v, sec, toggle, body, bar, info, save, remove, state: $('.vol__state', toggle), open: false, built: false });
      frag.append(sec);
    }
    ui.groups.replaceChildren(frag);
    for (const v of VOLS) if (remembered.has(v.num)) setVolumeOpen(v.num, true, { quiet: true });

    const total = EPISODES.reduce((a, e) => a + e.dur, 0);
    const hours = Math.round(total / 3600);
    const set = (id, t) => { const n = $(id); if (n) n.textContent = t; };
    set('#meta-episodes', `${EPISODES.length} episodes`);
    set('#meta-volumes', `${VOLS.length} ${VOLS.length === 1 ? 'group' : 'groups'}`);
    set('#meta-total', READY.length === EPISODES.length ? human(total) : `about ${hours} h`);
    if (ui.libraryHint) {
      ui.libraryHint.hidden = READY.length === EPISODES.length;
      ui.libraryHint.textContent = READY.length
        ? `Audio is ready for ${READY.length} of the ${EPISODES.length} episodes so far; the rest is in production and appears here as it is finished. Every episode’s briefing and deck are ready to read now.`
        : `The audio is in production and appears here as each episode is finished. Every episode’s briefing and deck are ready to read now.`;
    }
  }

  function setExpanded(n, open) {
    const e = els.get(n);
    if (!e) return;
    e.toggle.setAttribute('aria-expanded', String(open));
    e.panel.hidden = !open;
  }

  /* Open the volume holding a chapter (building its rows), and optionally the chapter's sections. */
  function reveal(ep, expand) {
    const g = volEls.get(ep.volNum);
    if (g && !g.open) setVolumeOpen(ep.volNum, true);
    if (expand) setExpanded(ep.n, true);
  }

  /* ---------- Offline state in the list ---------- */
  function offlineText(s) {
    if (s.all) return '';
    if (s.active) return `Saving ${Math.floor(s.frac * 100)}%`;
    if (s.queued) return 'Waiting to save';
    if (s.paused) return s.any ? `Paused at ${Math.floor(s.frac * 100)}%` : 'Paused';
    return '';
  }
  function paintOffline() {
    if (!OFF || !OFF.supported()) return;
    for (const [num, g] of volEls) {
      const ids = OFF.volumeFiles(num);
      const s = OFF.status(ids);
      const left = Math.max(0, s.bytes - s.have);
      const savedEps = g.v.eps.filter((ep) => {
        const f = OFF.filesFor(ep.n);
        return f.length && f.every((id) => OFF.isSaved(id));
      }).length;
      g.sec.classList.toggle('is-saved', s.all);
      let tag = '';
      if (s.all) tag = 'Saved';
      else if (s.running) tag = `Saving ${Math.floor(s.frac * 100)}%`;
      else if (s.paused) tag = 'Paused';
      else if (savedEps) tag = `${savedEps} of ${g.v.eps.length} saved`;
      g.state.textContent = tag ? ` · ${tag}` : '';
      g.state.classList.toggle('is-on', s.all || s.running);
      if (g.open || g.built) {
        if (g.bar) g.bar.hidden = false;
        let info;
        if (s.all) info = `Saved on this device (${size(s.bytes)}). This group works without internet.`;
        else if (s.running) info = `Saving ${size(s.have)} of ${size(s.bytes)}…`;
        else if (s.paused) info = `Paused with ${size(left)} still to save. Resume from Use without internet above.`;
        else if (s.any) info = `${savedEps} of ${g.v.eps.length} ${g.v.eps.length === 1 ? 'episode' : 'episodes'} saved (${size(s.have)} of ${size(s.bytes)}).`;
        else info = `Save this group’s audio, briefings and decks (${size(s.bytes)}) to use them without internet.`;
        g.info.textContent = info;
        if (g.save) {
          g.save.hidden = s.all || s.running;
          $('.btn__label', g.save).textContent = s.paused ? 'Resume group' : s.any ? 'Save the rest' : 'Save group';
          $('.btn__size', g.save).textContent = size(left || s.bytes);
          g.save.setAttribute('aria-label', `${s.any ? 'Save the rest of' : 'Save'} ${g.v.label} for offline use, ${size(left || s.bytes)}`);
        }
        if (g.remove) {
          g.remove.hidden = !s.any && !s.wanted;
          g.remove.setAttribute('aria-label', `Remove ${g.v.label} from this device`);
        }
      }
    }
    for (const [n, e] of els) {
      const ids = OFF.filesFor(n);
      if (!ids.length) continue;
      const s = OFF.status(ids);
      e.li.classList.toggle('is-saved', s.all);
      e.offline.textContent = offlineText(s);
      if (e.saveBtn) e.saveBtn.hidden = s.all || s.running;
      if (e.saveBtn) $('.btn__label', e.saveBtn).textContent = s.paused ? 'Resume saving' : byNum(n).ready ? 'Save offline' : 'Save the PDFs offline';
      if (e.removeBtn) e.removeBtn.hidden = !s.any && !s.wanted;
    }
  }

  /* ---------- Rendering ---------- */
  function syncRow(ep) {
    const e = els.get(ep.n);
    if (!e) return;
    e.li.classList.toggle('is-current', ep === state.ep && ep.ready);
    const t = state.positions.get(ep.n) || 0;
    const p = ep.dur > 0 ? Math.min(1, t / ep.dur) : 0;
    e.progress.hidden = !ep.ready || p < 0.002;
    e.progressFill.style.width = `${(p * 100).toFixed(2)}%`;
    if (ep.ready) {
      const on = isPlaying() && ep === state.ep;
      e.play.classList.toggle('is-playing', on);
      e.play.setAttribute('aria-label', `${on ? 'Pause' : 'Play'} ${ep.label}`);
      e.chButtons.forEach((b, i) => {
        const here = ep === state.ep && i === state.chIndex;
        b.classList.toggle('is-current', here);
        if (here) b.setAttribute('aria-current', 'true');
        else b.removeAttribute('aria-current');
      });
    }
  }

  function renderEpisodeState() {
    const ep = state.ep;
    ui.eyebrow.textContent = ep.eyebrow || `Episode ${ep.epNo != null ? ep.epNo : ep.n} · ${ep.tag}`;
    ui.title.textContent = ep.name;
    ui.miniTitle.textContent = `${ep.short} · ${ep.title}`;
    document.title = `${ep.name} · ${SERIES}`;

    const frag = document.createDocumentFragment();
    ep.ch.forEach((c, i) => {
      if (i === 0 || !(c.s > 0)) return;
      const tick = document.createElement('span');
      tick.style.left = `${((c.s / ep.dur) * 100).toFixed(3)}%`;
      frag.append(tick);
    });
    ui.ticks.replaceChildren(frag);

    for (const [n, e] of els) e.li.classList.toggle('is-current', n === ep.n && ep.ready);
    state.chIndex = -1;
    updatePlayState();
  }

  function renderChapter() {
    const ep = state.ep;
    const c = ep.ch[state.chIndex];
    if (c.num != null) {
      ui.chapter.replaceChildren(el('span', { class: 'np__chnum', text: `Section ${c.num}` }), document.createTextNode(c.title));
    } else {
      ui.chapter.textContent = c.title;
    }
    ui.miniChapter.textContent = chapterLabel(c);
    for (const [n, e] of els) {
      if (!byNum(n).ready) continue;
      e.chButtons.forEach((b, i) => {
        const on = n === ep.n && i === state.chIndex;
        b.classList.toggle('is-current', on);
        if (on) b.setAttribute('aria-current', 'true');
        else b.removeAttribute('aria-current');
      });
    }
    updateMediaMetadata();
  }

  function paintProgress(t) {
    const d = epDur();
    const p = d > 0 ? Math.min(1, Math.max(0, t / d)) : 0;
    const pct = `${(p * 100).toFixed(3)}%`;
    ui.fill.style.width = pct;
    ui.thumb.style.left = pct;
    ui.miniProgress.style.width = pct;
    ui.elapsed.textContent = clock(t);
    ui.remaining.textContent = `−${clock(Math.max(0, d - t))}`;
    return p;
  }

  let lastAriaT = -1e9;
  let lastPosState = 0;
  let lastSave = 0;
  function updateTime(force) {
    const t = Math.min(cur(), epDur());
    const p = paintProgress(t);

    if (force || Math.abs(t - lastAriaT) >= 5) {
      ui.seekInput.max = String(Math.floor(epDur()));
      ui.seekInput.value = String(Math.floor(t));
      ui.seekInput.setAttribute('aria-valuetext', `${spoken(t)} of ${spoken(epDur())}`);
      lastAriaT = t;
    }

    const left = Math.max(0, epDur() - t) / state.rate;
    ui.leftAtSpeed.textContent =
      left < 60 ? 'Under a minute left' : `${human(left)} left${state.rate !== 1 ? ` at ${rateText(state.rate)}` : ''}`;

    const idx = chapterAt(state.ep, t);
    if (idx !== state.chIndex) {
      state.chIndex = idx;
      renderChapter();
    }

    if (state.dragTime == null && state.ep.ready) {
      state.positions.set(state.ep.n, t);
      const e = els.get(state.ep.n);
      if (e) {
        e.progress.hidden = p < 0.002;
        e.progressFill.style.width = `${(p * 100).toFixed(2)}%`;
      }
    }

    const now = Date.now();
    if (force || now - lastPosState > 4000) {
      updatePositionState();
      lastPosState = now;
      renderHero();
    }
    if (STORE && (force || now - lastSave > 5000)) {
      persist();
      lastSave = now;
    }
  }

  function updateBuffer() {
    const d = epDur();
    const t = audio.currentTime || 0;
    const b = audio.buffered;
    let end = 0;
    for (let i = 0; i < b.length; i += 1) {
      if (b.start(i) <= t + 1 && b.end(i) >= t) {
        end = b.end(i);
        break;
      }
    }
    ui.buffer.style.width = `${d ? Math.min(100, (end / d) * 100).toFixed(2) : 0}%`;
  }

  /* The main Play or Resume button under the title. */
  function renderHero() {
    if (!ui.heroPlay) return;
    const ep = state.ep;
    if (!ep.ready) {
      ui.heroPlay.disabled = true;
      ui.heroPlayLabel.textContent = 'Audio in production';
      ui.heroPlaySub.textContent = '';
      return;
    }
    ui.heroPlay.disabled = false;
    const playing = isPlaying();
    const t = cur();
    const resume = t > 5 && t < ep.dur - 10;
    ui.heroPlay.classList.toggle('is-playing', playing);
    ui.heroPlayLabel.textContent = playing ? 'Pause' : resume ? 'Resume' : 'Play';
    ui.heroPlaySub.textContent = `${ep.short}${resume || playing ? ` · ${clock(t)}` : ''}`;
    ui.heroPlay.setAttribute('aria-label', `${playing ? 'Pause' : resume ? 'Resume' : 'Play'} ${ep.label}${resume && !playing ? `, from ${clock(t)}` : ''}`);
  }

  function updatePlayState() {
    const playing = isPlaying();
    for (const b of [ui.play, ui.miniPlay]) {
      b.classList.toggle('is-playing', playing);
      b.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    }
    document.documentElement.classList.toggle('is-playing', playing);
    for (const [n, e] of els) {
      const ep = byNum(n);
      if (!ep.ready) continue;
      const on = playing && n === state.ep.n;
      e.play.classList.toggle('is-playing', on);
      e.play.setAttribute('aria-label', `${on ? 'Pause' : 'Play'} ${ep.label}`);
    }
    renderHero();
    if (ms) {
      try { ms.playbackState = playing ? 'playing' : 'paused'; } catch (err) { /* unsupported */ }
    }
  }

  function renderRate() {
    const r = state.rate;
    ui.speedValue.textContent = rateText(r);
    ui.chips.forEach((b) => b.setAttribute('aria-pressed', String(Math.abs(Number(b.dataset.rate) - r) < 0.001)));
    ui.speedDown.setAttribute('aria-disabled', String(r <= RATE_MIN + 0.001));
    ui.speedUp.setAttribute('aria-disabled', String(r >= RATE_MAX - 0.001));
    ui.miniSpeed.textContent = rateText(r);
    ui.miniSpeed.setAttribute('aria-label', `Playback speed ${roundRate(r)} times. Tap to change.`);
  }

  /* ---------- Playback ---------- */
  function keepPitch() {
    try {
      audio.preservesPitch = true;
      audio.webkitPreservesPitch = true;
      audio.mozPreservesPitch = true;
    } catch (err) { /* older browsers */ }
  }

  /* Hosted audio streams from the store that holds it, which answers every request for part of a
     file with exactly that part (Safari on iPhone and iPad will not play otherwise). The same file
     on the static host is the fallback: every other retry uses it. A per-session tag on the URL
     avoids reusing a stale response, and every retry asks for a fresh one.
     Local files (the offline package) are loaded exactly as they are. */
  const REMOTE_AUDIO = /^https?:$/.test(location.protocol);
  let srcTag = '';
  function audioSrc(ep, fresh) {
    if (!REMOTE_AUDIO) return ep.src;
    if (fresh || !srcTag) srcTag = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const base = fresh && ep.alt && state.retries % 2 === 1 ? ep.alt : ep.src;
    return `${base}${base.includes('?') ? '&' : '?'}v=${srcTag}`;
  }

  /* iPhone and iPad (every browser on them runs on WebKit), and Safari on a Mac, keep playing straight
     on when asked to jump within a streamed episode, because the stream reaches them through a
     redirect to a short-lived link. They jump reliably within a copy of the episode held in memory,
     so on those devices a jump first makes that copy (a few seconds; it is also made quietly in the
     background while an episode plays) and carries on from it. Saved episodes already play from such
     a copy. */
  const UA = navigator.userAgent || '';
  const APPLE_MEDIA = /iP(hone|ad|od)/.test(UA) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ||
    (/Safari\//.test(UA) && !/(Chrome|Chromium|CriOS|FxiOS|EdgiOS|Edg|OPR|Android)\//.test(UA));
  const COPIES = REMOTE_AUDIO && !!(SRC && typeof SRC.copy === 'function');

  /* ---------- Jumping to a point ----------
     WebKit can ignore a jump requested before an episode is ready to play, and a jump made while an
     episode is still loading its details leaves the player stuck playing straight through, ignoring
     every later jump (WebKit bug 261512). So a jump is held as a target, applied only once the audio
     can play, then checked: if playback did not move there it is tried again, and if the player still
     will not move, the episode is reloaded at the target. Other browsers jump at once. */
  const JUMP_TOL = 1.5; // seconds: close enough to count as arrived
  const JUMP_GAP = 700; // ms between attempts
  const JUMP_TRIES = 4; // attempts before reloading the episode (and again after reloading)
  const META_GAP = 300; // ms to wait after an episode's details arrive before jumping
  const jump = { tries: 0, at: 0, reloaded: false, force: false, verify: null, timer: 0, metaAt: 0, muted: false, wasMuted: false, muteTimer: 0 };
  const copyWait = { on: false, token: 0, failedFor: 0 };
  let canPlayNow = false; // the current source has reached 'canplay'
  let unlocked = false; // this page has started playback from a tap at least once

  function useUrl(url, kind) {
    canPlayNow = false;
    jump.metaAt = 0;
    jump.tries = 0;
    jump.force = false;
    jump.verify = null;
    state.srcKind = kind;
    audio.defaultPlaybackRate = state.rate;
    if (url) audio.src = url;
    else if (audio.getAttribute('src')) {
      audio.removeAttribute('src');
      audio.load();
    }
    audio.playbackRate = state.rate;
    keepPitch();
  }

  /* Pick where an episode plays from: the saved copy if there is one, then a copy already held in
     memory, otherwise the network. */
  let srcToken = 0;
  function setSource(ep, fresh) {
    const token = ++srcToken;
    state.srcPending = false;
    const local = SRC ? SRC.urlFor(ep.n) : null;
    if (local) {
      useUrl(local, 'saved');
      SRC.prefetch(ep.n, nextNum(ep.n));
      return;
    }
    if (SRC && SRC.has(ep.n)) {
      state.srcPending = true;
      useUrl(null, 'saved');
      SRC.load(ep.n).then((url) => {
        if (token !== srcToken) return;
        state.srcPending = false;
        if (url) useUrl(url, 'saved');
        else useUrl(audioSrc(ep, fresh), 'stream');
        SRC.prefetch(ep.n, nextNum(ep.n));
        if (state.wantPlay) startPlayback();
      });
      return;
    }
    const copied = COPIES ? SRC.copyUrl(ep.n) : null;
    if (copied) {
      useUrl(copied, 'copy');
      return;
    }
    if (SRC && !SRC.online()) {
      useUrl(null, 'stream');
      return;
    }
    useUrl(audioSrc(ep, fresh), 'stream');
  }
  function notSavedOffline() {
    return !!(SRC && !SRC.online() && !SRC.has(state.ep.n));
  }

  /* On iPhone and iPad, is a jump in the current episode made through its in-memory copy? */
  const needsCopy = () =>
    COPIES && APPLE_MEDIA && state.srcKind === 'stream' && SRC.online() && copyWait.failedFor !== state.ep.n;

  /* A copy to jump in, if one is ready: the saved copy (an episode can finish saving while it streams),
     otherwise the in-memory copy. */
  function readyCopy(ep) {
    const saved = SRC.has(ep.n) ? SRC.urlFor(ep.n) : null;
    if (saved) return { url: saved, kind: 'saved' };
    const made = SRC.copyUrl(ep.n);
    return made ? { url: made, kind: 'copy' } : null;
  }
  /* Get a copy to jump in: read the saved copy if there is one, otherwise make the in-memory copy. */
  function getCopy(ep, onProgress) {
    const make = () => SRC.copy(ep.n, onProgress).then((url) => (url ? { url, kind: 'copy' } : null));
    if (!SRC.has(ep.n)) return make();
    return SRC.load(ep.n).then((url) => (url ? { url, kind: 'saved' } : make()), make);
  }

  /* Taps start playback; later starts (after waiting for a copy) are only allowed once a tap has. */
  function unlockAudio() {
    if (unlocked) return;
    unlocked = true;
    try {
      const p = audio.play();
      audio.pause();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (err) { /* nothing to unlock */ }
  }

  /* While a fresh copy starts at the jump target, the first moments of the episode are kept silent. */
  function muteForJump() {
    if (!APPLE_MEDIA) return;
    if (!jump.muted) {
      jump.muted = true;
      jump.wasMuted = audio.muted;
      audio.muted = true;
    }
    clearTimeout(jump.muteTimer);
    jump.muteTimer = setTimeout(unmute, 8000);
  }
  function unmute() {
    clearTimeout(jump.muteTimer);
    if (!jump.muted) return;
    jump.muted = false;
    audio.muted = jump.wasMuted;
  }

  /* Hold the streamed episode still, make the copy, then carry on from the target in the copy. */
  function waitForCopy(t) {
    const ep = state.ep;
    const token = ++copyWait.token;
    copyWait.on = true;
    clearTimeout(jump.timer);
    state.pendingSeek = t;
    state.lastGood = t;
    noteHeard(t);
    if (!audio.paused) state.wantPlay = true;
    if (!audio.paused) audio.pause();
    const say = (p) => setStatus(`Getting ready to play from ${clock(t)}…${p > 0 ? ` ${Math.round(p * 100)}%` : ''}`, true);
    say(0);
    updatePlayState();
    updateTime(true);
    getCopy(ep, (p) => {
      if (copyWait.token === token && copyWait.on) say(p);
    }).then((got) => {
      if (copyWait.token !== token || state.ep !== ep) return;
      copyWait.on = false;
      setStatus('');
      const target = state.pendingSeek != null ? state.pendingSeek : t;
      if (got) {
        swapTo(got, target, state.wantPlay);
      } else {
        // The copy could not be made: try the jump in the streamed episode instead.
        copyWait.failedFor = ep.n;
        state.pendingSeek = target;
        jump.tries = 0;
        jump.reloaded = false;
        if (state.wantPlay) startPlayback({ direct: true });
        settleSeek();
        updatePlayState();
      }
    });
  }
  function cancelCopyWait() {
    copyWait.token += 1;
    if (!copyWait.on) return;
    copyWait.on = false;
    if (/^Getting ready/.test(ui.status.textContent)) setStatus('');
  }

  function swapTo(got, t, play) {
    useUrl(got.url, got.kind);
    if (got.kind === 'saved') SRC.prefetch(state.ep.n, nextNum(state.ep.n));
    state.pendingSeek = t > 0.5 ? t : null;
    state.lastGood = t;
    noteHeard(t);
    jump.reloaded = false;
    if (play) startPlayback({ direct: true });
    else {
      updatePlayState();
      updateTime(true);
    }
  }

  function scheduleSettle(ms) {
    clearTimeout(jump.timer);
    jump.timer = 0;
    if (copyWait.on || (state.pendingSeek == null && !jump.verify)) return;
    if (ms != null || state.wantPlay || !audio.paused) jump.timer = setTimeout(settleSeek, ms != null ? ms : 800);
  }

  function settleSeek() {
    // Jumps in a streamed episode on iPhone and iPad go through its copy (see waitForCopy).
    if (copyWait.on || needsCopy()) return;
    const now = Date.now();
    if (state.pendingSeek == null) {
      // A finished jump is watched for a few seconds in case playback snaps back or freezes.
      const v = jump.verify;
      if (!v) return;
      if (now - v.at > 6000) {
        jump.verify = null;
        jump.tries = 0;
        scheduleSettle();
        return;
      }
      if (!audio.seeking && audio.readyState >= 2) {
        const t = audio.currentTime || 0;
        const ahead = ((now - v.at) / 1000) * Math.max(1, state.rate) * 1.5;
        if (Math.abs(t - v.lastT) > 0.05) {
          v.lastT = t;
          v.moved = now;
        }
        const snappedBack = t < v.t - JUMP_TOL - 1 || t > v.t + JUMP_TOL + 1 + ahead;
        const frozen = !audio.paused && audio.readyState >= 3 && now - v.moved > 3500;
        if (snappedBack || frozen) {
          jump.verify = null;
          if (frozen) jump.force = true; // the player is stuck: go straight to reloading
          state.pendingSeek = v.t;
          state.lastGood = v.t;
          noteHeard(v.t);
          updateTime(true);
        }
      }
      if (state.pendingSeek == null) {
        scheduleSettle();
        return;
      }
    }
    const target = state.pendingSeek;
    if (!jump.force && audio.readyState >= 1 && !audio.seeking &&
        Math.abs((audio.currentTime || 0) - target) <= JUMP_TOL) {
      state.pendingSeek = null;
      state.lastGood = audio.currentTime || target;
      noteHeard(state.lastGood);
      jump.verify = { t: target, at: now, lastT: audio.currentTime || 0, moved: now };
      unmute();
      updateTime(true);
      scheduleSettle();
      return;
    }
    const settling = jump.tries > 0 && (audio.seeking || now - jump.at < JUMP_GAP);
    if (jump.force || jump.tries >= JUMP_TRIES) {
      if (!jump.force && settling) {
        scheduleSettle();
        return;
      }
      if (!jump.reloaded) {
        jump.reloaded = true;
        const resume = state.wantPlay || !audio.paused;
        setSource(state.ep, true);
        state.pendingSeek = target;
        if (resume) startPlayback({ direct: true });
      } else {
        state.pendingSeek = null;
        jump.tries = 0;
        jump.force = false;
        unmute();
        setStatus('Could not jump there. Please try again.');
        updateTime(true);
      }
      scheduleSettle();
      return;
    }
    // Never jump in the same moment the episode's details arrive: wait a beat after 'loadedmetadata'.
    const sinceMeta = jump.metaAt ? now - jump.metaAt : -1;
    const ready = canPlayNow && sinceMeta >= META_GAP && audio.readyState >= 2 && !audio.seeking;
    if (!ready || settling) {
      const waitingForBeat = !settling && canPlayNow && sinceMeta >= 0 && sinceMeta < META_GAP;
      scheduleSettle(waitingForBeat ? META_GAP - sinceMeta + 20 : undefined);
      return;
    }
    jump.tries += 1;
    jump.at = now;
    try {
      audio.currentTime = target;
    } catch (err) { /* tried again shortly */ }
    scheduleSettle();
  }

  /* Browsers other than WebKit can jump as soon as an episode's details are known. */
  function jumpNow() {
    if (APPLE_MEDIA || state.pendingSeek == null || audio.readyState < 1 || audio.seeking) return;
    try {
      audio.currentTime = Math.max(0, Math.min(state.pendingSeek, mediaDur() - 0.5));
      jump.tries += 1;
      jump.at = Date.now();
    } catch (err) { /* applied by settleSeek */ }
  }

  function loadEpisode(ep, opts = {}) {
    if (!ep || !ep.ready) return;
    const at = opts.at == null ? null : opts.at;
    const switching = ep !== state.ep || (!audio.getAttribute('src') && !state.srcPending);
    if (switching) {
      if (audio.getAttribute('src')) state.positions.set(state.ep.n, cur());
      cancelCopyWait();
      unmute();
      if (ep !== state.ep) copyWait.failedFor = 0;
      state.ep = ep;
      state.retries = 0;
      let start = at;
      if (start == null) {
        const saved = state.positions.get(ep.n) || 0;
        start = saved < ep.dur - 10 ? saved : 0;
      }
      jump.reloaded = false;
      state.pendingSeek = start > 0.5 ? start : null;
      state.lastGood = start || 0;
      noteHeard(start || 0);
      setSource(ep, false);
      if (COPIES && SRC.keepCopy) SRC.keepCopy(ep.n);
      ui.buffer.style.width = '0%';
      renderEpisodeState();
      updateTime(true);
    } else if (at != null) {
      seekTo(at);
    }
    if (opts.play) startPlayback();
  }

  function startPlayback(opts = {}) {
    if (!state.ep.ready) return;
    if (copyWait.on) {
      state.wantPlay = true;
      unlockAudio();
      updatePlayState();
      return;
    }
    if (audio.error || (!audio.getAttribute('src') && !state.srcPending)) {
      state.pendingSeek = state.lastGood > 0.5 ? state.lastGood : state.pendingSeek;
      setSource(state.ep, true);
    }
    if (!audio.getAttribute('src') && !state.srcPending) {
      state.wantPlay = false;
      updatePlayState();
      setStatus('Not saved on this device. Connect to the internet to play it', true);
      return;
    }
    state.wantPlay = true;
    if (!opts.direct && state.pendingSeek != null && state.pendingSeek > 0.5 && needsCopy()) {
      const ready = readyCopy(state.ep);
      if (ready) {
        swapTo(ready, state.pendingSeek, true);
        return;
      }
      unlockAudio();
      waitForCopy(state.pendingSeek);
      return;
    }
    if (state.pendingSeek != null && state.pendingSeek > 0.5) muteForJump();
    unlocked = true;
    const p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch((err) => {
        if (err && err.name === 'AbortError') return;
        // A source that failed to load is handled (and retried) by the 'error' listener.
        if (audio.error || (err && err.name === 'NotSupportedError')) return;
        state.wantPlay = false;
        unmute();
        updatePlayState();
        setStatus(err && err.name === 'NotAllowedError' ? 'Press play to start' : 'Playback could not start', true);
      });
    }
    scheduleSettle();
  }
  function pausePlayback() {
    state.wantPlay = false;
    audio.pause();
    unmute();
    updatePlayState();
  }
  const isPlaying = () => (copyWait.on && state.wantPlay) || (!audio.paused && !audio.ended);
  function togglePlay() {
    if (isPlaying()) pausePlayback();
    else startPlayback();
  }

  function seekTo(t) {
    // The episode's known length, in case WebKit reports a shorter one for the file that is playing.
    const d = Math.max(mediaDur(), epDur());
    t = Math.max(0, Math.min(t, d - 0.5));
    state.lastGood = t;
    noteHeard(t);
    jump.tries = 0;
    jump.reloaded = false;
    jump.force = false;
    jump.verify = null;
    state.pendingSeek = t;
    if (copyWait.on) {
      // A copy is on its way: it will start from the latest target.
      updateTime(true);
      return;
    }
    if (needsCopy()) {
      if (state.wantPlay || !audio.paused) {
        const ready = readyCopy(state.ep);
        if (ready) swapTo(ready, t, true);
        else waitForCopy(t);
      } else {
        // Paused: the jump is made when play is pressed. Get the copy ready now so that is quick.
        getCopy(state.ep);
      }
      updateTime(true);
      return;
    }
    jumpNow();
    settleSeek();
    updateTime(true);
  }
  const skip = (delta) => seekTo(cur() + delta);

  /* Section jumps stay inside the episode that is playing: in the first section, previous goes back
     to its start, and in the last section, next stays put. Other episodes are chosen from the list
     (or with Shift + P and N on a keyboard). */
  function prevChapter() {
    const ep = state.ep;
    const t = cur();
    const i = chapterAt(ep, t);
    if (i === 0 || t - ep.ch[i].s > 3) return seekTo(ep.ch[i].s);
    return seekTo(ep.ch[i - 1].s);
  }
  function nextChapter() {
    const ep = state.ep;
    const i = chapterAt(ep, cur());
    if (i + 1 < ep.ch.length) return seekTo(ep.ch[i + 1].s);
    setStatus(`This is the last section of ${ep.short}`);
    return undefined;
  }
  function prevEpisode() {
    const p = prevReady(state.ep.n);
    if (p) loadEpisode(p, { at: 0, play: !audio.paused });
  }
  function nextEpisode() {
    const n = nextReady(state.ep.n);
    if (n) loadEpisode(n, { at: 0, play: !audio.paused });
  }
  function playChapter(ep, i) {
    const c = ep.ch[i];
    if (ep !== state.ep) loadEpisode(ep, { at: c.s, play: true });
    else {
      seekTo(c.s);
      startPlayback();
    }
  }

  function setRate(r) {
    r = roundRate(Math.min(RATE_MAX, Math.max(RATE_MIN, r)));
    state.rate = r;
    audio.defaultPlaybackRate = r;
    try { audio.playbackRate = r; } catch (err) { /* rate not supported */ }
    keepPitch();
    renderRate();
    updateTime(true);
  }

  /* ---------- Lock screen and headphone controls ---------- */
  const ms = 'mediaSession' in navigator ? navigator.mediaSession : null;
  let artwork = [];
  try {
    const artSrc = window.PLAYER_ART || new URL(audio.dataset.art || 'cover-512.jpg', document.baseURI).href;
    if (/^(https?|data|blob):/.test(artSrc)) artwork = [{ src: artSrc, sizes: window.PLAYER_ART ? '256x256' : '512x512', type: 'image/jpeg' }];
  } catch (err) { artwork = []; }

  function updateMediaMetadata() {
    if (!ms || typeof window.MediaMetadata !== 'function') return;
    const ep = state.ep;
    const c = ep.ch[Math.max(0, state.chIndex)];
    try {
      ms.metadata = new window.MediaMetadata({
        title: `${ep.short} · ${c.title}`,
        artist: ep.title,
        album: ALBUM,
        artwork,
      });
    } catch (err) { /* unsupported */ }
  }
  function updatePositionState() {
    if (!ms || typeof ms.setPositionState !== 'function') return;
    const d = mediaDur();
    if (!(d > 0) || !Number.isFinite(d)) return;
    try {
      ms.setPositionState({
        duration: d,
        playbackRate: audio.playbackRate || state.rate,
        position: Math.min(Math.max(0, audio.currentTime || 0), d),
      });
    } catch (err) { /* unsupported */ }
  }
  /* The lock screen, Control Center, headphones and car controls only ever move within the episode
     that is playing. iPhone shows one pair of buttons, either skip back and forward or previous and
     next, so both pairs go back 15 or forward 30 seconds (or the step the system asks for); another
     episode is chosen from the list. The handlers are set again each time playback starts, because
     iOS ignores handlers set before the page's audio became what is playing and then makes its own
     jumps, which bypass this player. */
  function setMediaHandlers() {
    if (!ms) return;
    const on = (action, handler) => {
      try { ms.setActionHandler(action, handler); } catch (err) { /* action unsupported */ }
    };
    on('play', () => startPlayback());
    on('pause', () => pausePlayback());
    on('stop', () => pausePlayback());
    on('seekbackward', (d) => skip(-((d && d.seekOffset) || BACK)));
    on('seekforward', (d) => skip((d && d.seekOffset) || FWD));
    on('previoustrack', () => skip(-BACK));
    on('nexttrack', () => skip(FWD));
    on('seekto', (d) => {
      if (d && Number.isFinite(d.seekTime)) seekTo(d.seekTime);
    });
  }
  setMediaHandlers();

  /* ---------- Remembering your place (offline edition only) ---------- */
  function persist() {
    if (!STORE) return;
    const positions = {};
    state.positions.forEach((v, k) => {
      if (v > 0) positions[k] = Math.round(v);
    });
    STORE.save({ v: 1, ep: state.ep.n, t: Math.round(cur()), rate: state.rate, positions });
  }
  function restore() {
    if (!STORE) return null;
    const s = STORE.load();
    if (!s || s.v !== 1) return null;
    if (s.positions) {
      for (const [k, v] of Object.entries(s.positions)) {
        const n = Number(k);
        if (byNum(n) && Number(v) > 0) state.positions.set(n, Number(v));
      }
    }
    if (s.rate) state.rate = roundRate(Math.min(RATE_MAX, Math.max(RATE_MIN, Number(s.rate) || 1)));
    const ep = byNum(Number(s.ep));
    return ep && ep.ready ? { ep, t: Number(s.t) || 0 } : null;
  }

  /* ---------- Audio events ---------- */
  audio.addEventListener('loadedmetadata', () => {
    jump.metaAt = Date.now();
    audio.playbackRate = state.rate;
    keepPitch();
    // On iPhone and iPad a jump made during this event leaves the player stuck (see settleSeek).
    jumpNow();
    updateTime(true);
  });
  audio.addEventListener('loadeddata', settleSeek);
  audio.addEventListener('timeupdate', () => {
    if (!audio.seeking && state.pendingSeek == null && !copyWait.on) state.lastGood = audio.currentTime;
    if (!audio.paused && heard.paused) {
      heard.paused = false;
      heard.at = Date.now();
    }
    // A point counts as heard only if playback could have got there (not a leap WebKit reports itself).
    if (quietMoment() && (audio.currentTime || 0) <= heardReach()) noteHeard(audio.currentTime);
    if (state.pendingSeek != null || jump.verify) settleSeek();
    updateTime(false);
  });
  audio.addEventListener('progress', () => {
    updateBuffer();
    if (state.pendingSeek != null) settleSeek();
  });
  audio.addEventListener('seeked', () => {
    settleSeek();
    if (quietMoment()) noteHeard(audio.currentTime);
    updateBuffer();
    updateTime(true);
  });
  audio.addEventListener('play', updatePlayState);
  audio.addEventListener('pause', () => {
    // The pause that comes with the end of an episode leaves the clock running (see 'ended').
    if (!audio.ended) {
      if (quietMoment() && (audio.currentTime || 0) <= heardReach()) noteHeard(audio.currentTime);
      heard.paused = true;
    }
    updatePlayState();
    updateTime(true);
  });
  audio.addEventListener('playing', () => {
    canPlayNow = true;
    unlocked = true;
    state.retries = 0;
    if (heard.paused) {
      heard.paused = false;
      heard.at = Date.now();
    }
    setMediaHandlers();
    if (/^(Buffering|Reconnecting|Playback stopped early)/.test(ui.status.textContent)) setStatus('');
    updatePlayState();
    settleSeek();
    // On iPhone and iPad, make the in-memory copy in the background so that jumps are instant.
    if (needsCopy()) getCopy(state.ep);
  });
  audio.addEventListener('waiting', () => {
    if (!copyWait.on) setStatus('Buffering…', true);
  });
  audio.addEventListener('canplay', () => {
    canPlayNow = true;
    if (ui.status.textContent === 'Buffering…') setStatus('');
    settleSeek();
  });
  audio.addEventListener('canplaythrough', () => {
    canPlayNow = true;
    settleSeek();
  });
  audio.addEventListener('ratechange', () => {
    if (audio.readyState > 0 && audio.playbackRate > 0 && Math.abs(audio.playbackRate - state.rate) > 0.001) {
      state.rate = roundRate(audio.playbackRate);
      renderRate();
      updateTime(true);
    }
  });
  /* The end of an episode moves on to the next one only when listening has really got there (see
     heardReach). An 'ended' that WebKit reports after a jump, while a copy is being made or for a
     source the player has already left is not the end: playback carries on from the point reached,
     from a fresh source. If an episode keeps ending early, it stops there with a note instead of
     moving on. */
  const falseEnd = { n: 0, count: 0, at: 0 };
  function carryOnAfterFalseEnd(at, play) {
    state.pendingSeek = at > 0.5 ? at : null;
    state.lastGood = at;
    noteHeard(at);
    jump.tries = 0;
    jump.reloaded = false;
    jump.force = false;
    jump.verify = null;
    setSource(state.ep, true);
    if (play) startPlayback();
    else {
      updatePlayState();
      updateTime(true);
    }
  }
  audio.addEventListener('ended', () => {
    const ep = state.ep;
    const endAt = ep.dur - END_TOL;
    // Stale: the player has since moved to another point or source, or is waiting for a copy.
    if (copyWait.on || (!audio.ended && (audio.currentTime || 0) < endAt)) return;
    const reach = state.pendingSeek != null ? state.pendingSeek : heardReach();
    if (reach < endAt) {
      const now = Date.now();
      if (falseEnd.n !== ep.n || now - falseEnd.at > 30000) {
        falseEnd.n = ep.n;
        falseEnd.count = 0;
      }
      falseEnd.count += 1;
      falseEnd.at = now;
      const at = Math.max(0, Math.min(state.pendingSeek != null ? state.pendingSeek : heard.t, endAt));
      if (falseEnd.count <= 2) {
        carryOnAfterFalseEnd(at, state.wantPlay);
      } else {
        state.wantPlay = false;
        if (!audio.paused) audio.pause();
        unmute();
        carryOnAfterFalseEnd(at, false);
        setStatus(`Playback stopped early in ${ep.short}. Press play to carry on from ${clock(at)}`, true);
      }
      return;
    }
    falseEnd.count = 0;
    state.positions.set(state.ep.n, state.ep.dur);
    const next = nextReady(state.ep.n);
    if (next) {
      reveal(next, false);
      loadEpisode(next, { at: 0, play: true });
      setStatus(`Now playing ${next.short}`);
    } else {
      state.wantPlay = false;
      updatePlayState();
      setStatus(READY.length < EPISODES.length ? 'That is the last episode with audio so far' : 'End of the series', true);
    }
  });
  audio.addEventListener('error', () => {
    if (!audio.error || !audio.getAttribute('src') || copyWait.on) return;
    if (state.retries < 2) {
      state.retries += 1;
      const resumeAt = state.pendingSeek != null ? state.pendingSeek : state.lastGood;
      const resume = state.wantPlay;
      setStatus('Reconnecting…', true);
      setTimeout(() => {
        if (copyWait.on) return;
        state.pendingSeek = resumeAt > 0.5 ? resumeAt : null;
        setSource(state.ep, true);
        if (resume) startPlayback();
      }, 800 * state.retries);
    } else {
      state.wantPlay = false;
      state.retries = 0;
      unmute();
      updatePlayState();
      setStatus(notSavedOffline() ? 'Not saved on this device. Connect to the internet to play it' : 'Could not load. Press play to retry', true);
    }
  });

  /* If the saved copy that is playing is removed from this device, carry on from the network
     at the same point. */
  document.addEventListener('fx:saved-change', () => {
    if (!SRC || state.srcKind !== 'saved' || state.srcPending) return;
    const src = audio.getAttribute('src') || '';
    if (!src.startsWith('blob:') || SRC.urlFor(state.ep.n) === src) return;
    const resumeAt = state.pendingSeek != null ? state.pendingSeek : audio.currentTime || state.lastGood || 0;
    const resume = !audio.paused || state.wantPlay;
    state.pendingSeek = resumeAt > 0.5 ? resumeAt : null;
    state.lastGood = resumeAt;
    setSource(state.ep, true);
    if (resume) startPlayback();
    else updateTime(true);
  });
  window.addEventListener('online', () => { copyWait.failedFor = 0; });

  /* ---------- Seek bar ---------- */
  let drag = null;
  function timeAt(clientX) {
    const r = ui.seek.getBoundingClientRect();
    const p = r.width > 0 ? Math.min(1, Math.max(0, (clientX - r.left) / r.width)) : 0;
    return { p, t: p * epDur(), w: r.width };
  }
  function showBubble(t, p, w) {
    const ep = state.ep;
    ui.bubbleTime.textContent = clock(t);
    ui.bubbleCh.textContent = chapterLabel(ep.ch[chapterAt(ep, t)]);
    ui.bubble.hidden = false;
    const bw = ui.bubble.offsetWidth;
    const x = Math.min(Math.max(p * w, bw / 2), Math.max(bw / 2, w - bw / 2));
    ui.bubble.style.left = `${x}px`;
  }
  const hideBubble = () => { ui.bubble.hidden = true; };
  function finishDrag() {
    drag = null;
    state.dragTime = null;
    ui.seek.classList.remove('is-dragging');
  }

  ui.seek.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    drag = { id: e.pointerId, active: e.pointerType !== 'touch', x: e.clientX };
    try { ui.seek.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    if (drag.active) {
      const { t, p, w } = timeAt(e.clientX);
      state.dragTime = t;
      ui.seek.classList.add('is-dragging');
      paintProgress(t);
      showBubble(t, p, w);
      e.preventDefault();
    }
  });
  ui.seek.addEventListener('pointermove', (e) => {
    if (drag && e.pointerId === drag.id) {
      if (!drag.active) {
        if (Math.abs(e.clientX - drag.x) < 4) return;
        drag.active = true;
        ui.seek.classList.add('is-dragging');
      }
      const { t, p, w } = timeAt(e.clientX);
      state.dragTime = t;
      paintProgress(t);
      showBubble(t, p, w);
    } else if (!drag && e.pointerType === 'mouse') {
      const { t, p, w } = timeAt(e.clientX);
      showBubble(t, p, w);
    }
  });
  ui.seek.addEventListener('pointerup', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const t = drag.active && state.dragTime != null ? state.dragTime : timeAt(e.clientX).t;
    finishDrag();
    seekTo(t);
    if (e.pointerType !== 'mouse') hideBubble();
  });
  ui.seek.addEventListener('pointercancel', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    finishDrag();
    hideBubble();
    updateTime(true);
  });
  ui.seek.addEventListener('pointerleave', (e) => {
    if (!drag && e.pointerType === 'mouse') hideBubble();
  });
  ui.seekInput.addEventListener('input', () => seekTo(Number(ui.seekInput.value)));

  /* ---------- Controls ---------- */
  ui.play.addEventListener('click', togglePlay);
  ui.miniPlay.addEventListener('click', togglePlay);
  ui.back.addEventListener('click', () => skip(-BACK));
  ui.miniBack.addEventListener('click', () => skip(-BACK));
  ui.fwd.addEventListener('click', () => skip(FWD));
  ui.miniFwd.addEventListener('click', () => skip(FWD));
  ui.prevCh.addEventListener('click', prevChapter);
  ui.nextCh.addEventListener('click', nextChapter);
  ui.speedDown.addEventListener('click', () => {
    if (state.rate > RATE_MIN + 0.001) setRate(state.rate - 0.1);
  });
  ui.speedUp.addEventListener('click', () => {
    if (state.rate < RATE_MAX - 0.001) setRate(state.rate + 0.1);
  });
  ui.chips.forEach((b) => b.addEventListener('click', () => setRate(Number(b.dataset.rate))));
  ui.miniSpeed.addEventListener('click', () => {
    const next = PRESETS.find((p) => p > state.rate + 0.001);
    setRate(next != null ? next : PRESETS[0]);
  });
  ui.miniInfo.addEventListener('click', () => {
    ui.player.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
  });
  if (ui.heroPlay) {
    ui.heroPlay.addEventListener('click', () => {
      if (!state.ep.ready) return;
      togglePlay();
    });
  }
  if (ui.heroSave) {
    ui.heroSave.addEventListener('click', () => {
      const box = $('#offline');
      if (!box) return;
      box.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'center' });
      const target = $('#offline-save:not([hidden])') || box;
      try { target.focus({ preventScroll: true }); } catch (err) { target.focus(); }
    });
  }

  function confirmRemove(msg) {
    try { return window.confirm(msg); } catch (err) { return true; }
  }

  ui.groups.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || !ui.groups.contains(b)) return;
    if (b.dataset.vol) {
      const num = Number(b.dataset.vol);
      const g = volEls.get(num);
      if (g) setVolumeOpen(num, !g.open);
      return;
    }
    if (b.dataset.saveVol && OFF) {
      OFF.request(OFF.volumeFiles(Number(b.dataset.saveVol)));
      paintOffline();
      return;
    }
    if (b.dataset.removeVol && OFF) {
      const g = volEls.get(Number(b.dataset.removeVol));
      if (g && confirmRemove(`Remove ${g.v.label} from this device? You can save it again at any time.`)) {
        OFF.remove(OFF.volumeFiles(g.v.num)).then(paintOffline);
      }
      return;
    }
    if (b.dataset.saveEp && OFF) {
      OFF.request(OFF.filesFor(Number(b.dataset.saveEp)));
      paintOffline();
      return;
    }
    if (b.dataset.removeEp && OFF) {
      OFF.remove(OFF.filesFor(Number(b.dataset.removeEp))).then(paintOffline);
      return;
    }
    const ep = byNum(Number(b.dataset.ep));
    if (!ep) return;
    if (b.classList.contains('ep__toggle')) {
      setExpanded(ep.n, b.getAttribute('aria-expanded') !== 'true');
    } else if (b.classList.contains('ep__play')) {
      if (!ep.ready) return;
      if (ep === state.ep) togglePlay();
      else {
        loadEpisode(ep, { play: true });
        setExpanded(ep.n, true);
      }
    } else if (b.classList.contains('ch')) {
      if (ep.ready) playChapter(ep, Number(b.dataset.i));
    }
  });

  document.addEventListener('fx:saved-change', paintOffline);
  document.addEventListener('fx:offline-change', paintOffline);

  /* The reader can ask for a chapter to be played ("Play this chapter"). */
  document.addEventListener('pbp:play-chapter', (e) => {
    const ep = byNum(Number(e.detail && e.detail.n));
    if (!ep || !ep.ready) return;
    reveal(ep, true);
    if (ep === state.ep) startPlayback();
    else loadEpisode(ep, { at: 0, play: true });
  });
  window.PBPPlayer = {
    ready: (n) => !!(byNum(n) && byNum(n).ready),
    play: (n) => document.dispatchEvent(new CustomEvent('pbp:play-chapter', { detail: { n } })),
  };

  function openHelp() {
    if (ui.help.open) return;
    if (typeof ui.help.showModal === 'function') ui.help.showModal();
    else ui.help.setAttribute('open', '');
  }
  ui.helpBtn.addEventListener('click', openHelp);
  ui.helpClose.addEventListener('click', () => ui.help.close());
  ui.help.addEventListener('click', (e) => {
    if (e.target === ui.help) ui.help.close();
  });

  /* ---------- Keyboard shortcuts (YouTube-style) ---------- */
  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    const tgt = e.target;
    const tag = tgt && tgt.tagName;
    if (tgt && (tgt.isContentEditable || tag === 'TEXTAREA' || tag === 'SELECT' || (tag === 'INPUT' && tgt.type !== 'range'))) return;
    if (ui.help.open) return;
    if (document.querySelector('dialog.reader[open]')) return;
    const onButton = tag === 'BUTTON' || tag === 'A';
    let handled = true;
    switch (e.key) {
      case ' ':
      case 'Spacebar':
        if (onButton) handled = false;
        else togglePlay();
        break;
      case 'k':
      case 'K':
        togglePlay();
        break;
      case 'j':
      case 'J':
        skip(-10);
        break;
      case 'l':
      case 'L':
        skip(10);
        break;
      case 'ArrowLeft':
        skip(-5);
        break;
      case 'ArrowRight':
        skip(5);
        break;
      case '<':
        setRate(Math.ceil(state.rate * 4 - 1e-6) / 4 - 0.25);
        break;
      case '>':
        setRate(Math.floor(state.rate * 4 + 1e-6) / 4 + 0.25);
        break;
      case 'p':
        prevChapter();
        break;
      case 'n':
        nextChapter();
        break;
      case 'P':
        prevEpisode();
        break;
      case 'N':
        nextEpisode();
        break;
      case 'm':
      case 'M':
        if (jump.muted) {
          clearTimeout(jump.muteTimer);
          jump.muted = false;
          audio.muted = !jump.wasMuted;
        } else audio.muted = !audio.muted;
        setStatus(audio.muted ? 'Muted' : 'Sound on');
        break;
      case '?':
        openHelp();
        break;
      default:
        if (/^[0-9]$/.test(e.key)) seekTo((epDur() * Number(e.key)) / 10);
        else handled = false;
    }
    if (handled) e.preventDefault();
  });

  /* ---------- Compact bar on phones ----------
     Shown whenever the main controls are above the top of the screen. The position is checked on
     every scrolled frame, so a jump past the player (the links under the title, a restored scroll
     position) still shows or hides the bar correctly. */
  let miniFrame = 0;
  const syncMini = () => {
    miniFrame = 0;
    ui.mini.classList.toggle('is-visible', ui.transport.getBoundingClientRect().bottom < 0);
  };
  const queueMini = () => {
    if (!miniFrame) miniFrame = requestAnimationFrame(syncMini);
  };
  window.addEventListener('scroll', queueMini, { passive: true });
  window.addEventListener('resize', queueMini);
  window.addEventListener('pageshow', queueMini);
  syncMini();

  /* ---------- Start ---------- */
  const resumed = restore();
  if (resumed) state.ep = resumed.ep;
  renderList();
  document.dispatchEvent(new CustomEvent('fx:list-rendered'));
  keepPitch();
  renderRate();
  if (resumed) {
    loadEpisode(resumed.ep, { at: resumed.t });
    reveal(resumed.ep, true);
    if (resumed.t > 5) setStatus(`Resuming at ${clock(resumed.t)}`);
  } else if (state.ep.ready) {
    loadEpisode(state.ep, { at: 0 });
  } else {
    renderEpisodeState();
    ui.chapter.textContent = 'Audio in production';
    updateTime(true);
  }
  if (STORE) {
    window.addEventListener('pagehide', persist);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') persist();
    });
  }
  }

  let started = false;
  const go = () => {
    if (started) return;
    started = true;
    start();
  };
  Promise.race([window.FX_READY || Promise.resolve(), new Promise((r) => setTimeout(r, 3000))]).then(go, go);
})();
