(function () {
  'use strict';
  var D = window.DASH, LABS = window.LABS || [];
  if (D) D.unit = esc(String(D.unit || 'chapter'));
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmtT(s) { s = Math.max(0, Math.round(s || 0)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); }
  function fmtDur(s) { var h = Math.floor(s / 3600), m = Math.round(s % 3600 / 60); return h ? h + ' h ' + m + ' min' : m + ' min'; }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function toast(msg) { var t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 3200); }
  var CH = D.ch, BYI = {}; CH.forEach(function (c) { BYI[c.i] = c; });
  var EPS = {}; D.eps.forEach(function (e, k) { EPS[e.n] = e; e.k = k; });
  function chName(c) { return (c.lab ? c.lab + ' · ' : '') + c.t; }
  function partName(c) { return D.parts[c.pi].name; }
  function safeUrl(u) { return /^https?:\/\//i.test(u) ? u : null; }

  /* ---------- cookies (gym progress) ---------- */
  function getCk(n) { var m = document.cookie.match(new RegExp('(?:^|; )' + n + '=([^;]*)')); return m ? decodeURIComponent(m[1]) : null; }
  function setCk(n, v) { document.cookie = n + '=' + encodeURIComponent(v) + '; max-age=31536000; path=/; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : ''); }
  var CK = 'g_' + D.slug.replace(/[^a-z]/g, '').slice(0, 18);
  var GYM = { k: [], s: {} };
  try { var raw = getCk(CK); if (raw) { var o = JSON.parse(raw); var S = {}; if (o.s && typeof o.s === 'object') Object.keys(o.s).forEach(function (k) { var v = o.s[k]; if (/^[tacqkmf]$/.test(k) && Array.isArray(v)) S[k] = [Math.max(0, v[0] | 0), Math.max(0, v[1] | 0)]; }); GYM.s = S; if (o.k && typeof o.k === 'string') { var bin = atob(o.k).slice(0, 4096); for (var b = 0; b < bin.length; b++) GYM.k[b] = bin.charCodeAt(b); } } } catch (e) { }
  function saveGym() { var s = ''; for (var b = 0; b < GYM.k.length; b++) s += String.fromCharCode(GYM.k[b] || 0); setCk(CK, JSON.stringify({ s: GYM.s, k: btoa(s) })); }
  function known(i) { return ((GYM.k[i >> 3] || 0) >> (i & 7)) & 1; }
  function setKnown(i, v) { var byte = GYM.k[i >> 3] || 0; GYM.k[i >> 3] = v ? byte | (1 << (i & 7)) : byte & ~(1 << (i & 7)); }

  /* ---------- documents ---------- */
  var blobCache = {};
  function fileFor(id) { return id && D.files[id]; }
  function openFile(id, page, label) {
    var f = fileFor(id); if (!f) { toast('That file is not available.'); return; }
    page = Math.max(1, page || 1);
    var su = f.u ? safeUrl(f.u) : null; if (f.u && !su) { toast('That file is not available.'); return; }
    if (su) { window.open(su + '#page=' + page, '_blank', 'noopener'); return; }
    var parts = (f.parts || []).filter(function (u) { return typeof u === 'string' && /^(https:\/\/|[\w.\-\/]+$)/.test(u) && u.indexOf('..') < 0; });
    if (!parts.length || parts.length !== (f.parts || []).length) { toast('That file is not available.'); return; }
    var w = window.open('', '_blank');
    if (w) { try { w.opener = null; } catch (e) { } }
    if (w) { try { w.document.title = 'Loading…'; w.document.body.innerHTML = '<p style="font:16px system-ui;padding:2rem">Loading ' + esc(label || f.name) + ' (' + Math.round(f.size / 1048576) + ' MB)…</p>'; } catch (e) { } }
    var go = function (url) { var target = url + '#page=' + page; if (w) w.location.href = target; else window.location.href = target; };
    if (blobCache[id]) { go(blobCache[id]); return; }
    toast('Preparing ' + (label || 'the document') + '…');
    Promise.all(parts.map(function (u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }); }))
      .then(function (bufs) { var url = URL.createObjectURL(new Blob(bufs, { type: 'application/pdf' })); blobCache[id] = url; go(url); })
      .catch(function () { if (w) w.close(); toast('Could not load the document. Check your connection and try again.'); });
  }
  // open the primer at a book page: prefer a direct book link, then the chapter's own PDF
  function openPage(p) {
    var bf = fileFor(D.book);
    var c = CH.filter(function (x) { return x.p <= p; }).pop() || CH[0];
    if (bf && bf.u) return openFile(D.book, p, 'the primer');
    var cf = fileFor(c.doc);
    if (cf) return openFile(c.doc, p - (cf.first || c.p) + 1, chName(c));
    if (bf) return openFile(D.book, p, 'the primer');
    toast('The primer PDF is not available.');
  }
  function pageBtn(p, txt) { return '<button class="linkbtn" data-page="' + p + '">' + esc(txt || 'p. ' + p) + '</button>'; }

  /* ---------- player ---------- */
  var player = $('#player'), media = null;
  function play(epn, t, label) {
    var e = EPS[epn]; if (!e || !e.src) { toast('Audio for this part is not available.'); return; }
    var kind = e.kind === 'video' ? 'video' : 'audio';
    if (!media || media.tagName.toLowerCase() !== kind) {
      if (media) { media.pause(); media.remove(); }
      media = document.createElement(kind); media.controls = true; media.preload = 'metadata'; media.setAttribute('playsinline', '');
      player.insertBefore(media, $('.x', player));
    }
    $('.now', player).innerHTML = '<b>' + esc(label || e.name) + '</b><span class="muted">Episode ' + e.n + ' · ' + esc(e.name) + '</span>';
    player.hidden = false;
    var seek = function () { try { media.currentTime = t || 0; } catch (x) { } media.play().catch(function () { }); };
    if (media.dataset.src !== e.src) { media.dataset.src = e.src; media.src = e.src; media.addEventListener('loadedmetadata', seek, { once: true }); media.load(); }
    else seek();
  }
  $('.x', player).addEventListener('click', function () { if (media) media.pause(); player.hidden = true; });
  function listenBtn(epn, t, label, txt) { var e = EPS[epn]; if (!e || !e.src) return ''; return '<button class="btn ghost sm" data-play="' + epn + '" data-t="' + (t || 0) + '" data-label="' + esc(label || '') + '">' + esc(txt || ((e.kind === 'video' ? 'Watch' : 'Listen') + ' from ' + fmtT(t))) + '</button>'; }

  /* ---------- global click delegation ---------- */
  document.addEventListener('click', function (ev) {
    var vb = ev.target.closest('[data-vis]'); if (vb) { ev.preventDefault(); var vp = vb.dataset.vis.split('/'); setTab(vp[0]); if (DE && vp[0] === 'deep') DE.route(vp[1]); if (VIS) window.VisualEngine.route(vp[0], vp[1]); window.scrollTo({ top: $('.tabs').offsetTop - 2 }); return; }
    var b = ev.target.closest('[data-page],[data-play],[data-file],[data-ch],[data-go],[data-term]'); if (!b) return;
    if (b.dataset.page) { ev.preventDefault(); openPage(+b.dataset.page); }
    else if (b.dataset.play) { ev.preventDefault(); play(+b.dataset.play, +b.dataset.t, b.dataset.label); }
    else if (b.dataset.file) { ev.preventDefault(); openFile(b.dataset.file, +(b.dataset.p || 1), b.dataset.label); }
    else if (b.dataset.ch) { ev.preventDefault(); showChapter(+b.dataset.ch, true); }
    else if (b.dataset.go) { ev.preventDefault(); setTab(b.dataset.go); }
    else if (b.dataset.term) { ev.preventDefault(); setTab('glossary'); gq.value = b.dataset.term; gLetter = ''; renderGloss(); }
  });

  var VIS = window.VisualEngine && window.VisualEngine.init({ D: D, esc: esc, BYI: BYI, chName: chName, short: short, getCk: getCk, setCk: setCk, $: $, $$: $$ }) ? window.VIS : null;
  var DE = window.DeepEngine && window.DeepEngine.init({ D: D, esc: esc, BYI: BYI, chName: chName, short: short, getCk: getCk, setCk: setCk, $: $, $$: $$ }) ? window.DeepEngine : null;
  /* ---------- tabs and routing ---------- */
  var TABS = ['start', 'deep', 'jargon', 'flows', 'charts', 'remember', 'mem', 'atlas', 'labs', 'glossary', 'gym', 'audio', 'guide', 'search'];
  function setTab(t, noHash) {
    if (TABS.indexOf(t) < 0) t = 'start';
    $$('.tabs button').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.tab === t ? 'true' : 'false'); });
    $$('.panel').forEach(function (p) { p.hidden = p.id !== 'p-' + t; });
    if (!rendered[t]) { rendered[t] = 1; (R[t] || function () { })(); }
    if (!noHash && t !== 'atlas' && !(t === 'mem' && /^#mem\//.test(location.hash))) history.replaceState(null, '', '#' + t);
  }
  var rendered = {}, R = {};
  $$('.tabs button').forEach(function (b) { b.addEventListener('click', function () { setTab(b.dataset.tab); window.scrollTo({ top: $('.tabs').offsetTop - 2 }); }); });

  /* ---------- header ---------- */
  (function header() {
    var bf = fileFor(D.book), sf = fileFor(D.slides), a = [];
    if (bf) a.push('<button class="btn" data-file="' + D.book + '" data-label="the full primer">Full primer PDF</button>');
    if (sf) a.push('<button class="btn ghost" data-file="' + D.slides + '" data-label="the slide deck">Complete slide deck</button>');
    var first = D.eps.filter(function (e) { return e.src; })[0];
    if (first) a.push('<button class="btn ghost" data-play="' + first.n + '" data-t="0">' + (first.kind === 'video' ? 'Watch' : 'Listen to') + ' episode 1</button>');
    a.push('<a class="btn" href="../desk/gold/index.html">Gold trading desk</a>');
    a.push('<a class="btn" href="../desk/crude/index.html">Crude oil trading desk</a>');
    a.push('<a class="btn" href="../desk/qis/index.html">Commodity QIS and CTA desk</a>');
    a.push('<a class="btn" href="../desk/power/index.html">Power trading desk</a>');
    a.push('<a class="btn" href="../desk/gas/index.html">Natural gas and LNG desk</a>');
    a.push('<a class="btn" href="../desk/silver/index.html">Silver trading desk</a>');
    a.push('<a class="btn" href="../desk/pgm/index.html">Platinum group metals trading desk</a>');
    a.push('<a class="btn" href="../desk/metals/index.html">Base and battery metals desk</a>');
    a.push('<a class="btn" href="../desk/grains/index.html">Grains and oilseeds desk</a>');
    a.push('<a class="btn" href="../desk/ferrous/index.html">Iron ore and steel desk</a>');
    a.push('<a class="btn" href="../desk/coal/index.html">Thermal and coking coal desk</a>');
    a.push('<a class="btn" href="../desk/freight/index.html">Freight and shipping desk</a>');
    a.push('<a class="btn" href="../desk/uranium/index.html">Uranium and nuclear fuel desk</a>');
    a.push('<a class="btn" href="../desk/carbon/index.html">Carbon and environmental markets desk</a>');
    a.push('<a class="btn" href="../desk/softs/index.html">Softs desk</a>');
    a.push('<a class="btn" href="../desk/business/index.html">The business of commodities: accounting, capital, regulation</a>');
    $('#hdr-actions').innerHTML = a.join('');
    $('#kpis').innerHTML = D.kpis.map(function (k) { return '<div class="kpi"><span>' + esc(k[0]) + '</span><b>' + esc(k[1]) + '</b></div>'; }).join('');
  })();

  /* ---------- START HERE ---------- */
  R.deep = function () { if (DE) DE.deep($('#p-deep')); };
  R.jargon = function () { if (DE) DE.jargon($('#p-jargon')); };
  R.flows = function () { if (VIS) window.VisualEngine.flows($('#p-flows')); };
  R.charts = function () { if (VIS) window.VisualEngine.charts($('#p-charts')); };
  var ML = window.MemLab && window.MemLab.init({ D: D, esc: esc, getCk: getCk, setCk: setCk, $: $, $$: $$ }) ? window.MemLab : null;
  R.mem = function () { if (ML) ML.render($('#p-mem')); };
  R.remember = function () { if (VIS) window.VisualEngine.remember($('#p-remember')); };
  R.start = function () {
    if (VIS) { window.VisualEngine.overview($('#p-start'), function (el) { startLegacy(el, false); }); return; }
    startLegacy($('#p-start'), true);
  };
  function startLegacy(el, full) {
    var h = [];
    if (full) {
    h.push('<div class="grid2"><div class="card"><p class="eyebrow">The one question this primer answers</p><p class="q">' + esc(D.q.q || D.title) + '</p><p>' + esc(D.q.a || '') + '</p></div>');
    h.push('<div class="card"><p class="eyebrow">Ideas to carry out of the book</p><ol class="ideas">' + (D.ideas || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></div></div>');
    }
    // part map
    var maxp = Math.max.apply(null, D.parts.map(function (p) { return p.pages; }));
    h.push('<div class="card"><h2>Map of the primer</h2><p class="how"><b>How to read this:</b> each tile is one part of the primer. Its width and shade grow with the number of pages, so the biggest, darkest tiles are where the book spends most of its time. Select a tile to open that part in the chapter atlas.</p><div class="pmap">' +
      D.parts.map(function (p, k) {
        var r = p.pages / maxp;
        return '<button class="ptile" style="--w:' + Math.round(8 + r * 18) + 'rem;--a:' + Math.round(6 + r * 26) + '%" data-part="' + k + '"><small>' + plural(p.ch.length, D.unit) + ' · ' + p.pages + ' pages</small><b>' + esc(p.name) + '</b>' + (p.blurb ? '<p>' + esc(p.blurb) + '</p>' : '') + '</button>';
      }).join('') + '</div></div>');
    // reading paths
    if (D.paths && D.paths.length) {
      h.push('<div class="card"><h2>Reading paths</h2><p class="how"><b>How to use these:</b> each path is a short route through the primer for a particular need. Follow the steps in order; every step opens the chapter with a note on why it is on the path.</p><div class="grid3">' +
        D.paths.map(function (p) {
          return '<div class="path"><h3>' + esc(p.name) + '</h3><p class="small muted">' + esc(p.who) + '</p><ol>' + p.steps.map(function (s) { var c = BYI[s[0]]; return c ? '<li><button data-ch="' + c.i + '">' + esc(chName(c)) + '</button><br><span>' + esc(s[1]) + '</span></li>' : ''; }).join('') + '</ol></div>';
        }).join('') + '</div></div>');
    }
    h.push('<div class="grid2"><div class="card" id="conn"></div><div class="card" id="timeline"></div></div>');
    el.className = (el.className + ' stack').trim(); el.innerHTML = h.join('');
    $$('.ptile', el).forEach(function (b) { b.addEventListener('click', function () { partSel.value = b.dataset.part; renderList(); showChapter(D.parts[+b.dataset.part].ch[0], true); }); });
    drawConn(); drawTimeline();
  }
  function drawConn() {
    var byCh = D.parts.length < 3, NODES = byCh ? CH.map(function (c) { return c.lab || short(c.t, 22); }) : D.parts.map(function (p) { return p.name; }), nodeOf = function (c) { return byCh ? CH.indexOf(c) : c.pi; };
    var P = NODES.length, M = [], max = 0, pairs = {};
    for (var a = 0; a < P; a++) { M.push(new Array(P).fill(0)); }
    CH.forEach(function (c) { (c.rel || []).forEach(function (j) { var d = BYI[j]; if (!d) return; var x = nodeOf(c), y = nodeOf(d); M[x][y]++; if (x !== y) M[y][x]++; var key = Math.min(x, y) + '-' + Math.max(x, y); (pairs[key] = pairs[key] || []).push([c.i, j]); }); });
    M.forEach(function (r) { r.forEach(function (v) { if (v > max) max = v; }); });
    var cell = Math.max(12, Math.min(34, Math.floor(420 / P))), lab = 150, W = lab + cell * P + 4, H = cell * P + 4;
    var s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Links between parts">';
    for (var i = 0; i < P; i++) {
      s += '<text x="' + (lab - 6) + '" y="' + (i * cell + cell * .65) + '" text-anchor="end">' + esc(short(NODES[i], 24)) + '</text>';
      for (var j = 0; j < P; j++) { var v = M[i][j]; s += '<rect data-pair="' + Math.min(i, j) + '-' + Math.max(i, j) + '" x="' + (lab + j * cell) + '" y="' + (i * cell) + '" width="' + (cell - 2) + '" height="' + (cell - 2) + '" rx="2" fill="var(--primary)" fill-opacity="' + (v ? (0.12 + 0.88 * v / max).toFixed(2) : 0.04) + '" style="cursor:pointer"><title>' + esc(NODES[i] + ' ↔ ' + NODES[j] + ': ' + v + ' links') + '</title></rect>'; }
    }
    s += '</svg>';
    $('#conn').innerHTML = '<h2>How the ' + (byCh ? D.unit + 's' : 'parts') + ' connect</h2><p class="how"><b>How to read this:</b> rows and columns are the ' + (byCh ? D.unit + 's' : 'parts') + ' in book order. A darker square means more shared terms and topics, so ideas learnt in one are reused in the other.' + (byCh ? '' : ' The diagonal shows how self-contained each part is.') + ' Select a square to list the linked chapters.</p>' + s + '<div id="connlist" class="small" style="margin-top:.5rem"></div>';
    $$('#conn rect').forEach(function (r) { r.addEventListener('click', function () { var ps = (pairs[r.dataset.pair] || []).slice(0, 12); $('#connlist').innerHTML = ps.length ? '<p class="muted">Linked chapters:</p><ul style="margin-left:1.1rem">' + ps.map(function (p) { var a = BYI[p[0]], b = BYI[p[1]]; return '<li><button class="linkbtn" data-ch="' + a.i + '">' + esc(short(chName(a), 60)) + '</button> ↔ <button class="linkbtn" data-ch="' + b.i + '">' + esc(short(chName(b), 60)) + '</button></li>'; }).join('') + '</ul>' : '<p class="muted">No direct links between these parts.</p>'; }); });
  }
  function short(s, n) { s = String(s); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function drawTimeline() {
    var keys = Object.keys(D.dec || {}).filter(function (k) { return +k >= 1600; }).sort();
    var el = $('#timeline');
    if (keys.length < 3) {
      // fallback: chapter length profile
      var mx = Math.max.apply(null, CH.map(function (c) { return c.p1 - c.p + 1; }));
      el.innerHTML = '<h2>Where the pages go</h2><p class="how"><b>How to read this:</b> each bar is one ' + D.unit + ' in book order, and its height is its page count. Tall bars are the deep dives. Select a bar to open that ' + D.unit + '.</p><div class="heat">' + CH.map(function (c) { return '<button data-ch="' + c.i + '" style="height:' + Math.max(4, Math.round((c.p1 - c.p + 1) / mx * 100)) + '%" title="' + esc(chName(c) + ' · ' + (c.p1 - c.p + 1) + ' pages') + '" aria-label="' + esc(chName(c)) + '"></button>'; }).join('') + '</div><div class="heatax"><span>Start</span><span>End</span></div>';
      return;
    }
    var first = +keys[0], last = +keys[keys.length - 1], arr = [];
    for (var y = first; y <= last; y += 10) arr.push([y, (D.dec[y] || [0, []])]);
    var mx2 = Math.max.apply(null, arr.map(function (a) { return a[1][0]; }));
    el.innerHTML = '<h2>When the story happens</h2><p class="how"><b>How to read this:</b> each bar is a decade, and its height counts how often years in that decade are mentioned in the text. It shows which periods the primer leans on for history, precedent and data. Select a bar to see the chapters that talk most about that decade.</p><div class="heat">' + arr.map(function (a) { return '<button data-dec="' + a[0] + '" style="height:' + Math.max(2, Math.round(Math.sqrt(a[1][0] / mx2) * 100)) + '%" title="' + a[0] + 's · ' + a[1][0] + ' mentions" aria-label="' + a[0] + 's"></button>'; }).join('') + '</div><div class="heatax"><span>' + first + 's</span><span>' + last + 's</span></div><div id="declist" class="small" style="margin-top:.5rem"></div>';
    $$('#timeline [data-dec]').forEach(function (b) { b.addEventListener('click', function () { $$('#timeline [data-dec]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); var d = D.dec[b.dataset.dec] || [0, []]; $('#declist').innerHTML = '<p><b>' + b.dataset.dec + 's</b>, ' + d[0] + ' mentions. Chapters that dwell on it most:</p><div class="chips" style="margin-top:.35rem">' + d[1].map(function (i) { var c = BYI[i]; return c ? '<button data-ch="' + i + '">' + esc(short(chName(c), 56)) + '</button>' : ''; }).join('') + '</div>'; }); });
  }

  /* ---------- ATLAS ---------- */
  var partSel = $('#partSel'), chq = $('#chq'), cur = null, details = {};
  partSel.innerHTML = '<option value="">All parts (' + CH.length + ' ' + D.unit + 's)</option>' + D.parts.map(function (p, k) { return '<option value="' + k + '">' + esc(short(p.name, 60)) + ' (' + p.ch.length + ')</option>'; }).join('');
  function renderList() {
    var pk = partSel.value, q = chq.value.trim().toLowerCase();
    var list = CH.filter(function (c) { return (pk === '' || c.pi === +pk) && (!q || (chName(c) + ' ' + c.sum + ' ' + c.secs.map(function (s) { return s[0]; }).join(' ')).toLowerCase().indexOf(q) >= 0); });
    $('#chlist').innerHTML = list.map(function (c) { return '<button data-ch="' + c.i + '"' + (cur === c.i ? ' aria-current="true"' : '') + '><small>' + esc(short(partName(c), 48)) + ' · p. ' + c.p + '</small>' + esc(chName(c)) + '</button>'; }).join('') || '<p class="empty" style="padding:.6rem">No ' + D.unit + 's match.</p>';
    $('#chcount').textContent = list.length + ' of ' + CH.length + ' shown';
  }
  partSel.addEventListener('change', renderList); chq.addEventListener('input', renderList);
  function loadDetail(i) {
    var k = Math.floor((i - 1) / D.chunk);
    if (details[k]) return details[k];
    details[k] = fetch('detail-' + k + '.json').then(function (r) { return r.json(); }).catch(function () { delete details[k]; return {}; });
    return details[k];
  }
  var BOXN = { insight: 'Key insights', example: 'Worked examples', practice: 'On the desk', recap: 'Remember', note: 'Stories and notes', objective: 'What you will learn' };
  function sectionListen(c, title) {
    var e = EPS[c.ep]; if (!e || !e.src || !e.ch.length) return '';
    var tw = title.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(function (w) { return w.length > 3; });
    var best = null, bs = 0;
    e.ch.forEach(function (m) { var mw = m[0].toLowerCase(); var s = tw.filter(function (w) { return mw.indexOf(w) >= 0; }).length; if (s > bs && m[1] >= c.at - 1) { bs = s; best = m; } });
    return best && bs >= Math.min(2, tw.length) ? ' <button class="linkbtn small" data-play="' + e.n + '" data-t="' + best[1] + '" data-label="' + esc(title) + '">' + (e.kind === 'video' ? 'watch' : 'listen') + ' ' + fmtT(best[1]) + '</button>' : '';
  }
  function showChapter(i, go) {
    var c = BYI[i]; if (!c) return;
    cur = i; if (go) { setTab('atlas', true); history.replaceState(null, '', '#atlas/' + i); }
    if (partSel.value !== '' && +partSel.value !== c.pi) partSel.value = '';
    renderList();
    var btn = $('#chlist [aria-current="true"]'); if (btn) btn.scrollIntoView({ block: 'nearest' });
    var e = EPS[c.ep], pages = c.p1 - c.p + 1, h = [];
    h.push('<div class="card chhead"><p class="eyebrow">' + esc(partName(c)) + '</p><h2>' + esc(chName(c)) + '</h2><div class="meta"><span>Pages ' + c.p + '–' + c.p1 + ' (' + pages + ')</span>' + (c.w ? '<span>About ' + Math.max(1, Math.round(c.w / 230)) + ' min to read</span>' : '') + (e ? '<span>Episode ' + e.n + ' at ' + fmtT(c.at) + '</span>' : '') + '<span>' + plural(c.nt, 'term') + '</span></div>');
    h.push('<div class="actions">' + pageBtnBig(c) + (c.doc && fileFor(c.doc) ? '<button class="btn ghost sm" data-file="' + c.doc + '" data-label="' + esc(chName(c)) + '">Chapter PDF</button>' : '') + (c.sl && fileFor(c.sl) ? '<button class="btn ghost sm" data-file="' + c.sl + '" data-label="the chapter slides">Chapter slides</button>' : '') + (e ? listenBtn(e.n, c.at, chName(c)) : '') + '</div>');
    h.push('<div style="margin-top:.8rem" class="small muted">Where it sits in the primer</div><svg class="chart" viewBox="0 0 600 14" preserveAspectRatio="none" style="height:14px"><rect width="600" height="14" rx="3" fill="var(--surface2)"/><rect x="' + (600 * (c.p - 1) / D.pages).toFixed(1) + '" width="' + Math.max(3, 600 * pages / D.pages).toFixed(1) + '" height="14" fill="var(--primary)"/></svg></div>');
    h.push('<div id="chvis"></div>');
    h.push('<div class="card"><h3>At a glance</h3><p>' + esc(c.sum || 'This ' + D.unit + ' has no summary paragraph; use the sections below.') + '</p>' + (c.sum2 ? '<details class="more"><summary>Read more</summary><p style="margin-top:.5rem">' + esc(c.sum2) + '</p></details>' : '') + (c.obj && c.obj.length ? '<div class="box objective" style="margin-top:.7rem"><h4>What you will learn</h4><ul>' + c.obj.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' : '') + '</div>');
    h.push('<div id="chdetail"><div class="card"><p class="empty">Loading the chapter detail…</p></div></div>');
    if (c.secs.length) {
      h.push('<div class="card"><h3>Sections</h3><p class="how">The ' + D.unit + ' as a strip: each block is one section, sized by its pages. Select a block to open the primer there; expand the list for each section\'s opening idea.</p><div class="secstrip">' + c.secs.map(function (s, k) { var nx = c.secs[k + 1], len = Math.max(1, Math.min(30, (nx ? nx[1] : c.p1 + 1) - s[1])); return '<button data-page="' + (+s[1]) + '" style="flex:' + len + ' 1 0;--c:' + ['#b23a1f', '#2f5d8a', '#3c7a4a', '#b7862a', '#7a4a8c', '#1f7a7a'][k % 6] + '" title="' + esc(s[0]) + ' · p. ' + (+s[1]) + '"><span>' + esc(short(s[0], 40)) + '</span></button>'; }).join('') + '</div><details class="more"><summary>All ' + c.secs.length + ' sections with their opening ideas</summary><table class="secs"><tbody>' + c.secs.map(function (s) { return '<tr><td>' + esc(s[0]) + '</td><td class="d">' + esc(s[2] || '') + sectionListen(c, s[0]) + '</td><td class="pg">' + pageBtn(s[1]) + '</td></tr>'; }).join('') + '</tbody></table></details></div>');
    }
    if (c.rel && c.rel.length) h.push('<div class="card"><h3>Related ' + D.unit + 's</h3><p class="how">Chosen because they share the most distinctive terms and section topics with this one.</p><div class="chips">' + c.rel.map(function (j) { var d = BYI[j]; return d ? '<button data-ch="' + j + '">' + esc(short(chName(d), 70)) + '</button>' : ''; }).join('') + '</div></div>');
    var k = CH.indexOf(c), pv = CH[k - 1], nx = CH[k + 1];
    h.push('<div class="pager">' + (pv ? '<button class="btn ghost sm" data-ch="' + pv.i + '">← ' + esc(short(chName(pv), 48)) + '</button>' : '<span></span>') + (nx ? '<button class="btn ghost sm" data-ch="' + nx.i + '">' + esc(short(chName(nx), 48)) + ' →</button>' : '') + '</div>');
    $('#chview').innerHTML = h.join('');
    var cv = VIS && window.VisualEngine.forChapter(c.i); if (cv) cv.mount($('#chvis')); else $('#chvis').remove();
    var dch = DE ? DE.forChapter(c.i) : []; if (dch.length) { var dz = document.createElement('div'); dz.className = 'card dd-chref'; dz.innerHTML = '<p class="eyebrow">Go deeper</p><p>This ' + esc(D.unit) + ' is covered visually in: ' + dch.map(function (t) { return '<button class="btn sm" data-vis="deep/' + esc(t.id) + '">Deep dive: ' + esc(t.t) + '</button>'; }).join(' ') + '</p>'; var cvh = $('#chview'); cvh.insertBefore(dz, cvh.children[1] || null); }
    loadDetail(i).then(function (dd) { if (cur !== i) return; renderDetail(c, dd[i] || dd[String(i)] || {}); });
    if (go) { var tp = $('.tabs').offsetTop; if (window.scrollY > tp || window.innerWidth < 900) window.scrollTo({ top: window.innerWidth < 900 ? $('#chview').offsetTop - 50 : tp - 2 }); }
  }
  function pageBtnBig(c) { return '<button class="btn sm" data-page="' + c.p + '">Open at page ' + c.p + '</button>'; }
  function renderDetail(c, d) {
    var h = [], groups = {};
    (d.bx || []).forEach(function (b) { if (b.k === 'objective' && c.obj && c.obj.length) return; (groups[b.k] = groups[b.k] || []).push(b); });
    ['insight', 'example', 'practice', 'recap', 'note', 'objective'].forEach(function (k) {
      var g = groups[k]; if (!g) return;
      var show = k === 'insight' ? g.slice(0, 2) : [], rest = k === 'insight' ? g.slice(2) : g;
      var one = function (b) { return '<div class="box ' + k + '"><h4>' + esc(b.h) + (b.tt ? ' · <em>' + esc(b.tt) + '</em>' : '') + '</h4>' + (b.x ? '<p>' + esc(b.x) + '</p>' : '') + (b.b ? '<ul>' + b.b.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') + '</div>'; };
      h.push('<div class="card"><h3>' + BOXN[k] + ' <span class="muted small">(' + g.length + ')</span></h3>' + show.map(one).join('') + (rest.length ? '<details class="more"><summary>' + (show.length ? 'Show ' + rest.length + ' more' : 'Open ' + plural(rest.length, 'box')) + '</summary><div style="margin-top:.6rem">' + rest.map(one).join('') + '</div></details>' : '') + '</div>');
    });
    if (d.nums && d.nums.length) h.push('<div class="card"><h3>Numbers worth remembering</h3><p class="how">Sentences from the ' + D.unit + ' that carry a figure, ratio or threshold worth knowing by heart.</p><ul class="small" style="margin-left:1.1rem">' + d.nums.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>');
    if ((d.terms && d.terms.length) || (d.acr && d.acr.length)) {
      h.push('<div class="card"><h3>Jargon in this ' + D.unit + '</h3><p class="how">Tap a term to see its meaning.</p><div class="tchips">' + (d.terms || []).map(function (t) { return '<details class="tchip"><summary>' + esc(t[0]) + '</summary><div>' + esc(t[1]) + ' <button class="linkbtn small" data-term="' + esc(t[0]) + '">in the glossary</button></div></details>'; }).join('') + '</div>' + (d.acr && d.acr.length ? '<p class="small muted" style="margin-top:.6rem">Abbreviations: ' + d.acr.map(function (a) { return '<b>' + esc(a[0]) + '</b> ' + esc(a[1]); }).join(' · ') + '</p>' : '') + '</div>');
    }
    if (d.qs && d.qs.length) h.push('<div class="card"><h3>Check yourself</h3><p class="how">Review questions from the end of the ' + D.unit + '. Try to answer aloud before opening the chapter to check.</p><ol style="margin-left:1.2rem" class="small">' + d.qs.map(function (q) { return '<li style="margin-bottom:.3rem">' + esc(q) + '</li>'; }).join('') + '</ol><p style="margin-top:.5rem"><button class="btn ghost sm" data-go="gym">Practise in the memory gym</button></p></div>');
    if (d.ex && d.ex.length) h.push('<div class="card"><h3>Exhibits and figures</h3><p class="how">Tables and charts in this ' + D.unit + '. Open the chapter PDF to see them.</p><ul class="small" style="margin-left:1.1rem">' + d.ex.map(function (x) { return '<li><b>' + esc(x.n) + '</b> ' + esc(x.t) + '</li>'; }).join('') + '</ul></div>');
    var us = (d.u || []).map(safeUrl).filter(Boolean);
    if (us.length) h.push('<div class="card"><h3>Sources cited</h3><p class="how">Web sources referenced in the ' + D.unit + ', for going further.</p><ul class="small" style="margin-left:1.1rem">' + us.map(function (u) { var host = u.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]; return '<li><a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(host) + '</a> <span class="muted">' + esc(short(u.replace(/^https?:\/\/(www\.)?[^/]+/, ''), 70)) + '</span></li>'; }).join('') + '</ul></div>');
    var labs = LABS.filter(function (l) { return (l.ch || []).indexOf(c.i) >= 0; });
    if (labs.length) h.push('<div class="card"><h3>Try it in a lab</h3><div class="chips">' + labs.map(function (l) { return '<button data-lab="' + l.id + '">' + esc(l.title) + '</button>'; }).join('') + '</div></div>');
    $('#chdetail').innerHTML = h.join('');
    $$('#chdetail [data-lab]').forEach(function (b) { b.addEventListener('click', function () { setTab('labs'); showLab(b.dataset.lab); }); });
  }
  R.atlas = function () { if (cur == null) showChapter(CH[0].i); };

  /* ---------- GLOSSARY ---------- */
  var gq = $('#gq'), gLetter = '', gKind = '';
  var GL = D.gl;
  function gkey(g) { return g.t.replace(/^[^A-Za-z0-9]+/, '').charAt(0).toUpperCase(); }
  function renderGloss() {
    var q = gq.value.trim().toLowerCase();
    var letters = {}; GL.forEach(function (g) { letters[gkey(g)] = 1; });
    $('#az').innerHTML = '<button aria-pressed="' + (!gLetter) + '" data-l="" style="width:auto;padding:0 .6rem">All</button>' + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(function (l) { return '<button data-l="' + l + '" aria-pressed="' + (gLetter === l) + '"' + (letters[l] ? '' : ' disabled') + '>' + l + '</button>'; }).join('');
    var list = GL.filter(function (g) { return (!gLetter || gkey(g) === gLetter) && (!gKind || (gKind === 'acr' ? g.k === 'acr' : g.k !== 'acr')) && (!q || (g.t + ' ' + g.d).toLowerCase().indexOf(q) >= 0); });
    var shown = list.slice(0, 300);
    $('#gcount').textContent = list.length + ' of ' + GL.length + ' entries' + (list.length > 300 ? ', first 300 shown; narrow with a letter or search' : '');
    $('#glist').innerHTML = shown.map(function (g) { return '<div class="gitem"><b>' + hl(g.t, q) + '</b><span class="tag">' + (g.k === 'acr' ? 'abbreviation' : g.k === 'auto' ? 'from the text' : 'defined') + '</span><div>' + hl(g.d, q) + '</div><div class="chips" style="margin-top:.4rem">' + g.c.slice(0, 6).map(function (i) { var c = BYI[i]; return c ? '<button data-ch="' + i + '">' + esc(short(c.lab || c.t, 34)) + '</button>' : ''; }).join('') + (g.c.length > 6 ? '<span class="small muted">+' + (g.c.length - 6) + ' more</span>' : '') + '</div></div>'; }).join('') || '<p class="empty">Nothing matches.</p>';
  }
  function hl(s, q) { s = esc(s); if (!q) return s; var i = s.toLowerCase().indexOf(esc(q)); return i < 0 ? s : s.slice(0, i) + '<mark>' + s.slice(i, i + esc(q).length) + '</mark>' + s.slice(i + esc(q).length); }
  $('#az').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || b.disabled) return; gLetter = b.dataset.l; renderGloss(); });
  gq.addEventListener('input', function () { gLetter = ''; renderGloss(); });
  $('#gkind').addEventListener('change', function (e) { gKind = e.target.value; renderGloss(); });
  R.glossary = renderGloss;

  /* ---------- MEMORY GYM ---------- */
  var DECKS = [];
  var TERMS = GL.map(function (g, k) { return { g: g, k: k }; }).filter(function (x) { return x.g.k !== 'acr' && x.g.d.length > 20 && x.g.d.length < 420; });
  var ACRS = GL.map(function (g, k) { return { g: g, k: k }; }).filter(function (x) { return x.g.k === 'acr' && x.g.d.length > 3; });
  var INS = CH.filter(function (c) { return (c.ins || c.sum).length > 60; });
  var VT = VIS && VIS.take || [], VM = [], VF = VIS && VIS.flows || [];
  (VIS && VIS.mn || []).forEach(function (m) { m.items.forEach(function (it, j) { VM.push({ m: m, j: j }); }); });
  if (VT.length >= 4) DECKS.push({ id: 'k', name: 'Takeaways: recall the point', n: VT.length });
  if (VM.length >= 4) DECKS.push({ id: 'm', name: 'Mnemonics: what does the letter stand for?', n: VM.length });
  if (VF.length) DECKS.push({ id: 'f', name: 'Flowcharts: what comes next?', n: VF.reduce(function (s, f) { return s + f.s.length - 1; }, 0) });
  if (TERMS.length >= 4) DECKS.push({ id: 't', name: 'Terms: recall the meaning', n: TERMS.length });
  if (ACRS.length >= 4) DECKS.push({ id: 'a', name: 'Abbreviations: pick the full name', n: ACRS.length });
  if (INS.length >= 4) DECKS.push({ id: 'c', name: 'Which ' + D.unit + ' said this?', n: INS.length });
  if (CH.some(function (c) { return c.nq; })) DECKS.push({ id: 'q', name: 'Review questions', n: CH.reduce(function (s, c) { return s + c.nq; }, 0) });
  var deck = DECKS[0] && DECKS[0].id, gymPart = '';
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(arr, n, not) { var out = [], tries = 0; while (out.length < n && tries < 500) { tries++; var x = arr[rnd(arr.length)]; if (x !== not && out.indexOf(x) < 0) out.push(x); } return out; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function inPart(i) { return gymPart === '' || BYI[i] && BYI[i].pi === +gymPart; }
  function score(id, ok) { var s = GYM.s[id] || [0, 0]; s[1]++; if (ok) s[0]++; GYM.s[id] = s; saveGym(); }
  R.gym = function () {
    if (!DECKS.length) { $('#p-gym').innerHTML = '<div class="card"><p class="empty">Not enough material for practice decks.</p></div>'; return; }
    $('#gymdecks').innerHTML = DECKS.map(function (d) { return '<button data-deck="' + d.id + '" aria-pressed="' + (d.id === deck) + '">' + esc(d.name) + ' <span class="muted">(' + d.n + ')</span></button>'; }).join('');
    $('#gympart').innerHTML = '<option value="">From the whole primer</option>' + D.parts.map(function (p, k) { return '<option value="' + k + '">' + esc(short(p.name, 50)) + '</option>'; }).join('');
    nextCard();
  };
  $('#gymdecks').addEventListener('click', function (e) { var b = e.target.closest('[data-deck]'); if (!b) return; deck = b.dataset.deck; $$('#gymdecks button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); nextCard(); });
  $('#gympart').addEventListener('change', function (e) { gymPart = e.target.value; nextCard(); });
  $('#gymreset').addEventListener('click', function () { GYM.k = []; GYM.s = {}; saveGym(); toast('Progress cleared in this browser.'); nextCard(); });
  function gymStats() {
    var kn = TERMS.filter(function (x) { return known(x.k); }).length, s = GYM.s[deck] || [0, 0];
    $('#gymstats').innerHTML = '<div class="score">Terms you have marked as known: <b>' + kn + '</b> of ' + TERMS.length + '</div><div class="bar" style="margin:.3rem 0 .5rem"><i style="width:' + (TERMS.length ? kn / TERMS.length * 100 : 0).toFixed(1) + '%"></i></div><div class="score">This deck: ' + s[0] + ' right out of ' + s[1] + ' tries' + (s[1] ? ' (' + Math.round(s[0] / s[1] * 100) + '%)' : '') + '. Progress is saved in this browser only.</div>';
  }
  function nextCard() {
    gymStats();
    var box = $('#gymcard');
    if (deck === 'k') {
      var tk = VT[rnd(VT.length)];
      box.innerHTML = '<div class="flash"><p class="eyebrow">Recall the takeaway</p><p class="front" style="font-size:1.15rem">' + esc(tk.q) + '</p><div class="actions"><button class="btn sm" id="reveal">Reveal</button></div><div class="back" hidden><b>' + esc(tk.a) + '</b>' + (tk.why ? '<p class="small" style="margin-top:.3rem">' + esc(tk.why) + '</p>' : '') + '<div class="actions" style="margin-top:.7rem"><button class="btn sm" data-r="1">I knew it</button><button class="btn ghost sm" data-r="0">Not yet</button></div></div></div>';
      $('#reveal').addEventListener('click', function () { $('.back', box).hidden = false; this.remove(); });
      $$('[data-r]', box).forEach(function (b) { b.addEventListener('click', function () { score('k', b.dataset.r === '1'); nextCard(); }); });
      return;
    }
    if (deck === 'm' || deck === 'f') {
      var q2, right2, opts2;
      if (deck === 'm') { var it = VM[rnd(VM.length)], word = it.m.items.map(function (x, j) { return j === it.j ? '<u>' + esc(x[0]) + '</u>' : esc(x[0]); }).join(' '); q2 = '<p class="eyebrow">' + esc(it.m.t) + '</p><p class="front">' + word + '</p><p class="small muted">What does the underlined letter stand for?</p>'; right2 = it.m.items[it.j][1]; opts2 = shuffle([right2].concat(shuffle(VM.map(function (y) { return y.m.items[y.j][1]; }).filter(function (v, i, a) { return v !== right2 && a.indexOf(v) === i; })).slice(0, 3))); }
      else { var fl = VF[rnd(VF.length)], si = rnd(fl.s.length - 1); q2 = '<p class="eyebrow">' + esc(fl.t) + '</p><p class="front" style="font-size:1.1rem">' + esc(fl.s[si].t) + '</p><p class="small muted">Which step comes next?</p>'; right2 = fl.s[si + 1].t; var pool2 = []; VF.forEach(function (f) { f.s.forEach(function (x) { if (x.t !== right2 && x.t !== fl.s[si].t && pool2.indexOf(x.t) < 0) pool2.push(x.t); }); }); var same = fl.s.map(function (x) { return x.t; }).filter(function (t) { return t !== right2 && t !== fl.s[si].t; }); opts2 = shuffle([right2].concat(shuffle(same.length >= 3 ? same : pool2).slice(0, 3))); }
      box.innerHTML = '<div class="flash">' + q2 + '<div class="opts">' + opts2.map(function (o) { return '<button>' + esc(short(o, 140)) + '</button>'; }).join('') + '</div><div id="after"></div></div>';
      $$('.opts button', box).forEach(function (b, k) { b.addEventListener('click', function () { var ok = opts2[k] === right2; $$('.opts button', box).forEach(function (bb, kk) { bb.disabled = true; if (opts2[kk] === right2) bb.classList.add('right'); else if (bb === b) bb.classList.add('wrong'); }); score(deck, ok); gymStats(); $('#after').innerHTML = '<div class="actions" style="margin-top:.4rem"><button class="btn sm" id="nx">Next card</button></div>'; $('#nx').addEventListener('click', nextCard); }); });
      return;
    }
    if (deck === 't') {
      var pool = TERMS.filter(function (x) { return x.g.c.some(inPart); }); var un = pool.filter(function (x) { return !known(x.k); }); if (un.length) pool = un;
      if (!pool.length) { box.innerHTML = '<p class="empty">No terms in this part.</p>'; return; }
      var x = pool[rnd(pool.length)];
      box.innerHTML = '<div class="flash"><p class="eyebrow">What does this mean?</p><p class="front">' + esc(x.g.t) + '</p><p class="small muted">Say the meaning aloud, then reveal it.</p><div class="actions"><button class="btn sm" id="reveal">Reveal</button></div><div class="back" hidden>' + esc(x.g.d) + '<div class="chips" style="margin-top:.5rem">' + x.g.c.slice(0, 4).map(function (i) { var c = BYI[i]; return c ? '<button data-ch="' + i + '">' + esc(short(chName(c), 44)) + '</button>' : ''; }).join('') + '</div><div class="actions" style="margin-top:.7rem"><button class="btn sm" data-r="1">I knew it</button><button class="btn ghost sm" data-r="0">Not yet</button></div></div></div>';
      $('#reveal').addEventListener('click', function () { $('.back', box).hidden = false; this.remove(); });
      $$('[data-r]', box).forEach(function (b) { b.addEventListener('click', function () { var ok = b.dataset.r === '1'; setKnown(x.k, ok); score('t', ok); nextCard(); }); });
    } else if (deck === 'a' || deck === 'c') {
      var q, right, opts;
      if (deck === 'a') { var pa = ACRS.filter(function (x) { return x.g.c.some(inPart); }); if (pa.length < 4) pa = ACRS; var a = pa[rnd(pa.length)]; q = '<p class="eyebrow">What does this stand for?</p><p class="front">' + esc(a.g.t) + '</p>'; right = a.g.d; opts = shuffle([right].concat(pick(ACRS, 3, a).map(function (y) { return y.g.d; }))); }
      else { var pc = INS.filter(function (c) { return inPart(c.i); }); if (pc.length < 1) pc = INS; var c = pc[rnd(pc.length)]; q = '<p class="eyebrow">Which ' + D.unit + ' makes this point?</p><p class="front" style="font-size:1.05rem">' + esc(short(c.ins || c.sum, 380)) + '</p>'; right = chName(c); var near = CH.filter(function (d) { return d !== c && Math.abs(d.i - c.i) < 25; }); opts = shuffle([right].concat(pick(near.length >= 3 ? near : CH, 3, c).map(function (d) { return chName(d); }))); box.dataset.ch = c.i; }
      box.innerHTML = '<div class="flash">' + q + '<div class="opts">' + opts.map(function (o) { return '<button>' + esc(short(o, 140)) + '</button>'; }).join('') + '</div><div id="after"></div></div>';
      $$('.opts button', box).forEach(function (b, k) { b.addEventListener('click', function () { var ok = opts[k] === right; $$('.opts button', box).forEach(function (bb, kk) { bb.disabled = true; if (opts[kk] === right) bb.classList.add('right'); else if (bb === b) bb.classList.add('wrong'); }); score(deck, ok); gymStats(); $('#after').innerHTML = '<div class="actions" style="margin-top:.4rem"><button class="btn sm" id="nx">Next card</button>' + (deck === 'c' ? '<button class="btn ghost sm" data-ch="' + box.dataset.ch + '">Open the ' + D.unit + '</button>' : '') + '</div>'; $('#nx').addEventListener('click', nextCard); }); });
    } else if (deck === 'q') {
      var pq = CH.filter(function (c) { return c.nq && inPart(c.i); }); if (!pq.length) pq = CH.filter(function (c) { return c.nq; });
      var cq = pq[rnd(pq.length)];
      box.innerHTML = '<p class="empty">Loading a question…</p>';
      loadDetail(cq.i).then(function (dd) { var d = dd[cq.i] || {}, qs = d.qs || []; if (!qs.length) { box.innerHTML = '<p class="empty">No question found, try again.</p>'; return; } var qq = qs[rnd(qs.length)]; box.innerHTML = '<div class="flash"><p class="eyebrow">' + esc(short(chName(cq), 80)) + '</p><p class="front" style="font-size:1.1rem">' + esc(qq) + '</p><p class="small muted">Answer it in your own words, then check against the chapter.</p><div class="actions"><button class="btn ghost sm" data-ch="' + cq.i + '">Open the ' + D.unit + '</button><button class="btn ghost sm" data-page="' + cq.p + '">Open at page ' + cq.p + '</button><button class="btn sm" data-r="1">I could answer</button><button class="btn ghost sm" data-r="0">Need to revisit</button></div></div>'; $$('[data-r]', box).forEach(function (b) { b.addEventListener('click', function () { score('q', b.dataset.r === '1'); nextCard(); }); }); });
    }
  }

  /* ---------- AUDIO ---------- */
  R.audio = function () {
    var tot = D.eps.reduce(function (s, e) { return s + e.dur; }, 0);
    var byEp = {}; CH.forEach(function (c) { (byEp[c.ep] = byEp[c.ep] || []).push(c); });
    $('#p-audio').innerHTML = '<div class="card"><h2>' + (D.video ? 'Video lectures' : 'Audio series') + '</h2><p class="how"><b>How to use this:</b> ' + D.eps.length + ' episodes, ' + fmtDur(tot) + ' in total. Open an episode to see its chapter markers; selecting a marker starts playback at that moment in the player at the bottom of the screen. The ' + D.unit + ' links open the matching page of the atlas.</p><div class="eps">' + D.eps.map(function (e) {
      var cs = byEp[e.n] || [];
      return '<details class="ep"><summary><b>' + e.n + '. ' + esc(e.name) + '</b><span class="muted small">' + fmtDur(e.dur) + (cs.length ? ' · ' + plural(cs.length, D.unit) : '') + '</span>' + (e.src ? listenBtn(e.n, 0, e.name, e.kind === 'video' ? 'Watch' : 'Play') : '<span class="small muted">no audio</span>') + '</summary>' + (cs.length ? '<div class="chips" style="margin-top:.5rem">' + cs.map(function (c) { return '<button data-ch="' + c.i + '">' + esc(short(chName(c), 60)) + '</button>'; }).join('') + '</div>' : '') + (e.ch.length ? '<div class="marks">' + e.ch.map(function (m) { return '<button data-play="' + e.n + '" data-t="' + m[1] + '" data-label="' + esc(m[0]) + '"><span>' + fmtT(m[1]) + '</span>' + esc(m[0]) + '</button>'; }).join('') + '</div>' : '') + '</details>';
    }).join('') + '</div></div>';
  };

  /* ---------- LABS ---------- */
  var curLab = null;
  R.labs = function () {
    if (!LABS.length) { $('#p-labs').innerHTML = '<div class="card"><p class="empty">No labs for this primer.</p></div>'; return; }
    $('#labnav').innerHTML = LABS.map(function (l) { return '<button data-labid="' + l.id + '">' + esc(l.title) + '</button>'; }).join('');
    $$('#labnav button').forEach(function (b) { b.addEventListener('click', function () { showLab(b.dataset.labid); }); });
    if (!curLab) showLab(LABS[0].id);
  };
  function showLab(id) {
    if (!rendered.labs) { rendered.labs = 1; R.labs(); }
    var L = LABS.filter(function (l) { return l.id === id; })[0] || LABS[0]; curLab = L.id;
    $$('#labnav button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.labid === L.id ? 'true' : 'false'); });
    var v = {}; L.inputs.forEach(function (x) { v[x.k] = x.v; });
    $('#labbody').innerHTML = '<h2>' + esc(L.title) + '</h2><p class="how">' + L.intro + '</p><div class="lab"><div class="inp">' + L.inputs.map(function (x) {
      if (x.opts) return '<label>' + esc(x.label) + '<select data-k="' + x.k + '">' + x.opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] == x.v ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>';
      return '<label>' + esc(x.label) + ' <span class="v" id="v-' + x.k + '"></span><input type="range" data-k="' + x.k + '" min="' + x.min + '" max="' + x.max + '" step="' + x.step + '" value="' + x.v + '"></label>';
    }).join('') + '<button class="btn ghost sm" id="labreset" style="justify-self:start">Reset inputs</button></div><div><table class="res" id="labres"></table><div id="labchart"></div><div class="explain" id="labexp"></div></div></div>' + (L.ch && L.ch.length ? '<p class="small" style="margin-top:.8rem">Read more in: ' + L.ch.map(function (i) { var c = BYI[i]; return c ? '<button class="linkbtn" data-ch="' + i + '">' + esc(short(chName(c), 60)) + '</button>' : ''; }).join(' · ') + '</p>' : '');
    var run = function () {
      L.inputs.forEach(function (x) { var el = $('[data-k="' + x.k + '"]'); v[x.k] = x.opts ? el.value : +el.value; var lab = $('#v-' + x.k); if (lab) lab.textContent = (x.fmt ? x.fmt(v[x.k]) : v[x.k]) + (x.unit ? ' ' + x.unit : ''); });
      var r; try { r = L.run(v); } catch (e) { r = { rows: [['Could not compute with these inputs', '']] }; }
      $('#labres').innerHTML = (r.rows || []).map(function (row) { return '<tr' + (row[2] ? ' class="' + row[2] + '"' : '') + '><td>' + esc(row[0]) + '</td><td class="n">' + esc(row[1]) + '</td></tr>'; }).join('');
      $('#labchart').innerHTML = r.chart ? (r.chart.cap ? '<p class="small muted" style="margin-top:.7rem">' + esc(r.chart.cap) + '</p>' : '') + chart(r.chart) : '';
      $('#labexp').innerHTML = r.note || '';
    };
    $$('#labbody [data-k]').forEach(function (el) { el.addEventListener('input', run); });
    $('#labreset').addEventListener('click', function () { L.inputs.forEach(function (x) { $('[data-k="' + x.k + '"]').value = x.v; }); run(); });
    run();
  }
  window.labFmt = {
    n: function (x, d) { return isFinite(x) ? x.toLocaleString('en-GB', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }) : '–'; },
    p: function (x, d) { return isFinite(x) ? (x * 100).toFixed(d == null ? 1 : d) + '%' : '–'; }
  };
  function chart(c) {
    var W = 560, H = c.h || 220, pl = c.pl || 46, pr = 12, pt = 10, pb = 28;
    if (c.type === 'bars') {
      var n = c.bars.length, lw = c.lw || 150, bh = Math.min(26, (H - 10) / n - 6); H = n * (bh + 8) + 14;
      var mn = Math.min(0, Math.min.apply(null, c.bars.map(function (b) { return b[1]; }))), mx = Math.max(0, Math.max.apply(null, c.bars.map(function (b) { return b[1]; })));
      var sx = function (x) { return lw + (W - lw - 70) * (x - mn) / ((mx - mn) || 1); };
      var s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(c.cap || 'chart') + '"><line class="ax" x1="' + sx(0) + '" x2="' + sx(0) + '" y1="0" y2="' + H + '"/>';
      c.bars.forEach(function (b, k) { var y = 6 + k * (bh + 8), x0 = sx(Math.min(0, b[1])), x1 = sx(Math.max(0, b[1])); s += '<text x="' + (lw - 6) + '" y="' + (y + bh * .7) + '" text-anchor="end">' + esc(short(b[0], 26)) + '</text><rect x="' + x0 + '" y="' + y + '" width="' + Math.max(1, x1 - x0) + '" height="' + bh + '" rx="2" fill="' + (b[2] || (b[1] < 0 ? 'var(--bad)' : 'var(--primary)')) + '"/><text x="' + (x1 + 4) + '" y="' + (y + bh * .7) + '" style="fill:var(--text)">' + esc(b[3] != null ? b[3] : labFmt.n(b[1], 1)) + '</text>'; });
      return s + '</svg>';
    }
    // line
    var xs = c.x, all = [];
    c.series.forEach(function (sr) { sr.y.forEach(function (y) { if (isFinite(y)) all.push(y); }); });
    var ymn = c.ymin != null ? c.ymin : Math.min.apply(null, all), ymx = c.ymax != null ? c.ymax : Math.max.apply(null, all); if (ymn === ymx) { ymn -= 1; ymx += 1; }
    var xmn = xs[0], xmx = xs[xs.length - 1];
    var X = function (x) { return pl + (W - pl - pr) * (x - xmn) / ((xmx - xmn) || 1); }, Y = function (y) { return pt + (H - pt - pb) * (1 - (y - ymn) / (ymx - ymn)); };
    var s2 = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(c.cap || 'chart') + '">';
    for (var g = 0; g <= 4; g++) { var yv = ymn + (ymx - ymn) * g / 4; s2 += '<line class="ax" x1="' + pl + '" x2="' + (W - pr) + '" y1="' + Y(yv) + '" y2="' + Y(yv) + '" stroke-opacity=".6"/><text x="' + (pl - 5) + '" y="' + (Y(yv) + 4) + '" text-anchor="end">' + esc(c.yf ? c.yf(yv) : labFmt.n(yv, 1)) + '</text>'; }
    if (ymn < 0 && ymx > 0) s2 += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + Y(0) + '" y2="' + Y(0) + '" stroke="var(--muted)"/>';
    for (var t = 0; t <= 5; t++) { var xv = xmn + (xmx - xmn) * t / 5; s2 += '<text x="' + X(xv) + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(c.xf ? c.xf(xv) : labFmt.n(xv, 1)) + '</text>'; }
    var cols = ['var(--primary)', 'var(--blue)', 'var(--good)', 'var(--mid)'];
    c.series.forEach(function (sr, k) { var d = ''; sr.y.forEach(function (y, j) { if (isFinite(y)) d += (d ? 'L' : 'M') + X(xs[j]).toFixed(1) + ' ' + Y(Math.max(ymn, Math.min(ymx, y))).toFixed(1); }); s2 += '<path d="' + d + '" fill="none" stroke="' + (sr.c || cols[k % 4]) + '" stroke-width="2"' + (sr.dash ? ' stroke-dasharray="5 4"' : '') + '/>'; });
    if (c.mark != null) s2 += '<line x1="' + X(c.mark) + '" x2="' + X(c.mark) + '" y1="' + pt + '" y2="' + (H - pb) + '" stroke="var(--text)" stroke-dasharray="3 3"/>';
    s2 += '</svg><div class="legend small muted" style="display:flex;gap:.9rem;flex-wrap:wrap">' + c.series.map(function (sr, k) { return '<span><i style="display:inline-block;width:.9rem;height:3px;vertical-align:middle;margin-right:.3rem;background:' + (sr.c || cols[k % 4]) + '"></i>' + esc(sr.name) + '</span>'; }).join('') + '</div>';
    return s2;
  }

  /* ---------- GUIDE ---------- */
  R.guide = function () {
    var bf = fileFor(D.book);
    $('#p-guide').innerHTML = '<div class="grid2"><div class="card prose"><h2>How to read this dashboard</h2><ul><li><b>Start here</b> gives the one question the primer answers, the ideas worth keeping, a map of the parts sized by pages, reading paths, and two pictures of how the material hangs together.</li><li><b>Chapter atlas</b> is one page per ' + D.unit + ': the summary, the boxed insights, worked examples and desk notes from the primer, every section with its page, the jargon, review questions, exhibits and sources, and the related ' + D.unit + 's.</li><li><b>Labs</b> are small calculators for the core mechanics. Move the sliders; the table, chart and the explanation update together, with links back to the chapters that teach the idea.</li><li><b>Glossary</b> collects every defined term and abbreviation across the primer, each with the ' + D.unit + 's that use it.</li><li><b>Memory gym</b> turns the glossary, the key insights and the review questions into practice decks. Your progress is saved in this browser only.</li><li><b>' + (D.video ? 'Video' : 'Audio') + '</b> lists every episode with its chapter markers, so you can start listening exactly where a topic begins.</li><li><b>Search</b> looks across titles, summaries, sections and the glossary at once.</li></ul></div><div class="card prose"><h2>About the links</h2><p>Page links open the primer PDF at that page in a new tab. ' + (bf && !bf.u ? 'For this primer the PDF is assembled in your browser the first time you open it, which can take a few seconds on a slow connection; later opens are instant until you reload. ' : '') + 'Where a ' + D.unit + ' has its own PDF, the page link opens that smaller file at the right page.</p><p style="margin-top:.6rem">Summaries, insights, worked examples and terms are taken directly from the primer text, so wording matches what you will read in the book. The links between parts and the related ' + D.unit + 's are worked out from shared terms and section topics.</p><p style="margin-top:.6rem">The figures in the labs are illustrations with inputs you can change. They are for learning the mechanics, not for pricing or advice.</p></div></div>';
  };

  /* ---------- SEARCH ---------- */
  var sq = $('#sq'), IDX = null;
  function buildIdx() {
    IDX = [];
    CH.forEach(function (c) { IDX.push({ k: 'c', i: c.i, t: chName(c), x: c.sum + ' ' + c.sum2 + ' ' + c.ins }); c.secs.forEach(function (s) { IDX.push({ k: 's', i: c.i, t: s[0], x: s[2] || '', p: s[1] }); }); });
    GL.forEach(function (g) { IDX.push({ k: 'g', t: g.t, x: g.d, i: g.c[0] }); });
    LABS.forEach(function (l) { IDX.push({ k: 'l', t: l.title, x: l.intro.replace(/<[^>]+>/g, ''), id: l.id }); });
    D.eps.forEach(function (e) { e.ch.forEach(function (m) { IDX.push({ k: 'e', t: m[0], x: 'Episode ' + e.n + ' · ' + e.name, n: e.n, at: m[1] }); }); });
    if (VIS) { (VIS.flows || []).forEach(function (f, k) { IDX.push({ k: 'v', t: f.t, x: f.s.map(function (s) { return s.t; }).join(' → '), vis: 'flows/' + (f.id || k) }); }); (VIS.take || []).forEach(function (t) { IDX.push({ k: 'v', t: t.q, x: t.a, vis: 'remember/' }); }); (VIS.charts || []).forEach(function (c) { IDX.push({ k: 'v', t: c.t, x: c.why || '', vis: 'charts/' + (c.id || '') }); }); (VIS.mn || []).forEach(function (m) { IDX.push({ k: 'v', t: m.t, x: m.items.map(function (i) { return i[0] + ' ' + i[1]; }).join(' · '), vis: 'remember/' }); }); }
    if (DE) DE.index().forEach(function (r) { IDX.push(r); });
    IDX.forEach(function (r) { r.lo = (r.t + ' ' + r.x).toLowerCase(); });
  }
  function doSearch() {
    if (!IDX) buildIdx();
    var q = sq.value.trim().toLowerCase(), ws = q.split(/\s+/).filter(Boolean);
    if (!ws.length) { $('#sres').innerHTML = '<p class="empty">Type a word or phrase, such as a term, a name or a number.</p>'; return; }
    var hits = IDX.filter(function (r) { return ws.every(function (w) { return r.lo.indexOf(w) >= 0; }); });
    hits.sort(function (a, b) { return (b.t.toLowerCase().indexOf(ws[0]) >= 0) - (a.t.toLowerCase().indexOf(ws[0]) >= 0); });
    var K = { c: D.unit, s: 'section', g: 'glossary', l: 'lab', e: D.video ? 'video moment' : 'audio moment', v: 'visual' };
    $('#scount').textContent = hits.length + ' results' + (hits.length > 80 ? ', first 80 shown' : '');
    $('#sres').innerHTML = hits.slice(0, 80).map(function (r) {
      var c = BYI[r.i], ctx = '';
      var lo = r.x.toLowerCase(), j = lo.indexOf(ws[0]); if (j >= 0) ctx = (j > 60 ? '…' : '') + r.x.slice(Math.max(0, j - 60), j + 140) + '…'; else ctx = short(r.x, 200);
      var act = r.k === 'v' ? '<button class="linkbtn" data-vis="' + esc(r.vis) + '">Open the visual</button>' : r.k === 'l' ? '<button class="linkbtn" data-lab="' + r.id + '">Open the lab</button>' : r.k === 'e' ? '<button class="linkbtn" data-play="' + r.n + '" data-t="' + r.at + '" data-label="' + esc(r.t) + '">Play from ' + fmtT(r.at) + '</button>' : (c ? '<button class="linkbtn" data-ch="' + c.i + '">Open ' + esc(short(chName(c), 50)) + '</button>' + (r.p ? ' · ' + pageBtn(r.p) : '') : '');
      return '<div class="hit"><small>' + K[r.k] + (c && r.k !== 'c' ? ' · ' + esc(short(chName(c), 60)) : '') + '</small><b>' + hl(r.t, ws[0]) + '</b><div>' + hl(ctx, ws[0]) + '</div><div style="margin-top:.25rem">' + act + '</div></div>';
    }).join('') || '<p class="empty">No matches. Try a shorter word.</p>';
    $$('#sres [data-lab]').forEach(function (b) { b.addEventListener('click', function () { setTab('labs'); showLab(b.dataset.lab); }); });
  }
  var st; sq.addEventListener('input', function () { clearTimeout(st); st = setTimeout(doSearch, 160); });
  R.search = doSearch;

  /* ---------- boot ---------- */
  if (!VIS) $$('.tabs [data-tab="flows"],.tabs [data-tab="charts"],.tabs [data-tab="remember"]').forEach(function (b) { b.remove(); });
  if (!DE) $$('.tabs [data-tab="deep"],.tabs [data-tab="jargon"]').forEach(function (b) { b.remove(); });
  if (!ML) $$('.tabs [data-tab="mem"]').forEach(function (b) { b.remove(); });
  renderList();
  var hsh = location.hash.replace('#', '').split('/');
  if (hsh[0] === 'atlas') { setTab('atlas', true); showChapter(+(hsh[1] || CH[0].i)); }
  else if (DE && hsh[0] === 'deep' && hsh[1]) { setTab('deep', true); DE.route(hsh[1]); }
  else if (VIS && (hsh[0] === 'flows' || hsh[0] === 'charts') && hsh[1]) { setTab(hsh[0], true); window.VisualEngine.route(hsh[0], hsh[1]); }
  else setTab(hsh[0] || 'start', true);
  window.addEventListener('hashchange', function () { var h = location.hash.replace('#', '').split('/'); if (DE && h[0] === 'deep') { setTab('deep', true); DE.route(h[1] || ''); } if (ML && h[0] === 'mem') { setTab('mem', true); if (h[1] && ML.go) ML.go(h[1]); } });
})();
