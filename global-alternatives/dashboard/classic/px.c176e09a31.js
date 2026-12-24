/* Visual Dashboard parity add-on: brings every Full Depth Dashboard item (modules, deal files, crises, labs,
   films, market pulse, market intelligence, memory wall, flashcards, quiz, chapter reader, deep dives)
   into the classic tabs. It reuses the Full Depth data files in ../ and keeps all state in memory only. */
(function () {
  'use strict';
  var A = window.DASH, D = window.DESK, G = window.GL || [], W = window.W || {}, V = window.V;
  if (!A || !D || !V) return;
  var FULL = '../index.html';
  var FILMS = window.DESK_FILMS || [];
  var S = D.sections, byId = {}, grp = {}, chBy = {}, modsForCh = {};
  S.forEach(function (s) { byId[s.id] = s; if (s.v && !Array.isArray(s.v)) ['title', 'read', 'cap', 'tag'].forEach(function (k) { if (s[k] && !s.v[k]) s.v[k] = s[k]; }); });
  (D.groups || []).forEach(function (g) { grp[g.id] = g; });
  A.ch.forEach(function (c) { chBy[String(c.lab).replace(/^Chapter\s+/i, '').toUpperCase()] = c; });
  S.forEach(function (s) { (s.ch || []).forEach(function (x) { var k = String(x).toUpperCase(); (modsForCh[k] = modsForCh[k] || []).push(s.id); }); });
  var chKey = function (c) { return String(c.lab).replace(/^Chapter\s+/i, '').toUpperCase(); };

  /* ---------- glossary: add the Full Depth terms the classic list lacks ---------- */
  (function () {
    var n = function (s) { return String(s).toLowerCase().replace(/[^a-z0-9]/g, ''); };
    /* some classic term lists were split wrongly from a two-column PDF index: drop the faulty entries, or the whole list when many are faulty */
    var badT = function (g) { return g.k === 'term' && (/^[^.]{1,60}\. [A-Z]/.test(g.t) || g.t.length > 70); };
    var nT = A.gl.filter(function (g) { return g.k === 'term'; }).length, nB = A.gl.filter(badT).length, all = nT && nB / nT > 0.1;
    for (var gi = A.gl.length - 1; gi >= 0; gi--) if (all ? A.gl[gi].k === 'term' : badT(A.gl[gi])) A.gl.splice(gi, 1);
    var have = {}; A.gl.forEach(function (g) { have[n(g.t)] = 1; });
    G.forEach(function (g) {
      if (have[n(g[0])] || !g[1]) return; have[n(g[0])] = 1;
      var cs = (g[2] || []).map(function (x) { var c = chBy[String(x).toUpperCase()]; return c && c.i; }).filter(Boolean);
      A.gl.push({ t: g[0], d: g[1], c: cs, k: 'term' });
    });
    A.gl.sort(function (a, b) { return a.t.localeCompare(b.t, 'en-GB', { sensitivity: 'base' }); });
    (A.kpis || []).forEach(function (k) { if (k[0] === 'Glossary entries') k[1] = A.gl.length.toLocaleString('en-GB'); });
  })();

  /* ---------- the classic picture files (img/) were never deployed: drop references so nothing 404s ---------- */
  (function () { var X = window.VIS; if (!X) return; (X.dd || []).forEach(function (t) { delete t.img; }); var M = X.mem; if (M) (M.fam || M.families || (Array.isArray(M) ? M : [])).forEach(function (F) { delete F.img; ((F.sim && F.sim.slides) || F.slides || []).forEach(function (s) { delete s.img; }); }); })();
  /* ---------- chapter reader configuration (same as the Full Depth Dashboard) ---------- */
  var epFor = function (c) { return c && A.eps.find(function (e) { return e.doc === c.doc; }); };
  window.READER_CFG = {
    base: 'https://sankhaghosh82.github.io/aol-media/' + (A.slug || '') + '/deep/', pdfjs: '../../../embedding-ai-corporate-fx/pdfjs/', fig: window.FIGMAP || {}, ep: epFor,
    slides: function (c) { var f = c.sl && A.files[c.sl]; if (f) return { u: f.u, first: 1 }; var m = window.SLMAP && window.SLMAP[c.i]; var d = A.files.slides; return m && d ? { u: d.u, first: m[0], last: m[1], page: m[0] } : null; },
    pages: function (c, pg) { var f = A.files[c.doc]; if (!f) return null; var off = (f.first || c.p) - 1; return { u: f.u, first: 1, last: f.pages, off: off, page: pg ? Math.max(1, pg - off) : 1 }; }
  };
  window.renderMathIn = window.renderMathIn || function (el) { if (window.renderMathInElement) try { renderMathInElement(el, { delimiters: [{ left: '\\(', right: '\\)', display: false }, { left: '\\[', right: '\\]', display: true }], throwOnError: false }); } catch (e) { } };

  /* ---------- helpers ---------- */
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var md = function (s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<code>$1</code>'); };
  var plain = function (s) { return String(s || '').replace(/\*\*/g, '').replace(/`/g, ''); };
  var srcLink = function (s) { return s ? (s.u ? '<a href="' + esc(s.u) + '" target="_blank" rel="noopener">' + esc(s.n) + '</a>' : esc(s.n)) : ''; };
  var chChip = function (x) { var c = chBy[String(x).toUpperCase()]; return c ? '<button class="chip" data-pxch="' + c.i + '" title="' + esc(c.t) + '">Ch. ' + esc(x) + '</button>' : ''; };
  function texHTML(id, j, p) { var t = (window.TEX || {})[id + '|' + j]; if (t && window.katex) { try { return '<div class="tx" role="math" aria-label="' + esc(p) + '">' + katex.renderToString(t, { displayMode: true, throwOnError: false, strict: false }) + '</div>'; } catch (e) { } } return '<code>' + esc(p) + '</code>'; }
  function vis(v) {
    if (!v) return ''; if (Array.isArray(v)) return v.map(vis).join(''); var inner = '';
    if (v.k && V[v.k]) inner = V[v.k](v.p || {}); else if (v.img) inner = '<img src="' + esc(v.img) + '" alt="' + esc(v.cap || '') + '" loading="lazy">';
    else if (v.flow) inner = '<div class="flow">' + v.flow.map(function (s, i) { return (i ? '<span class="ar">→</span>' : '') + '<div class="st' + (s[2] ? ' hi' : '') + '"><b>' + esc(s[0]) + '</b>' + esc(s[1] || '') + '</div>'; }).join('') + '</div>';
    return '<figure class="fig">' + (v.title ? '<figcaption class="ft">' + md(v.title) + '</figcaption>' : '') + '<div class="pic">' + inner + '</div>' + (v.read ? '<div class="read"><b>How to read it</b>' + md(v.read) + '</div>' : '') + (v.cap ? '<p class="src">' + (v.tag ? '<span class="tag ' + (v.tag === 'Illustrative' ? 'il' : 'ev') + '">' + esc(v.tag) + '</span>' : '') + md(v.cap) + '</p>' : '') + '</figure>';
  }
  function picOnly(v) { if (!v) return ''; if (Array.isArray(v)) v = v[0]; try { return v.k && V[v.k] ? V[v.k](v.p || {}) : ''; } catch (e) { return ''; } }
  function table(t) { if (!t) return ''; return '<div class="tblwrap"><table class="t"><thead><tr>' + t.h.map(function (h) { return '<th>' + md(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + t.r.map(function (r) { return '<tr' + (r.hl ? ' class="hl"' : '') + '>' + (r.c || r).map(function (c) { return '<td>' + md(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' + (t.cap ? '<p class="src">' + md(t.cap) + '</p>' : ''); }

  /* ---------- labs kit (same as the Full Depth Dashboard) ---------- */
  var LK = window.LK = window.LK || {
    f: function (v, d) { return V.fmt(v, d); },
    pct: function (v, d) { return V.fmt(v, d == null ? 1 : d) + '%'; },
    m: function (v, d) { return (v < 0 ? '−' : '') + 'US$' + V.fmt(Math.abs(v), d == null ? 1 : d); },
    make: function (el, cfg) {
      var st = {};
      el.innerHTML = (cfg.intro ? '<p class="small muted">' + md(cfg.intro) + '</p>' : '') + '<div class="ctrls">' + cfg.c.map(function (c) { if (Array.isArray(c[2])) return '<div><label>' + esc(c[1]) + '<select data-k="' + c[0] + '">' + c[2].map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(c[3]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label></div>'; return '<div><label>' + esc(c[1]) + ': <output data-o="' + c[0] + '"></output><input type="range" data-k="' + c[0] + '" min="' + c[2] + '" max="' + c[3] + '" step="' + c[4] + '" value="' + c[5] + '"></label></div>'; }).join('') + '</div><div class="out"></div><div class="wchart"></div><div class="verdict" hidden></div><details class="work"><summary>Working, line by line</summary><div class="tblwrap"><table class="t"><tbody></tbody></table></div></details>';
      var fmts = {}; cfg.c.forEach(function (c) { if (!Array.isArray(c[2])) fmts[c[0]] = c[6] || function (x) { return x; }; });
      var run = function () {
        $$('[data-k]', el).forEach(function (i) { st[i.dataset.k] = i.tagName === 'SELECT' ? (isNaN(+i.value) ? i.value : +i.value) : +i.value; var o = $('[data-o="' + i.dataset.k + '"]', el); if (o) o.textContent = fmts[i.dataset.k](+i.value); });
        var r; try { r = cfg.calc(st); } catch (err) { console.error(err); return; }
        $('.out', el).innerHTML = (r.out || []).map(function (o) { return '<div' + (o[2] ? ' class="' + o[2] + '"' : '') + '><b>' + esc(o[0]) + '</b><span>' + md(o[1]) + '</span></div>'; }).join('');
        $('.wchart', el).innerHTML = r.chart || ''; var vd = $('.verdict', el); vd.hidden = !r.verdict; vd.innerHTML = md(r.verdict || '');
        $('.work tbody', el).innerHTML = (r.steps || []).map(function (s) { return '<tr><td>' + md(s[0]) + '</td><td class="n">' + md(s[1]) + '</td></tr>'; }).join(''); $('.work', el).hidden = !(r.steps || []).length;
      };
      el.addEventListener('input', run); run();
    },
    irr: function (cfs) { var lo = -0.99, hi = 10; var npv = function (r) { return cfs.reduce(function (a, c, i) { return a + c / Math.pow(1 + r, i); }, 0); }; if (npv(lo) * npv(hi) > 0) return NaN; for (var k = 0; k < 200; k++) { var m = (lo + hi) / 2; (npv(lo) * npv(m) <= 0) ? hi = m : lo = m; } return (lo + hi) / 2; }
  };
  function widget(id, full) { var w = W[id]; if (!w) return ''; return '<div class="widget" data-w="' + esc(id) + '"><h3><span>' + esc(w.t) + '</span>' + (full ? '' : '<button class="btn sm" data-pxlab="' + esc(id) + '">Open in Labs</button>') + '</h3>' + (w.d ? '<p class="small">' + md(w.d) + '</p>' : '') + '<div class="wbody"></div></div>'; }
  function mountWidgets(root) { $$('.widget[data-w]', root).forEach(function (el) { if (el.dataset.ok) return; el.dataset.ok = 1; try { W[el.dataset.w].run($('.wbody', el), LK); } catch (e) { console.error('widget', el.dataset.w, e); } }); }

  /* ---------- lazy pictures: draw a module picture only when it scrolls into view ---------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; io.unobserve(e.target); drawPic(e.target); }); }, { rootMargin: '300px' }) : null;
  function drawPic(el) { var s = byId[el.dataset.pic]; if (s && !el.dataset.ok) { el.dataset.ok = 1; el.innerHTML = picOnly(s.v) || '<span class="tiny muted">Open the module for the full picture</span>'; } }
  function lazy(root) { $$('[data-pic]', root).forEach(function (el) { if (el.dataset.ok) return; io ? io.observe(el) : drawPic(el); }); }
  var tile = function (s, extra) { return '<button class="pxtile" data-pxm="' + s.id + '"><div class="pxthumb" data-pic="' + s.id + '"></div><span class="pxcode">' + esc(s.code) + '</span><b>' + esc(s.short || s.t) + '</b>' + (extra || '') + '</button>'; };

  var H = null; /* hooks from app.js */
  function full(hash, label) { return '<a class="btn sm ghost" href="' + FULL + (hash ? '#' + hash : '') + '">' + esc(label || 'Open in the Full Depth Dashboard') + '</a>'; }
  function box(cls, html) { var d = document.createElement('div'); d.className = 'px ' + cls; d.innerHTML = html; return d; }

  /* ---------- module view (the same content as a Full Depth module page) ---------- */
  function modHTML(s) {
    var g = grp[s.g] || {}, i = S.indexOf(s), prev = S[i - 1], next = S[i + 1];
    var chs = (s.ch || []).map(function (x) { return chBy[String(x).toUpperCase()]; }).filter(Boolean);
    var hasDD = window.DD && DD.has(s.id);
    return '<article class="sec card" id="pxart"><div class="pxbar"><p class="eyebrow">' + esc(s.code) + ' · ' + esc(g.t || '') + '</p><span>' + full('learn/' + s.id) + ' <button class="btn sm" data-pxclose>Back to all modules</button></span></div><h2>' + esc(s.t) + '</h2>' + (s.sub ? '<p class="sub">' + md(s.sub) + '</p>' : '') +
      '<nav class="steps" aria-label="Jump to part of this module">' + [['Picture', 'x-pic', 1], ['Play', 'x-play', s.w], ['Idea and cue', 'x-idea', 1], ['Maths', 'x-math', s.m || s.ex], ['What a professional knows', 'x-pro', s.pro || s.err || s.table], ['Deep dive', 'x-dd', hasDD], ['Full primer chapter', 'x-full', chs.length]].filter(function (x) { return x[2]; }).map(function (x) { return '<button type="button" data-pxjump="' + x[1] + '">' + x[0] + '</button>'; }).join('') + '</nav>' +
      '<div class="mvis" id="x-pic">' + vis(s.v) + '</div><div class="ideas" id="x-idea"><div><div class="idea"><span class="lb">The idea in plain words</span>' + md(s.idea) + '</div>' + (s.cue ? '<div class="cue"><span class="lb">Memory cue</span>' + md(s.cue) + '</div>' : '') + '</div><div>' + (s.nums ? '<div class="nums">' + s.nums.map(function (n) { return '<div><b>' + esc(n[0]) + '</b><span>' + md(n[1]) + '</span>' + (n[2] ? '<span class="src">' + srcLink(n[2]) + '</span>' : '') + '</div>'; }).join('') + '</div>' : '') + '</div></div>' +
      (s.v2 ? '<div class="grid2" style="margin-top:1rem">' + (Array.isArray(s.v2) ? s.v2 : [s.v2]).map(vis).join('') + '</div>' : '') +
      '<div id="x-play">' + (s.w ? (Array.isArray(s.w) ? s.w : [s.w]) : []).map(function (w) { return widget(w); }).join('') + '</div>' +
      (s.pts ? '<h4>How it works</h4><ul class="pts">' + s.pts.map(function (p) { return '<li>' + md(p) + '</li>'; }).join('') + '</ul>' : '') +
      '<div class="deep" id="x-math">' +
      (s.m ? '<div class="dcard math"><h4>The maths</h4>' + s.m.map(function (m, j) { return '<div class="eq">' + texHTML(s.id, j, m[0]) + '<span>' + md(m[1]) + '</span></div>'; }).join('') + '</div>' : '') +
      (s.ex ? '<div class="dcard exw"><h4>Worked example' + (s.ex.t ? ': ' + esc(s.ex.t) : '') + '</h4>' + (s.ex.intro ? '<p class="small">' + md(s.ex.intro) + '</p>' : '') + '<div class="tblwrap"><table class="t ex"><tbody>' + s.ex.rows.map(function (r) { return '<tr><td>' + md(r[0]) + '</td><td class="n">' + md(r[1]) + '</td><td class="n"><b>' + md(r[2] || '') + '</b></td></tr>'; }).join('') + '</tbody></table></div>' + (s.ex.r ? '<p class="verdict">' + md(s.ex.r) + '</p>' : '') + '</div>' : '') +
      (s.pro ? '<div class="dcard" id="x-pro"><h4>What a professional knows</h4><ul class="pts">' + s.pro.map(function (p) { return '<li>' + md(p) + '</li>'; }).join('') + '</ul></div>' : '') +
      (s.err ? '<div class="dcard warn"' + (s.pro ? '' : ' id="x-pro"') + '><h4>The common mistake</h4><p>' + md(s.err) + '</p></div>' : '') + '</div>' + table(s.table) +
      (s.qa ? '<h4>Check yourself</h4><div class="qa">' + s.qa.map(function (q) { return '<details><summary>' + md(q[0]) + '</summary><p>' + md(q[1]) + '</p></details>'; }).join('') + '</div>' : '') +
      (hasDD ? '<section class="ddsec" id="x-dd" aria-label="Deep dive"><h4 class="fh">Deep dive: ' + esc(s.t) + '</h4><p class="small muted">The mechanism step by step, the maths derived line by line, worked examples with their numbers, the traps, and a recall check.</p><div class="ddbody"></div></section>' : '') +
      (chs.length ? '<div id="x-full" class="fullch"><h4 class="fh">The primer chapter, in full</h4><p class="small muted">Every section, exhibit, table and worked example from the primer, plus the chapter slides, the printed pages and the audio.</p><div class="pill-row">' + chs.map(function (c, k) { return '<button class="btn sm" data-pxrd="' + k + '" aria-pressed="false">Read ' + esc(c.lab) + ': ' + esc(c.t) + '</button>'; }).join('') + '<button class="btn sm ghost" data-pxch="' + chs[0].i + '">Open in the Chapter atlas</button></div>' + chs.map(function (c, k) { return '<div class="reader card" data-rch="' + k + '" hidden></div>'; }).join('') + '</div>' : '') +
      (s.src ? '<p class="src">Sources: ' + s.src.map(srcLink).join(' · ') + '</p>' : '') +
      '<div class="pager">' + (prev ? '<button class="btn" data-pxm="' + prev.id + '">← ' + esc(prev.code) + ' ' + esc(prev.t) + '</button>' : '<span></span>') + (next ? '<button class="btn" data-pxm="' + next.id + '">' + esc(next.code) + ' ' + esc(next.t) + ' →</button>' : '<span></span>') + '</div></article>';
  }
  function openMod(id) {
    var s = byId[id]; if (!s || !H) return;
    H.setTab('deep', true); var host = $('#pxmod'); if (!host) return;
    host.hidden = false; $('#pxgal').hidden = true; host.innerHTML = modHTML(s);
    var chs = (s.ch || []).map(function (x) { return chBy[String(x).toUpperCase()]; }).filter(Boolean);
    mountWidgets(host);
    if (window.DD && DD.has(s.id)) DD.mount($('.ddbody', host), s.id, { byId: byId, hasCh: chs.length > 0, after: function (el) { $$('[data-jump]', el).forEach(function (b) { b.onclick = function () { var t = document.getElementById(b.dataset.jump.replace(/^j-/, 'x-')); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; }); } });
    $$('[data-pxrd]', host).forEach(function (b) { b.onclick = function () { var k = +b.dataset.pxrd; $$('[data-pxrd]', host).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); $$('.reader[data-rch]', host).forEach(function (r) { r.hidden = +r.dataset.rch !== k; }); var r = $('.reader[data-rch="' + k + '"]', host); if (!r.dataset.pxok && window.RD) { r.dataset.pxok = 1; RD.mount(r, chs[k]); } }; });
    if (window.renderMathIn) renderMathIn(host);
    history.replaceState(null, '', '#mod/' + s.id);
    host.scrollIntoView({ block: 'start' });
  }

  /* ---------- tab add-ons ---------- */
  var SHELF = (D.shelves || []).map(function (x) { return ', the ' + x.label.toLowerCase(); }).join('');
  var TABNOTE = [
    ['Overview', 'the question the primer answers, the whole primer on one map, the learning path and the key numbers with their sources.'],
    ['Deep dives', 'every module' + SHELF + ': a picture, the idea in plain words and a memory cue first; one tap opens the maths, the worked example, what a professional knows, the common mistake, the deep dive and the full chapter.'],
    ['Jargon trainer', 'the hardest words, explained and tested.'],
    ['Flowcharts', 'every process picture: chains, sequences, trees, waterfalls and timelines.'],
    ['Charts', 'every comparison and number picture' + (D.pulse ? ', the market pulse' : '') + (D.intel ? ' and the ' + D.intel.desks.length + ' market intelligence desks' : '') + '.'],
    ['Remember', 'the memory wall: each aid has a picture, an idea and a cue, for every module.'],
    ['Memory lab', 'spaced recall of the key ideas.'],
    ['Chapter atlas', 'all ' + A.ch.length + ' chapters with pages, audio, the modules that explain them and the full chapter reader.'],
    ['Labs', 'interactive calculators with line-by-line working.'],
    ['Glossary A–Z', A.gl.length.toLocaleString('en-GB') + ' terms and abbreviations.'],
    ['Memory gym', 'practice decks, ' + (D.cards || []).length + ' desk flashcards and a ' + (D.quiz || []).length + '-question quiz.'],
    ['Chapters and audio', 'every audio episode with its chapter markers, and all ' + FILMS.length + ' films with their scene-by-scene transcripts.'],
    ['How to use', 'this guide and a study plan.'],
    ['Search everything', 'chapters, sections, modules, memory aids, labs, glossary and audio.']
  ];
  function howCard() {
    return '<div class="card pxhow"><p class="eyebrow">How to use this Visual Dashboard</p><h2>Pictures first, full depth one tap away</h2><p class="small">This dashboard holds the same information as the Full Depth Dashboard, shown visually with little text. Tap any picture, tile or chip to open the full module, chapter or lab.</p><ul class="pxtabs">' + TABNOTE.map(function (t) { return '<li><b>' + esc(t[0]) + ':</b> ' + esc(t[1]) + '</li>'; }).join('') + '</ul><p class="small muted">The opening pages (the map and key for the whole work) sit first in the Full Depth Chapter atlas.</p><p class="pill-row"><a class="btn pri" href="' + FULL + '">Open the Full Depth Dashboard</a>' + full('atlas', 'Opening pages in the Full Depth atlas') + '</p></div>';
  }
  var AFTER = {};
  AFTER.start = function (P) {
    var h = D.hero || {};
    P.insertBefore(box('pxstart', howCard()), P.firstChild);
    var lanes = (D.mapLanes || []).map(function (L, li) { return '<div class="lane"><p class="eyebrow">' + (li + 1) + ' · ' + esc(L[0]) + '</p>' + L[1].map(function (id) { var g = grp[id]; if (!g) return ''; var ms = S.filter(function (s) { return s.g === g.id; }); return '<button class="lg" style="--c:' + V.col(g.c) + '" data-pxm="' + (ms[0] ? ms[0].id : '') + '"><b>' + esc(g.short || g.t) + '</b><span class="tiny">' + ms.length + ' ' + (g.shelf ? 'files' : 'modules') + (g.vol ? ' · ' + esc(g.vol) : '') + '</span><span class="lgm">' + ms.slice(0, 3).map(function (s) { return esc(s.short || s.t); }).join(' · ') + '</span></button>'; }).join('') + (L[2] ? '<p class="tiny muted lnote">' + md(L[2]) + '</p>' : '') + '</div>'; }).join('');
    P.appendChild(box('pxover', '<div class="hero card"><div><p class="eyebrow">The question this primer answers</p><h2>' + md(h.q) + '</h2><p>' + md(h.a) + '</p></div>' + (D.heroV ? '<div>' + vis(D.heroV) + '</div>' : '') + '</div>' +
      '<div class="card"><h2>Key numbers</h2><div class="kpis">' + (D.kpis || []).map(function (k) { return '<div class="kpi"><b>' + esc(k.v) + '</b><span>' + md(k.l) + '</span>' + (k.s ? '<span class="src">' + srcLink(k.s) + '</span>' : '') + '</div>'; }).join('') + '</div>' + (D.asof ? '<p class="src">' + md(D.asof) + '</p>' : '') + '</div>' +
      (D.arch ? '<div class="card"><h2>The machine in one picture</h2><p class="muted small">' + md(D.arch.sub) + '</p><div class="arch">' + D.arch.boxes.map(function (b, i) { return (i ? '<span class="arr">→</span>' : '') + '<div class="box"><h3>' + esc(b.t) + '</h3><ul>' + b.p.map(function (x) { return '<li>' + md(x) + '</li>'; }).join('') + '</ul></div>'; }).join('') + '</div>' + vis(D.archV) + '</div>' : '') +
      '<div class="card"><h2>The whole primer on one page</h2><p class="muted small">Read left to right: each column is a stage, each tile one part of the primer. Tap a tile to open its first module.</p><div class="lanes">' + lanes + '</div></div>' +
      '<div class="card"><h2>The learning path</h2><p class="muted small">' + md(D.pathNote || '') + '</p><div class="levels">' + D.levels.map(function (l) { return '<div class="level"><p class="eyebrow">' + esc(l.code) + '</p><h3>' + esc(l.t) + '</h3><p class="small muted">' + md(l.goal) + '</p><ol>' + l.mods.map(function (m) { return byId[m] ? '<li><button data-pxm="' + m + '">' + esc(byId[m].code) + ' ' + esc(byId[m].t) + '</button></li>' : ''; }).join('') + '</ol><p class="exit">' + md(l.exit) + '</p></div>'; }).join('') + '</div></div>'));
  };
  AFTER.deep = function (P) {
    var groups = D.groups.map(function (g) { var ms = S.filter(function (s) { return s.g === g.id; }); if (!ms.length) return ''; var sh = (D.shelves || []).find(function (x) { return x.g === g.id; }); return '<div class="pxgrp" data-g="' + g.id + '"><h3 style="--c:' + V.col(g.c) + '"><span class="pxdot"></span>' + esc(sh ? sh.label : g.t) + ' <span class="tiny muted">' + ms.length + (g.shelf || sh ? ' files' : ' modules') + (g.vol ? ' · Primer ' + esc(g.vol) : '') + '</span></h3>' + (sh && sh.intro ? '<p class="small muted">' + md(sh.intro) + '</p>' : g.sub ? '<p class="tiny muted">' + md(g.sub) + '</p>' : '') + (sh && sh.v ? '<details class="pxmore"><summary>The picture for this shelf</summary>' + vis(sh.v) + '</details>' : '') + '<div class="pxgrid">' + ms.map(function (s) { return tile(s, '<span class="pxcue">' + md(s.cue || '') + '</span>'); }).join('') + '</div></div>'; }).join('');
    var el = box('pxdeep', '<div class="card"><p class="eyebrow">All ' + S.length + ' modules' + esc(SHELF) + '</p><h2>Every module as a picture</h2><p class="small muted">Tap a tile for the full module: picture, plain idea, memory cue, maths, worked example, what a professional knows, the common mistake, the deep dive and the full chapter. The ' + (window.DD_IDS || []).length + ' modules marked "Deep dive" carry an extra step-by-step deep dive.</p><input id="pxmq" class="field" type="search" placeholder="Filter modules" aria-label="Filter modules" style="max-width:24rem"><div class="chips" style="margin-top:.5rem">' + D.groups.map(function (g) { var sh = (D.shelves || []).find(function (x) { return x.g === g.id; }); return '<button data-pxg="' + g.id + '">' + esc(sh ? sh.label : g.short || g.t) + '</button>'; }).join('') + '</div></div><div id="pxmod" hidden></div><div id="pxgal">' + groups + '</div>');
    P.insertBefore(el, P.firstChild);
    $$('.pxtile', el).forEach(function (b) { if (window.DD && DD.has(b.dataset.pxm)) b.insertAdjacentHTML('beforeend', '<span class="tag ev">Deep dive</span>'); });
    $('#pxmq').addEventListener('input', function (e) { var q = e.target.value.toLowerCase().trim(); $('#pxmod').hidden = true; $('#pxgal').hidden = false; $$('.pxtile', el).forEach(function (b) { var s = byId[b.dataset.pxm]; b.hidden = q && (s.t + ' ' + s.code + ' ' + (s.sub || '') + ' ' + (s.idea || '') + ' ' + (s.cue || '')).toLowerCase().indexOf(q) < 0; }); $$('.pxgrp', el).forEach(function (g) { g.hidden = !$$('.pxtile', g).some(function (b) { return !b.hidden; }); }); });
    lazy(el);
  };
  var FLOWK = { chain: 1, seq: 1, cycle: 1, tree: 1, wf: 1, hub: 1, tl: 1 };
  function kindGallery(P, cls, title, note, test) {
    var ms = S.filter(function (s) { var v = Array.isArray(s.v) ? s.v[0] : s.v; return v && test(v.k); });
    var el = box(cls, '<div class="card"><h2>' + esc(title) + '</h2><p class="small muted">' + esc(note) + '</p><div class="pxgrid wide">' + ms.map(function (s) { var v = Array.isArray(s.v) ? s.v[0] : s.v; return tile(s, '<span class="pxcue">' + md(v.title || s.cue || '') + '</span>'); }).join('') + '</div></div>');
    P.appendChild(el); lazy(el); return ms.length;
  }
  AFTER.flows = function (P) { kindGallery(P, 'pxflows', 'Every process picture from the modules', 'Chains, sequences, cycles, trees, hubs, waterfalls and timelines. Tap a picture for the full module.', function (k) { return FLOWK[k]; }); };
  AFTER.charts = function (P) {
    kindGallery(P, 'pxcharts', 'Every comparison and number picture from the modules', 'Bars, lines, matrices, quadrants, stacks, maps and comparisons. Tap a picture for the full module.', function (k) { return k && !FLOWK[k]; });
    var w = D.pulse;
    if (w) P.appendChild(box('pxpulse', '<div class="card"><p class="eyebrow">' + esc(w.week) + '</p><h2>' + esc(w.title) + '</h2><p>' + md(w.sum) + '</p>' + (w.watch ? '<div class="cue"><span class="lb">What to watch next</span>' + md(w.watch) + '</div>' : '') + '</div>' + (w.v ? '<div class="card">' + vis(w.v) + '</div>' : '') +
      '<div class="wk">' + w.vars.map(function (v) { return '<div class="v ' + (v.sc > 0 ? 'p' : v.sc < 0 ? 'n' : '') + '"><p class="eyebrow">' + esc(v.m) + '</p><h3>' + esc(v.n) + '</h3><b class="big">' + esc(v.v) + '</b> <span class="small ' + (v.sc > 0 ? 'up' : v.sc < 0 ? 'down' : 'flat') + '">' + esc(v.d || '') + '</span><div class="gauge"><i style="left:' + (50 + (v.sc || 0) * 25) + '%"></i></div><p class="tiny muted">' + esc(v.gl || '') + '</p><details class="pxmore"><summary>Why it matters</summary><p class="small">' + md(v.why) + '</p></details>' + (v.go && byId[v.go] ? '<button class="btn sm" data-pxm="' + v.go + '">Explain it: ' + esc(byId[v.go].code) + '</button>' : '') + '<p class="src">' + srcLink(v.s) + '</p></div>'; }).join('') + '</div><details class="card pxmore"><summary><b>How to read this board</b></summary><p class="small">' + md(w.method) + '</p></details>'));
    if (D.intel) { P.appendChild(box('pxintel', intelHTML())); intelOpen(D.intel.desks[0].id); }
    var PR = window.PERF_R || {};
    [['perf', 'Perfection finder', 'How security is created and perfected in each jurisdiction, asset by asset.'], ['regimes', 'Insolvency regime comparison', 'How each insolvency system ranks and binds creditors, side by side.']].forEach(function (t) {
      if (!PR[t[0]]) return; var el = box('pxperf', '<details class="card pxbig"><summary><b>' + esc(t[1]) + '</b><span class="small muted"> · ' + esc(t[2]) + '</span></summary><div class="pxperfbody"></div></details>'); P.appendChild(el);
      var d = $('details', el); d.addEventListener('toggle', function () { if (d.open && !d.dataset.ok) { d.dataset.ok = 1; try { PR[t[0]]($('.pxperfbody', el)); if (window.renderMathIn) renderMathIn(el); } catch (e) { console.error(e); } } });
    });
  };
  AFTER.remember = function (P) {
    P.appendChild(box('pxrem', '<div class="card"><h2>Memory wall</h2><p class="muted small">One picture, one phrase, one idea. Read the wall once a day for a week, then test yourself in the Memory gym.</p><div class="mn">' + (D.mnemonics || []).map(function (m) { return '<div class="m"><div class="pc">' + esc(m.pic) + '</div><div class="ph">' + md(m.cue) + '</div><p class="small">' + md(m.idea) + '</p>' + (m.go && byId[m.go] ? '<button class="btn sm" data-pxm="' + m.go + '">Module ' + esc(byId[m.go].code) + '</button>' : '') + '</div>'; }).join('') + '</div></div>' +
      '<div class="card"><h2>A memory card for every module</h2><p class="muted small">Each card has the module picture, the idea in plain words and the memory cue. Tap a card for the full module.</p><div class="pxgrid wide">' + S.map(function (s) { return '<button class="pxtile pxmem" data-pxm="' + s.id + '"><div class="pxthumb" data-pic="' + s.id + '"></div><span class="pxcode">' + esc(s.code) + '</span><b>' + esc(s.short || s.t) + '</b><span class="pxidea">' + md(s.idea) + '</span>' + (s.cue ? '<span class="pxcue"><i>Cue:</i> ' + md(s.cue) + '</span>' : '') + '</button>'; }).join('') + '</div></div>'));
    lazy(P);
  };
  AFTER.labs = function (P) {
    var ids = Object.keys(W); var cats = []; ids.forEach(function (i) { var c = W[i].cat || 'Labs'; if (cats.indexOf(c) < 0) cats.push(c); });
    P.appendChild(box('pxlabs', '<div class="card"><h2>' + ids.length + ' more labs: move a slider, watch the number and read the working</h2><p class="muted small">The same labs as the Full Depth Dashboard. Defaults reproduce the primer\'s running example where there is one. Outputs are illustrative; the working table shows every step.</p><div class="chips">' + ids.map(function (i) { return '<button data-pxlab="' + i + '">' + esc(W[i].t) + '</button>'; }).join('') + '</div></div>' +
      cats.map(function (c) { return '<h3 class="cat">' + esc(c) + '</h3>' + ids.filter(function (i) { return (W[i].cat || 'Labs') === c; }).map(function (i) { return '<details class="labd card" id="pxlab-' + i + '"><summary><b>' + esc(W[i].t) + '</b><span class="small muted"> · ' + md(W[i].d || '') + '</span></summary><div class="widget" data-w="' + i + '" style="border:0;padding:0"><div class="wbody"></div></div>' + (W[i].ch ? '<p class="src">Primer: ' + W[i].ch.map(chChip).join(' ') + '</p>' : '') + (W[i].how ? '<div class="read"><b>What it teaches</b>' + md(W[i].how) + '</div>' : '') + '<p>' + full('labs/' + i) + '</p></details>'; }).join(''); }).join('')));
    $$('details.labd', P).forEach(function (d) { d.addEventListener('toggle', function () { if (d.open) mountWidgets(d); }); });
  };
  AFTER.gym = function (P) {
    var cards = (D.cards || []).slice(), quiz = D.quiz || [];
    var el = box('pxgym', '<div class="grid2"><div class="card"><h2>Desk flashcards</h2><p class="tiny muted"><span id="pxfcn"></span> · <select id="pxfcdeck" aria-label="Choose a deck"><option value="core">Desk cards (' + cards.length + ')</option><option value="gl">Random glossary terms</option></select></p><div class="flash card" id="pxfc" tabindex="0"></div><div class="pill-row" style="margin-top:.6rem"><button class="btn" id="pxfcp">← Previous</button><button class="btn pri" id="pxfcf">Flip</button><button class="btn" id="pxfcnx">Next →</button><button class="btn" id="pxfcs">Shuffle</button></div></div><div class="card quiz"><h2>Quiz</h2><p class="tiny muted" id="pxqzs"></p><div id="pxqz"></div></div></div><p class="tiny muted">Scores here are kept in memory only and reset when you reload the page.</p>');
    P.appendChild(el);
    var deck = cards, i = 0, fl = false, fc = $('#pxfc');
    var draw = function () { var c = deck[i]; if (!c) return; fc.innerHTML = fl ? '<div><p class="tiny muted">Answer</p><p class="a">' + md(c[1]) + '</p></div>' : '<div><p class="tiny muted">Question</p><p>' + md(c[0]) + '</p></div>'; $('#pxfcn').textContent = 'Card ' + (i + 1) + ' of ' + deck.length; };
    var mkGl = function () { var a = []; for (var k = 0; k < 40 && G.length; k++) { var g = G[Math.floor(Math.random() * G.length)]; if (g[1] && g[1].length > 20) a.push(['What is: ' + g[0] + '?', g[1]]); } return a; };
    $('#pxfcdeck').onchange = function (e) { deck = e.target.value === 'gl' ? mkGl() : cards; i = 0; fl = false; draw(); };
    fc.onclick = $('#pxfcf').onclick = function () { fl = !fl; draw(); }; $('#pxfcnx').onclick = function () { i = (i + 1) % deck.length; fl = false; draw(); }; $('#pxfcp').onclick = function () { i = (i - 1 + deck.length) % deck.length; fl = false; draw(); }; $('#pxfcs').onclick = function () { deck = deck.slice().sort(function () { return Math.random() - .5; }); i = 0; fl = false; draw(); }; draw();
    var qi = 0, score = 0, ans = 0, qz = $('#pxqz');
    var qd = function () { var q = quiz[qi]; if (!q) return; $('#pxqzs').textContent = 'Question ' + (qi + 1) + ' of ' + quiz.length + ' · score ' + score + '/' + ans; qz.innerHTML = '<p><b>' + md(q.q) + '</b></p>' + q.o.map(function (o, k) { return '<button class="opt" data-k="' + k + '">' + md(o) + '</button>'; }).join('') + '<div id="pxqwhy"></div><div class="pill-row" style="margin-top:.5rem"><button class="btn" id="pxqnext">Next question →</button>' + (q.go && byId[q.go] ? '<button class="btn sm" data-pxm="' + q.go + '">Revise ' + esc(byId[q.go].code) + '</button>' : '') + '</div>'; delete qz.dataset.a;
      $$('.opt', qz).forEach(function (b) { b.onclick = function () { if (qz.dataset.a) return; qz.dataset.a = 1; var k = +b.dataset.k; ans++; if (k === q.a) score++; b.classList.add(k === q.a ? 'ok' : 'no'); $$('.opt', qz)[q.a].classList.add('ok'); $('#pxqwhy').innerHTML = '<p class="verdict">' + (k === q.a ? 'Right. ' : 'Not quite. ') + md(q.why) + '</p>'; $('#pxqzs').textContent = 'Question ' + (qi + 1) + ' of ' + quiz.length + ' · score ' + score + '/' + ans; }; });
      $('#pxqnext').onclick = function () { qi = (qi + 1) % quiz.length; qd(); }; };
    qd();
  };
  AFTER.guide = function (P) {
    P.insertBefore(box('pxguide', howCard() + (D.howto ? '<div class="card"><h2>A study plan</h2><div class="tblwrap"><table class="t"><tbody>' + D.howto.map(function (r) { return '<tr><td><b>' + esc(r[0]) + '</b></td><td>' + md(r[1]) + '</td></tr>'; }).join('') + '</tbody></table></div></div>' : '')), P.firstChild);
  };
  AFTER.search = function (P) {
    var sq = $('#sq'), card = sq && sq.closest('.card'); if (!card) return;
    var res = document.createElement('div'); res.className = 'px pxsres'; card.insertBefore(res, $('#scount'));
    var run = function () {
      var q = sq.value.toLowerCase().trim(); if (q.length < 2) { res.innerHTML = ''; return; }
      var hit = function (t) { return String(t || '').toLowerCase().indexOf(q) >= 0; };
      var ms = S.filter(function (s) { return hit(s.t) || hit(s.code) || hit(s.sub) || hit(s.idea) || hit(s.cue) || hit((s.pts || []).join(' ')) || hit((s.pro || []).join(' ')) || hit(s.err); }).slice(0, 24);
      var mn = (D.mnemonics || []).filter(function (m) { return hit(m.cue) || hit(m.idea) || hit(m.pic); }).slice(0, 8);
      var ls = Object.keys(W).filter(function (k) { return hit(W[k].t) || hit(W[k].d) || hit(W[k].how); });
      var pv = D.pulse ? D.pulse.vars.filter(function (v) { return hit(v.n) || hit(v.why) || hit(v.m); }) : [];
      res.innerHTML = (ms.length + mn.length + ls.length + pv.length) ? '<p class="small muted">Modules, memory aids, labs and market readings</p><div class="chips">' + ms.map(function (s) { return '<button data-pxm="' + s.id + '">Module ' + esc(s.code) + ': ' + esc(s.t) + '</button>'; }).join('') + mn.map(function (m) { return '<button data-pxtab="remember">Memory aid: ' + esc(plain(m.cue)) + '</button>'; }).join('') + ls.map(function (k) { return '<button data-pxlab="' + k + '">Lab: ' + esc(W[k].t) + '</button>'; }).join('') + pv.map(function (v) { return '<button data-pxtab="charts">Market pulse: ' + esc(v.n) + '</button>'; }).join('') + '</div>' : '';
    };
    var run2 = function () {
      run(); var q = sq.value.toLowerCase().trim(); if (q.length < 2) return;
      var hit = function (t) { return String(t || '').toLowerCase().indexOf(q) >= 0; };
      var fl = []; FILMS.forEach(function (f, i) { if (hit(f.name) || (f.slides || []).some(function (x) { return hit(x.title); })) fl.push(i); });
      var mi = D.intel ? D.intel.desks.filter(function (d) { return hit(d.t) || hit(d.verdict) || hit(d.grp); }) : [];
      if (fl.length + mi.length) res.insertAdjacentHTML('beforeend', '<p class="small muted">Films and market intelligence</p><div class="chips">' + fl.slice(0, 12).map(function (i) { return '<button data-pxfi="' + i + '">Film: ' + esc(FILMS[i].name) + '</button>'; }).join('') + mi.map(function (d) { return '<button data-pxmi="' + esc(d.id) + '">Market intelligence: ' + esc(d.t) + '</button>'; }).join('') + '</div>');
    };
    sq.addEventListener('input', run2); run2();
  };
  AFTER.audio = function (P) { P.insertBefore(box('pxaudio', '<div class="card"><p class="small">Every chapter also has a full reader with its slides, printed pages and audio in the Chapter atlas. ' + full('atlas', 'Primer, deck and podcast in the Full Depth Dashboard') + '</p></div>'), P.firstChild);  if (FILMS.length) P.insertBefore(box('pxfilmw', filmsHTML()), P.children[1] || null); };

  /* ---------- market intelligence desks (same content as the Full Depth intel tab) ---------- */
  function intelHTML() {
    var I = D.intel; if (!I || !I.desks || !I.desks.length) return '';
    var TL = { stress: 'Under stress', strain: 'Strained', mixed: 'Mixed', firm: 'Firm', hot: 'Running hot' };
    var Ds = I.desks, grps = []; Ds.forEach(function (d) { if (grps.indexOf(d.grp) < 0) grps.push(d.grp); });
    var t = function (d) { return '<button class="mi-t ' + esc(d.temp) + '" data-pxmi="' + esc(d.id) + '"><span class="mi-tn">' + esc(d.t) + '</span><span class="mi-tk">' + (d.kpis && d.kpis[0] ? '<b>' + esc(d.kpis[0].v) + '</b> ' + esc(d.kpis[0].l) : '') + '</span><span class="mi-tt">' + (TL[d.temp] || '') + '</span></button>'; };
    return '<div class="card"><p class="eyebrow">' + esc(I.eyebrow || 'Market intelligence') + '</p><h2>' + esc(I.title) + '</h2><p>' + md(I.lede) + '</p><div class="mi-leg">' + Object.keys(TL).filter(function (k) { return Ds.some(function (d) { return d.temp === k; }); }).map(function (k) { return '<span class="mi-l ' + k + '">' + TL[k] + '</span>'; }).join('') + '</div><p class="tiny muted">' + md(I.method || '') + '</p></div>' +
      '<div class="card mi-board">' + grps.map(function (g) { return '<div class="mi-g"><p class="eyebrow">' + esc(g) + '</p><div class="mi-row">' + Ds.filter(function (d) { return d.grp === g; }).map(t).join('') + '</div></div>'; }).join('') + '</div><div id="pxmi-d"></div>';
  }
  function intelOpen(id) {
    var I = D.intel, Ds = I.desks, d = Ds.filter(function (x) { return x.id === id; })[0] || Ds[0], host = $('#pxmi-d'); if (!host) return;
    var TL = { stress: 'Under stress', strain: 'Strained', mixed: 'Mixed', firm: 'Firm', hot: 'Running hot' };
    var ST = { live: 'In force', prop: 'Proposed', cons: 'Consultation', pend: 'Pending', done: 'Final' };
    var src = function (x) { return Array.isArray(x) ? x.map(srcLink).join('; ') : srcLink(x); };
    var list = function (h, a, cls) { return a && a.length ? '<div class="mi-b ' + (cls || '') + '"><h4>' + h + '</h4><ul>' + a.map(function (x) { return typeof x === 'string' ? '<li>' + md(x) + '</li>' : '<li>' + (x.d ? '<span class="mi-dt">' + esc(x.d) + '</span>' : '') + (x.st ? '<span class="mi-st ' + esc(x.st) + '">' + esc(ST[x.st] || x.st) + '</span>' : '') + md(x.x) + (x.s ? ' <span class="src">' + src(x.s) + '</span>' : '') + '</li>'; }).join('') + '</ul></div>' : ''; };
    $$('[data-pxmi]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.pxmi === d.id); });
    host.innerHTML = '<article class="card mi-desk ' + esc(d.temp) + '"><p class="eyebrow">' + esc(d.grp) + ' · <span class="mi-l ' + esc(d.temp) + '">' + (TL[d.temp] || '') + '</span></p><h2>' + esc(d.t) + '</h2><p class="sub">' + md(d.verdict) + '</p>' +
      '<div class="mi-k">' + (d.kpis || []).map(function (k) { return '<div class="mi-kp"><b>' + esc(k.v) + '</b><span>' + md(k.l) + '</span>' + (k.d ? '<span class="tiny muted">' + esc(k.d) + '</span>' : '') + '<span class="src">' + src(k.s) + '</span></div>'; }).join('') + '</div>' +
      (d.v ? '<div class="mi-v">' + vis(d.v) + '</div>' : '') +
      '<div class="mi-cols">' + list('What experts are debating', d.talk) + list('Rules and regulators', d.reg, 'reg') + list('Stress, deals and events', d.ev, 'ev') + '</div>' +
      (d.since && d.since.length ? list('Since the primer: ' + esc(I.sinceLab || 'latest reporting'), d.since, 'since') : '') +
      (d.watch ? '<div class="cue"><span class="lb">What to watch next</span>' + md(d.watch) + '</div>' : '') +
      '<p class="mi-go">' + (d.ch || []).map(chChip).join('') + (d.go || []).filter(function (g) { return byId[g]; }).map(function (g) { return '<button class="btn sm" data-pxm="' + esc(g) + '">Module ' + esc(byId[g].code) + '</button>'; }).join('') + ' ' + full('intel/' + d.id, 'Open in the Full Depth Dashboard') + '</p></article>';
  }

  /* ---------- films (same films and transcripts as the Full Depth Films tab) ---------- */
  var film = -1;
  function filmsHTML() {
    if (!FILMS.length) return '';
    var btn = function (f, i) { var n = f.name.split(':'); return '<button type="button" data-pxfi="' + i + '"><b>' + esc(n[0]) + '</b><span>' + esc(n.slice(1).join(':').trim()) + '</span><i>' + Math.round((f.dur || 0) / 60) + ' min' + (f.long ? ' · full' : '') + '</i></button>'; };
    var L = [], Rc = []; FILMS.forEach(function (f, i) { (f.long ? L : Rc).push(btn(f, i)); });
    return '<div class="card pxfilms" id="pxfilms"><p class="eyebrow">Films</p><h2>' + (L.length ? L.length + ' full-length films and ' + Rc.length + ' recaps' : FILMS.length + ' narrated films') + '</h2><p class="small muted">Full-length films walk through every module at primer depth; recaps cover a module group at speed. Pick a film, then tap any scene to jump to it. The transcript of the current scene appears under the video.</p>' +
      (L.length ? '<p class="fpk">Full-length films</p><div class="filmpick fplong">' + L.join('') + '</div>' : '') + (Rc.length ? '<details class="fprecap"><summary>' + Rc.length + ' recap films</summary><div class="filmpick">' + Rc.join('') + '</div></details>' : '') +
      '<div class="viewer" id="pxviewer" hidden><div class="vmain"><video id="pxvid" controls preload="none" playsinline></video><div class="say" id="pxsay"></div></div><div class="vside"><input type="search" id="pxscq" placeholder="Find a scene or term" aria-label="Find a scene"><div class="chaps" id="pxchaps"></div></div></div></div>';
  }
  function filmScenes() {
    var f = FILMS[film]; if (!f) return; var q = ($('#pxscq').value || '').toLowerCase().trim();
    $('#pxchaps').innerHTML = (f.slides || []).map(function (s, j) { return (!q || (s.title + ' ' + (s.say || '')).toLowerCase().indexOf(q) >= 0) ? '<button data-pxt="' + s.t + '" data-j="' + j + '"><span class="tiny muted">' + V.fmt(Math.floor(s.t / 60), 0) + ':' + ('0' + Math.floor(s.t % 60)).slice(-2) + '</span> ' + esc(s.title) + '</button>' : ''; }).join('');
  }
  function filmLoad(i) {
    var f = FILMS[i]; if (!f) return; film = i; var v = $('#pxvid'); $('#pxviewer').hidden = false;
    $$('[data-pxfi]').forEach(function (b) { b.classList.toggle('on', +b.dataset.pxfi === i); });
    var dn = (f.slides || []).filter(function (x) { return /\bon (January|February|March|April|May|June|July|August|September|October|November|December)\b/.test(x.say || ''); }).length, fn = $('#pxfnote');
    if (!fn) { fn = document.createElement('p'); fn.id = 'pxfnote'; fn.className = 'small epupd'; $('#pxviewer').insertAdjacentElement('afterend', fn); }
    fn.hidden = !dn; if (dn) fn.innerHTML = 'In ' + dn + ' scene' + (dn > 1 ? 's' : '') + ' of this film the narration and transcript drop the day from a date (for example "on November 2026" for "on 5 November 2026"). The primer and the chapter reader give the full dates.' + (window.EPUPD_PDF ? ' <a href="' + EPUPD_PDF + '" target="_blank" rel="noopener">Updates and corrections (PDF)</a>' : '');
    v.poster = f.poster || ''; v.src = f.video; filmScenes(); $('#pxsay').innerHTML = (f.slides && f.slides[0]) ? md(f.slides[0].say || '') : '';
    var last = -1; v.ontimeupdate = function () { var sl = f.slides || [], k = 0; for (var j = 0; j < sl.length; j++) if (sl[j].t <= v.currentTime + 0.05) k = j; if (k !== last) { last = k; var s = sl[k]; $('#pxsay').innerHTML = '<p class="eyebrow">' + esc(s.title) + '</p><p>' + md(s.say || '') + '</p>' + (s.mid && byId[s.mid] ? '<button class="btn sm" data-pxm="' + esc(s.mid) + '">Open module ' + esc(byId[s.mid].code) + '</button>' : ''); } };
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-pxmi],[data-pxfi],[data-pxt]'); if (!b) return;
    if (b.dataset.pxmi) { if (!$('#pxmi-d') && H) H.setTab('charts'); intelOpen(b.dataset.pxmi); var h = $('#pxmi-d'); if (h) h.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
    else if (b.dataset.pxfi) { if (!$('#pxviewer') && H) H.setTab('audio'); filmLoad(+b.dataset.pxfi); $('#pxviewer').scrollIntoView({ block: 'start' }); }
    else if (b.dataset.pxt) { var v = $('#pxvid'); if (v) { v.currentTime = +b.dataset.pxt + 0.05; v.play().catch(function () { }); } }
  });
  document.addEventListener('input', function (e) { if (e.target && e.target.id === 'pxscq') filmScenes(); });

  /* ---------- Jargon trainer (built from the Full Depth glossary; state in memory only) ---------- */
  var JK = {};
  AFTER.jargon = function (P) {
    var T = G.filter(function (g) { return g[1] && g[1].length >= 60 && !/^see /i.test(g[1]); }).map(function (g) { return { t: g[0], d: g[1].replace(/\s*See also:.*$/, ''), c: (g[2] || []).map(function (x) { return chBy[String(x).toUpperCase()]; }).filter(Boolean) }; });
    var partOf = function (c) { for (var i = 0; i < A.parts.length; i++) if (A.parts[i].ch.indexOf(c.i) >= 0) return i; return -1; };
    T.forEach(function (x) { x.p = x.c.length ? partOf(x.c[0]) : -1; });
    P.innerHTML = '<div class="px pxjar"><div class="card"><p class="eyebrow">Jargon trainer</p><h2>' + T.length.toLocaleString('en-GB') + ' practitioner terms, in plain English</h2><p class="small muted">Pick a volume or search, then browse, drill with flashcards or take the quick quiz. Terms you mark as known are kept in memory only and reset when you reload.</p>' +
      '<div class="pill-row"><select id="pxjp" aria-label="Volume"><option value="-2">All volumes</option>' + A.parts.map(function (p, i) { return '<option value="' + i + '">' + esc(p.name) + '</option>'; }).join('') + '</select><input id="pxjq" type="search" placeholder="Search terms" aria-label="Search terms"></div>' +
      '<div class="pill-row" role="tablist"><button class="btn sm" data-jm="browse" aria-pressed="true">Browse</button><button class="btn sm" data-jm="cards">Flashcards</button><button class="btn sm" data-jm="quiz">Quick quiz</button><span class="small muted" id="pxjn"></span></div></div><div id="pxjb"></div></div>';
    var mode = 'browse', i = 0, flip = false, sc = 0, n = 0;
    var pool = function () { var p = +$('#pxjp').value, q = $('#pxjq').value.toLowerCase().trim(); return T.filter(function (x) { return (p < -1 || x.p === p) && (!q || (x.t + ' ' + x.d).toLowerCase().indexOf(q) >= 0); }); };
    var draw = function () {
      var L = pool(), b = $('#pxjb'); var kn = L.filter(function (x) { return JK[x.t]; }).length; $('#pxjn').textContent = L.length + ' terms · ' + kn + ' marked known';
      if (!L.length) { b.innerHTML = '<div class="card"><p class="muted">No terms match.</p></div>'; return; }
      if (mode === 'browse') b.innerHTML = '<div class="card"><dl class="pxdl">' + L.slice(0, 200).map(function (x) { return '<dt>' + esc(x.t) + (JK[x.t] ? ' <span class="tag ev">Known</span>' : '') + '</dt><dd>' + md(x.d) + ' ' + x.c.slice(0, 4).map(function (c) { return '<button class="chip" data-pxch="' + c.i + '">' + esc(c.lab) + '</button>'; }).join('') + '</dd>'; }).join('') + '</dl>' + (L.length > 200 ? '<p class="small muted">Showing 200 of ' + L.length + '. Search or pick a volume to narrow the list.</p>' : '') + '</div>';
      else if (mode === 'cards') { var U = L.filter(function (x) { return !JK[x.t]; }); if (!U.length) U = L; var x = U[i % U.length]; b.innerHTML = '<div class="card"><button class="flash card" id="pxjf" style="width:100%;text-align:left">' + (flip ? '<p class="tiny muted">' + esc(x.t) + '</p><p>' + md(x.d) + '</p>' : '<p class="tiny muted">Term</p><h3>' + esc(x.t) + '</h3><p class="small muted">Say what it means, then tap to check.</p>') + '</button><div class="pill-row" style="margin-top:.6rem"><button class="btn" data-jc="flip">Flip</button><button class="btn" data-jc="again">Again</button><button class="btn pri" data-jc="know">I know it</button></div></div>'; }
      else { var y = L[Math.floor(Math.random() * L.length)], o = [y]; var guard = 0; while (o.length < Math.min(4, L.length) && guard++ < 50) { var z = L[Math.floor(Math.random() * L.length)]; if (o.indexOf(z) < 0) o.push(z); } o.sort(function () { return Math.random() - .5; });
        b.innerHTML = '<div class="card quiz"><p class="tiny muted">Score ' + sc + ' of ' + n + '</p><p><b>Which term matches this definition?</b></p><p>' + md(y.d) + '</p>' + o.map(function (z) { return '<button class="opt" data-jo="' + esc(z.t) + '" data-ok="' + (z === y ? 1 : 0) + '">' + esc(z.t) + '</button>'; }).join('') + '<p id="pxjw"></p></div>'; }
    };
    P.addEventListener('click', function (e) {
      var b = e.target.closest('[data-jm],[data-jc],[data-jo],#pxjf'); if (!b) return;
      if (b.dataset.jm) { mode = b.dataset.jm; i = 0; flip = false; $$('[data-jm]', P).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); draw(); }
      else if (b.id === 'pxjf' || b.dataset.jc === 'flip') { flip = !flip; draw(); }
      else if (b.dataset.jc === 'again') { i++; flip = false; draw(); }
      else if (b.dataset.jc === 'know') { var U = pool().filter(function (x) { return !JK[x.t]; }); var x = U[i % (U.length || 1)]; if (x) JK[x.t] = 1; flip = false; draw(); }
      else if (b.dataset.jo != null) { var q = b.closest('.quiz'); if (q.dataset.a) return; q.dataset.a = 1; n++; var ok = b.dataset.ok === '1'; if (ok) sc++; b.classList.add(ok ? 'ok' : 'no'); $$('[data-ok="1"]', q).forEach(function (x) { x.classList.add('ok'); }); $('#pxjw').innerHTML = '<button class="btn sm pri" data-jm="quiz">Next question</button>'; }
    });
    $('#pxjp').onchange = $('#pxjq').oninput = function () { i = 0; flip = false; draw(); };
    draw();
  };

  /* ---------- Memory lab: spaced recall of every module's picture, idea and cue (state in memory only) ---------- */
  var BOX = {};
  AFTER.mem = function (P) {
    var M = S.filter(function (s) { return s.idea; });
    P.innerHTML = '<div class="px pxmeml"><div class="card"><p class="eyebrow">Memory lab</p><h2>Spaced recall: one picture, one idea, one cue</h2><p class="small muted">Look at the picture and the module title, recall the idea, then reveal. Cards you find easy come back less often; cards you miss come back soon. Progress is kept in memory only and resets when you reload.</p><div class="pill-row"><select id="pxmg" aria-label="Module group"><option value="">All ' + M.length + ' modules</option>' + D.groups.map(function (g) { var k = M.filter(function (s) { return s.g === g.id; }).length; return k ? '<option value="' + g.id + '">' + esc(g.t) + ' (' + k + ')</option>' : ''; }).join('') + '</select><span class="small muted" id="pxms"></span></div></div><div id="pxmc"></div></div>';
    var turn = 0, cur = null, shown = false;
    var pick = function () { var g = $('#pxmg').value; var L = M.filter(function (s) { return !g || s.g === g; }); L.sort(function (a, b) { var x = BOX[a.id] || { b: 0, due: 0 }, y = BOX[b.id] || { b: 0, due: 0 }; return (x.due - y.due) || (x.b - y.b); }); return L[0]; };
    var stats = function () { var g = $('#pxmg').value, L = M.filter(function (s) { return !g || s.g === g; }); var c = [0, 0, 0, 0]; L.forEach(function (s) { c[Math.min(3, (BOX[s.id] || { b: 0 }).b)]++; }); $('#pxms').textContent = 'New ' + c[0] + ' · Learning ' + c[1] + ' · Familiar ' + c[2] + ' · Secure ' + c[3]; };
    var draw = function () { cur = pick(); if (!cur) return; var s = cur;
      $('#pxmc').innerHTML = '<div class="card pxmemcard"><div class="grid2"><div class="pxthumb big">' + (picOnly(s.v) || '') + '</div><div><p class="eyebrow">' + esc(s.code) + ' · ' + esc((grp[s.g] || {}).t || '') + '</p><h3>' + esc(s.t) + '</h3>' +
        (shown ? '<div class="idea"><span class="lb">The idea in plain words</span>' + md(s.idea) + '</div>' + (s.cue ? '<div class="cue"><span class="lb">Memory cue</span>' + md(s.cue) + '</div>' : '') + '<div class="pill-row"><button class="btn" data-mr="1">Missed it</button><button class="btn" data-mr="2">Hard</button><button class="btn pri" data-mr="3">Easy</button><button class="btn sm ghost" data-pxm="' + s.id + '">Open the module</button></div>'
          : '<p class="small muted">What is the idea behind this picture?</p><button class="btn pri" data-mr="0">Reveal the idea and the cue</button>') + '</div></div></div>'; stats(); };
    P.addEventListener('click', function (e) { var b = e.target.closest('[data-mr]'); if (!b || !cur) return; var r = +b.dataset.mr; if (!r) { shown = true; draw(); return; }
      turn++; var x = BOX[cur.id] || { b: 0, due: 0 }; x.b = r === 1 ? 1 : Math.min(3, x.b + (r === 3 ? 2 : 1)); x.due = turn + [0, 2, 6, 15][x.b]; BOX[cur.id] = x; shown = false; draw(); });
    $('#pxmg').onchange = function () { shown = false; draw(); };
    draw();
  };

  /* ---------- chapter atlas: modules that explain the chapter, and the full chapter reader ---------- */
  function chapter(c) {
    var view = $('#chview'); if (!view || !c) return;
    var ms = modsForCh[chKey(c)] || [];
    var el = box('pxch', '<div class="card"><p class="eyebrow">Full depth for this chapter</p>' + (ms.length ? '<h3>Explained visually in</h3><div class="pxgrid">' + ms.map(function (m) { return tile(byId[m]); }).join('') + '</div>' : '') + '<div class="pill-row" style="margin-top:.6rem"><button class="btn pri" data-pxread>Read the full chapter here</button>' + full('atlas/' + chKey(c), 'Open this chapter in the Full Depth Dashboard') + '</div><div class="reader card" hidden></div></div>');
    var ue = epFor(c); if (ue && window.epUpdHtml && epUpdHtml(ue.n)) $('.card', el).insertAdjacentHTML('beforeend', epUpdHtml(ue.n));
    var head = $('.chhead', view); view.insertBefore(el, head ? head.nextSibling : view.firstChild);
    lazy(el);
    $('[data-pxread]', el).onclick = function () { var r = $('.reader', el); r.hidden = false; if (!r.dataset.pxok && window.RD) { r.dataset.pxok = 1; RD.mount(r, c); } r.scrollIntoView({ block: 'start' }); };
  }

  /* ---------- clicks ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-pxm],[data-pxch],[data-pxlab],[data-pxtab],[data-pxjump],[data-pxclose],[data-pxg],.px [data-go],.px [data-ch]'); if (!t || !H) return;
    var d = t.dataset;
    if (d.pxm) { e.preventDefault(); openMod(d.pxm); }
    else if (d.pxch) { e.preventDefault(); H.showChapter(+d.pxch, true); }
    else if (d.pxlab) { e.preventDefault(); H.setTab('labs'); var x = document.getElementById('pxlab-' + d.pxlab); if (x) { x.open = true; mountWidgets(x); x.scrollIntoView({ block: 'start' }); } }
    else if (d.pxtab) { e.preventDefault(); H.setTab(d.pxtab); }
    else if (d.pxjump) { var j = document.getElementById(d.pxjump); if (j) j.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    else if (d.pxclose != null) { $('#pxmod').hidden = true; $('#pxgal').hidden = false; history.replaceState(null, '', '#deep'); $('.pxdeep').scrollIntoView({ block: 'start' }); }
    else if (d.pxg) { var g = $('.pxgrp[data-g="' + d.pxg + '"]'); $('#pxmod').hidden = true; $('#pxgal').hidden = false; if (g) g.scrollIntoView({ block: 'start' }); }
    else if (d.go && byId[d.go]) { e.preventDefault(); openMod(d.go); }
    else if (d.ch && !/^\d+$/.test(d.ch)) { var c = chBy[String(d.ch).toUpperCase()]; if (c) { e.preventDefault(); H.showChapter(c.i, true); } }
  });

  window.PX = {
    init: function (h) {
      H = h;
      Object.keys(AFTER).forEach(function (t) {
        var orig = h.R[t];
        h.R[t] = function () { if (orig) orig.apply(this, arguments); var P = document.getElementById('p-' + t); if (P && !P.dataset.px) { P.dataset.px = 1; try { AFTER[t](P); } catch (e) { console.error('px', t, e); } } };
      });
      var m = location.hash.match(/^#mod\/(.+)$/); if (m) setTimeout(function () { openMod(decodeURIComponent(m[1])); }, 0);
    },
    chapter: chapter
  };
})();
