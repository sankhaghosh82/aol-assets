(function () {
  'use strict';
  var D = window.MF, X = window.MFX || { secs: [], chg: {}, terms: [] };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var CH = {}, SEC = {}, CHS = {};
  D.chapters.forEach(function (c) { CH[c.id] = c; CHS[c.id] = []; });
  X.secs.forEach(function (s) { SEC[s.id] = s; if (CHS[s.ch]) CHS[s.ch].push(s); });
  var VC = ['#c2410c', '#1d5c8f', '#0f6f73', '#7a4fa0', '#8a6d1a', '#2f7a3b', '#a23b6b', '#36608a', '#9a5a1c', '#1f7a6b', '#7d3b2a', '#4a5a9a', '#6a7a1f', '#b0302f'];
  D.vols.forEach(function (v, i) { v.color = VC[i % VC.length]; v.i = i; v.chapters.forEach(function (id) { if (CH[id]) { CH[id].color = v.color; CH[id].vi = i; CH[id].v = v; } }); });
  var ORDER = []; D.vols.forEach(function (v) { v.chapters.forEach(function (id) { if (CH[id]) ORDER.push(id); }); });
  var SORDER = []; ORDER.forEach(function (id) { CHS[id].forEach(function (s) { SORDER.push(s.id); }); });
  var MAC = { '\\E': '\\mathbb{E}', '\\R': '\\mathbb{R}', '\\C': '\\mathbb{C}', '\\N': '\\mathbb{N}', '\\P': '\\mathbb{P}', '\\Q': '\\mathbb{Q}',
    '\\Var': '\\operatorname{Var}', '\\Cov': '\\operatorname{Cov}', '\\Corr': '\\operatorname{Corr}', '\\tr': '\\operatorname{tr}', '\\rank': '\\operatorname{rank}',
    '\\diag': '\\operatorname{diag}', '\\argmin': '\\operatorname*{arg\\,min}', '\\argmax': '\\operatorname*{arg\\,max}', '\\Res': '\\operatorname{Res}', '\\sign': '\\operatorname{sign}',
    '\\vx': '\\mathbf{x}', '\\vy': '\\mathbf{y}', '\\vw': '\\mathbf{w}', '\\vv': '\\mathbf{v}', '\\vu': '\\mathbf{u}', '\\vb': '\\mathbf{b}', '\\ve': '\\mathbf{e}',
    '\\vmu': '\\boldsymbol{\\mu}', '\\vbeta': '\\boldsymbol{\\beta}', '\\vtheta': '\\boldsymbol{\\theta}', '\\vpi': '\\boldsymbol{\\pi}', '\\Sig': '\\boldsymbol{\\Sigma}',
    '\\iid': '\\overset{\\text{iid}}{\\sim}', '\\bm': '\\boldsymbol' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function tex(s, disp) {
    if (!s) return '';
    s = String(s).replace(/\\color\{(ink|navy|teal|org|wht|blu|red|grn|mut|gold)\}/g, '');
    try { return katex.renderToString(s, { throwOnError: false, displayMode: !!disp, macros: Object.assign({}, MAC), strict: 'ignore', trust: false }); }
    catch (e) { return '<code>' + esc(s) + '</code>'; }
  }
  function chLabel(c) { return c.id === 0 ? 'Front matter' : 'Chapter ' + c.id; }
  function chShort(c) { return c.id === 0 ? 'Front' : 'Ch ' + c.id; }
  function pad2(id) { id = +id; return id < 10 ? '0' + id : '' + id; }
  function pdfFile(id) { return 'https://sankhaghosh82.github.io/aol-mf-pdf/MF_Ch' + pad2(id) + '.pdf'; }
  var MED = 'https://sankhaghosh82.github.io/aol-mf-pdf/deep/';
  function bookOf(c) { var f = (c && c.book) || D.book; for (var i = 0; i < (D.books || []).length; i++) if (D.books[i].file === f) return D.books[i]; return { key: 'Book', title: '', file: f }; }
  function bookUrl(p, c) { return D.docs + ((c && c.book) || D.book) + '#page=' + p; }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }

  /* ---------------- in-memory store with save/load file ---------------- */
  var MEM = {};
  var store = {
    get: function (k, d) { return Object.prototype.hasOwnProperty.call(MEM, k) ? MEM[k] : d; },
    set: function (k, v) { MEM[k] = v; },
    dirty: 0, savedAt: null, loadedFrom: null,
    touch: function () { store.dirty++; saveUI(); },
    save: function () {
      store.dirty = 0; store.savedAt = new Date(); saveUI();
      var b = new Blob([JSON.stringify({ app: 'mathematical-foundations', saved: new Date().toISOString(), data: MEM }, null, 1)], { type: 'application/json' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'math-foundations-progress.json'; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    },
    load: function (file, done) {
      var r = new FileReader();
      r.onload = function () { try { var o = JSON.parse(r.result); if (o && o.data) { Object.keys(o.data).forEach(function (k) { MEM[k] = o.data[k]; }); store.dirty = 0; store.loadedFrom = o.saved || null; saveUI(); done(true); } else done(false); } catch (e) { done(false); } };
      r.readAsText(file);
    }
  };
  function saveUI() {
    var n = store.dirty, st = document.getElementById('gstat'), bx = document.getElementById('gbox'), t = document.getElementById('savetoast'), msg;
    if (n > 0) msg = plural(n, 'card') + ' graded since your last save. Closing or reloading this page loses ' + (n === 1 ? 'it' : 'them') + '.';
    else if (store.savedAt) msg = 'All progress saved at ' + store.savedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + '. Load that file next time to pick up where you left off.';
    else if (store.loadedFrom) msg = 'Progress loaded from your file. Save again after this session to keep the new grades.';
    else msg = 'Nothing graded yet in this session. If you saved a progress file last time, load it now before you start.';
    if (st) st.textContent = msg;
    if (bx) bx.classList.toggle('warn', n > 0);
    if (t) { t.hidden = n === 0; var tt = t.querySelector('.savetoast__t'); if (tt) tt.textContent = plural(n, 'graded card') + ' not saved yet'; }
  }
  (function () {
    var t = document.createElement('div');
    t.id = 'savetoast'; t.className = 'savetoast'; t.hidden = true; t.setAttribute('role', 'status');
    t.innerHTML = '<span class="savetoast__t"></span><button type="button">Save progress</button>';
    t.querySelector('button').addEventListener('click', store.save);
    document.body.appendChild(t);
    window.addEventListener('beforeunload', function (e) { if (store.dirty > 0) { e.preventDefault(); e.returnValue = ''; return ''; } });
  })();

  /* ---------------- cross-link engine ---------------- */
  var TERMS = {}, ACR = {}, tl = [], al = [];
  (X.terms || []).forEach(function (t) {
    var term = t[0], sid = t[1];
    if (!SEC[sid]) return;
    if (/^[A-Z0-9\-–]{2,8}$/.test(term)) { if (!ACR[term]) { ACR[term] = sid; al.push(term); } }
    else { var k = term.toLowerCase(); if (!TERMS[k]) { TERMS[k] = sid; tl.push(term); } }
  });
  function rx(a) { return a.map(function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).sort(function (x, y) { return y.length - x.length; }).join('|'); }
  var TRE = tl.length ? new RegExp('(^|[^A-Za-z0-9\\-])(' + rx(tl) + ')(?=$|[^A-Za-z0-9\\-])', 'gi') : null;
  var ARE = al.length ? new RegExp('(^|[^A-Za-z0-9\\-])(' + rx(al) + ')(?=$|[^A-Za-z0-9\\-])', 'g') : null;
  var REF = /\b(Chapters?|Ch\.?|Section|§)\s?(\d{1,2}(?:\.\d{1,2})?)\b/g;
  // md: escaped text with **bold**, inline maths \( \), refs and term links (once per context)
  function md(s, ctx) {
    if (s == null) return '';
    s = String(s);
    ctx = ctx || {};
    var parts = s.split(/(\\\(.+?\\\))/g), out = '';
    parts.forEach(function (p, i) {
      if (i % 2 === 1) { out += tex(p.slice(2, -2)); return; }
      var h = esc(p);
      if (ctx.link !== false) h = linkify(h, ctx);
      h = h.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
      out += h;
    });
    return out;
  }
  function linkify(h, ctx) {
    var seen = ctx.seen || (ctx.seen = {}), self = ctx.self, cnt = ctx.cnt || 0, max = ctx.max || 5;
    var marks = [];
    function hold(html) { marks.push(html); return '\u0001' + (marks.length - 1) + '\u0002'; }
    h = h.replace(REF, function (m, w, n) {
      var lw = w.toLowerCase();
      if (/^(section|§)/.test(lw) || n.indexOf('.') > 0) { if (SEC[n] && n !== self) return hold('<a class="xr" data-peek="s:' + n + '">' + m + '</a>'); return m; }
      if (CH[+n] && (!self || +n !== SEC[self].ch)) return hold('<a class="xr" data-peek="c:' + n + '">' + m + '</a>');
      return m;
    });
    function tsub(re, map, ci) {
      if (!re) return;
      h = h.replace(re, function (m, pre, term) {
        if (cnt >= max) return m;
        var k = ci ? term.toLowerCase() : term, sid = map[k];
        if (!sid || sid === self || seen[sid] || seen['t:' + k]) return m;
        if (self && SEC[self] && SEC[sid] && SEC[sid].ch === SEC[self].ch && Math.abs(SORDER.indexOf(sid) - SORDER.indexOf(self)) < 1) return m;
        seen[sid] = 1; seen['t:' + k] = 1; cnt++;
        return pre + hold('<a class="xl" data-peek="s:' + sid + '" data-term="' + esc(term) + '">' + term + '</a>');
      });
    }
    // protect existing held links
    tsub(TRE, TERMS, true); tsub(ARE, ACR, false);
    ctx.cnt = cnt;
    return h.replace(/\u0001(\d+)\u0002/g, function (m, i) { return marks[+i]; });
  }

  /* ---------------- chapter data loader ---------------- */
  var CJ = {};
  function loadCh(id) {
    if (CJ[id]) return CJ[id];
    var u = 'deep/c' + pad2(id) + '.json';
    function get(url, opt) { return fetch(url, opt).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
    CJ[id] = get(u)
      .catch(function () { return new Promise(function (ok) { setTimeout(ok, 700); }).then(function () { return get(u + '?r=' + Date.now(), { cache: 'reload' }); }); })
      .catch(function () { return get(u + '?r=' + Date.now() + 'b', { cache: 'no-store' }); })
      .catch(function (e) { delete CJ[id]; throw e; });
    return CJ[id];
  }

  /* ---------------- quick look (peek) ---------------- */
  var pstack = [];
  function peek(key, push) {
    var b = $('#peekb'), p = $('#peek');
    if (push !== false) pstack.push(key);
    $('#peekback').hidden = pstack.length < 2;
    var k = key.split(':'), h = '';
    if (k[0] === 's' && SEC[k[1]]) {
      var s = SEC[k[1]], c = CH[s.ch];
      $('#peekk').textContent = 'Quick look · ' + chShort(c) + ' · ' + s.id;
      var ctx = { self: s.id, max: 6 };
      h += '<div style="--vc:' + c.color + '"><p class="kick" style="color:' + c.color + '">' + esc(chLabel(c) + ' · ' + c.title) + '</p><h2>' + esc(s.id + '  ' + s.t) + '</h2>';
      if (key.split(':')[2]) h += '<p class="muted" style="font-size:.86rem">You tapped <b>' + esc(k[2]) + '</b>. This is where it is built.</p>';
      if (s.h) h += '<p class="muted">' + md(s.h, { link: false }) + '</p>';
      if (s.plain) h += '<p class="plain">' + md(s.plain, ctx) + '</p>';
      if (s.eq) h += '<div class="bigeq">' + tex(s.eq, true) + '</div>';
      if (s.hook) h += '<div class="hookb"><span class="kick">Memory hook</span><p>' + md(s.hook, { link: false }) + '</p></div>';
      if (s.an) h += '<p><b>Analogy.</b> ' + md(s.an, ctx) + '</p>';
      var tk = s.tk && s.tk.length ? s.tk : (s.take ? [s.take] : []);
      if (tk.length) h += '<p class="kick" style="margin-top:.8rem">Takeaways</p><ol class="tkl" style="margin-top:.4rem">' + tk.map(function (t) { return '<li>' + md(t, ctx) + '</li>'; }).join('') + '</ol>';
      if (s.pre.length) h += '<p class="kick" style="margin-top:.9rem;color:var(--muted)">Builds on</p><div class="chips" style="margin-top:.35rem">' + s.pre.map(chipS).join('') + '</div>';
      h += '<div class="row"><a class="btn pri sm" href="#t/' + s.id + '">Open this topic</a><button class="btn sm" data-pdf="' + s.ch + ':' + s.pg + '">PDF p. ' + s.pg + '</button></div></div>';
    } else if (k[0] === 'c' && CH[+k[1]]) {
      var c2 = CH[+k[1]], g = X.chg[c2.id] || {};
      $('#peekk').textContent = 'Quick look · ' + chLabel(c2);
      h += '<p class="kick" style="color:' + c2.color + '">' + esc(c2.vol || '') + '</p><h2>' + esc(chLabel(c2) + ' · ' + c2.title) + '</h2><p class="plain">' + md(g.big || c2.why || c2.sub, { max: 3 }) + '</p>';
      if (g.takeaways) h += '<p class="kick">Takeaways</p><ol class="tkl" style="margin-top:.4rem">' + g.takeaways.slice(0, 4).map(function (t) { return '<li>' + md(t, { link: false }) + '</li>'; }).join('') + '</ol>';
      h += '<p class="kick" style="margin-top:.9rem;color:var(--muted)">Topics</p><div class="chips" style="margin-top:.35rem">' + CHS[c2.id].slice(0, 14).map(chipS).join('') + '</div>';
      h += '<div class="row"><a class="btn pri sm" href="#c/' + c2.id + '">Open the chapter</a><button class="btn sm" data-pdf="' + c2.id + ':1">Chapter PDF</button></div>';
    } else h = '<p class="empty">Nothing to show.</p>';
    b.innerHTML = h; b.scrollTop = 0; p.hidden = false;
  }
  function closePeek() { $('#peek').hidden = true; pstack = []; }
  $('#peekx').addEventListener('click', closePeek);
  $('#peekback').addEventListener('click', function () { pstack.pop(); var k = pstack[pstack.length - 1]; if (k) peek(k, false); });
  function chipS(id) { var s = SEC[id]; if (!s) return ''; var c = CH[s.ch]; return '<button class="chip pre" style="--vc:' + c.color + '" data-peek="s:' + id + '" title="Quick look"><b>' + esc(id) + '</b>' + esc(s.t) + '</button>'; }

  /* ---------------- PDF side panel ---------------- */
  var PDF = { lib: null, ch: null, doc: null, page: 1, zoom: 1, boxes: [], tok: 0, obs: null };
  var pdfDocs = {};
  function pdfjs() {
    if (PDF.lib) return Promise.resolve(PDF.lib);
    var base = new URL('../../embedding-ai-corporate-fx/pdfjs/', location.href).href;
    return import(base + 'pdf.min.js').then(function (m) { m.GlobalWorkerOptions.workerSrc = base + 'pdf.worker.min.js'; PDF.lib = m; PDF.fonts = base + 'standard_fonts/'; return m; });
  }
  function pdfOpen(ch, page) {
    ch = +ch; page = Math.max(1, +page || 1);
    var c = CH[ch]; if (!c) return;
    var app = document.body, p = $('#pdfp');
    p.hidden = false; app.classList.add('pdf-on'); $('#pdfbtn').setAttribute('aria-expanded', 'true');
    $('#pdft').textContent = chLabel(c) + ' · ' + c.title;
    $('#pdfs').textContent = c.pages + ' pages · book p. ' + c.book_page + '–' + (c.book_page + c.pages - 1);
    $('#pdfopen').href = pdfFile(ch) + '#page=' + page;
    if (PDF.ch === ch && PDF.doc) { pdfGo(page); return; }
    var tok = ++PDF.tok; PDF.ch = ch; PDF.doc = null; PDF.page = page;
    $('#pdfpages').innerHTML = ''; $('#pdfst').textContent = 'Opening the chapter PDF…';
    pdfjs().then(function (lib) {
      if (!pdfDocs[ch]) pdfDocs[ch] = lib.getDocument({ url: pdfFile(ch), rangeChunkSize: 262144, disableAutoFetch: true, standardFontDataUrl: PDF.fonts, isEvalSupported: false, enableXfa: false, useWasm: false }).promise;
      return pdfDocs[ch];
    }).then(function (doc) {
      if (tok !== PDF.tok) return;
      PDF.doc = doc; return doc.getPage(1).then(function (pg) {
        var vp = pg.getViewport({ scale: 1 }); PDF.ratio = vp.height / vp.width;
        $('#pdfn').textContent = '/ ' + doc.numPages; $('#pdfpg').max = doc.numPages;
        var frag = document.createDocumentFragment(); PDF.boxes = [];
        for (var i = 1; i <= doc.numPages; i++) { var bx = document.createElement('div'); bx.className = 'pgbox'; bx.dataset.p = i; bx.innerHTML = '<span class="pn">' + i + '</span>'; PDF.boxes.push(bx); frag.appendChild(bx); }
        $('#pdfpages').appendChild(frag); $('#pdfst').textContent = '';
        pdfLayout(); pdfObserve(); pdfGo(PDF.page);
      });
    }).catch(function () {
      if (tok !== PDF.tok) return;
      $('#pdfst').innerHTML = 'The PDF could not be shown here. <a href="' + pdfFile(ch) + '#page=' + page + '" target="_blank" rel="noopener">Open it in a new tab</a>.';
    });
  }
  function pdfLayout() {
    var w = Math.min(($('#pdfscroll').clientWidth - 26) * PDF.zoom, 2400);
    PDF.boxes.forEach(function (b) { b.style.width = w + 'px'; b.style.height = (w * PDF.ratio) + 'px'; if (b._w !== w) { var cv = b.querySelector('canvas'); if (cv) cv.remove(); b._done = false; } });
    PDF.w = w;
  }
  function pdfObserve() {
    if (PDF.obs) PDF.obs.disconnect();
    PDF.obs = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) pdfRender(e.target); }); }, { root: $('#pdfscroll'), rootMargin: '600px 0px' });
    PDF.boxes.forEach(function (b) { PDF.obs.observe(b); });
  }
  function pdfRender(b) {
    if (b._done || !PDF.doc) return; b._done = true; var w = PDF.w; b._w = w;
    PDF.doc.getPage(+b.dataset.p).then(function (pg) {
      var dpr = Math.min(window.devicePixelRatio || 1, 2), vp1 = pg.getViewport({ scale: 1 }), sc = (w / vp1.width) * dpr, vp = pg.getViewport({ scale: sc });
      var cv = document.createElement('canvas'); cv.width = Math.floor(vp.width); cv.height = Math.floor(vp.height);
      b.insertBefore(cv, b.firstChild);
      return pg.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
    }).catch(function () { b._done = false; });
  }
  function pdfGo(p) {
    if (!PDF.doc) { PDF.page = p; return; }
    p = Math.max(1, Math.min(PDF.doc.numPages, p)); PDF.page = p; $('#pdfpg').value = p;
    PDF.boxes.forEach(function (b) { b.classList.toggle('cur', +b.dataset.p === p); });
    var b = PDF.boxes[p - 1]; if (b) $('#pdfscroll').scrollTop = b.offsetTop - 8;
    $('#pdfopen').href = pdfFile(PDF.ch) + '#page=' + p;
  }
  function pdfClose() { $('#pdfp').hidden = true; document.body.classList.remove('pdf-on'); $('#pdfbtn').setAttribute('aria-expanded', 'false'); }
  $('#pdfx').addEventListener('click', pdfClose);
  $('#pdfprev').addEventListener('click', function () { pdfGo(PDF.page - 1); });
  $('#pdfnext').addEventListener('click', function () { pdfGo(PDF.page + 1); });
  $('#pdfpg').addEventListener('change', function (e) { pdfGo(+e.target.value); });
  $('#pdfzi').addEventListener('click', function () { PDF.zoom = Math.min(PDF.zoom * 1.25, 3); pdfLayout(); pdfObserve(); pdfGo(PDF.page); });
  $('#pdfzo').addEventListener('click', function () { PDF.zoom = Math.max(PDF.zoom / 1.25, .5); pdfLayout(); pdfObserve(); pdfGo(PDF.page); });
  $('#pdfscroll').addEventListener('scroll', function () {
    if (!PDF.boxes.length) return; var st = $('#pdfscroll').scrollTop + 40, h = PDF.boxes[0].offsetHeight + 12, p = Math.min(PDF.boxes.length, Math.max(1, Math.floor(st / h) + 1));
    if (p !== PDF.page) { PDF.page = p; $('#pdfpg').value = p; PDF.boxes.forEach(function (b) { b.classList.toggle('cur', +b.dataset.p === p); }); }
  }, { passive: true });
  var rzT; window.addEventListener('resize', function () { clearTimeout(rzT); rzT = setTimeout(function () { if (PDF.doc && !$('#pdfp').hidden) { pdfLayout(); pdfObserve(); pdfGo(PDF.page); } }, 200); });
  $('#pdfbtn').addEventListener('click', function () {
    if (!$('#pdfp').hidden) { pdfClose(); return; }
    var ch = cur.ch != null ? cur.ch : 1, pg = cur.sid && SEC[cur.sid] ? SEC[cur.sid].pg : 1;
    pdfOpen(ch, pg);
  });

  /* ---------------- media ---------------- */
  var vobs = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { var v = e.target; if (e.isIntersecting) { if (v.preload === 'none') { v.preload = 'auto'; v.src = v.dataset.src; } var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } else v.pause(); });
  }, { rootMargin: '100px 0px', threshold: .25 }) : null;
  function figHTML(f, cap) {
    if (!f) return '';
    if (f.v) return '<figure class="figw"><video muted loop playsinline preload="none" data-src="' + MED + 'v/' + f.v + '.mp4"' + (f.i ? ' poster="' + MED + 'f/' + f.i + '.webp"' : '') + ' aria-label="' + esc(cap || 'Animation') + '"></video><figcaption><span>Animation · plays as you scroll</span><button type="button" data-vt>Pause</button></figcaption></figure>';
    if (f.i) return '<figure class="figw"><img loading="lazy" src="' + MED + 'f/' + f.i + '.webp" alt="' + esc(cap || 'Diagram') + '"></figure>';
    return '';
  }
  function wireMedia(root) {
    $$('video[data-src]', root).forEach(function (v) { if (vobs) vobs.observe(v); else { v.src = v.dataset.src; } });
    $$('[data-vt]', root).forEach(function (b) { b.addEventListener('click', function () { var v = b.closest('figure').querySelector('video'); if (v.paused) { v.play(); b.textContent = 'Pause'; } else { v.pause(); b.textContent = 'Play'; } }); });
  }

  /* ---------------- native slide renderer ---------------- */
  function blockHTML(b, ctx) {
    var t = b[0];
    if (t === 'eq') return '<div class="eqb">' + (b[3] ? '<span class="lab">' + esc(b[3]) + '</span>' : '') + '<div class="m">' + tex(b[1], true) + '</div></div>';
    if (t === 'eqs') return b[1].map(function (e) { return '<div class="eqb"><div class="m">' + tex(e, true) + '</div></div>'; }).join('');
    if (t === 'bul') return '<ul class="bl">' + b[1].map(function (x) { return '<li>' + md(x, ctx) + '</li>'; }).join('') + '</ul>';
    if (t === 'txt') return '<p>' + md(b[1], ctx) + '</p>';
    if (t === 'apps') return '<div class="apps"><div><b style="color:var(--ink)">Finance</b>' + md(b[1], ctx) + '</div><div><b style="color:#7a3fb0">Machine learning</b>' + md(b[2], ctx) + '</div></div>';
    if (t === 'box') return '<div class="boxm"><b>' + esc(b[1]) + '.</b> ' + md(b[2], ctx) + '</div>';
    if (t === 'table') {
      var rows = b[1] || []; if (!rows.length) return '';
      return '<div class="tbl"><table><thead><tr>' + rows[0].map(function (x) { return '<th>' + cell(x) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        rows.slice(1).map(function (r) { return '<tr>' + r.map(function (x) { return '<td>' + cell(x) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    }
    return '';
    function cell(x) { x = String(x == null ? '' : x); if (/^\$.*\$$/.test(x)) return tex(x.slice(1, -1)); if (/\\[a-zA-Z]+|[_^]\{/.test(x) && !/\s{2}/.test(x) && x.length < 120 && !/[a-z]{4,}\s[a-z]{4,}/.test(x)) return tex(x); return md(x, { link: false }); }
  }
  function slideHTML(r, ctx, anchor) {
    var k = r.kind, main = '', side = '', one = false, cap = r.title;
    var pg = r.pg ? '<button class="pgb" data-pdf="' + ctx.ch + ':' + r.pg + '" title="Open this page in the chapter PDF">p. ' + r.pg + '</button>' : '';
    var lc = { self: ctx.self, max: 5, seen: ctx.seen };
    if (k === 'concept') {
      (r.blocks || []).forEach(function (b) { if (b) main += blockHTML(b, lc); });
    } else if (k === 'steps') {
      if (r.problem) main += '<p class="prob">' + md(r.problem, lc) + '</p>';
      main += '<ol class="steps">' + (r.steps || []).map(function (s) { return '<li><div><div class="m">' + tex(s[0], true) + '</div>' + (s[1] ? '<div class="x">' + md(s[1], lc) + '</div>' : '') + '</div></li>'; }).join('') + '</ol>';
      if ((r.steps || []).length > 2) main += '<p><button class="btn sm" data-stepper>Walk through it one step at a time</button></p>';
    } else if (k === 'story') {
      main += '<div class="panels">' + (r.panels || []).map(function (p) { return '<div><b>' + esc(p[0]) + '</b>' + md(p[1], lc) + '</div>'; }).join('') + '</div>'; one = !r.fig;
    } else if (k === 'cards') {
      main += '<div class="cgrid">' + (r.cards || []).map(function (c) { return '<div><b>' + md(c.h, { link: false }) + '</b>' + (c.eq ? '<div class="m">' + tex(c.eq, true) + '</div>' : '') + '<span>' + md(c.t, lc) + '</span></div>'; }).join('') + '</div>'; one = true;
    } else if (k === 'chain') {
      main += '<div class="chainx">' + (r.links || []).map(function (l) { return '<div><b>' + esc(l[0]) + '</b><span>' + tex(l[1], false) + '</span><span class="muted">' + md(l[2], lc) + '</span></div>'; }).join('') + '</div>'; one = true;
    } else if (k === 'flash') {
      main += '<div class="flashx">' + (r.pairs || []).map(function (p) { return '<button class="rq"><span class="q">' + md(p[0], { link: false }) + '</span><span class="a">' + md(p[1], { link: false }) + '</span><span class="hint">Answer aloud, then tap</span></button>'; }).join('') + '</div>'; one = true;
    } else if (k === 'videos') {
      main += '<div class="vidl">' + (r.vids || []).map(function (v) { return '<a href="' + esc(v[2]) + '" target="_blank" rel="noopener"><b>' + esc(v[0]) + '</b> <small>· ' + esc(v[1]) + '</small><br><span class="muted">' + esc(v[3] || '') + '</span></a>'; }).join('') + '</div>'; one = true;
    } else if (k === 'divider') {
      main += (r.why ? '<p>' + md(r.why, lc) + '</p>' : '') + (r.items ? '<ul class="bl">' + r.items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : ''); one = true;
    } else if (k === 'raw') {
      main += (r.items || []).filter(function (x) { return x[0] === 't'; }).map(function (x) { return Array.isArray(x[4]) ? '<ul class="bl">' + x[4].map(function (y) { return '<li>' + md(y, lc) + '</li>'; }).join('') + '</ul>' : '<p>' + md(x[4], lc) + '</p>'; }).join(''); one = true;
    }
    var f = r.anim || r.fig;
    if (r.side || f) {
      side += figHTML(f, cap);
      if (r.side) side += '<span class="kick">Intuition</span>' + String(r.side).split(/\n+/).map(function (p) { return '<p>' + md(p, lc) + '</p>'; }).join('');
      one = false;
    }
    var bands = '';
    if (r.hook) bands += '<div class="band hk"><span class="kick">Memory hook</span><div>' + md(r.hook, { link: false }) + '</div></div>';
    if (r.take) bands += '<div class="band tk"><span class="kick">Key takeaway</span><div>' + md(r.take, lc) + '</div></div>';
    return '<article class="sl"' + (anchor ? ' id="' + anchor + '"' : '') + '><header class="sl__h"><div class="sl__k"><span class="kick">' + esc(r.kicker || (k === 'divider' ? 'Chapter ' + (r.num || '') : '')) + '</span>' + pg + '</div><h3>' + md(r.title, { link: false }) + '</h3>' + (r.stand ? '<p class="st">' + md(r.stand, { link: false }) + '</p>' : '') + '</header>' +
      '<div class="sl__b' + (side ? '' : ' one') + '"><div class="sl__m">' + main + '</div>' + (side ? '<div class="sl__s">' + side + '</div>' : '') + '</div>' + (bands ? '<div class="bands">' + bands + '</div>' : '') + '</article>';
  }
  function wireSlides(root) {
    wireMedia(root);
    $$('[data-stepper]', root).forEach(function (b) {
      b.addEventListener('click', function () {
        var ol = b.closest('.sl__m').querySelector('.steps'), lis = $$('li', ol);
        if (!ol.classList.contains('hide')) { ol.classList.add('hide'); lis.forEach(function (l, i) { l.classList.toggle('shown', i === 0); }); b.textContent = 'Next step (1 of ' + lis.length + ')'; return; }
        var n = $$('li.shown', ol).length;
        if (n < lis.length) { lis[n].classList.add('shown'); b.textContent = n + 1 < lis.length ? 'Next step (' + (n + 1) + ' of ' + lis.length + ')' : 'Show all steps again'; }
        else { ol.classList.remove('hide'); b.textContent = 'Walk through it one step at a time'; }
      });
    });
  }


  /* ================= new dashboard ================= */
  var SLB = 'https://sankhaghosh82.github.io/aol-mf-slides/';
  var BOOKC = ['#12305A', '#0F4C5C', '#8C6410'];
  function pad4(n) { n = '' + n; while (n.length < 4) n = '0' + n; return n; }
  function bkN(c) { var f = (c && c.book) || D.book; for (var i = 0; i < (D.books || []).length; i++) if (D.books[i].file === f) return i + 1; return 1; }
  function deckDL(c) {
    var k = D.decks && D.decks[c.vol]; if (!k) return '';
    var u = D.slides.replace(/\/?$/, '/') + 'Math_Foundations_' + k[0];
    return '<p class="tiny">' + esc(c.vol) + ' deck · Download: <a href="' + u.replace(/(Math_Foundations_)/, 'decks/$1') + '.pdf" target="_blank" rel="noopener">PDF</a> (' + k[2] + ' MB) · <a href="' + SLB + 'pptx/Math_Foundations_' + k[0] + '.pptx" download>PowerPoint</a> (' + k[1] + ' MB)</p>';
  }
  function gp(c, pg) { return (c.book_page || 1) + (+pg || 1) - 1; }
  function simg(b, p) { return SLB + 'b' + b + '/p' + pad4(p) + '.webp'; }
  function sthumb(b, p) { return SLB + 't/b' + b + '/p' + pad4(p) + '.webp'; }
  function secEnd(s) {
    var c = CH[s.ch], arr = CHS[s.ch], i = arr.indexOf(s), nx = arr[i + 1];
    var e = nx && nx.pg > s.pg ? nx.pg - 1 : (s.pg2 && s.pg2 >= s.pg ? s.pg2 : s.pg);
    if (!nx) e = Math.max(e, Math.min(c.pages, s.pg + 3));
    return Math.min(e, s.pg + 14, c.pages);
  }
  function secSlides(s) { var c = CH[s.ch], b = bkN(c), out = []; for (var p = s.pg; p <= secEnd(s); p++) out.push({ b: b, p: gp(c, p), ch: c.id, cp: p, l: s.id + ' · p. ' + p }); return out; }
  function chSlides(c) {
    var b = bkN(c), out = [], k = 0, arr = CHS[c.id];
    for (var p = 1; p <= c.pages; p++) { while (arr[k + 1] && arr[k + 1].pg <= p) k++; out.push({ b: b, p: gp(c, p), ch: c.id, cp: p, l: (arr[k] && arr[k].pg <= p ? arr[k].id + ' ' + arr[k].t : 'Opening') }); }
    return out;
  }
  function volIdx(c) { return c.vi; }
  function strip(s) { return String(s || '').replace(/\\\(|\\\)|\*\*/g, '').replace(/\\[a-zA-Z]+/g, '').replace(/[{}_^$]/g, ''); }
  function short(s, n) { s = strip(s); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s; }
  function bookVols(bi) { return D.vols.filter(function (v) { return v.chapters.some(function (id) { return CH[id] && bkN(CH[id]) === bi; }); }); }
  var LABCH = {};
  (window.MFL ? window.MFL.list : []).forEach(function (l) { var s = {}; l.ch.forEach(function (c) { s[c] = 1; }); (l.sec || []).forEach(function (id) { if (SEC[id]) s[SEC[id].ch] = 1; }); l.allch = Object.keys(s).map(Number); l.allch.forEach(function (c) { (LABCH[c] = LABCH[c] || []).push(l); }); });
  var FILMS = window.MF_FILMS || [], FBY = {};
  FILMS.forEach(function (f) { FBY[f.id] = f; });
  function filmsFor(ch) { return FILMS.filter(function (f) { return (f.ch || []).indexOf(+ch) >= 0; }); }

  // Explore: the film's geometric animations, scrubbable and stepped, beside their explanation
  function exploreHTML(sid) {
    var L = (window.MF_EX || {})[sid]; if (!L || !L.length || !window.drawAnim) return '';
    var h = '<p class="muted small">The moving picture from the chapter film. Press Play, drag the slider, or step through the points; each step lights up the line it explains.</p>';
    if (L.length > 1) h += '<div class="exs" role="tablist">' + L.map(function (a, i) { return '<button type="button" class="chip' + (i ? '' : ' on') + '" data-exs="' + i + '">' + esc(a.ti) + '</button>'; }).join('') + '</div>';
    return h + '<div class="exw" data-sid="' + esc(sid) + '"></div>';
  }
  function exEdHTML(pp) {
    var NM = { m: 'Matrix', v: 'Vector v', u: 'Vector u', y: 'Vector y', w: 'Vector w', b1: 'Basis vector 1', b2: 'Basis vector 2', xr: 'x range', yr: 'y range', r: 'Ratio r', n: 'Terms n', mu: 'Mean μ', sigma: 'Spread σ', s: 'Spread σ', p: 'Probability p', a: 'Point a', x0: 'Start x₀', lr: 'Step size', eta: 'Step size', phi: 'Persistence φ', rho: 'Correlation ρ', N: 'Samples N', k: 'Order k', z: 'Number z', drift: 'Drift', vol: 'Volatility', T: 'Horizon T' };
    function num(path, v) { return '<input type="number" step="0.1" value="' + v + '" data-exp="' + path + '" aria-label="' + path + '">'; }
    var out = [];
    Object.keys(pp || {}).forEach(function (k) {
      var v = pp[k];
      if (typeof v === 'number') out.push('<label class="exf"><span>' + esc(NM[k] || k) + '</span>' + num(k, v) + '</label>');
      else if (Array.isArray(v) && v.length && v.length <= 4 && v.every(function (x) { return typeof x === 'number'; })) out.push('<label class="exf"><span>' + esc(NM[k] || k) + '</span><span class="exvec">(' + v.map(function (x, i) { return num(k + '.' + i, x); }).join(', ') + ')</span></label>');
      else if (Array.isArray(v) && v.length && v.length <= 3 && v.every(function (r) { return Array.isArray(r) && r.length <= 3 && r.every(function (x) { return typeof x === 'number'; }); })) out.push('<div class="exf"><span>' + esc(NM[k] || k) + '</span><span class="exmat" style="grid-template-columns:repeat(' + v[0].length + ',auto)">' + v.map(function (r, i) { return r.map(function (x, j) { return num(k + '.' + i + '.' + j, x); }).join(''); }).join('') + '</span></div>');
    });
    if (Array.isArray(pp && pp.fs)) pp.fs.forEach(function (f, i) { if (typeof f === 'string') out.push('<label class="exf exfx"><span>' + esc((pp.names && pp.names[i]) || ('Curve ' + (i + 1))) + ' · y =</span><input type="text" spellcheck="false" value="' + esc(f) + '" data-exp="fs.' + i + '" data-str="1" aria-label="Formula for curve ' + (i + 1) + '"></label>'); });
    if (!out.length) return '';
    return '<details class="exed"><summary>Try your own numbers</summary><p class="muted small">Change a value or a formula (write it as you would on a calculator: x*x, sqrt(x), exp(-x), sin(x), log(x)) and the picture redraws at once. Drag the slider to replay the motion with your numbers.</p><div class="exfs">' + out.join('') + '<button type="button" class="btn sm" data-exa="reset">Reset</button></div><p class="exnote muted small" hidden>The picture now uses your numbers; the caption and the steps still describe the original example.</p></details>';
  }
  var EXR = null;
  function exMount(root, sid, i) {
    var a = (window.MF_EX[sid] || [])[i]; if (!a || !root) return;
    if (EXR) EXR.stop();
    var n = a.pts.length, say = a.say || [];
    root.innerHTML = '<div class="exhead"><h3>' + md(a.ti, { link: false }) + '</h3>' + (a.key ? '<div class="exkey"><span>' + esc(a.key.l || 'Key number') + '</span><b>' + (a.key.tex ? tex(a.key.v) : md(a.key.v, { link: false })) + '</b></div>' : '') + '</div>' +
      '<div class="exgrid"><div class="excv"><canvas width="1120" height="640"></canvas>' + (a.cap ? '<p class="cap">' + md(a.cap, { link: false }) + '</p>' : '') + '</div>' +
      '<ol class="expts">' + a.pts.map(function (t, k) { return '<li data-k="' + k + '"><button type="button" data-exk="' + k + '"><span class="exn">' + (k + 1) + '</span><span>' + md(t, { link: false }) + '</span></button>' + (say[k] ? '<p class="exsay">' + esc(say[k]) + '</p>' : '') + '</li>'; }).join('') + '</ol></div>' +
      '<div class="exctl"><button type="button" class="btn sm" data-exa="prev" aria-label="Previous step">◀ Step</button><button type="button" class="btn sm pri" data-exa="play">▶ Play</button><button type="button" class="btn sm" data-exa="next" aria-label="Next step">Step ▶</button>' +
      '<input type="range" min="0" max="1000" value="0" aria-label="Animation progress"><span class="muted small exp">0%</span>' + (a.fid ? '<a class="btn sm" href="#films/' + a.fid + '@' + a.t + '">Hear it narrated</a>' : '') + '</div>' +
      exEdHTML(a.p) +
      ((a.take || a.cue) ? '<div class="exband">' + (a.take ? '<div><b>Takeaway</b>' + md(a.take, { link: false }) + '</div>' : '') + (a.cue ? '<div><b>Memory cue</b>' + md(a.cue, { link: false }) + '</div>' : '') + '</div>' : '');
    var cv = root.querySelector('canvas'), rg = root.querySelector('input[type=range]'), pl = root.querySelector('[data-exa=play]'), pc = root.querySelector('.exp');
    var p = 0, run = false, last = 0, raf = 0, D = Math.max(8, a.ad || 18), P = JSON.parse(JSON.stringify(a.p || {}));
    function draw() {
      window.drawAnim(cv, a.k, p, P); rg.value = Math.round(p * 1000); pc.textContent = Math.round(p * 100) + '%';
      var k = n ? Math.min(n - 1, Math.floor(p * n * 0.999)) : -1;
      root.querySelectorAll('.expts li').forEach(function (li) { var j = +li.dataset.k; li.classList.toggle('on', j === k); li.classList.toggle('done', j < k); });
    }
    function tick(ts) { if (!run) return; if (last) p = Math.min(1, p + (ts - last) / 1000 / D); last = ts; draw(); if (p >= 1) { setRun(false); return; } raf = requestAnimationFrame(tick); }
    function setRun(v) { run = v; last = 0; pl.textContent = v ? '❚❚ Pause' : (p >= 1 ? '↻ Replay' : '▶ Play'); if (v) { if (p >= 1) p = 0; raf = requestAnimationFrame(tick); } else cancelAnimationFrame(raf); }
    function goStep(k) { setRun(false); k = Math.max(0, Math.min(n - 1, k)); p = n ? (k + 1) / n : 1; draw(); pl.textContent = p >= 1 ? '↻ Replay' : '▶ Play'; }
    pl.onclick = function () { setRun(!run); };
    rg.oninput = function () { setRun(false); p = rg.value / 1000; draw(); pl.textContent = p >= 1 ? '↻ Replay' : '▶ Play'; };
    root.querySelector('[data-exa=prev]').onclick = function () { var k = Math.ceil(p * n) - 2; if (k < 0) { setRun(false); p = 0; draw(); } else goStep(k); };
    root.querySelector('[data-exa=next]').onclick = function () { goStep(Math.floor(p * n + 1e-6)); };
    root.querySelectorAll('[data-exk]').forEach(function (b) { b.onclick = function () { goStep(+b.dataset.exk); }; });
    root.querySelectorAll('[data-exp]').forEach(function (inp) { inp.oninput = function () { var v = inp.dataset.str ? inp.value : parseFloat(inp.value); if (inp.dataset.str) { try { new Function('x', 'with(Math){return ' + v + '}')(1); inp.classList.remove('bad'); } catch (er) { inp.classList.add('bad'); return; } } else if (!isFinite(v)) return; var path = inp.dataset.exp.split('.'), o = P; for (var q = 0; q < path.length - 1; q++) o = o[path[q]]; o[path[path.length - 1]] = v; if (!run && p === 0) p = 1; var nt = root.querySelector('.exnote'); if (nt) nt.hidden = false; draw(); }; });
    var rs = root.querySelector('[data-exa=reset]'); if (rs) rs.onclick = function () { P = JSON.parse(JSON.stringify(a.p || {})); root.querySelectorAll('[data-exp]').forEach(function (inp) { var path = inp.dataset.exp.split('.'), o = a.p; path.forEach(function (k) { o = o[k]; }); inp.value = o; }); var nt = root.querySelector('.exnote'); if (nt) nt.hidden = true; draw(); };
    draw();
    if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting && p === 0 && !run) setRun(true); if (!es[0].isIntersecting && run) setRun(false); }, { threshold: 0.5 }); io.observe(cv); EXR = { stop: function () { run = false; cancelAnimationFrame(raf); io.disconnect(); } }; }
    else EXR = { stop: function () { run = false; cancelAnimationFrame(raf); } };
  }
  function wireExplore(V) {
    var w = V.querySelector('.exw'); if (!w) return; var sid = w.dataset.sid;
    exMount(w, sid, 0);
    V.querySelectorAll('[data-exs]').forEach(function (b) { b.onclick = function () { V.querySelectorAll('[data-exs]').forEach(function (x) { x.classList.toggle('on', x === b); }); exMount(w, sid, +b.dataset.exs); }; });
  }
  function filmFor(sid, supp) { for (var i = 0; i < FILMS.length; i++) { var f = FILMS[i]; if (f.series !== 'chapter' || (f.secs || []).indexOf(sid) < 0 || !f.supp !== !supp) continue; var b = f.beats || [], a = -1, e = f.dur; for (var j = 0; j < b.length; j++) { if (b[j].sec === sid && a < 0) a = j; else if (a >= 0 && b[j].sec !== sid) { e = b[j].t; break; } } return a >= 0 ? { f: f, t: b[a].t, t2: e, n: b.filter(function (x) { return x.sec === sid; }).length } : { f: f, t: 0, t2: f.dur, n: 0 }; } return null; }
  function secFilm(sid) { return secFilm1(sid, 0) + secFilm1(sid, 1); }
  function secFilm1(sid, supp) { var ff = filmFor(sid, supp); if (!ff || !ff.n) return ''; return '<div class="secfilm"><div class="sfh"><span class="eyebrow">' + (supp ? 'Foundations lecture: the build-up for this section' : 'Watch this section') + '</span><span class="muted small">' + mmss(ff.t2 - ff.t) + (ff.f.supp ? ' · from foundations lecture ' : ff.f.full ? ' · from lecture ' : ' · from the chapter film, part ') + ff.f.part + ' of ' + ff.f.parts + '</span></div><video controls playsinline preload="none" poster="' + esc(ff.f.sp && ff.f.sp[sid] ? ff.f.sp[sid] : ff.f.poster) + '" src="' + esc(ff.f.video) + '#t=' + Math.round(ff.t) + ',' + Math.round(ff.t2) + '"></video><div class="row"><a class="btn sm" href="#films/' + ff.f.id + '@' + ff.t + '">Open in the film player with transcript</a></div></div>'; }
  function fmeta(f) { return f.series === 'chapter' ? 'Chapter ' + f.n + ' · ' + (f.supp ? 'Foundations lecture ' : f.full ? 'Lecture ' : 'Part ') + f.part + ' of ' + f.parts : 'Short film ' + f.n; }
  function mmss(t) { t = Math.round(t || 0); var m = Math.floor(t / 60), s = t % 60; return m + ':' + (s < 10 ? '0' : '') + s; }

  /* ----- slide viewer ----- */
  var SV = { list: [], i: 0 };
  function svOpen(list, i, title, kick) {
    SV.list = list; SV.i = Math.max(0, Math.min(list.length - 1, i || 0));
    $('#svt').textContent = title || 'Slides'; $('#svk').textContent = kick || '';
    $('#svs').innerHTML = list.map(function (x, k) { return '<button type="button" data-k="' + k + '" aria-label="Slide ' + (k + 1) + '"><img loading="lazy" src="' + sthumb(x.b, x.p) + '" alt=""><small>' + (k + 1) + '</small></button>'; }).join('');
    $('#sv').hidden = false; svShow();
  }
  function svShow() {
    var x = SV.list[SV.i]; if (!x) return;
    var im = $('#svi'); im.src = simg(x.b, x.p); im.alt = 'Slide ' + (SV.i + 1) + ': ' + x.l;
    $('#svc').textContent = 'Slide ' + (SV.i + 1) + ' of ' + SV.list.length + ' · ' + x.l + ' · book page ' + x.p;
    $('#svp').disabled = SV.i === 0; $('#svn').disabled = SV.i === SV.list.length - 1;
    $$('#svs button').forEach(function (b) { b.classList.toggle('on', +b.dataset.k === SV.i); });
    var on = $('#svs button.on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' });
    var n = SV.list[SV.i + 1]; if (n) { var pre = new Image(); pre.src = simg(n.b, n.p); }
  }
  function svClose() { $('#sv').hidden = true; }
  $('#svx').addEventListener('click', svClose);
  $('#svp').addEventListener('click', function () { if (SV.i > 0) { SV.i--; svShow(); } });
  $('#svn').addEventListener('click', function () { if (SV.i < SV.list.length - 1) { SV.i++; svShow(); } });
  $('#svs').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { SV.i = +b.dataset.k; svShow(); } });
  $('#sv').addEventListener('click', function (e) { if (e.target.id === 'sv') svClose(); });
  $('#svpdf').addEventListener('click', function () { var x = SV.list[SV.i]; if (x) { svClose(); pdfOpen(x.ch, x.cp); } });
  var tsx = null;
  $('#svi').addEventListener('touchstart', function (e) { tsx = e.touches[0].clientX; }, { passive: true });
  $('#svi').addEventListener('touchend', function (e) { if (tsx == null) return; var dx = e.changedTouches[0].clientX - tsx; tsx = null; if (Math.abs(dx) > 40) { if (dx < 0) $('#svn').click(); else $('#svp').click(); } });
  var SVREG = {};
  function svBtn(key, list, title, kick, label, cls) { SVREG[key] = { list: list, title: title, kick: kick }; return '<button class="' + (cls || 'chip') + '" type="button" data-sv="' + key + '">' + label + '</button>'; }
  function thumbsHTML(key, list, title, kick, max) {
    SVREG[key] = { list: list, title: title, kick: kick };
    var l = list.slice(0, max || 40);
    return '<div class="thumbs">' + l.map(function (x, k) { return '<button type="button" data-sv="' + key + '" data-k="' + k + '"><img loading="lazy" src="' + sthumb(x.b, x.p) + '" alt="Slide ' + (k + 1) + '"><small>' + esc(short(x.l, 34)) + '</small></button>'; }).join('') + '</div>';
  }

  /* ----- icons for memory cues ----- */
  function cueIcon(c) {
    var t = (c.title + ' ' + (c.v ? c.v.title : '')).toLowerCase(), p;
    var st = 'fill="none" stroke="#12305A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"', gd = 'fill="none" stroke="#D4A129" stroke-width="3" stroke-linecap="round"';
    if (/complex|fourier/.test(t)) p = '<circle cx="40" cy="40" r="26" ' + st + '/><path d="M40 40 L58 22" ' + gd + '/><circle cx="58" cy="22" r="4" fill="#D4A129"/>';
    else if (/linear|pca|matri|factor|multivariate/.test(t)) p = '<path d="M14 66 L66 66 M14 66 L14 14" ' + st + '/><path d="M14 66 L52 40 M14 66 L30 24" ' + gd + '/>';
    else if (/probab|statist|inference|bayes|test|regress|glm|data/.test(t)) p = '<path d="M8 66 C24 66 28 14 40 14 C52 14 56 66 72 66" ' + st + '/><path d="M40 14 L40 66" ' + gd + ' stroke-dasharray="4 4"/>';
    else if (/stochastic|markov|brown|process|monte|mcmc|time series/.test(t)) p = '<path d="M8 50 L16 42 L22 48 L30 30 L36 38 L44 22 L50 34 L58 26 L64 40 L72 18" ' + st + '/><path d="M8 50 L72 30" ' + gd + ' stroke-dasharray="4 4"/>';
    else if (/optim|machine|learning|neural|deep|reinforce|control/.test(t)) p = '<path d="M10 20 C20 70 60 70 70 20" ' + st + '/><circle cx="22" cy="40" r="4" fill="#D4A129"/><circle cx="32" cy="54" r="4" fill="#D4A129"/><circle cx="40" cy="58" r="4" fill="#D4A129"/>';
    else if (/rate|fixed|bond|curve|mortgage|inflation|alm|deposit/.test(t)) p = '<path d="M10 64 C22 36 40 26 70 20" ' + st + '/><path d="M10 64 L70 64" ' + gd + '/>';
    else if (/credit|capital|risk|stress|xva|counterparty|insurance|actuar/.test(t)) p = '<path d="M40 10 L66 20 L66 42 C66 58 52 68 40 72 C28 68 14 58 14 42 L14 20 Z" ' + st + '/><path d="M28 40 L37 49 L54 32" ' + gd + '/>';
    else if (/vol|equit|fx|exchange|payoff|digital|barrier|swap|commod|power|gas|oil|metal/.test(t)) p = '<path d="M10 60 L40 60 L66 22" ' + st + '/><path d="M40 60 L40 66" ' + gd + '/>';
    else p = '<path d="M58 14 L20 14 L42 40 L20 66 L58 66" ' + st + '/>';
    return '<svg viewBox="0 0 80 80" aria-hidden="true">' + p + '</svg>';
  }

  /* ----- review queue ----- */
  function rqList() { return store.get('rq', []); }
  function rqAdd(sid) { var q = rqList().slice(); if (q.indexOf(sid) < 0) { q.push(sid); store.set('rq', q); store.touch(); } }
  function rqHas(sid) { return rqList().indexOf(sid) >= 0; }

  /* ----- header and tabs ----- */
  var NT = X.secs.length, NCH = D.chapters.length;
  var totSlides = D.books.reduce(function (a, b) { return a + (b.pages || 0); }, 0);
  var nKeys = D.chapters.reduce(function (a, c) { return a + c.keys.length; }, 0), nFlash = D.chapters.reduce(function (a, c) { return a + c.flash.length; }, 0);
  $('#kpis').innerHTML = [
    [D.books.length, 'Books: Mathematics, Model Deep Dives, Asset Classes and Applications', '#library'],
    [NCH, 'Chapters across ' + D.vols.length + ' volumes', '#learn'],
    [NT.toLocaleString(), 'Topics, each with picture, idea, maths, numbers, cue and check', '#learn'],
    [totSlides.toLocaleString(), 'Slides you can flip through in place', '#slides'],
    [FILMS.length, 'Films that animate the geometry', '#films'],
    [(window.MFL ? window.MFL.list.length : 0), 'Live labs with sliders', '#labs'],
    [nKeys.toLocaleString(), 'Key results with explanations', '#formulas'],
    [nFlash.toLocaleString(), 'Flash cards for spaced review', '#remember']
  ].map(function (k) { return '<a class="kpi" href="' + k[2] + '"><b>' + k[0] + '</b><span>' + esc(k[1]) + '</span></a>'; }).join('');
  function setTab(t) { $$('#tabs a').forEach(function (a) { if (a.dataset.t === t) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); $('#top').classList.toggle('mini', t !== 'start'); var on = $('#tabs a[aria-current]'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  var cur = { view: 'start', ch: null, sid: null };
  var V = $('#view');
  function setView(html, keepScroll) { V.innerHTML = '<div class="panel">' + html + '</div>'; if (!keepScroll) window.scrollTo(0, 0); if (window.MFAudio) window.MFAudio.sync(); }
  function chipT(id, pre) { var s = SEC[id]; if (!s) return ''; return '<a class="chip' + (pre ? ' pre' : '') + '" href="#t/' + id + '" data-peekable="s:' + id + '"><b>' + esc(id) + '</b>' + esc(short(s.t, 44)) + '</a>'; }
  function chipC(id) { var c = CH[id]; if (!c) return ''; return '<a class="chip" href="#c/' + id + '"><b>' + (id === 0 ? 'Front' : 'Ch ' + id) + '</b>' + esc(short(c.title, 40)) + '</a>'; }
  function peekChip(id) { var s = SEC[id]; if (!s) return ''; return '<button class="chip pre" type="button" data-peek="s:' + id + '" title="Quick look without leaving this page"><b>' + esc(id) + '</b>' + esc(short(s.t, 40)) + '</button>'; }

  /* ----- Start ----- */
  var STARTERS = ['1.4', '3.2', '4.11', '5.2', '5.16', '8.1', '15.2', '15.4', '17.3', '24.9', '25.9', '29.3'];
  function galPick(nmax) {
    var EX = window.MF_EX || {}, byCh = {}, chs = [], seenK = {}, out = [];
    SORDER.forEach(function (sid) { (EX[sid] || []).forEach(function (a, i) { var c = SEC[sid] ? SEC[sid].ch : 0; if (!byCh[c]) { byCh[c] = []; chs.push(c); } byCh[c].push({ sid: sid, i: i, a: a }); }); });
    for (var round = 0; out.length < nmax && round < 6; round++) chs.forEach(function (c) {
      if (out.length >= nmax) return;
      var L = byCh[c], pick = null;
      for (var q = 0; q < L.length && !pick; q++) if (!L[q].used && L[q].a.k !== 'curve' && !seenK[L[q].a.k]) pick = L[q];
      for (q = 0; q < L.length && !pick && round > 0; q++) if (!L[q].used) pick = L[q];
      if (pick) { pick.used = 1; seenK[pick.a.k] = 1; out.push(pick); }
    });
    return out;
  }
  function galHTML(nmax) {
    if (!window.drawAnim) return '';
    var L = galPick(nmax); if (!L.length) return '';
    var tot = 0; Object.keys(window.MF_EX || {}).forEach(function (k) { tot += window.MF_EX[k].length; });
    return '<div class="sech" style="margin-top:22px"><div><span class="eyebrow">See it move · ' + plural(tot, 'interactive picture') + '</span><h2>Explore the pictures</h2></div><p class="muted small" style="max-width:52ch;margin:0">Each tile is a live animation from a chapter film. Open one to play it, scrub it step by step and try your own numbers.</p></div>' +
      '<div class="gal">' + L.map(function (x, j) { var s = SEC[x.sid]; return '<a class="galt" href="#t/' + x.sid + '" data-g="' + j + '"><canvas width="1120" height="640" data-gsid="' + esc(x.sid) + '" data-gi="' + x.i + '"></canvas><span class="tag">' + esc(x.sid + ' · ' + (s ? short(CH[s.ch].title, 24) : '')) + '</span><b>' + md(x.a.ti, { link: false }) + '</b></a>'; }).join('') + '</div>';
  }
  var GALR = 0;
  function wireGallery() {
    cancelAnimationFrame(GALR);
    var cvs = Array.prototype.slice.call(document.querySelectorAll('.galt canvas')); if (!cvs.length) return;
    var t0 = performance.now(), vis = {};
    if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { vis[e.target.dataset.gsid + e.target.dataset.gi] = e.isIntersecting; }); }); cvs.forEach(function (c) { io.observe(c); }); }
    var lastD = 0;
    function loop(ts) {
      if (!document.body.contains(cvs[0])) return;
      if (ts - lastD > 66) { lastD = ts;
        cvs.forEach(function (c, j) { var key = c.dataset.gsid + c.dataset.gi; if (vis[key] === false) return; var a = window.MF_EX[c.dataset.gsid][+c.dataset.gi]; var D = Math.max(8, a.ad || 18), ph = ((ts - t0) / 1000 + j * 2.3) % (D + 3); window.drawAnim(c, a.k, Math.min(1, ph / D), a.p); });
      }
      GALR = requestAnimationFrame(loop);
    }
    GALR = requestAnimationFrame(loop);
  }
  function viewStart() {
    setTab('start'); cur = { view: 'start' };
    var last = store.get('last'), h = '';
    h += '<section class="stack">';
    h += '<div class="how">' +
      '<div><b>Pick a topic</b>Use the map below, a learning path, or search with <kbd>/</kbd>. Every topic page follows the same order, so you always know where the picture, the maths and the self-check are.</div>' +
      '<div><b>Read the picture first</b>Each topic opens with its film clip, the slide and a moving picture you can play, scrub and change. The plain idea and the maths follow, one step per click.</div>' +
      '<div><b>Try it and check yourself</b>Move the sliders in the live lab, then answer the check question. Tap any dotted term to see the idea it depends on without leaving the page.</div>' +
      '<div><b>Revise</b>Add memory cues to your review queue, run the flash cards, and test yourself on the formula sheet with the equations hidden.</div></div>';
    if (last && SEC[last]) h += '<div class="card"><span class="eyebrow">Continue</span><div class="row">' + chipT(last) + '<a class="btn pri sm" href="#t/' + last + '">Resume</a></div></div>';
    h += galHTML(12);
    h += '<div class="sech"><div><span class="eyebrow">The whole repository</span><h2>Three books, one map</h2></div><p class="muted small" style="max-width:52ch;margin:0">Each band is a book; each tile is a volume. Tap a tile to see its chapters, or a chapter to start learning.</p></div>';
    h += '<div class="tower">' + D.books.map(function (b, i) {
      var vs = bookVols(i + 1);
      return '<div class="layer"><a class="layer__h" style="background:' + BOOKC[i] + ';text-decoration:none" href="#learn/b' + (i + 1) + '"><b>' + esc(b.key + ': ' + b.title) + '</b><span>' + vs.length + ' volumes · ' + vs.reduce(function (a, v) { return a + v.chapters.length; }, 0) + ' chapters · ' + (b.pages || 0).toLocaleString() + ' slides</span></a><div class="layer__b">' +
        vs.map(function (v) { return '<a class="blk" href="#learn/v' + v.i + '">' + esc(v.title) + '<small>' + esc(v.key) + ' · ' + v.chapters.length + ' ch</small></a>'; }).join('') + '</div></div>';
    }).join('') + '</div>';
    h += '<div class="sech" style="margin-top:22px"><div><span class="eyebrow">Twelve ideas worth starting with</span><h2>Start with these</h2></div></div><div class="tcards">' + STARTERS.filter(function (id) { return SEC[id]; }).map(function (id) { var s = SEC[id]; return '<a class="tcard" href="#t/' + id + '"><span class="tag">' + esc(id + ' · ' + short(CH[s.ch].title, 26)) + '</span><b>' + esc(s.t) + '</b><span>' + esc(short(s.plain || s.h, 130)) + '</span></a>'; }).join('') + '</div>';
    if (FILMS.length) h += '<div class="sech" style="margin-top:22px"><div><span class="eyebrow">Watch</span><h2>Films that show the geometry</h2></div><a class="btn sm" href="#films">All films</a></div><div class="fgrid">' + FILMS.slice(0, 3).map(filmCard).join('') + '</div>';
    h += '</section>';
    setView(h); wireGallery();
  }

  /* ----- Learn: nav ----- */
  function navHTML(chId, sid) {
    var h = '<input type="search" id="navq" placeholder="Filter chapters and topics" aria-label="Filter chapters and topics">';
    D.books.forEach(function (b, bi) {
      h += '<div class="bk">' + esc(b.key + ' · ' + b.title) + '</div>';
      bookVols(bi + 1).forEach(function (v) {
        var open = chId != null && v.chapters.indexOf(chId) >= 0;
        h += '<details' + (open ? ' open' : '') + '><summary><span>' + esc(v.key.replace('Volume', 'Vol') + ' · ' + v.title) + '</span><i>' + v.chapters.length + '</i></summary>';
        v.chapters.forEach(function (id) {
          var c = CH[id]; if (!c) return;
          h += '<a class="c' + (id === chId && !sid ? ' on' : '') + '" href="#c/' + id + '" data-f="' + esc((id + ' ' + c.title).toLowerCase()) + '">' + (id === 0 ? '' : id + ' · ') + esc(c.title) + '</a>';
          if (id === chId) h += '<div class="ts">' + CHS[id].map(function (s) { return '<a href="#t/' + s.id + '"' + (s.id === sid ? ' class="on"' : '') + '>' + esc(s.id + ' ' + short(s.t, 46)) + '</a>'; }).join('') + '</div>';
        });
        h += '</details>';
      });
    });
    return '<nav class="lnav" id="lnav" aria-label="Chapters and topics">' + h + '</nav>';
  }
  function wireNav() {
    var q = $('#navq'); if (!q) return;
    q.addEventListener('input', function () {
      var v = q.value.trim().toLowerCase();
      if (v.length < 2) { $$('#lnav a.c').forEach(function (a) { a.style.display = ''; }); return; }
      $$('#lnav details').forEach(function (d) { var any = false; $$('a.c', d).forEach(function (a) { var ok = a.dataset.f.indexOf(v) >= 0 || CHS[+a.getAttribute('href').slice(3)].some(function (s) { return s.t.toLowerCase().indexOf(v) >= 0; }); a.style.display = ok ? '' : 'none'; if (ok) any = true; }); d.open = any; });
    });
    var on = $('#lnav .ts a.on') || $('#lnav a.c.on'); if (on) { var n = $('#lnav'); n.scrollTop = on.offsetTop - 120; }
  }
  function learnShell(chId, sid, body) {
    return '<button class="btn sm navtog" type="button" id="navtog" aria-controls="lnav">Chapters and topics ▾</button><div class="learn">' + navHTML(chId, sid) + '<div class="lmain">' + body + '</div></div>';
  }
  function afterLearn() { wireNav(); var t = $('#navtog'); if (t) t.addEventListener('click', function () { $('#lnav').classList.toggle('open'); }); }

  function viewLearn(sub) {
    setTab('learn'); cur = { view: 'learn' };
    var m, h = '';
    if (sub && (m = sub.match(/^v(\d+)/)) && D.vols[+m[1]]) {
      var v = D.vols[+m[1]], b0 = CH[v.chapters[0]];
      cur.ch = v.chapters[0];
      h += '<div class="phead"><span class="eyebrow">' + esc(D.books[bkN(b0) - 1].key + ' · ' + v.key) + '</span><h1>' + esc(v.title) + '</h1><p class="sub">' + v.chapters.length + ' chapters · ' + v.chapters.reduce(function (a, id) { return a + CHS[id].length; }, 0) + ' topics</p></div>';
      h += '<div class="tcards">' + v.chapters.map(function (id) { var c = CH[id], g = X.chg[id] || {}; return '<a class="tcard" href="#c/' + id + '"><span class="tag">' + (id === 0 ? 'Front' : 'Chapter ' + id) + ' · ' + CHS[id].length + ' topics</span><b>' + esc(c.title) + '</b><span>' + esc(short(g.big || c.why || c.sub, 170)) + '</span></a>'; }).join('') + '</div>';
      setView(learnShell(v.chapters[0], null, h)); afterLearn(); return;
    }
    var bi = sub && (m = sub.match(/^b(\d)/)) ? +m[1] : 0;
    h += '<div class="phead"><span class="eyebrow">Learn</span><h1>' + (bi ? esc(D.books[bi - 1].key + ': ' + D.books[bi - 1].title) : 'Every chapter, every topic') + '</h1><p class="sub">Choose a volume, then a chapter. Each chapter page gives the big picture, the topics in order, the key results with explanations, memory cues and flash cards.</p></div>';
    D.books.forEach(function (b, i) {
      if (bi && bi !== i + 1) return;
      h += '<h2 style="margin-top:14px;color:' + BOOKC[i] + '">' + esc(b.key + ' · ' + b.title) + '</h2>';
      bookVols(i + 1).forEach(function (v) {
        h += '<div class="card" style="margin-bottom:12px"><div class="sech" style="margin:0 0 8px"><h3 style="margin:0">' + esc(v.key + ' · ' + v.title) + '</h3><a class="btn sm" href="#learn/v' + v.i + '">Open volume</a></div><div class="chips">' + v.chapters.map(chipC).join('') + '</div></div>';
      });
    });
    setView(learnShell(null, null, h)); afterLearn();
  }

  /* ----- chapter page ----- */
  function viewChapter(id, part) {
    var c = CH[id]; if (!c) { viewLearn(); return; }
    setTab('learn'); cur = { view: 'chapter', ch: id };
    var g = X.chg[id] || {}, b = bkN(c), h = '', secs = CHS[id];
    var vi = ORDER.indexOf(id), prev = CH[ORDER[vi - 1]], next = CH[ORDER[vi + 1]];
    h += '<div class="phead"><span class="eyebrow">' + esc(D.books[b - 1].key + ' · ' + (c.v ? c.v.key + ' · ' + c.v.title : '')) + '</span><h1>' + esc(chLabel(c) + ' · ' + c.title) + '</h1><p class="sub">' + esc(c.sub || '') + '</p></div>';
    h += '<div class="res">' + '<button class="chip" type="button" data-pdf="' + id + ':1"><b>PDF</b>Chapter PDF · ' + c.pages + ' pages</button>' +
      svBtn('ch' + id, chSlides(c), chLabel(c) + ' · ' + c.title, 'Slides ' + c.book_page + '–' + (c.book_page + c.pages - 1) + ' of ' + D.books[b - 1].key, '<b>Slides</b>' + c.pages + ' slides') +
      (window.MFAudio && window.MFAudio.has(id) ? window.MFAudio.chip(id) : '') +
      filmsFor(id).map(function (f) { return '<a class="chip" href="#films/' + f.id + '"><b>Film</b>' + esc(short(f.title, 36)) + '</a>'; }).join('') +
      '<a class="chip" href="#deep/' + id + '"><b>Deep dive</b>Read the whole chapter</a></div>';
    h += '<div class="jump"><a href="#cx-big">Big picture</a><a href="#cx-topics">Topics</a><a href="#cx-keys">Key results</a><a href="#cx-hooks">Memory cues</a><a href="#cx-cards">Flash cards</a>' + (LABCH[id] ? '<a href="#cx-labs">Labs</a>' : '') + (c.videos.length ? '<a href="#cx-vid">Videos</a>' : '') + '</div>';
    h += '<section class="sec" id="cx-big"><h2><span class="n">1</span>The big picture</h2><div class="bigp"><div>' + (g.big ? '<p style="font-size:1.06rem">' + md(g.big, { max: 4 }) + '</p>' : '<p>' + md(c.why) + '</p>') +
      (g.analogy ? '<div class="analogy"><b>Everyday analogy</b>' + md(g.analogy, { link: false }) + '</div>' : '') + '</div><div>' +
      '<button class="slidepic" type="button" data-sv="ch' + id + '" data-k="0"><img loading="lazy" src="' + simg(b, gp(c, 1)) + '" alt="Opening slide of ' + esc(c.title) + '"></button><p class="cap">Opening slide · tap to flip through all ' + c.pages + '</p></div></div>' +
      (g.story ? '<details style="margin-top:10px"><summary class="btn sm">How the chapter unfolds</summary><p style="margin-top:8px">' + md(g.story, { max: 6 }) + '</p></details>' : '') +
      (g.connects ? '<div class="picture"><b>How it connects</b>' + md(g.connects, { max: 8 }) + '</div>' : '') + '</section>';
    if (window.MFAudio && window.MFAudio.has(id)) h += window.MFAudio.card(id);
    h += '<section class="sec" id="cx-topics"><h2><span class="n">2</span>Topics in this chapter</h2><p class="muted small">' + secs.length + ' topics, in reading order. Each opens a page with the picture, plain idea, maths step by step, worked numbers, memory cue, lab and a check.</p><div class="tcards">' +
      secs.map(function (s) { var ff = filmFor(s.id), th = ff && ff.n && ff.f.sp && ff.f.sp[s.id] ? ff.f.sp[s.id] : (s.pg ? simg(bkN(CH[s.ch]), gp(CH[s.ch], s.pg)) : ''), ex = (window.MF_EX || {})[s.id];
        var bd = (ff && ff.n ? '<span class="tb">▶ ' + mmss(ff.t2 - ff.t) + ' film</span>' : '') + (ex ? '<span class="tb ex">Explore' + (ex.length > 1 ? ' ×' + ex.length : '') + '</span>' : '');
        return '<a class="tcard tcimg" href="#t/' + s.id + '">' + (th ? '<span class="tth"><img loading="lazy" src="' + esc(th) + '" alt="">' + (bd ? '<span class="tbs">' + bd + '</span>' : '') + '</span>' : '') + '<span class="tag">' + esc(s.id) + (rqHas(s.id) ? ' · in review' : '') + '</span><b>' + esc(s.t) + '</b><span>' + esc(short(s.h || s.plain, 120)) + '</span></a>'; }).join('') + '</div></section>';
    h += '<section class="sec" id="cx-keys"><h2><span class="n">3</span>Key results to remember</h2><p class="muted small">Tap a card to hide the formula and test yourself.</p><div class="kr">' + c.keys.map(function (k, i) { return '<div class="krc" data-n="' + (i + 1) + '" style="cursor:pointer"><p style="font-weight:700;color:var(--navy)">' + md(k.h, { link: false }) + '</p>' + (k.eq ? '<div class="e" style="overflow-x:auto;padding:.3rem 0">' + tex(k.eq, true) + '</div>' : '') + '<p class="small">' + md(k.t, { max: 2 }) + '</p></div>'; }).join('') + '</div></section>';
    h += '<section class="sec" id="cx-hooks"><h2><span class="n">4</span>Memory cues</h2>' + (g.mnemonic ? '<div class="cuebox" style="margin-bottom:12px"><div class="ic">' + cueIcon(c) + '</div><div><span class="k">The chapter in one line</span><div class="h">' + md(String(g.mnemonic).split(/(?<=[.”"])\s/)[0], { link: false }) + '</div><p class="w">' + md(String(g.mnemonic).split(/(?<=[.”"])\s/).slice(1).join(' '), { link: false }) + '</p></div></div>' : '') +
      '<div class="cues">' + c.hooks.map(function (k) { var s = hookSec(id, k); return '<div class="cuec"><span class="kick">Cue</span><div class="h">' + md(k.h, { link: false }) + '</div><p>' + md(k.t, { link: false }) + '</p>' + (s ? '<details><summary>Why it works</summary><p>' + md(s.plain || s.h, { max: 2 }) + '</p><p><a href="#t/' + s.id + '">Open ' + esc(s.id) + ' ' + esc(short(s.t, 40)) + '</a></p></details>' : '') + '</div>'; }).join('') + '</div></section>';
    h += '<section class="sec" id="cx-cards"><h2><span class="n">5</span>Flash cards</h2><p class="muted small">' + c.flash.length + ' cards. Say the answer aloud, then tap to check.</p><div class="flashx">' + c.flash.slice(0, 12).map(function (f) { var a = typeof f[1] === 'string' ? f[1] : (f[1].t || ''); return '<button class="rq"><span class="q">' + md(f[0], { link: false }) + '</span><span class="a">' + md(a, { link: false }) + '</span><span class="hint">Answer aloud, then tap</span></button>'; }).join('') + '</div><div class="row"><a class="btn pri sm" href="#remember/cards/' + id + '">Drill all ' + c.flash.length + ' cards with spaced review</a></div></section>';
    var n = 6;
    if (LABCH[id]) h += '<section class="sec" id="cx-labs"><h2><span class="n">' + (n++) + '</span>Try it live</h2><div class="chips">' + LABCH[id].map(function (l) { return '<a class="chip" href="#labs/' + l.id + '"><b>Lab</b>' + esc(l.t) + '</a>'; }).join('') + '</div><div id="chlab" style="margin-top:12px"></div></section>';
    if (c.videos.length) h += '<section class="sec" id="cx-vid"><h2><span class="n">' + (n++) + '</span>Videos that show the intuition</h2><div class="vidl">' + c.videos.map(function (v) { return '<a href="' + esc(v[2]) + '" target="_blank" rel="noopener"><b>' + esc(v[0]) + '</b> <small>· ' + esc(v[1]) + '</small><br><span class="muted">' + esc(v[3] || '') + '</span></a>'; }).join('') + '</div></section>';
    h += '<div class="pn">' + (prev ? '<a href="#c/' + prev.id + '"><small>← Previous chapter</small>' + esc(prev.title) + '</a>' : '<span></span>') + (next ? '<a class="nx" href="#c/' + next.id + '"><small>Next chapter →</small>' + esc(next.title) + '</a>' : '') + '</div>';
    setView(learnShell(id, null, h)); afterLearn();
    if (LABCH[id] && window.MFL) window.MFL.mount($('#chlab'), LABCH[id][0].id);
    if (part) { var el = document.getElementById('cx-' + part); if (el) el.scrollIntoView(); }
  }
  function hookSec(ch, k) {
    var w = (k.h + ' ' + k.t).toLowerCase().split(/[^a-z0-9]+/).filter(function (x) { return x.length > 4; }), best = null, bs = 0;
    CHS[ch].forEach(function (s) { var t = (s.t + ' ' + (s.hook || '') + ' ' + (s.h || '')).toLowerCase(), sc = 0; w.forEach(function (x) { if (t.indexOf(x) >= 0) sc++; }); if (sc > bs) { bs = sc; best = s; } });
    return bs ? best : null;
  }

  /* ----- topic page ----- */
  function hash(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  function shuf(a, seed) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { seed = (seed * 1103515245 + 12345) >>> 0; var j = seed % (i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var STP = {};
  function stepperHTML(key, items) {
    STP[key] = { items: items, t: 0, i: 0, all: false };
    return '<div class="stp" id="stp-' + key + '"></div>';
  }
  function stepperDraw(key) {
    var S = STP[key], el = document.getElementById('stp-' + key); if (!S || !el) return;
    var it = S.items[S.t], st = it.steps, h = '';
    if (S.items.length > 1) h += '<div class="stp__tabs" style="padding:8px 10px 0">' + S.items.map(function (x, k) { return '<button class="chip' + (k === S.t ? ' on' : '') + '" type="button" data-stt="' + k + '">' + esc(short(x.title, 46)) + '</button>'; }).join('') + '</div>';
    h += '<div class="stp__bar"><div class="stp__dots">' + st.map(function (x, k) { return '<button type="button" data-std="' + k + '" class="' + (k === S.i && !S.all ? 'on' : (k < S.i ? 'seen' : '')) + '" aria-label="Step ' + (k + 1) + '">' + (k + 1) + '</button>'; }).join('') + '</div>' +
      '<button class="btn sm" type="button" data-stb' + (S.i === 0 || S.all ? ' disabled' : '') + '>Back</button><button class="btn sm pri" type="button" data-stn' + (S.i >= st.length - 1 || S.all ? ' disabled' : '') + '>Next step</button><button class="btn sm" type="button" data-sta>' + (S.all ? 'One at a time' : 'Show all') + '</button></div>';
    h += '<div class="stp__body">';
    if (it.problem) h += '<p class="prob">' + md(it.problem, { link: false }) + '</p>';
    if (S.all) h += st.map(function (x, k) { return '<div><p class="stp__t">Step ' + (k + 1) + '</p><div class="stp__eq">' + tex(x[0], true) + '</div>' + (x[1] ? '<p class="stp__x">' + md(x[1], { max: 2 }) + '</p>' : '') + '</div>'; }).join('');
    else {
      var x = st[S.i];
      if (S.i > 0) h += '<div class="stp__prev" title="Previous step">' + tex(st[S.i - 1][0], true) + '</div>';
      h += '<p class="stp__t">Step ' + (S.i + 1) + ' of ' + st.length + '</p><div class="stp__eq">' + tex(x[0], true) + '</div>' + (x[1] ? '<p class="stp__x">' + md(x[1], { max: 3 }) + '</p>' : '');
      if (S.i === st.length - 1 && it.take) h += '<div class="band tk" style="margin-top:10px;border-radius:8px"><span class="kick">Result</span><div>' + md(it.take, { link: false }) + '</div></div>';
    }
    el.innerHTML = h + '</div>';
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest('.stp'); if (!el) return; var key = el.id.slice(4), S = STP[key]; if (!S) return;
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-stt')) { S.t = +b.dataset.stt; S.i = 0; S.all = false; }
    else if (b.hasAttribute('data-std')) { S.i = +b.dataset.std; S.all = false; }
    else if (b.hasAttribute('data-stb')) S.i = Math.max(0, S.i - 1);
    else if (b.hasAttribute('data-stn')) S.i = Math.min(S.items[S.t].steps.length - 1, S.i + 1);
    else if (b.hasAttribute('data-sta')) S.all = !S.all;
    else return;
    stepperDraw(key);
  });
  function stepKey(dir) { var k = Object.keys(STP)[0], S = STP[k]; if (!S || S.all) return false; var n = S.items[S.t].steps.length; var ni = Math.max(0, Math.min(n - 1, S.i + dir)); if (ni === S.i) return false; S.i = ni; stepperDraw(k); return true; }

  function viewTopic(sid) {
    var s = SEC[sid]; if (!s) { viewLearn(); return; }
    var c = CH[s.ch]; setTab('learn'); cur = { view: 'topic', ch: s.ch, sid: sid }; store.set('last', sid);
    STP = {};
    var k = SORDER.indexOf(sid), pv = SEC[SORDER[k - 1]], nx = SEC[SORDER[k + 1]];
    var head = '<div class="phead"><span class="eyebrow">' + esc(D.books[bkN(c) - 1].key + ' · ' + chLabel(c) + ' · ' + c.title) + '</span><h1>' + esc(s.id + '  ' + s.t) + '</h1>' + (s.h ? '<p class="sub">' + md(s.h, { link: false }) + '</p>' : '') + '</div>';
    setView(learnShell(s.ch, sid, head + '<p class="muted">Loading the topic…</p>')); afterLearn();
    loadCh(s.ch).then(function (J) {
      if (cur.sid !== sid) return;
      var js = null; (J.secs || []).forEach(function (x) { if (x.id === sid) js = x; });
      js = js || { g: {}, slides: [] };
      var g = js.g || {}, sl = js.slides || [], ctx = { self: sid, max: 8, seen: {} };
      var sls = secSlides(s), h = head, n = 0, J2 = [];
      h += '<div class="res"><button class="chip" type="button" data-pdf="' + s.ch + ':' + s.pg + '"><b>PDF</b>Chapter PDF at p. ' + s.pg + '</button>' + svBtn('t' + sid, sls, s.id + ' ' + s.t, chLabel(c) + ' · slides', '<b>Slides</b>' + sls.length + ' slide' + (sls.length === 1 ? '' : 's') + ' · p. ' + s.pg + (sls.length > 1 ? '–' + (s.pg + sls.length - 1) : '')) +
        (window.MFAudio && window.MFAudio.has(s.ch) ? window.MFAudio.chip(s.ch) : '') + (function () { var ff = filmFor(s.id); return ff ? '<a class="chip" href="#films/' + ff.f.id + '@' + ff.t + '"><b>Film</b>Watch this section · ' + mmss(ff.t) + (ff.f.full ? ' in lecture ' : ' in part ') + ff.f.part + '</a>' : ''; })() + (function () { var ff = filmFor(s.id, 1); return ff && ff.n ? '<a class="chip" href="#films/' + ff.f.id + '@' + ff.t + '"><b>Film</b>Foundations build-up · ' + mmss(ff.t) + ' in foundations lecture ' + ff.f.part + '</a>' : ''; })() + filmsFor(s.ch).filter(function (f) { return f.series !== 'chapter'; }).slice(0, 2).map(function (f) { return '<a class="chip" href="#films/' + f.id + '"><b>Film</b>' + esc(short(f.title, 32)) + '</a>'; }).join('') +
        '<a class="chip" href="#c/' + s.ch + '"><b>Chapter</b>' + esc(short(c.title, 30)) + '</a>' + (rqHas(sid) ? '<span class="chip on"><b>✓</b>In review queue</span>' : '') + '</div>';
      function sec(id, title, body, cls) { n++; J2.push([id, title]); return '<section class="sec' + (cls ? ' ' + cls : '') + '" id="tx-' + id + '"><h2><span class="n">' + n + '</span>' + esc(title) + '</h2>' + body + '</section>'; }
      var body = '';
      // 1 picture
      var fsl = sl.filter(function (r) { return r.anim || r.fig; })[0], f = fsl ? (fsl.anim || fsl.fig) : null;
      var pic = '<div class="pic2"><div><button class="slidepic" type="button" data-sv="t' + sid + '" data-k="0"><img src="' + simg(sls[0].b, sls[0].p) + '" alt="Slide for ' + esc(s.t) + '"></button><p class="cap">The slide for this topic · tap to enlarge' + (sls.length > 1 ? ' and flip through ' + sls.length : '') + '</p></div><div>' +
        (f ? figHTML(f, s.t) : '') + (g.picture ? '<div class="picture"><b>What to notice</b>' + md(g.picture, ctx) + '</div>' : (fsl && fsl.side ? '<div class="picture"><b>What to notice</b>' + md(String(fsl.side).split(/\n+/)[0], ctx) + '</div>' : '')) + '</div></div>' +
        (sls.length > 1 ? thumbsHTML('t' + sid, sls, s.id + ' ' + s.t, chLabel(c) + ' · slides') : '');
      body += sec('pic', 'The picture', secFilm(sid) + pic);
      var exh = exploreHTML(sid); if (exh) body += sec('explore', 'Explore the picture', exh);
      // 2 plain
      var plain = g.plain || s.plain, an = g.analogy || s.an;
      if (plain || an) body += sec('idea', 'The plain idea', (plain ? '<p style="font:500 1.12rem/1.55 var(--display);color:var(--navy)">' + md(plain, ctx) + '</p>' : '') + (an ? '<div class="analogy"><b>Everyday analogy</b>' + md(an, ctx) + '</div>' : ''));
      // 3 maths
      var der = [], wk = [];
      sl.forEach(function (r) { if (r.kind === 'steps' && r.steps && r.steps.length) (r.problem ? wk : der).push({ title: r.title || r.kicker, steps: r.steps, problem: r.problem, take: r.take }); });
      if (!der.length) { var eqs = []; sl.forEach(function (r) { (r.blocks || []).forEach(function (b) { if (b && b[0] === 'eq') eqs.push([b[1], b[3] || '']); if (b && b[0] === 'eqs') b[1].forEach(function (e) { eqs.push([e, '']); }); }); }); if (eqs.length > 1) der.push({ title: 'The equations in order', steps: eqs, take: s.take }); }
      if (der.length) body += sec('maths', 'The maths, step by step', '<p class="muted small">One line at a time. Use Next step, the numbered dots or the arrow keys; Show all lays the whole derivation out.</p>' + stepperHTML('d', der));
      else if (s.eq) body += sec('maths', 'The maths', '<div class="bigeq">' + tex(s.eq, true) + '</div>');
      if (wk.length) body += sec('num', 'Worked numbers', stepperHTML('w', wk));
      // key results
      var tk = (g.takeaways && g.takeaways.length ? g.takeaways : (s.tk && s.tk.length ? s.tk : (s.take ? [s.take] : [])));
      var eqOk = s.eq && /=|\\le|\\ge|\\approx|\\sim|\\propto|\\to/.test(s.eq);
      if (tk.length || eqOk) body += sec('keys', 'Key results', (eqOk ? '<div class="bigeq">' + tex(s.eq, true) + '</div>' : '') + '<div class="kr">' + tk.map(function (t, i) { return '<div data-n="' + (i + 1) + '"><p>' + md(t, ctx) + '</p></div>'; }).join('') + '</div>');
      // lens
      if (g.fin || g.ml) body += sec('lens', 'Finance and machine-learning lens', '<div class="lens2">' + (g.fin ? '<div><b>In finance</b>' + md(g.fin, ctx) + '</div>' : '') + (g.ml ? '<div class="ml"><b>In machine learning</b>' + md(g.ml, ctx) + '</div>' : '') + '</div>', 'lens');
      // cue
      var hook = s.hook || (sl.filter(function (r) { return r.hook; })[0] || {}).hook || '';
      if (hook) {
        var why = s.take || (tk[0] || '');
        body += sec('cue', 'Memory cue', '<div class="cuebox"><div class="ic">' + cueIcon(c) + '</div><div><span class="k">Remember it as</span><div class="h">' + md(hook, { link: false }) + '</div>' + (why ? '<p class="w"><b>Why it works:</b> ' + md(why, { link: false }) + '</p>' : '') + '<button class="btn sm gold" type="button" data-rq="' + sid + '">' + (rqHas(sid) ? 'In your review queue ✓' : 'Add to review queue') + '</button></div></div>', 'cue');
      }
      if (g.pitfall) body += sec('pit', 'Watch out', '<div class="pitfall"><b>Common mistake</b>' + md(g.pitfall, ctx) + '</div>');
      // lab
      var labs = window.MFL ? window.MFL.forSec(sid, s.ch) : [];
      if (labs.length) body += sec('lab', 'Try it', '<p class="labc"><b>' + esc(labs[0].t) + '.</b> <span class="feel">' + esc(labs[0].feel || '') + '</span></p><div id="tlab"></div><div class="row">' + labs.map(function (l, i) { return '<a class="btn sm' + (i ? '' : ' pri') + '" href="#labs/' + l.id + '">' + (i ? esc(l.t) : 'Open in the Labs tab') + '</a>'; }).join('') + '</div>');
      // check
      var pool = []; (J.secs || []).forEach(function (x) { if (x.id !== sid && x.g && x.g.recall) x.g.recall.forEach(function (r) { pool.push(r[1]); }); });
      var rec = (g.recall || []).slice(0, 2);
      if (rec.length) body += sec('check', 'Check yourself', rec.map(function (r, qi) {
        var seed = hash(sid + qi), ds = shuf(pool.filter(function (p) { return p !== r[1]; }), seed).slice(0, 3), opts = shuf([r[1]].concat(ds), seed + 7);
        return '<div class="mcq" data-ok="' + opts.indexOf(r[1]) + '"><h4>' + md(r[0], { link: false }) + '</h4>' + opts.map(function (o, i) { return '<button class="o" type="button" data-o="' + i + '">' + md(o, { link: false }) + '</button>'; }).join('') + '<div class="why"><b>Answer.</b> ' + md(r[1], { link: false }) + '</div></div>';
      }).join(''));
      // connections
      var pre = s.pre || [], used = s.used || [];
      if (pre.length || used.length) body += sec('links', 'Connections', '<div class="rel"><div><span class="kick">Builds on · tap for a quick look</span><div class="chips">' + (pre.map(peekChip).join('') || '<span class="muted small">Nothing earlier needed.</span>') + '</div></div><div><span class="kick">Used later in</span><div class="chips">' + (used.slice(0, 10).map(peekChip).join('') || '<span class="muted small">—</span>') + '</div></div></div>');
      // deep
      if (sl.length) body += sec('deep', 'Full slide notes', '<details><summary class="btn sm">Show the full notes for this topic (' + sl.length + ' slide' + (sl.length === 1 ? '' : 's') + ')</summary><div style="margin-top:12px">' + sl.map(function (r) { return slideHTML(r, { ch: s.ch, self: sid, seen: ctx.seen }); }).join('') + '</div></details>');
      body += '<div class="pn">' + (pv ? '<a href="#t/' + pv.id + '"><small>← ' + esc(pv.id) + '</small>' + esc(short(pv.t, 60)) + '</a>' : '<span></span>') + (nx ? '<a class="nx" href="#t/' + nx.id + '"><small>' + esc(nx.id) + ' →</small>' + esc(short(nx.t, 60)) + '</a>' : '') + '</div>';
      var jump = '<div class="jump">' + J2.map(function (j) { return '<a href="#tx-' + j[0] + '" data-jump>' + esc(j[1]) + '</a>'; }).join('') + '</div>';
      var y = window.scrollY;
      setView(learnShell(s.ch, sid, h + jump + body), true); afterLearn(); window.scrollTo(0, y);
      Object.keys(STP).forEach(stepperDraw); wireSlides(V); wireExplore(V);
      if (labs.length) window.MFL.mount($('#tlab'), labs[0].id);
    }).catch(function (err) { setView(learnShell(s.ch, sid, head + '<p class="empty">This topic did not load, usually because the connection dropped for a moment.</p><p><button class="btn pri sm" type="button" onclick="location.reload()">Try again</button></p>')); afterLearn(); if (window.console) console.error(err); });
  }
  document.addEventListener('click', function (e) {
    var j = e.target.closest('[data-jump]'); if (j) { e.preventDefault(); var t = document.querySelector(j.getAttribute('href')); if (t) window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 100, behavior: 'smooth' }); return; }
    var o = e.target.closest('.mcq button.o'); if (o) { var q = o.closest('.mcq'); if (q.classList.contains('done')) return; q.classList.add('done'); var ok = +q.dataset.ok; $$('button.o', q).forEach(function (b, i) { if (i === ok) b.classList.add('ok'); else if (b === o) b.classList.add('bad'); }); return; }
    var r = e.target.closest('[data-rq]'); if (r) { rqAdd(r.dataset.rq); r.textContent = 'In your review queue ✓'; return; }
    var sv = e.target.closest('[data-sv]'); if (sv) { var R = SVREG[sv.dataset.sv]; if (R) svOpen(R.list, +(sv.dataset.k || 0), R.title, R.kick); return; }
    var a = e.target.closest('.jump a[href^="#cx-"]'); if (a) { e.preventDefault(); var t2 = document.querySelector(a.getAttribute('href')); if (t2) window.scrollTo({ top: t2.getBoundingClientRect().top + window.scrollY - 100, behavior: 'smooth' }); }
  });

  /* ----- Deep dives ----- */
  function viewDeepList(flt) {
    setTab('deep'); cur = { view: 'deep' };
    flt = flt || store.get('ddf', 0);
    var h = '<div class="phead"><span class="eyebrow">Deep dives</span><h1>Read a whole chapter in depth</h1><p class="sub">Every chapter as one long, continuous read: all topics in order, with the full slide notes, figures, derivations and memory hooks, and a contents rail to jump around.</p></div>';
    h += '<div class="filt"><button class="chip' + (!flt ? ' on' : '') + '" data-ddf="0">All ' + NCH + '</button>' + D.books.map(function (b, i) { return '<button class="chip' + (flt === i + 1 ? ' on' : '') + '" data-ddf="' + (i + 1) + '">' + esc(b.key + ' · ' + b.title) + '</button>'; }).join('') + '<input class="sbox" id="ddq" placeholder="Filter by title" style="max-width:260px;margin:0;padding:6px 12px;font-size:.9rem"></div><div class="dd" id="ddg">';
    ORDER.forEach(function (id) {
      var c = CH[id], b = bkN(c); if (flt && b !== flt) return;
      h += '<a class="ddc" href="#deep/' + id + '" data-f="' + esc((c.title + ' ' + c.sub).toLowerCase()) + '"><img loading="lazy" src="' + sthumb(b, gp(c, Math.min(2, c.pages))) + '" alt=""><div><span class="tag">' + esc(D.books[b - 1].key + ' · ' + chLabel(c)) + '</span><b>' + esc(c.title) + '</b><span>' + esc(short(c.sub, 120)) + '</span><br><span class="tiny">' + CHS[id].length + ' topics · ' + c.pages + ' slides</span></div></a>';
    });
    setView(h + '</div>');
    $('#ddq').addEventListener('input', function (e) { var v = e.target.value.toLowerCase(); $$('#ddg .ddc').forEach(function (a) { a.style.display = a.dataset.f.indexOf(v) >= 0 ? '' : 'none'; }); });
  }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-ddf]'); if (b) { store.set('ddf', +b.dataset.ddf); viewDeepList(+b.dataset.ddf); } });
  function viewDeep(id) {
    var c = CH[id]; if (!c) { viewDeepList(); return; }
    setTab('deep'); cur = { view: 'deep', ch: id };
    var head = '<div class="phead"><span class="eyebrow">Deep dive · ' + esc(D.books[bkN(c) - 1].key + ' · ' + chLabel(c)) + '</span><h1>' + esc(c.title) + '</h1><p class="sub">' + esc(c.sub) + '</p></div>';
    setView(head + '<p class="muted">Loading the chapter…</p>');
    loadCh(id).then(function (J) {
      if (cur.ch !== id || cur.view !== 'deep') return;
      var g = X.chg[id] || {}, h = head + '<div class="res"><a class="chip" href="#c/' + id + '"><b>Learn</b>Chapter overview</a><button class="chip" data-pdf="' + id + ':1"><b>PDF</b>Chapter PDF</button>' + (+id >= 57 && +id <= 60 ? '<a class="chip" href="../lab/index.html"><b>Lab</b>Pricing Lab</a>' : '') + svBtn('dch' + id, chSlides(c), c.title, chLabel(c), '<b>Slides</b>' + c.pages + ' slides') + (window.MFAudio && window.MFAudio.has(id) ? window.MFAudio.chip(id) : '') + '</div>';
      var toc = '<nav class="toc" id="ddtoc"><span class="kick">Contents</span>' + CHS[id].map(function (s) { return '<a href="#dd-' + s.id.replace('.', '-') + '" data-jump><b>' + esc(s.id) + '</b>' + esc(short(s.t, 44)) + '</a>'; }).join('') + '</nav>';
      var body = (g.big ? '<div class="sec"><span class="eyebrow">The big picture</span><p style="font-size:1.05rem">' + md(g.big) + '</p>' + (g.analogy ? '<div class="analogy"><b>Everyday analogy</b>' + md(g.analogy, { link: false }) + '</div>' : '') + '</div>' : '');
      var ctx = { seen: {} };
      (J.secs || []).forEach(function (js) {
        var s = SEC[js.id]; if (!s) return;
        body += '<div id="dd-' + s.id.replace('.', '-') + '" style="scroll-margin-top:90px"><div class="sech" style="margin:18px 0 8px"><h2 style="margin:0">' + esc(s.id + '  ' + s.t) + '</h2><a class="btn sm" href="#t/' + s.id + '">Topic page</a></div>' +
          ((js.g && js.g.plain) ? '<p class="muted">' + md(js.g.plain, { self: s.id, max: 3, seen: ctx.seen }) + '</p>' : '') +
          (js.slides || []).map(function (r) { return slideHTML(r, { ch: id, self: s.id, seen: ctx.seen }); }).join('') + '</div>';
      });
      setView(h + '<button class="btn sm navtog" id="toctog" type="button">Contents ▾</button><div class="ddlay">' + toc + '<div>' + body + '</div></div>');
      wireSlides(V); var tt = $('#toctog'); if (tt) tt.addEventListener('click', function () { $('#ddtoc').classList.toggle('open'); });
    }).catch(function () { setView(head + '<p class="empty">The chapter did not load, usually because the connection dropped for a moment.</p><p><button class="btn pri sm" type="button" onclick="location.reload()">Try again</button></p>'); });
  }

  /* ----- Films ----- */
  function filmCard(f) {
    var chs = (f.ch || []).filter(function (x) { return CH[x]; });
    return '<div class="fcard"><button class="po" type="button" data-film="' + f.id + '"><img loading="lazy" src="' + esc(f.poster) + '" alt=""><i>▶ Watch · ' + mmss(f.dur) + '</i></button>' +
      '<p class="meta">' + fmeta(f) + ' · ' + Math.max(1, Math.round(f.dur / 60)) + ' min · ' + esc(f.subject) + '</p><h3>' + esc(f.title) + '</h3><p class="small muted">' + esc(f.sub || '') + '</p>' +
      '<ul>' + (f.beats || []).slice(0, 4).map(function (b) { return '<li>' + esc(b.label) + '</li>'; }).join('') + '</ul>' +
      '<p class="lbl">Learn chapters</p><div class="chips">' + chs.map(chipC).join('') + '</div><p class="lbl">Deep dives</p><div class="chips">' + chs.slice(0, 2).map(function (x) { return '<a class="chip" href="#deep/' + x + '"><b>Deep</b>' + esc(short(CH[x].title, 30)) + '</a>'; }).join('') + '</div>' +
      '<div class="row" style="margin-top:auto;padding-top:10px"><a class="btn pri sm" href="#films/' + f.id + '">Watch</a></div></div>';
  }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-film]'); if (b) location.hash = '#films/' + b.dataset.film; });
  function viewFilms(fid) {
    setTab('films'); cur = { view: 'films' };
    var at = 0; if (fid && String(fid).indexOf('@') > 0) { at = +String(fid).split('@')[1] || 0; fid = String(fid).split('@')[0]; }
    if (fid && FBY[fid]) return viewFilm(FBY[fid], at);
    var CHF = FILMS.filter(function (f) { return f.series === 'chapter'; }), SH = FILMS.filter(function (f) { return f.series !== 'chapter'; });
    var h = '<div class="phead"><span class="eyebrow">Films</span><h1>See the mathematics move</h1><p class="sub">Chapter films walk through every section in order: the picture, the plain idea, the maths step by step, a worked number, a takeaway and a memory cue, with geometric animations that move as the narration explains them. Short films isolate one idea each. Every film has scenes, a synced transcript, a recap and a check.</p></div>';
    if (CHF.length) {
      var byc = {}, order = []; CHF.forEach(function (f) { if (!byc[f.n]) { byc[f.n] = []; order.push(f.n); } byc[f.n].push(f); });
      h += '<div class="sech"><div><span class="eyebrow">Chapter films</span><h2>' + plural(order.length, 'chapter') + ' · ' + plural(CHF.length, 'part') + ' · ' + (function (sec) { return sec < 5400 ? Math.round(sec / 60) + ' minutes' : (Math.round(sec / 360) / 10).toFixed(1) + ' hours'; })(CHF.reduce(function (a, f) { return a + f.dur; }, 0)) + '</h2></div></div>';
      order.forEach(function (n) { var fs = byc[n], c = CH[n];
        h += '<div class="sec fser"><div class="sech"><div><span class="eyebrow">Chapter ' + n + ' · ' + esc(fs[0].subject) + '</span><h3 style="margin:2px 0 0">' + esc(c ? c.title : fs[0].chtitle) + '</h3></div><a class="btn sm" href="#c/' + n + '">Learn the chapter</a></div><div class="fgrid">' + fs.map(filmCard).join('') + '</div></div>'; });
    }
    if (SH.length) h += '<div class="sech" style="margin-top:26px"><div><span class="eyebrow">Short films</span><h2>One idea, about three minutes</h2></div></div><div class="fgrid">' + SH.map(filmCard).join('') + '</div>';
    setView(h);
  }
  function viewFilm(f, at) {
    var lines = []; (f.beats || []).forEach(function (b, bi) { (b.lines || []).forEach(function (l) { lines.push({ t: l[0], x: l[1], b: bi }); }); });
    var k = FILMS.indexOf(f), nx = FILMS[k + 1], pv = FILMS[k - 1];
    var h = '<p><a class="btn sm" href="#films">← All films</a></p><div class="phead"><span class="eyebrow">' + fmeta(f) + ' · ' + esc(f.subject) + ' · ' + mmss(f.dur) + '</span><h1>' + esc(f.title) + '</h1><p class="sub">' + esc(f.sub || '') + '</p></div>';
    h += '<div class="player"><div><video id="fv" controls playsinline preload="metadata" poster="' + esc(f.poster) + '"><source src="' + esc(f.video) + '" type="video/mp4">' + (f.alt ? '<source src="' + esc(f.alt) + '" type="video/mp4">' : '') + '</video>' +
      '<div class="row"><span class="muted small">Speed</span>' + [0.75, 1, 1.25, 1.5].map(function (r) { return '<button class="chip' + (r === 1 ? ' on' : '') + '" data-rate="' + r + '">' + r + '×</button>'; }).join('') + '</div></div>' +
      '<div><span class="kick">Scenes</span><div class="scenes" id="fsc">' + (f.beats || []).map(function (b, i) { return '<button type="button" data-t="' + b.t + '" data-b="' + i + '"><span>' + mmss(b.t) + '</span>' + esc(b.label) + '</button>'; }).join('') + '</div></div></div>';
    if (f.series === 'chapter') { var sib = FILMS.filter(function (x) { return x.series === 'chapter' && x.n === f.n; }); h += '<div class="row" style="margin-top:12px;flex-wrap:wrap"><span class="muted small">Parts</span>' + sib.map(function (x) { return '<a class="chip' + (x === f ? ' on' : '') + '" href="#films/' + x.id + '"><b>' + x.part + '</b>' + esc(short(x.title, 40)) + ' · ' + mmss(x.dur) + '</a>'; }).join('') + '</div>'; }
    h += '<div class="grid2" style="margin-top:16px"><div class="sec"><h2>Transcript</h2><div class="trans" id="ftr">' + lines.map(function (l, i) { return '<p data-t="' + l.t + '" data-i="' + i + '">' + esc(l.x) + '</p>'; }).join('') + '</div></div><div class="sec"><h2>Recap</h2><ol>' + (f.recap || []).map(function (r) { return '<li>' + md(r.replace(/(e\^\{[^}]+\}|e\^[a-z])/g, '\\($1\\)'), { link: false }) + '</li>'; }).join('') + '</ol>' +
      (f.cue ? '<div class="cuebox"><div class="ic">' + cueIcon(CH[(f.ch || [1])[0]] || CH[1]) + '</div><div><span class="k">Memory cue</span><div class="h">' + esc(f.cue) + '</div></div></div>' : '') + '</div></div>';
    if (f.quiz && f.quiz.length) h += '<div class="sec"><h2>Check yourself</h2>' + f.quiz.map(function (q) { return '<div class="mcq" data-ok="' + q.a + '"><h4>' + esc(q.q) + '</h4>' + q.o.map(function (o, i) { return '<button class="o" type="button">' + esc(o) + '</button>'; }).join('') + '<div class="why">' + esc(q.why || '') + '</div></div>'; }).join('') + '</div>';
    h += '<div class="sec"><h2>Go deeper</h2><div class="chips">' + (f.ch || []).filter(function (x) { return CH[x]; }).map(chipC).join('') + '</div></div>';
    h += '<div class="pn">' + (pv ? '<a href="#films/' + pv.id + '"><small>← Previous film</small>' + esc(pv.title) + '</a>' : '<span></span>') + (nx ? '<a class="nx" href="#films/' + nx.id + '"><small>Next film →</small>' + esc(nx.title) + '</a>' : '') + '</div>';
    setView(h);
    var v = $('#fv'), ps = $$('#ftr p'), bs = $$('#fsc button'), li = -1;
    if (at) v.addEventListener('loadedmetadata', function () { v.currentTime = at; }, { once: true });
    $('#fsc').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { v.currentTime = +b.dataset.t; v.play(); } });
    $('#ftr').addEventListener('click', function (e) { var p = e.target.closest('p'); if (p) { v.currentTime = +p.dataset.t; v.play(); } });
    $$('[data-rate]').forEach(function (b) { b.addEventListener('click', function () { v.playbackRate = +b.dataset.rate; $$('[data-rate]').forEach(function (x) { x.classList.toggle('on', x === b); }); }); });
    v.addEventListener('timeupdate', function () {
      var t = v.currentTime, i = -1; for (var k2 = 0; k2 < lines.length; k2++) if (lines[k2].t <= t + .2) i = k2;
      if (i !== li) { li = i; ps.forEach(function (p, k3) { p.classList.toggle('on', k3 === i); }); if (ps[i]) { var tr = $('#ftr'); tr.scrollTop = ps[i].offsetTop - tr.offsetTop - 60; } var bi = i >= 0 ? lines[i].b : 0; bs.forEach(function (b, k4) { b.classList.toggle('on', k4 === bi); }); }
    });
  }

  function volFilms(chs) {
    var set = {}; chs.forEach(function (c) { set[+c] = 1; });
    return (window.MF_FILMS || []).filter(function (f) { return [].concat(f.ch || []).some(function (c) { return set[+c]; }); });
  }
  function chFilm(id) { return (window.MF_FILMS || []).filter(function (f) { return f.series === 'chapter' && [].concat(f.ch || []).map(Number).indexOf(+id) >= 0; })[0]; }
  function volFilmBtn(chs) {
    var L = volFilms(chs); if (!L.length) return ' <a class="btn sm" href="#films"><b>▶</b>Watch films <span class="muted">· all chapter and short films</span></a>';
    var cf = L.filter(function (f) { return f.series === 'chapter'; }), first = cf[0] || L[0];
    var lab = cf.length ? cf.length + ' chapter film' + (cf.length === 1 ? '' : 's') : '';
    var sf = L.length - cf.length; if (sf) lab += (lab ? ' + ' : '') + sf + ' short';
    return ' <a class="btn sm" href="#films/' + first.id + '"><b>▶</b>Watch films <span class="muted">· ' + lab + '</span></a>';
  }
  function viewSlidesVol(n) {
    setTab('slides'); cur = { view: 'slides' };
    var v = (D.vols || []).filter(function (x) { return x.key === 'Volume ' + n; })[0];
    if (!v) { viewSlides(null); return; }
    var all = [], parts = [];
    v.chapters.forEach(function (cid) { var c = CH[cid]; if (!c || !+cid) return; var L = chSlides(c); parts.push({ c: c, id: cid, L: L, k0: all.length }); all = all.concat(L); });
    var h = '<p><a class="btn sm" href="#slides">← All chapters</a></p><div class="phead"><span class="eyebrow">Slides · ' + esc(v.key) + '</span><h1>' + esc(v.title) + '</h1><p class="sub">' + all.length + ' slides across ' + parts.length + (parts.length === 1 ? ' chapter' : ' chapters') + '. Tap any slide to open the viewer, then swipe or use the arrow keys; it runs straight through the whole volume.</p></div><div class="res">' + svBtn('vol' + n, all, v.title, v.key, '<b>▶</b>Flip through the whole volume', 'btn pri sm') + volFilmBtn(v.chapters) + '</div>';
    parts.forEach(function (P) {
      h += '<h2 style="margin:22px 0 4px">' + esc(chLabel(P.c) + ' · ' + P.c.title) + '</h2><p class="muted small"><a href="#slides/' + P.id + '">Grouped by topic</a> · <a href="#c/' + P.id + '">Chapter page</a>' + (chFilm(P.id) ? ' · <a href="#films/' + chFilm(P.id).id + '">Chapter film</a>' : '') + '</p><div class="thumbs" style="flex-wrap:wrap">' + P.L.map(function (x, k) { return '<button type="button" data-sv="vol' + n + '" data-k="' + (P.k0 + k) + '"><img loading="lazy" src="' + sthumb(x.b, x.p) + '" alt="Slide ' + (k + 1) + '"><small>' + (k + 1) + '</small></button>'; }).join('') + '</div>';
    });
    setView(h);
  }

  /* ----- Slides ----- */
  function viewSlides(id) {
    setTab('slides'); cur = { view: 'slides' };
    var c = CH[id];
    if (!c) {
      var h = '<div class="phead"><span class="eyebrow">Slides</span><h1>Every slide, in place</h1><p class="sub">' + totSlides.toLocaleString() + ' slides across three books. Pick a chapter to see its slides as a contact sheet; tap any slide to flip through with the arrow keys or a swipe.</p></div>';
      h += '<div class="chips" style="margin:4px 0 18px">' + (D.vols || []).map(function (v) { var n = v.key.replace(/^Volume\s*/, ''); return /^\w+$/.test(n) ? '<a class="chip" href="#slides/v' + n + '"><b>Vol ' + n + '</b>' + esc(short(v.title, 34)) + '</a>' : ''; }).join('') + '</div>';
      D.books.forEach(function (b, i) {
        h += '<h2 style="color:' + BOOKC[i] + '">' + esc(b.key + ' · ' + b.title) + '</h2><div class="dd" style="margin-bottom:18px">';
        bookVols(i + 1).forEach(function (v) { v.chapters.forEach(function (cid) { var cc = CH[cid]; h += '<a class="ddc" href="#slides/' + cid + '"><img loading="lazy" src="' + sthumb(i + 1, gp(cc, Math.min(2, cc.pages))) + '" alt=""><div><span class="tag">' + esc(chLabel(cc)) + ' · ' + cc.pages + ' slides</span><b>' + esc(cc.title) + '</b></div></a>'; }); });
        h += '</div>';
      });
      setView(h); return;
    }
    var L = chSlides(c), b = bkN(c), h2 = '<p><a class="btn sm" href="#slides">← All chapters</a></p><div class="phead"><span class="eyebrow">Slides · ' + esc(D.books[b - 1].key + ' · ' + chLabel(c)) + '</span><h1>' + esc(c.title) + '</h1><p class="sub">' + L.length + ' slides. Grouped by topic; tap one to open the viewer.</p></div><div class="res">' + svBtn('sl' + id, L, c.title, chLabel(c), '<b>▶</b>Flip through from the start', 'btn pri sm') + '<a class="chip" href="#c/' + id + '"><b>Learn</b>Chapter page</a><button class="chip" data-pdf="' + id + ':1"><b>PDF</b>Chapter PDF</button></div>' + deckDL(c);
    var grp = {}; L.forEach(function (x, k) { (grp[x.l] = grp[x.l] || []).push(k); });
    Object.keys(grp).forEach(function (lab) { h2 += '<h3 style="margin:16px 0 6px">' + esc(lab) + '</h3><div class="thumbs" style="flex-wrap:wrap">' + grp[lab].map(function (k) { var x = L[k]; return '<button type="button" data-sv="sl' + id + '" data-k="' + k + '"><img loading="lazy" src="' + sthumb(x.b, x.p) + '" alt="Slide ' + (k + 1) + '"><small>' + (k + 1) + '</small></button>'; }).join('') + '</div>'; });
    setView(h2);
  }

  /* ----- Labs ----- */
  function viewLabs(id) {
    setTab('labs'); cur = { view: 'labs' };
    var L = window.MFL ? window.MFL.list : [], l = id && window.MFL.by[id];
    if (l) {
      var k = L.indexOf(l), nx = L[k + 1], pv = L[k - 1];
      var h = '<p><a class="btn sm" href="#labs">← All labs</a></p><div class="phead"><span class="eyebrow">Lab ' + (k + 1) + ' of ' + L.length + '</span><h1>' + esc(l.t) + '</h1><p class="sub">' + esc(l.feel || '') + '</p></div><div class="sec" id="lab1"></div>';
      h += '<div class="sec"><h2>Where this is explained</h2><div class="chips">' + (l.sec || []).filter(function (s) { return SEC[s]; }).map(function (s) { return chipT(s); }).join('') + l.allch.filter(function (c) { return CH[c]; }).map(chipC).join('') + '</div></div>';
      h += '<div class="pn">' + (pv ? '<a href="#labs/' + pv.id + '"><small>← Previous lab</small>' + esc(pv.t) + '</a>' : '<span></span>') + (nx ? '<a class="nx" href="#labs/' + nx.id + '"><small>Next lab →</small>' + esc(nx.t) + '</a>' : '') + '</div>';
      setView(h); window.MFL.mount($('#lab1'), l.id); return;
    }
    var h2 = '<div class="phead"><span class="eyebrow">Labs</span><h1>Move a slider, watch the maths respond</h1><p class="sub">' + L.length + ' live labs. Each shows one idea as a picture you can change, with the numbers that matter beside it and a link to the topic that explains it.</p></div><div class="gridA">' + '<a class="deck" href="../lab/index.html" style="grid-column:1/-1"><b>Pricing Lab · Black–Scholes, skew and universal payoffs</b> <span>Exact price beside the back-of-envelope rule for about 50 payoffs: vanillas, digitals, barriers, Parisians, skewed digitals, vol and corridor swaps, timers, vol-target options, autocalls, Phoenix with memory, snowballs, certificates, accumulators and TARFs, with Greek profiles, one-input sliders, a rules sheet and a drill.</span></a>';
    L.forEach(function (x, i) { var c = CH[x.allch[0]]; h2 += '<a class="tcard" href="#labs/' + x.id + '"><span class="tag">Lab ' + (i + 1) + (c ? ' · ' + esc(short(c.title, 24)) : '') + '</span><b>' + esc(x.t) + '</b><span>' + esc(short(x.feel, 140)) + '</span></a>'; });
    setView(h2 + '</div>');
  }

  /* ----- Remember ----- */
  function fcKey(ch, i) { return ch + ':' + i; }
  function viewRemember(sub, arg) {
    setTab('remember'); cur = { view: 'remember' };
    if (sub === 'cards') return viewCards(arg);
    if (sub === 'queue') return viewQueue();
    var q = rqList(), box = store.get('fc', {}), done = Object.keys(box).length;
    var h = '<div class="phead"><span class="eyebrow">Remember</span><h1>Revise and refresh</h1><p class="sub">Three tools: your review queue of memory cues, spaced flash cards for every chapter, and a gallery of chapter cues with the reason each one works.</p></div>';
    h += '<div class="grid3"><div class="card"><span class="eyebrow">Review queue</span><h3>' + q.length + ' topic' + (q.length === 1 ? '' : 's') + '</h3><p class="small">Cues you added from topic pages. Recall the idea from the cue, then reveal it.</p><a class="btn pri sm" href="#remember/queue">' + (q.length ? 'Run the queue' : 'Open') + '</a></div>' +
      '<div class="card"><span class="eyebrow">Flash cards</span><h3>' + nFlash.toLocaleString() + ' cards</h3><p class="small">' + done + ' graded so far this session. Cards you miss come back first.</p><a class="btn pri sm" href="#remember/cards/' + (cur.lastFc || 1) + '">Start with Chapter 1</a></div>' +
      '<div class="card" id="gbox"><span class="eyebrow">Your progress</span><p class="small" id="gstat"></p><div class="row"><button class="btn sm pri" type="button" id="gsave">Save progress file</button><label class="btn sm">Load file<input type="file" accept=".json" id="gload" hidden></label></div></div></div>';
    h += '<div class="sech" style="margin-top:20px"><div><span class="eyebrow">Flash cards by chapter</span><h2>Pick a deck</h2></div></div>';
    D.books.forEach(function (b, i) { h += '<p class="kick" style="color:' + BOOKC[i] + ';margin-top:10px">' + esc(b.key + ' · ' + b.title) + '</p><div class="chips">' + ORDER.filter(function (id) { return bkN(CH[id]) === i + 1 && CH[id].flash.length; }).map(function (id) { var c = CH[id], g = c.flash.filter(function (f, k) { return box[fcKey(id, k)]; }).length; return '<a class="chip" href="#remember/cards/' + id + '"><b>' + (id || 'Front') + '</b>' + esc(short(c.title, 30)) + ' · ' + g + '/' + c.flash.length + '</a>'; }).join('') + '</div>'; });
    h += '<div class="sech" style="margin-top:22px"><div><span class="eyebrow">Memory cue gallery</span><h2>Every chapter in one line</h2></div></div><div class="cues">';
    ORDER.forEach(function (id) { var c = CH[id], g = X.chg[id] || {}; if (!g.mnemonic) return; var parts = String(g.mnemonic).split(/(?<=[.”"])\s/); h += '<div class="cuec"><span class="kick">' + esc(chLabel(c) + ' · ' + short(c.title, 34)) + '</span><div class="h">' + md(parts[0], { link: false }) + '</div><p>' + md(parts.slice(1).join(' '), { link: false }) + '</p><details><summary>Why it works</summary><p>' + md((g.takeaways || [])[0] || g.big || '', { link: false }) + '</p><p><a href="#c/' + id + '">Open the chapter</a></p></details></div>'; });
    setView(h + '</div>');
    saveUI(); $('#gsave').addEventListener('click', store.save); $('#gload').addEventListener('change', function (e) { var f = e.target.files[0]; if (f) store.load(f, function (ok) { if (ok) viewRemember(); }); });
  }
  function viewQueue() {
    var q = rqList(), i = 0;
    function draw() {
      var h = '<p><a class="btn sm" href="#remember">← Remember</a></p><div class="phead"><span class="eyebrow">Review queue</span><h1>' + (q.length ? 'Card ' + (i + 1) + ' of ' + q.length : 'Your queue is empty') + '</h1></div>';
      if (!q.length) { h += '<p>On any topic page, press <b>Add to review queue</b> in the memory cue section. The topics collect here.</p>'; setView(h); return; }
      var s = SEC[q[i]];
      h += '<div class="fc" id="qc"><div class="fc__in"><div class="fc__f"><span class="lab">' + esc(s.id + ' · ' + s.t) + ' · What does this cue unlock?</span><div class="q">' + md(s.hook || s.h, { link: false }) + '</div><p class="muted small" style="margin-top:12px">Say the idea and the key formula aloud, then tap.</p></div><div class="fc__b"><span class="lab">The idea</span><div class="a">' + md(s.plain || s.h, { link: false }) + '</div>' + (s.eq ? '<div style="margin-top:10px;overflow-x:auto">' + tex(s.eq, true) + '</div>' : '') + '</div></div></div>';
      h += '<div class="grade"><button class="btn" data-q="-1">← Previous</button><button class="btn" data-q="x">Remove from queue</button><a class="btn" href="#t/' + s.id + '">Open topic</a><button class="btn pri" data-q="1">Next →</button></div>';
      setView(h, true);
      $('#qc').addEventListener('click', function () { $('#qc').classList.toggle('flip'); });
      $$('[data-q]').forEach(function (b) { b.addEventListener('click', function () { var d = b.dataset.q; if (d === 'x') { q.splice(i, 1); store.set('rq', q); store.touch(); i = Math.min(i, q.length - 1); if (i < 0) i = 0; } else i = (i + (+d) + q.length) % q.length; draw(); }); });
    }
    draw();
  }
  function viewCards(id) {
    var c = CH[+id] || CH[1]; id = c.id; cur.lastFc = id;
    var box = store.get('fc', {}), cards = c.flash.map(function (f, k) { return { k: k, q: f[0], a: typeof f[1] === 'string' ? f[1] : (f[1].t || '') }; });
    function next() { var due = cards.slice().sort(function (a, b) { return (box[fcKey(id, a.k)] || 0) - (box[fcKey(id, b.k)] || 0) || a.k - b.k; }); return due[0]; }
    var card = next();
    function draw() {
      var known = cards.filter(function (x) { return (box[fcKey(id, x.k)] || 0) >= 3; }).length, seen = cards.filter(function (x) { return box[fcKey(id, x.k)]; }).length;
      var h = '<p><a class="btn sm" href="#remember">← Remember</a></p><div class="phead"><span class="eyebrow">Flash cards · ' + esc(chLabel(c)) + '</span><h1>' + esc(c.title) + '</h1><p class="sub">' + seen + ' of ' + cards.length + ' seen · ' + known + ' known well. Missed cards come straight back.</p></div>';
      h += '<div class="fc" id="fcc"><div class="fc__in"><div class="fc__f"><span class="lab">Question · card ' + (card.k + 1) + '</span><div class="q">' + md(card.q, { link: false }) + '</div><p class="muted small" style="margin-top:12px">Answer aloud, then tap or press Space.</p></div><div class="fc__b"><span class="lab">Answer</span><div class="a">' + md(card.a, { link: false }) + '</div></div></div></div>';
      h += '<div class="grade"><button class="btn" data-g="0">Again</button><button class="btn" data-g="1">Hard</button><button class="btn pri" data-g="2">Good</button><button class="btn gold" data-g="3">Easy</button></div>';
      var vi = ORDER.indexOf(id), nx = CH[ORDER[vi + 1]], pv = CH[ORDER[vi - 1]];
      h += '<div class="pn">' + (pv ? '<a href="#remember/cards/' + pv.id + '"><small>← Previous deck</small>' + esc(pv.title) + '</a>' : '<span></span>') + (nx ? '<a class="nx" href="#remember/cards/' + nx.id + '"><small>Next deck →</small>' + esc(nx.title) + '</a>' : '') + '</div>';
      setView(h, true);
      $('#fcc').addEventListener('click', function () { $('#fcc').classList.toggle('flip'); });
      $$('[data-g]').forEach(function (b) { b.addEventListener('click', function () { grade(+b.dataset.g); }); });
    }
    function grade(g) { var k = fcKey(id, card.k), v = box[k] || 0; box[k] = g === 0 ? 0.5 : Math.min(6, (v < 1 ? 1 : v) + g); store.set('fc', box); store.touch(); card = next(); if (card.k === undefined) return; draw(); }
    V._key = function (e) { if (e.key === ' ') { e.preventDefault(); var f = $('#fcc'); if (f) f.classList.toggle('flip'); } else if (/^[1-4]$/.test(e.key) && $('#fcc.flip')) grade(+e.key - 1); };
    draw();
  }

  /* ----- Formula sheet ----- */
  function viewFormulas(vi) {
    setTab('formulas'); cur = { view: 'formulas' };
    vi = vi == null || !D.vols[vi] ? store.get('fv', 0) : vi; store.set('fv', vi);
    var hid = store.get('fhid', false), v = D.vols[vi];
    var h = '<div class="phead"><span class="eyebrow">Formula sheet</span><h1>Key results, volume by volume</h1><p class="sub">Each result with its formula and what it means. Switch on test mode to blur the formulas, then tap one to reveal it after you have said it.</p></div>';
    h += '<div class="row"><label class="lab2__sel" style="flex-direction:row;align-items:center;gap:8px">Volume <select id="fvs">' + D.vols.map(function (x, i) { return '<option value="' + i + '"' + (i === vi ? ' selected' : '') + '>' + esc(x.key + ' · ' + x.title) + '</option>'; }).join('') + '</select></label><button class="btn sm' + (hid ? ' pri' : '') + '" id="fhid" type="button">Test mode: ' + (hid ? 'on' : 'off') + '</button></div>';
    v.chapters.forEach(function (id) { var c = CH[id]; if (!c || !c.keys.length) return; h += '<h2 style="margin-top:16px">' + esc(chLabel(c) + ' · ' + c.title) + '</h2><div class="fl">' + c.keys.map(function (k) { return '<button class="fx' + (hid ? ' hid' : '') + '" type="button"><div class="h">' + md(k.h, { link: false }) + '</div><div class="e">' + (k.eq ? tex(k.eq, true) : '') + '</div><div class="t">' + md(k.t, { link: false }) + '</div></button>'; }).join('') + '</div>'; });
    setView(h);
    $('#fvs').addEventListener('change', function (e) { location.hash = '#formulas/' + e.target.value; });
    $('#fhid').addEventListener('click', function () { store.set('fhid', !hid); viewFormulas(vi); });
    V.addEventListener('click', function (e) { var b = e.target.closest('.fx'); if (b && store.get('fhid', false)) b.classList.toggle('hid'); });
  }

  /* ----- Glossary ----- */
  var GL = Object.keys(TERMS).sort(function (a, b) { return a.localeCompare(b); });
  function viewGlossary(L) {
    setTab('glossary'); cur = { view: 'glossary' };
    L = (L || store.get('gl', 'A')).toUpperCase(); store.set('gl', L);
    var letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    var list = GL.filter(function (t) { var f = t.charAt(0).toUpperCase(); return L === '#' ? !/[A-Z]/.test(f) : f === L; });
    var h = '<div class="phead"><span class="eyebrow">Glossary</span><h1>' + GL.length.toLocaleString() + ' terms, each linked to where it is built</h1><p class="sub">Tap a term for a quick look at the topic that defines it.</p></div><input class="sbox" id="glq" placeholder="Find a term"><div class="az">' + letters.concat('#').map(function (x) { return '<button type="button" data-gl="' + x + '" class="' + (x === L ? 'on' : '') + '">' + x + '</button>'; }).join('') + '</div><div class="gl" id="gll">' + glList(list) + '</div>';
    setView(h);
    $('#glq').addEventListener('input', function (e) { var v = e.target.value.trim().toLowerCase(); $('#gll').innerHTML = glList(v.length > 1 ? GL.filter(function (t) { return t.indexOf(v) >= 0; }).slice(0, 300) : list); });
    $$('[data-gl]').forEach(function (b) { b.addEventListener('click', function () { viewGlossary(b.dataset.gl); }); });
  }
  function glList(l) { return l.map(function (t) { var s = SEC[TERMS[t]]; return '<a href="#t/' + s.id + '" data-peek="s:' + s.id + '" data-term="' + esc(t) + '">' + esc(t) + ' <small>· ' + esc(s.id) + '</small></a>'; }).join('') || '<p class="empty">No terms.</p>'; }

  /* ----- Books and podcast ----- */
  function viewLibrary() {
    setTab('library'); cur = { view: 'library' };
    var h = '<div class="phead"><span class="eyebrow">Books and podcast</span><h1>The three books, chapter PDFs and audio</h1></div><div class="lib">';
    D.books.forEach(function (b, i) { h += '<div class="card" style="border-top:4px solid ' + BOOKC[i] + '"><span class="eyebrow">' + esc(b.key) + '</span><h3>' + esc(b.title) + '</h3><p class="small">' + (b.pages || 0).toLocaleString() + ' pages · ' + bookVols(i + 1).length + ' volumes</p><div class="row"><a class="btn pri sm" href="' + esc(D.docs + b.file) + '" target="_blank" rel="noopener">Open the book PDF</a>' + (b.index ? '<a class="btn sm" href="' + esc(D.docs + b.index) + '" target="_blank" rel="noopener">Index</a>' : '') + '</div></div>'; });
    h += '</div><div class="sec" style="margin-top:16px"><h2>Chapter PDFs</h2><p class="muted small">Opens beside the page you are reading, so you can keep both in view.</p>';
    D.books.forEach(function (b, i) { h += '<p class="kick" style="color:' + BOOKC[i] + ';margin-top:10px">' + esc(b.key + ' · ' + b.title) + '</p><div class="chips">' + ORDER.filter(function (id) { return bkN(CH[id]) === i + 1; }).map(function (id) { return '<button class="chip" type="button" data-pdf="' + id + ':1"><b>' + (id || 'Front') + '</b>' + esc(short(CH[id].title, 30)) + '</button>'; }).join('') + '</div>'; });
    h += '</div><div class="sec">' + (window.MFAudio ? window.MFAudio.page(ORDER.map(function (id) { return CH[id]; }), D.books, bookOf) : '') + '</div>';
    setView(h);
  }

  /* ----- Learning paths ----- */
  var PATHS = [
    ['Foundations in ten chapters', 'The core of Book 1: the ideas every later model leans on.', [1, 2, 3, 4, 5, 6, 9, 10, 15, 24]],
    ['Derivatives pricing', 'From e and Brownian motion to the smile and exotic payoffs.', [1, 5, 15, 20, 33, 26, 49, 50, 57, 65]],
    ['Rates and fixed income', 'Curves, duration, short-rate models and the rates desk.', [24, 39, 34, 46, 47, 48, 61, 62, 63, 64]],
    ['Credit, counterparty and capital', 'Default models through IRB capital and XVA.', [25, 44, 45, 71, 72, 82, 83, 84, 87, 88]],
    ['Market risk, stress and ALM', 'VaR and ES, FRTB, stress testing and balance-sheet models.', [27, 85, 86, 89, 90, 22, 91]],
    ['Machine learning', 'Linear algebra and optimisation through deep and reinforcement learning in finance.', [4, 8, 9, 10, 17, 18, 19, 32, 104, 105, 106, 107]],
    ['Statistics for markets', 'Estimation, testing, regression, time series and honest backtests.', [6, 13, 28, 29, 31, 32, 14, 52, 103]],
    ['Insurance and actuarial', 'Survival, point processes, life contingencies and insurance capital.', [16, 21, 36, 41, 42, 43, 92, 93]],
    ['Trading and high frequency', 'Microstructure, execution, market making and signals.', [7, 14, 35, 101, 102, 103, 94]]
  ];
  function viewPath() {
    setTab('path'); cur = { view: 'path' };
    var h = '<div class="phead"><span class="eyebrow">Learning paths</span><h1>Follow a route through the material</h1><p class="sub">Each path lists chapters in the order that makes the next one easy. Tap a step to open its chapter page.</p></div><div class="path">';
    PATHS.forEach(function (p) { h += '<div class="track"><h3 style="margin:0">' + esc(p[0]) + '</h3><p class="small muted" style="margin:.2rem 0 0">' + esc(p[1]) + '</p><div class="steps2">' + p[2].filter(function (id) { return CH[id]; }).map(function (id, i) { return (i ? '<span class="ar">→</span>' : '') + '<a href="#c/' + id + '"><i>' + (i + 1) + '</i>' + esc(short(CH[id].title, 34)) + '</a>'; }).join('') + '</div></div>'; });
    setView(h + '</div>');
  }

  /* ----- search palette ----- */
  var IDX = [];
  ORDER.forEach(function (id) {
    var c = CH[id];
    IDX.push({ g: 'Chapters', tag: chShort(c), t: c.title, d: c.sub, go: '#c/' + id, pk: 'c:' + id, x: (chLabel(c) + ' ch ' + id + ' ' + c.title + ' ' + c.sub).toLowerCase(), w: 3 });
    CHS[id].forEach(function (s) { IDX.push({ g: 'Topics', tag: s.id, t: s.t, d: s.h || s.plain, go: '#t/' + s.id, pk: 's:' + s.id, x: (s.id + ' ' + s.t + ' ' + s.h + ' ' + s.hook + ' ' + s.plain + ' ' + (s.eq || '')).toLowerCase(), w: 2, id: s.id }); });
    c.keys.forEach(function (k) { IDX.push({ g: 'Key results', tag: chShort(c), t: strip(k.h), d: k.t, go: '#c/' + id + '/keys', x: (k.h + ' ' + k.t + ' ' + (k.eq || '')).toLowerCase(), w: 1 }); });
  });
  Object.keys(TERMS).forEach(function (k) { var s = SEC[TERMS[k]]; IDX.push({ g: 'Terms', tag: s.id, t: k, d: 'Defined in ' + s.id + ' ' + s.t, go: '#t/' + s.id, pk: 's:' + s.id, x: k, w: 2.5 }); });
  FILMS.forEach(function (f) { IDX.push({ g: 'Films', tag: 'Film', t: f.title, d: f.sub || '', go: '#films/' + f.id, x: (f.title + ' ' + (f.sub || '') + ' ' + f.subject).toLowerCase(), w: 1.5 }); });
  (window.MFL ? window.MFL.list : []).forEach(function (l) { IDX.push({ g: 'Labs', tag: 'Lab', t: l.t, d: l.feel, go: '#labs/' + l.id, x: (l.t + ' ' + l.feel).toLowerCase(), w: 1.5 }); });
  var palSel = 0, palHits = [];
  function palOpen() { $('#pal').hidden = false; var q = $('#palq'); q.value = ''; palRun(''); setTimeout(function () { q.focus(); }, 10); }
  function palClose() { $('#pal').hidden = true; }
  function palRun(q) {
    q = q.trim().toLowerCase(); var r = $('#palr');
    if (!q) { var last = store.get('last'); palHits = [last].concat(STARTERS).filter(function (id, i, a) { return id && SEC[id] && a.indexOf(id) === i; }).map(function (id) { return IDX.filter(function (y) { return y.id === id; })[0]; }).filter(Boolean); }
    else {
      var ws = q.split(/\s+/);
      palHits = IDX.filter(function (x) { return ws.every(function (w) { return x.x.indexOf(w) >= 0; }); }).map(function (x) {
        var t = x.t.toLowerCase(), sc = x.w; if (x.id === q || x.tag.toLowerCase() === q) sc += 10; if (t === q) sc += 6; else if (t.indexOf(q) === 0) sc += 4; else if (t.indexOf(q) >= 0) sc += 2; return { x: x, s: sc };
      }).sort(function (a, b) { return b.s - a.s; }).slice(0, 40).map(function (y) { return y.x; });
    }
    palSel = 0; var g = null, h = '';
    palHits.forEach(function (x, i) { if (x.g !== g) { g = x.g; h += '<div class="grp">' + (q ? esc(g) : (i === 0 ? 'Suggestions' : '')) + '</div>'; } h += '<button data-i="' + i + '"><span class="tg">' + esc(x.tag) + '</span><span><b>' + esc(x.t) + '</b><small>' + esc(short(x.d, 110)) + '</small></span></button>'; });
    r.innerHTML = h || '<p class="empty" style="padding:1rem">Nothing found. Try a shorter word.</p>';
    palMark();
  }
  function palMark() { $$('#palr button').forEach(function (b) { b.classList.toggle('on', +b.dataset.i === palSel); }); var on = $('#palr button.on'); if (on) on.scrollIntoView({ block: 'nearest' }); }
  function palGo(i, pk) { var x = palHits[i]; if (!x) return; palClose(); if (pk && x.pk) peek(x.pk); else location.hash = x.go; }
  $('#palq').addEventListener('input', function (e) { palRun(e.target.value); });
  $('#palq').addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); palSel = Math.min(palSel + 1, palHits.length - 1); palMark(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); palSel = Math.max(palSel - 1, 0); palMark(); }
    else if (e.key === 'Enter') { e.preventDefault(); palGo(palSel, e.shiftKey); }
    else if (e.key === 'Escape') palClose();
  });
  $('#palr').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) palGo(+b.dataset.i, false); });
  $('#pal').addEventListener('click', function (e) { if (e.target.id === 'pal') palClose(); });
  $('#srch').addEventListener('click', palOpen);
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); palOpen(); return; }
    if (e.key === 'Escape') { if (!$('#sv').hidden) svClose(); else if (!$('#pal').hidden) palClose(); else if (!$('#peek').hidden) closePeek(); else if (!$('#pdfp').hidden) pdfClose(); return; }
    var tg = e.target.tagName; if (tg === 'INPUT' || tg === 'SELECT' || tg === 'TEXTAREA' || !$('#pal').hidden) return;
    if (!$('#sv').hidden) { if (e.key === 'ArrowRight') $('#svn').click(); if (e.key === 'ArrowLeft') $('#svp').click(); return; }
    if (e.key === '/') { e.preventDefault(); palOpen(); return; }
    if (e.key === 'p' || e.key === 'P') { $('#pdfbtn').click(); return; }
    if (cur.view === 'topic') {
      var k = SORDER.indexOf(cur.sid);
      if (e.altKey && e.key === 'ArrowRight' && SORDER[k + 1]) { location.hash = '#t/' + SORDER[k + 1]; return; }
      if (e.altKey && e.key === 'ArrowLeft' && SORDER[k - 1]) { location.hash = '#t/' + SORDER[k - 1]; return; }
      if (e.key === 'ArrowRight' && stepKey(1)) e.preventDefault();
      if (e.key === 'ArrowLeft' && stepKey(-1)) e.preventDefault();
      return;
    }
    if (V._key) V._key(e);
  });

  /* ----- routing ----- */
  window.MFAPP = { store: store, esc: esc, tex: tex, CH: CH, D: D, chLabel: chLabel };
  function route() {
    var h = (location.hash || '#start').slice(1), m;
    V._key = null; closePeek(); svClose();
    if ((m = h.match(/^t\/([\dR]+\.\d+)/))) viewTopic(m[1]);
    else if ((m = h.match(/^c\/(\d+)(?:\/(\w+))?/))) viewChapter(+m[1], m[2]);
    else if ((m = h.match(/^learn(?:\/(\w+))?/))) viewLearn(m[1]);
    else if ((m = h.match(/^deep\/(\d+)/))) viewDeep(+m[1]);
    else if (/^deep/.test(h)) viewDeepList();
    else if ((m = h.match(/^films(?:\/([\w.@-]+))?/))) viewFilms(m[1]);
    else if ((m = h.match(/^slides\/v(\w+)/))) viewSlidesVol(m[1]);
    else if ((m = h.match(/^slides(?:\/(\d+))?/))) viewSlides(m[1] != null ? +m[1] : null);
    else if ((m = h.match(/^labs(?:\/(\w+))?/))) viewLabs(m[1]);
    else if ((m = h.match(/^remember(?:\/(\w+))?(?:\/(\d+))?/))) viewRemember(m[1], m[2]);
    else if ((m = h.match(/^formulas(?:\/(\d+))?/))) viewFormulas(m[1] != null ? +m[1] : null);
    else if ((m = h.match(/^glossary(?:\/(\w))?/))) viewGlossary(m[1]);
    else if (/^library/.test(h)) viewLibrary();
    else if (/^path/.test(h)) viewPath();
    else viewStart();
  }
  window.addEventListener('hashchange', route);
  route();
})();
