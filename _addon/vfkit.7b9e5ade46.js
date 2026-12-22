/* vfkit.js: visual-first kit for The Art of Learning Visual Dashboards.
   Dependency-free SVG components in the house palette. No storage of any kind.

   Two ways to use every component:
   1. VF.<name>(opts)  returns an HTML placeholder string. The kit draws it when it
      scrolls into view, at the real width of its container, and redraws on resize.
      Use this inside template strings: el.innerHTML = VF.line({...}) + VF.flow({...}).
   2. VF.svg.<name>(opts, width)  returns the finished SVG string at a given width.
   VF.mount(el, name, opts) draws into an element now. VF.hydrate(root) draws any
   placeholders under root (it also runs by itself through a MutationObserver).

   Components: hub, bullet, bubbles, flow, line, bars, stackedBars, waterfall, heatmap, scatter, tAccount,
   timeline, cycle, matrix2x2, tree, sankeyLite, payoff, iconCard, numbers, icon.
   Common options: title (caption above), source (small type below; string or HTML),
   label (aria-label; defaults to title), href (makes the figure a link), height,
   mini (true: text-free thumbnail that fills its box, e.g. a 160x90 chapter tile).
*/
(function () {
  'use strict';
  var P = { cream: '#FBF9F2', navy: '#12305A', gold: '#D4A129', teal: '#0F4C5C', ink: '#1d2633', mute: '#5a6472', line: '#d9d3c3', paper: '#ffffff', soft: '#F3EEDF' };
  var SER = ['#12305A', '#D4A129', '#0F4C5C', '#A4472B', '#5B7F2A', '#6B4C9A', '#7A8794', '#2F7FA3'];
  var FONT = 'Inter,Lato,"Segoe UI",Arial,sans-serif';
  var REG = {}, SEQ = 0;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function num(v) { return typeof v === 'number' && isFinite(v); }
  function r1(v) { return Math.round(v * 10) / 10; }
  function fmtN(v, d) {
    if (!num(v)) return '';
    if (d == null) { var a = Math.abs(v); d = a >= 100 ? 0 : a >= 10 ? 1 : a >= 1 ? 2 : 3; }
    var s = v.toFixed(d); var p = s.split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    s = p.join('.'); if (d > 0 && s.indexOf('.') >= 0) s = s.replace(/\.?0+$/, ''); return s.replace(/^-/, '−');
  }
  function cw(fs) { return fs * 0.56; }
  function wrap(text, maxCh, maxLines) {
    var words = String(text == null ? '' : text).split(/\s+/).filter(Boolean), lines = [], cur = '';
    words.forEach(function (w) {
      if (!cur) cur = w; else if ((cur + ' ' + w).length <= maxCh) cur += ' ' + w; else { lines.push(cur); cur = w; }
    });
    if (cur) lines.push(cur);
    /* maxLines is a soft limit: every word is kept and nothing is cut with an ellipsis */
    /* (lines beyond maxLines are kept: callers size their boxes from lines.length) */
    return lines.length ? lines : [''];
  }
  /* shorten to n characters, cutting at a word boundary where there is one */
  function clip(t, n) { t = String(t == null ? '' : t); if (t.length <= n) return t; var w = t.split(' '), o = []; while (w.length && o.concat(w[0]).join(' ').length <= n) o.push(w.shift()); while (o.length > 1 && /^(and|of|the|to|for|in|with|a|an|from|on|by|or)$/i.test(o[o.length - 1])) o.pop(); return (o.join(' ') || t.slice(0, n)).replace(/[\s,;:\u2013\u2014-]+$/, ''); } /* no ellipsis: whole words only */
  function longest(t) { return Math.max.apply(null, String(t == null ? '' : t).split(/\s+/).map(function (w) { return w.length; }).concat([0])); }
  function tspans(lines, x, y, lh) { return lines.map(function (l, i) { return '<tspan x="' + r1(x) + '" y="' + r1(y + i * lh) + '">' + esc(l) + '</tspan>'; }).join(''); }
  function txt(x, y, s, o) {
    o = o || {}; return '<text x="' + r1(x) + '" y="' + r1(y) + '" font-size="' + (o.fs || 11) + '"' + (o.anchor ? ' text-anchor="' + o.anchor + '"' : '') + ' fill="' + (o.fill || P.ink) + '"' + (o.fw ? ' font-weight="' + o.fw + '"' : '') + (o.rot ? ' transform="rotate(' + o.rot + ' ' + r1(x) + ' ' + r1(y) + ')"' : '') + '>' + esc(s) + '</text>';
  }
  function svgOpen(w, h, label) { return '<svg xmlns="http://www.w3.org/2000/svg" class="vf-svg" viewBox="0 0 ' + r1(w) + ' ' + r1(h) + '" width="' + r1(w) + '" height="' + r1(h) + '" role="img" aria-label="' + esc(label || 'Diagram') + '" font-family=\'' + FONT + '\'>'; }
  function defs() { return '<defs><marker id="vfa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="' + P.navy + '"/></marker><marker id="vfag" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="' + P.teal + '"/></marker></defs>'; }
  function col(i, o) { return (o && o.colors && o.colors[i]) || SER[i % SER.length]; }
  function ticks(lo, hi, n) {
    if (!(hi > lo)) { hi = lo + 1; }
    var span = hi - lo, step = Math.pow(10, Math.floor(Math.log(span / n) / Math.LN10)), err = n / span * step;
    if (err <= 0.15) step *= 10; else if (err <= 0.35) step *= 5; else if (err <= 0.75) step *= 2;
    var a = Math.floor(lo / step) * step, b = Math.ceil(hi / step) * step, out = [];
    for (var v = a; v <= b + step / 2; v += step) out.push(Math.round(v / step) * step);
    return out;
  }
  function frame(inner, o) {
    var cap = o.title ? '<figcaption class="vf-cap">' + esc(o.title) + '</figcaption>' : '';
    var src = o.source ? '<div class="vf-src">' + (/[<]/.test(o.source) ? o.source : 'Source: ' + esc(o.source)) + '</div>' : '';
    return cap + inner + src;
  }

  /* ---------- flowchart: layered auto layout, LR or TB ---------- */
  function flowLayout(o) {
    var nodes = (o.nodes || []).map(function (n, i) { return typeof n === 'string' ? { id: 'n' + i, label: n } : n; });
    var edges = (o.edges || []).map(function (e) { return Array.isArray(e) ? { from: e[0], to: e[1], label: e[2] } : e; });
    if (!edges.length && o.chain !== false) for (var i = 1; i < nodes.length; i++) edges.push({ from: nodes[i - 1].id, to: nodes[i].id });
    var ix = {}; nodes.forEach(function (n, i) { ix[n.id] = i; n.out = []; n.inn = []; });
    edges = edges.filter(function (e) { return ix[e.from] != null && ix[e.to] != null; });
    var state = {}, back = {};
    function dfs(id) { state[id] = 1; nodes[ix[id]].out.forEach(function () {}); edges.forEach(function (e, k) { if (e.from !== id) return; if (state[e.to] === 1) back[k] = 1; else if (!state[e.to]) dfs(e.to); }); state[id] = 2; }
    nodes.forEach(function (n) { if (!state[n.id]) dfs(n.id); });
    edges.forEach(function (e, k) { e.back = !!back[k]; if (!e.back) { nodes[ix[e.from]].out.push(e.to); nodes[ix[e.to]].inn.push(e.from); } });
    var rank = {}; function rk(id, seen) { if (rank[id] != null) return rank[id]; var n = nodes[ix[id]], r = 0; n.inn.forEach(function (p) { r = Math.max(r, rk(p) + 1); }); rank[id] = r; return r; }
    nodes.forEach(function (n) { n.rank = n.rank != null ? n.rank : rk(n.id); });
    var layers = []; nodes.forEach(function (n) { (layers[n.rank] = layers[n.rank] || []).push(n); });
    layers = layers.filter(Boolean);
    for (var pass = 0; pass < 2; pass++) layers.forEach(function (L, li) { if (!li) return; L.forEach(function (n) { var ps = n.inn.map(function (p) { return nodes[ix[p]].pos; }).filter(num); n.bc = ps.length ? ps.reduce(function (a, b) { return a + b; }, 0) / ps.length : n.pos || 0; }); L.sort(function (a, b) { return a.bc - b.bc; }); L.forEach(function (n, k) { n.pos = k; }); });
    layers.forEach(function (L, li) { L.forEach(function (n, k) { n.pos = k; n.layer = li; }); });
    return { nodes: nodes, edges: edges, layers: layers, ix: ix };
  }
  function flowSvg(o, W) {
    var G = flowLayout(o), L = G.layers, nL = L.length, maxW = 0; L.forEach(function (l) { maxW = Math.max(maxW, l.length); });
    var dir = o.dir || 'auto';
    var lrNeed = nL * 150 + (nL - 1) * 34 + 16;
    if (dir === 'auto') dir = (W >= 560 && lrNeed <= W * 1.08) ? 'LR' : 'TB';
    var fs = W < 420 ? 11.5 : 12, lh = fs * 1.25, padX = 8, gapMain = dir === 'LR' ? 34 : 30, gapCross = dir === 'LR' ? 14 : 12;
    var bw, chars;
    if (dir === 'LR') { bw = Math.max(96, Math.min(190, (W - 16 - (nL - 1) * gapMain) / nL)); }
    else { bw = Math.max(84, Math.min(240, (W - 16 - (maxW - 1) * gapCross) / maxW)); }
    chars = Math.max(8, Math.floor((bw - 2 * padX) / cw(fs)));
    G.nodes.forEach(function (n) {
      var nb = bw; if (dir === 'TB') { var ll = L[n.layer] ? L[n.layer].length : maxW; nb = Math.max(84, Math.min(240, (W - 16 - (ll - 1) * gapCross) / ll)); }
      var dec = n.kind === 'decision', k = dec ? 0.62 : 1, nfs = fs, lw2 = longest(n.label), fitC = function (f) { return Math.max(dec ? 6 : 8, Math.floor((nb - 2 * padX) * k / cw(f))); };
      while (lw2 > fitC(nfs) && nfs > 9) nfs -= 0.5;
      if (lw2 > fitC(nfs)) nb = Math.min(W - 16, Math.ceil(lw2 * cw(nfs) / k + 2 * padX + 2));
      var c = fitC(nfs), nlh = nfs * 1.25; n.fs = nfs; n.lh = nlh;
      n.lines = wrap(n.label, c, o.maxLines || 0); n.sub = n.sub ? wrap(n.sub, Math.max(longest(n.sub) > 14 ? 6 : 8, Math.floor((nb - 2 * padX) / cw(nfs - 1.5))), 2) : null;
      n.h = n.lines.length * nlh + (n.sub ? n.sub.length * (nlh - 2) + 2 : 0) + 14; if (dec) { /* every line must sit inside the rhombus: half-width at height y is (w/2)(1 - |y|/(h/2)) */ var AL = n.lines.concat(n.sub || []), nn = AL.length, need = 0; AL.forEach(function (t, j) { var yd = Math.abs(j - (nn - 1) / 2) * nlh + nlh * 0.6, ra = Math.min(0.9, (String(t).length * cw(nfs) / 2 + 5) / (nb / 2)); need = Math.max(need, yd / (1 - ra)); }); n.h = Math.max(n.h * 1.7, 54, Math.ceil(2 * need + 8)); } n.w = nb;
    });
    var x0 = 8, y0 = 8, sizeMain = [];
    L.forEach(function (l, i) { sizeMain[i] = dir === 'LR' ? bw : Math.max.apply(null, l.map(function (n) { return n.h; })); });
    var cross = L.map(function (l) { return l.reduce(function (a, n) { return a + (dir === 'LR' ? n.h : n.w); }, 0) + (l.length - 1) * gapCross; });
    var maxCross = Math.max.apply(null, cross.concat([0]));
    var m = dir === 'LR' ? x0 : y0;
    L.forEach(function (l, i) {
      var c = (dir === 'LR' ? y0 : x0) + (maxCross - cross[i]) / 2;
      l.forEach(function (n) {
        if (dir === 'LR') { n.x = m; n.y = c; c += n.h + gapCross; } else { n.x = c; n.y = m + (sizeMain[i] - n.h) / 2; c += n.w + gapCross; }
      });
      m += sizeMain[i] + gapMain;
    });
    var w = dir === 'LR' ? m - gapMain + 8 : maxCross + 16, h = dir === 'LR' ? maxCross + 16 : m - gapMain + 8;
    if (dir === 'TB' && w < W) { var sh = (W - w) / 2; G.nodes.forEach(function (n) { n.x += sh; }); w = W; }
    var hasBack = G.edges.some(function (e) { return e.back; });
    if (hasBack) { if (dir === 'LR') h += 26; else w += 26; }
    var s = svgOpen(w, h, o.label || o.title || 'Flowchart') + defs(), lab = '', LB = [];
    G.edges.forEach(function (e) {
      var a = G.nodes[G.ix[e.from]], b = G.nodes[G.ix[e.to]], d, mx, my;
      if (e.back) {
        if (dir === 'LR') { var yb = h - 10; d = 'M' + r1(a.x + a.w / 2) + ',' + r1(a.y + a.h) + ' V' + yb + ' H' + r1(b.x + b.w / 2) + ' V' + r1(b.y + b.h + 2); mx = (a.x + b.x + bw) / 2; my = yb; }
        else { var xb = w - 10; d = 'M' + r1(a.x + a.w) + ',' + r1(a.y + a.h / 2) + ' H' + xb + ' V' + r1(b.y + b.h / 2) + ' H' + r1(b.x + b.w + 2); mx = xb; my = (a.y + b.y) / 2 + a.h / 2; }
        s += '<path d="' + d + '" fill="none" stroke="' + P.teal + '" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#vfag)"/>';
      } else if (dir === 'LR') {
        var x1 = a.x + a.w, y1 = a.y + a.h / 2, x2 = b.x - 2, y2 = b.y + b.h / 2, c1 = (x1 + x2) / 2;
        d = 'M' + r1(x1) + ',' + r1(y1) + ' C' + r1(c1) + ',' + r1(y1) + ' ' + r1(c1) + ',' + r1(y2) + ' ' + r1(x2) + ',' + r1(y2); mx = c1; my = (y1 + y2) / 2;
        s += '<path d="' + d + '" fill="none" stroke="' + P.navy + '" stroke-width="1.6" marker-end="url(#vfa)"/>';
      } else {
        var X1 = a.x + a.w / 2, Y1 = a.y + a.h, X2 = b.x + b.w / 2, Y2 = b.y - 2, c2 = (Y1 + Y2) / 2;
        /* an edge that skips layers goes round any box in between instead of through it */
        var mid = G.nodes.filter(function (n) { return n !== a && n !== b && n.y > Y1 - 1 && n.y + n.h < Y2 + 1 && n.x < Math.max(X1, X2) + 6 && n.x + n.w > Math.min(X1, X2) - 6; });
        if (mid.length) {
          var lft = Math.min.apply(null, mid.map(function (n) { return n.x; })) - 12, rgt = Math.max.apply(null, mid.map(function (n) { return n.x + n.w; })) + 12;
          var xs = (X2 <= X1 ? lft >= 6 : rgt > w - 6) ? Math.max(6, lft) : Math.min(w - 6, rgt), ya = Y1 + 14, yb2 = Y2 - 14;
          d = 'M' + r1(X1) + ',' + r1(Y1) + ' C' + r1(X1) + ',' + r1(ya) + ' ' + r1(xs) + ',' + r1(Y1) + ' ' + r1(xs) + ',' + r1(ya + 12) + ' V' + r1(yb2 - 12) + ' C' + r1(xs) + ',' + r1(Y2) + ' ' + r1(X2) + ',' + r1(yb2) + ' ' + r1(X2) + ',' + r1(Y2);
          mx = xs; my = (ya + yb2) / 2; X1 = xs; Y1 = ya + 12; X2 = xs; Y2 = yb2 - 12;
        } else
        d = 'M' + r1(X1) + ',' + r1(Y1) + ' C' + r1(X1) + ',' + r1(c2) + ' ' + r1(X2) + ',' + r1(c2) + ' ' + r1(X2) + ',' + r1(Y2), mx = (X1 + X2) / 2, my = c2;
        s += '<path d="' + d + '" fill="none" stroke="' + P.navy + '" stroke-width="1.6" marker-end="url(#vfa)"/>';
      }
      if (e.label) { var t = clip(String(e.label), 26), tw = Math.max(26, t.length * cw(10) * 1.08 + 10);
        /* keep the label clear of every box: try the midpoint, then points near each end of the edge */
        var onNode = function (n, px, py, m) { if (n.kind === 'decision') return Math.abs(px - n.x - n.w / 2) / (n.w / 2 + tw / 2 + m) + Math.abs(py - n.y - n.h / 2) / (n.h / 2 + 8 + m) < 1; return px + tw / 2 > n.x - m && px - tw / 2 < n.x + n.w + m && py + 8 > n.y - m && py - 8 < n.y + n.h + m; };
        var hit = function (px, py) { if (px - tw / 2 < 1 || px + tw / 2 > w - 1) return true; return LB.some(function (q) { return Math.abs(px - q[0]) < (tw + q[2]) / 2 + 8 && Math.abs(py - q[1]) < 18; }) || G.nodes.some(function (n) { return onNode(n, px, py, 3); }); };
        var cand = [[mx, my]];
        if (!e.back && dir !== 'LR') {
          /* points along the edge's own curve, so each label sits on its edge once the edges have parted */
          var bz = function (t) { var u = 1 - t, cy1 = mid.length ? Y1 : (Y1 + Y2) / 2; return [u * u * u * X1 + 3 * u * u * t * X1 + 3 * u * t * t * X2 + t * t * t * X2, u * u * u * Y1 + 3 * u * u * t * cy1 + 3 * u * t * t * cy1 + t * t * t * Y2]; };
          cand = Math.abs(X2 - X1) < 4 ? [[X1 + tw / 2 + 5, (Y1 + Y2) / 2], [X1 - tw / 2 - 5, (Y1 + Y2) / 2], [mx, my]] : [bz(0.5), bz(0.6), bz(0.4), bz(0.7), bz(0.3)];
          cand.push([X1 + (X2 - X1) * 0.12, Y1 + 11], [X2 - (X2 - X1) * 0.12, Y2 - 11], [X1, Y1 + 11], [X2, Y2 - 11]);
        }
        else if (!e.back) { var lz = function (t) { var u = 1 - t; return [u * u * u * x1 + 3 * u * u * t * c1 + 3 * u * t * t * c1 + t * t * t * x2, u * u * u * y1 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y2]; }; cand = [lz(0.5), lz(0.4), lz(0.6), lz(0.3), lz(0.7), lz(0.2), lz(0.8), [x1 + 14, y1], [x2 - 14, y2]]; for (var tq = 0.03; tq < 0.98; tq += 0.02) cand.push(lz(tq)); }
        else cand.push([Math.min(mx, w - tw / 2 - 2), my], [Math.min(mx, w - tw / 2 - 2), my - 14], [Math.min(mx, w - tw / 2 - 2), my + 14]);
        for (var ci = 0; ci < cand.length; ci++) if (!hit(cand[ci][0], cand[ci][1])) { mx = cand[ci][0]; my = cand[ci][1]; break; }
        if (ci === cand.length) { /* nothing is fully clear: take the spot with the least overlap, boxes and other labels first */ var sc = function (px, py) { var v = 0; G.nodes.forEach(function (n) { if (onNode(n, px, py, 0)) v += 10; }); LB.forEach(function (q) { if (Math.abs(px - q[0]) < (tw + q[2]) / 2 + 2 && Math.abs(py - q[1]) < 15) v += 6; }); if (px - tw / 2 < 1 || px + tw / 2 > w - 1) v += 3; return v; }, bs = 1e9; cand.forEach(function (c) { var v = sc(c[0], c[1]); if (v < bs) { bs = v; mx = c[0]; my = c[1]; } }); mx = Math.max(tw / 2 + 2, Math.min(w - tw / 2 - 2, mx)); }
        LB.push([mx, my, tw]);
        lab += '<rect x="' + r1(mx - tw / 2) + '" y="' + r1(my - 8) + '" width="' + r1(tw) + '" height="15" rx="7" fill="' + P.cream + '" stroke="' + P.line + '"/>' + txt(mx, my + 3.5, t, { fs: 10, anchor: 'middle', fill: P.teal, fw: 700 }); }
    });
    G.nodes.forEach(function (n, i) {
      var k = n.kind === 'step' ? 'box' : (n.kind || 'box'), fill = n.fill || (k === 'key' ? P.gold : k === 'start' ? P.navy : k === 'end' ? P.teal : k === 'decision' ? P.soft : k === 'note' ? P.cream : P.paper), dark = k === 'start' || k === 'end' || n.dark;
      var stroke = n.stroke || (k === 'key' ? '#a77d17' : k === 'decision' ? P.gold : k === 'note' ? P.line : P.navy), cx = n.x + n.w / 2, g = '';
      if (k === 'decision') g += '<polygon points="' + r1(cx) + ',' + r1(n.y) + ' ' + r1(n.x + n.w) + ',' + r1(n.y + n.h / 2) + ' ' + r1(cx) + ',' + r1(n.y + n.h) + ' ' + r1(n.x) + ',' + r1(n.y + n.h / 2) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.8"/>';
      else g += '<rect x="' + r1(n.x) + '" y="' + r1(n.y) + '" width="' + r1(n.w) + '" height="' + r1(n.h) + '" rx="' + (k === 'start' || k === 'end' ? r1(Math.min(18, n.h / 2)) : 7) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + (n.hi || k === 'key' ? 2.6 : 1.4) + '"' + (k === 'note' ? ' stroke-dasharray="4 3"' : '') + '/>' + (n.accent !== false && k === 'box' ? '<rect x="' + r1(n.x) + '" y="' + r1(n.y) + '" width="4" height="' + r1(n.h) + '" rx="2" fill="' + (n.color || P.gold) + '"/>' : '');
      var nf = n.fs || fs, nl2 = n.lh || lh, tl = n.lines.length * nl2 + (n.sub ? n.sub.length * (nl2 - 2) + 2 : 0), ty = n.y + (n.h - tl) / 2 + nf * 0.9;
      g += '<text font-size="' + nf + '" text-anchor="middle" fill="' + (dark ? '#fff' : P.ink) + '" font-weight="600">' + tspans(n.lines, cx, ty, nl2) + '</text>';
      if (n.sub) g += '<text font-size="' + (nf - 1.5) + '" text-anchor="middle" fill="' + (dark ? '#e8edf5' : P.mute) + '">' + tspans(n.sub, cx, ty + n.lines.length * nl2 + 1, nl2 - 2) + '</text>';
      if (n.href) g = '<a href="' + esc(n.href) + '" class="vf-node"><title>' + esc(n.title || n.label) + '</title>' + g + '</a>'; else if (n.title) g = '<g><title>' + esc(n.title) + '</title>' + g + '</g>';
      s += g;
    });
    return s + lab + '</svg>';
  }

  /* ---------- axes helper ---------- */
  function axes(o, W, H, xs, ys, xfmt, yfmt) {
    var pl = o.padLeft || Math.max(34, String(yfmt(ys[ys.length - 1])).length * 6.4 + 12), pr = 12, pt = 10, pb = o.xlabel ? 38 : 26;
    return { pl: pl, pr: pr, pt: pt, pb: pb, iw: W - pl - pr, ih: H - pt - pb };
  }
  function legend(series, W, o) {
    if (series.length < 2 && !o.legend) return { h: 0, s: '' };
    var x = 6, y = 12, s = '', rows = 1;
    series.forEach(function (se, i) { var t = String(se.name || ''), wd = 18 + t.length * cw(11) + 12; if (x + wd > W - 4) { x = 6; y += 16; rows++; } s += '<rect x="' + r1(x) + '" y="' + (y - 8) + '" width="12" height="8" rx="2" fill="' + (se.color || col(i, o)) + '"/>' + txt(x + 16, y, t, { fs: 11, fill: P.mute }); x += wd; });
    return { h: rows * 16 + 4, s: s };
  }

  function lineSvg(o, W) {
    var series = (o.series || []).map(function (se) { return { name: se.name, color: se.color, data: (se.data || []).filter(function (p) { return p && num(+p[1]) && p[1] !== null; }).map(function (p) { return [p[0], +p[1]]; }) }; }).filter(function (se) { return se.data.length; });
    var H = o.height || (W < 420 ? 210 : 250), xTime = series.some(function (se) { return typeof se.data[0][0] === 'string'; });
    function xv(x) { if (!xTime) return +x; var m = String(x).match(/^(\d{4})(?:-(\d{1,2}))?(?:-(\d{1,2}))?/); return m ? +m[1] + ((+m[2] || 1) - 1) / 12 + ((+m[3] || 1) - 1) / 365 : NaN; }
    var lg = legend(series, W, o), all = [], ally = []; series.forEach(function (se) { se.data.forEach(function (p) { all.push(xv(p[0])); ally.push(p[1]); }); });
    if (!all.length) return svgOpen(W, 40, 'No data') + txt(8, 24, 'No data', { fill: P.mute }) + '</svg>';
    var xlo = Math.min.apply(null, all), xhi = Math.max.apply(null, all), ylo = o.ymin != null ? o.ymin : Math.min.apply(null, ally), yhi = o.ymax != null ? o.ymax : Math.max.apply(null, ally);
    if (o.zero !== false && ylo > 0 && ylo < yhi * 0.35) ylo = 0; var yt = ticks(ylo, yhi, W < 420 ? 4 : 5); ylo = Math.min(ylo, yt[0]); yhi = Math.max(yhi, yt[yt.length - 1]);
    var yfmt = o.yfmt || function (v) { return fmtN(v) + (o.unit || ''); }, xfmt = o.xfmt || function (v) { return xTime ? String(Math.floor(v + 1e-6)) : fmtN(v); };
    var A = axes(o, W, H - lg.h, null, yt, xfmt, yfmt), oy = lg.h; if (xhi === xlo) xhi = xlo + 1;
    function X(v) { return A.pl + (v - xlo) / (xhi - xlo) * A.iw; } function Y(v) { return oy + A.pt + (1 - (v - ylo) / (yhi - ylo)) * A.ih; }
    var s = svgOpen(W, H, o.label || o.title || 'Line chart') + lg.s;
    yt.forEach(function (t) { s += '<line x1="' + A.pl + '" x2="' + r1(W - A.pr) + '" y1="' + r1(Y(t)) + '" y2="' + r1(Y(t)) + '" stroke="' + (t === 0 ? '#b8b09c' : '#ece6d6') + '"/>' + txt(A.pl - 5, Y(t) + 3.5, yfmt(t), { fs: 10.5, anchor: 'end', fill: P.mute }); });
    var xt = xTime ? (function () { var a = Math.ceil(xlo), b = Math.floor(xhi), st = Math.max(1, Math.ceil((b - a + 1) / (W < 420 ? 4 : 7))), r = []; for (var v = a; v <= b; v += st) r.push(v); return r.length ? r : [xlo]; })() : ticks(xlo, xhi, W < 420 ? 4 : 6).filter(function (v) { return v >= xlo - 1e-9 && v <= xhi + 1e-9; });
    xt.forEach(function (t) { s += txt(X(t), oy + A.pt + A.ih + 15, xfmt(t), { fs: 10.5, anchor: 'middle', fill: P.mute }); });
    (o.bands || []).forEach(function (b) { s += '<rect x="' + r1(X(xv(b[0]))) + '" y="' + r1(oy + A.pt) + '" width="' + r1(Math.max(1, X(xv(b[1])) - X(xv(b[0])))) + '" height="' + r1(A.ih) + '" fill="' + P.gold + '" opacity=".12"/>'; });
    series.forEach(function (se, i) {
      var c = se.color || col(i, o), pts = se.data.map(function (p) { return r1(X(xv(p[0]))) + ',' + r1(Y(p[1])); });
      if (o.area && series.length === 1) s += '<polygon points="' + r1(X(xv(se.data[0][0]))) + ',' + r1(Y(Math.max(ylo, 0))) + ' ' + pts.join(' ') + ' ' + r1(X(xv(se.data[se.data.length - 1][0]))) + ',' + r1(Y(Math.max(ylo, 0))) + '" fill="' + c + '" opacity=".12"/>';
      s += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + c + '" stroke-width="' + (o.stroke || 2) + '" stroke-linejoin="round"/>';
      if (se.data.length <= 24 || o.dots) se.data.forEach(function (p) { s += '<circle cx="' + r1(X(xv(p[0]))) + '" cy="' + r1(Y(p[1])) + '" r="2.6" fill="' + c + '"><title>' + esc((se.name ? se.name + ', ' : '') + p[0] + ': ' + yfmt(p[1])) + '</title></circle>'; });
      if (o.endLabels !== false) { var lp = se.data[se.data.length - 1]; s += '<circle cx="' + r1(X(xv(lp[0]))) + '" cy="' + r1(Y(lp[1])) + '" r="3.4" fill="' + c + '"/>'; }
    });
    (o.marks || []).forEach(function (mk) { var mx = X(xv(mk.x)); s += '<line x1="' + r1(mx) + '" x2="' + r1(mx) + '" y1="' + r1(oy + A.pt) + '" y2="' + r1(oy + A.pt + A.ih) + '" stroke="' + P.gold + '" stroke-dasharray="3 3"/>' + txt(Math.min(mx + 3, W - 60), oy + A.pt + 10, mk.label || '', { fs: 10, fill: P.teal, fw: 700 }); });
    if (o.xlabel) s += txt(A.pl + A.iw / 2, H - 4, o.xlabel, { fs: 10.5, anchor: 'middle', fill: P.mute });
    if (o.ylabel) s += txt(10, oy + A.pt + A.ih / 2, o.ylabel, { fs: 10.5, anchor: 'middle', fill: P.mute, rot: -90 });
    return s + '</svg>';
  }

  function barsSvg(o, W) {
    var items = (o.items || []).filter(function (it) { return it && num(+it.value); }).map(function (it) { return { label: it.label, short: it.short, value: +it.value, color: it.color, href: it.href, note: it.note }; });
    if (o.sort) items.sort(function (a, b) { return o.sort === 'asc' ? a.value - b.value : b.value - a.value; });
    if (o.max) items = items.slice(0, o.max);
    var yfmt = o.fmt || function (v) { return fmtN(v) + (o.unit || ''); };
    var horiz = o.horizontal != null ? o.horizontal : (items.length > 6 || W < 480);
    var lo = Math.min(0, Math.min.apply(null, items.map(function (i) { return i.value; }).concat([0]))), hi = Math.max(0, Math.max.apply(null, items.map(function (i) { return i.value; }).concat([0])));
    if (hi === lo) hi = lo + 1; var s, H;
    if (horiz) {
      var maxL = Math.min(W < 420 ? 18 : 26, Math.max.apply(null, items.map(function (i) { return String(i.label).length; }).concat([4]))), lw = maxL * cw(11) + 10, vw = Math.max.apply(null, items.map(function (i) { return yfmt(i.value).length; })) * 6.9 + 10;
      var WL = items.map(function (i) { var t = String(i.label); if (i.short && (o.wrapLabels === false ? t.length > maxL : wrap(t, maxL).length > 2)) t = String(i.short); return o.wrapLabels === false ? [clip(t, maxL)] : wrap(t, maxL); }), two = WL.some(function (l) { return l.length > 1; }), mxl = Math.max.apply(null, WL.map(function (l) { return l.length; }));
      var bh = o.barH || (two ? Math.max(24, mxl * 11 + 2) : 18), gap = two ? 8 : 6; H = items.length * (bh + gap) + 10; var iw = W - lw - vw - 8;
      function Xh(v) { return lw + (v - lo) / (hi - lo) * iw; }
      s = svgOpen(W, H, o.label || o.title || 'Bar chart');
      if (lo < 0) s += '<line x1="' + r1(Xh(0)) + '" x2="' + r1(Xh(0)) + '" y1="2" y2="' + (H - 4) + '" stroke="#b8b09c"/>';
      items.forEach(function (it, i) {
        var y = 4 + i * (bh + gap), x1 = Xh(Math.min(0, it.value)), x2 = Xh(Math.max(0, it.value)), c = it.color || (o.colorBy === 'sign' ? (it.value < 0 ? '#A4472B' : P.teal) : col(o.mono === false ? i : 0, o));
        var ll = WL[i], g = (ll.length > 1 ? ll.map(function (t, q) { return txt(lw - 6, y + bh / 2 + 4 + (q - (ll.length - 1) / 2) * 11, t, { fs: 10.5, anchor: 'end' }); }).join('') : txt(lw - 6, y + bh / 2 + 4, ll[0], { fs: 11, anchor: 'end' })) + '<rect x="' + r1(x1) + '" y="' + y + '" width="' + r1(Math.max(1, x2 - x1)) + '" height="' + bh + '" rx="3" fill="' + c + '"><title>' + esc(it.label + ': ' + yfmt(it.value) + (it.note ? ' (' + it.note + ')' : '')) + '</title></rect>' + txt(x2 + 4, y + bh / 2 + 4, yfmt(it.value), { fs: 10.5, fill: P.mute, fw: 600 });
        s += it.href ? '<a href="' + esc(it.href) + '">' + g + '</a>' : g;
      });
    } else {
      H = o.height || 230; var yt = ticks(lo, hi, 4); lo = Math.min(lo, yt[0]); hi = Math.max(hi, yt[yt.length - 1]);
      var pl = Math.max(30, yfmt(yt[yt.length - 1]).length * 6.4 + 10), pb = 34, pt = 14, iw2 = W - pl - 8, ih = H - pt - pb, bw = iw2 / items.length;
      function Yv(v) { return pt + (1 - (v - lo) / (hi - lo)) * ih; }
      s = svgOpen(W, H, o.label || o.title || 'Bar chart');
      yt.forEach(function (t) { s += '<line x1="' + pl + '" x2="' + (W - 8) + '" y1="' + r1(Yv(t)) + '" y2="' + r1(Yv(t)) + '" stroke="' + (t === 0 ? '#b8b09c' : '#ece6d6') + '"/>' + txt(pl - 5, Yv(t) + 3.5, yfmt(t), { fs: 10.5, anchor: 'end', fill: P.mute }); });
      var mc = Math.max(3, Math.floor(bw / cw(10.5)));
      /* narrow columns: thin the category labels to every k-th, and drop value labels that would not fit (the value stays in the tooltip) */
      var fitAll = items.every(function (it) { var wl = wrap(it.label, mc); return wl.length <= 2 && wl.every(function (q) { return q.length * cw(10.5) <= bw - 2; }); }), kL = fitAll ? 1 : Math.ceil((Math.max.apply(null, items.map(function (it) { return String(it.label).length; })) * cw(10.5) + 6) / bw), showV = items.every(function (it) { return yfmt(it.value).length * cw(10) + 2 <= bw; });
      items.forEach(function (it, i) {
        var x = pl + i * bw + bw * 0.15, y1 = Yv(Math.max(0, it.value)), y2 = Yv(Math.min(0, it.value)), c = it.color || (o.colorBy === 'sign' ? (it.value < 0 ? '#A4472B' : P.teal) : col(o.mono === false ? i : 0, o));
        var g = '<rect x="' + r1(x) + '" y="' + r1(y1) + '" width="' + r1(bw * 0.7) + '" height="' + r1(Math.max(1, y2 - y1)) + '" rx="3" fill="' + c + '"><title>' + esc(it.label + ': ' + yfmt(it.value)) + '</title></rect>' + (showV ? txt(x + bw * 0.35, y1 - 3, yfmt(it.value), { fs: 10, anchor: 'middle', fill: P.mute }) : '');
        var ll = kL > 1 ? (i % kL === 0 ? [String(it.label)] : []) : wrap(it.label, mc, 2); if (ll.length) g += '<text font-size="10.5" text-anchor="middle" fill="' + P.ink + '">' + tspans(ll, x + bw * 0.35, H - pb + 14, 11) + '</text>';
        s += it.href ? '<a href="' + esc(it.href) + '">' + g + '</a>' : g;
      });
    }
    return s + '</svg>';
  }

  function stackedSvg(o, W) {
    var cats = o.cats || [], series = o.series || [], yfmt = o.fmt || function (v) { return fmtN(v) + (o.unit || ''); }, lg = legend(series, W, o);
    var tot = cats.map(function (c, i) { return series.reduce(function (a, se) { return a + Math.max(0, +se.values[i] || 0); }, 0); }), hi = o.percent ? 100 : Math.max.apply(null, tot.concat([1]));
    var maxL = Math.min(W < 420 ? 13 : 22, Math.max.apply(null, cats.map(function (c) { return String(c).length; }).concat([3]))), lw = maxL * cw(11) + 10, SL = cats.map(function (c) { return wrap(String(c), maxL); }), sml = Math.max.apply(null, SL.map(function (l) { return l.length; }).concat([1])), bh = sml > 1 ? Math.max(24, sml * 11 + 2) : 18, gap = sml > 1 ? 8 : 6, H = lg.h + cats.length * (bh + gap) + 8, iw = W - lw - 50;
    var s = svgOpen(W, H, o.label || o.title || 'Stacked bar chart') + lg.s;
    cats.forEach(function (c, i) {
      var y = lg.h + 4 + i * (bh + gap), x = lw; var lab = SL[i];
      s += lab.map(function (t, q) { return txt(lw - 6, y + bh / 2 + 4 + (q - (lab.length - 1) / 2) * 11, t, { fs: lab.length > 1 ? 10.5 : 11, anchor: 'end' }); }).join('');
      series.forEach(function (se, k) { var v = Math.max(0, +se.values[i] || 0), w = (o.percent ? (tot[i] ? v / tot[i] * 100 : 0) : v) / hi * iw; if (w <= 0) return; s += '<rect x="' + r1(x) + '" y="' + y + '" width="' + r1(w) + '" height="' + bh + '" fill="' + (se.color || col(k, o)) + '"><title>' + esc(c + ', ' + se.name + ': ' + yfmt(v)) + '</title></rect>'; if (w > 34) s += txt(x + w / 2, y + bh / 2 + 4, o.percent ? fmtN(v / tot[i] * 100, 0) + '%' : yfmt(v), { fs: 10, anchor: 'middle', fill: '#fff', fw: 600 }); x += w; });
      if (!o.percent) s += txt(x + 4, y + bh / 2 + 4, yfmt(tot[i]), { fs: 10.5, fill: P.mute, fw: 600 });
    });
    return s + '</svg>';
  }

  function waterfallSvg(o, W) {
    var steps = (o.steps || []).filter(function (s) { return num(+s.value) || s.total; }), yfmt = o.fmt || function (v) { return fmtN(v) + (o.unit || ''); };
    var run = 0, bars = steps.map(function (st) { var a, b; if (st.total) { a = 0; b = st.value != null ? +st.value : run; run = b; } else { a = run; b = run + +st.value; run = b; } return { label: st.label, a: a, b: b, total: !!st.total, v: st.total ? b : +st.value }; });
    if (o.total !== false && !(steps.length && steps[steps.length - 1].total)) bars.push({ label: o.totalLabel || 'Total', a: 0, b: run, total: true, v: run });
    var lo = Math.min.apply(null, bars.map(function (b) { return Math.min(b.a, b.b); }).concat([0])), hi = Math.max.apply(null, bars.map(function (b) { return Math.max(b.a, b.b); }).concat([0])); if (hi === lo) hi = lo + 1;
    var H = o.height || 240, yt = ticks(lo, hi, 4); lo = Math.min(lo, yt[0]); hi = Math.max(hi, yt[yt.length - 1]);
    var pl = Math.max(30, yfmt(yt[yt.length - 1]).length * 6.4 + 10), pb = 36, pt = 14, iw = W - pl - 8, ih = H - pt - pb, bw = iw / bars.length;
    /* columns too narrow for their labels or values: draw the same waterfall sideways, one row per step */
    var mc0 = Math.max(3, Math.floor(bw / cw(10.5))), vlab = function (b) { return (b.total || b.v < 0 ? '' : '+') + yfmt(b.v); };
    if (o.vertical !== true && (bars.some(function (b) { return wrap(b.label, mc0).length > 2 || vlab(b).length * cw(10) + 2 > bw; }))) {
      var lcw = Math.min(Math.floor(W * 0.36 / cw(10.5)), Math.max.apply(null, bars.map(function (b) { return String(b.label).length; }))), LL = bars.map(function (b) { return wrap(b.label, Math.max(6, lcw)); }), lw = Math.max(6, lcw) * cw(10.5) + 8, vw = Math.max.apply(null, bars.map(function (b) { return vlab(b).length; })) * cw(10) + 8, iwh = Math.max(60, W - lw - vw - 6);
      var rh = bars.map(function (b, i) { return Math.max(20, LL[i].length * 11 + 6); }), Hh = rh.reduce(function (a2, v) { return a2 + v + 4; }, 0) + 8, Xw = function (v) { return lw + (v - lo) / (hi - lo) * iwh; }, sh = svgOpen(W, Hh, o.label || o.title || 'Waterfall chart'), yy = 4;
      if (lo < 0) sh += '<line x1="' + r1(Xw(0)) + '" x2="' + r1(Xw(0)) + '" y1="2" y2="' + (Hh - 4) + '" stroke="#b8b09c"/>';
      bars.forEach(function (b, i) { var x1 = Xw(Math.min(b.a, b.b)), x2 = Xw(Math.max(b.a, b.b)), c = b.total ? P.navy : (b.b >= b.a ? P.teal : '#A4472B'), h = rh[i], bh = Math.min(16, h - 4), by = yy + (h - bh) / 2;
        sh += LL[i].map(function (t, q) { return txt(lw - 6, yy + h / 2 + 4 + (q - (LL[i].length - 1) / 2) * 11, t, { fs: 10.5, anchor: 'end' }); }).join('');
        sh += '<rect x="' + r1(x1) + '" y="' + r1(by) + '" width="' + r1(Math.max(1, x2 - x1)) + '" height="' + r1(bh) + '" rx="2" fill="' + c + '"><title>' + esc(b.label + ': ' + yfmt(b.v)) + '</title></rect>';
        if (i < bars.length - 1 && !bars[i + 1].total) sh += '<line x1="' + r1(Xw(b.b)) + '" x2="' + r1(Xw(b.b)) + '" y1="' + r1(by + bh) + '" y2="' + r1(yy + h + 4 + (rh[i + 1] - Math.min(16, rh[i + 1] - 4)) / 2) + '" stroke="' + P.mute + '" stroke-dasharray="2 2"/>';
        sh += txt(x2 + 4, yy + h / 2 + 4, vlab(b), { fs: 10, fill: P.mute, fw: 600 });
        yy += h + 4; });
      return sh + '</svg>';
    }
    function Y(v) { return pt + (1 - (v - lo) / (hi - lo)) * ih; }
    var s = svgOpen(W, H, o.label || o.title || 'Waterfall chart'), mc = Math.max(3, Math.floor(bw / cw(10.5)));
    yt.forEach(function (t) { s += '<line x1="' + pl + '" x2="' + (W - 8) + '" y1="' + r1(Y(t)) + '" y2="' + r1(Y(t)) + '" stroke="' + (t === 0 ? '#b8b09c' : '#ece6d6') + '"/>' + txt(pl - 5, Y(t) + 3.5, yfmt(t), { fs: 10.5, anchor: 'end', fill: P.mute }); });
    bars.forEach(function (b, i) {
      var x = pl + i * bw + bw * 0.14, y1 = Y(Math.max(b.a, b.b)), y2 = Y(Math.min(b.a, b.b)), c = b.total ? P.navy : (b.b >= b.a ? P.teal : '#A4472B');
      s += '<rect x="' + r1(x) + '" y="' + r1(y1) + '" width="' + r1(bw * 0.72) + '" height="' + r1(Math.max(1, y2 - y1)) + '" rx="2" fill="' + c + '"><title>' + esc(b.label + ': ' + yfmt(b.v)) + '</title></rect>';
      if (i < bars.length - 1 && !bars[i + 1].total) s += '<line x1="' + r1(x + bw * 0.72) + '" x2="' + r1(x + bw) + '" y1="' + r1(Y(b.b)) + '" y2="' + r1(Y(b.b)) + '" stroke="' + P.mute + '" stroke-dasharray="2 2"/>';
      s += txt(x + bw * 0.36, y1 - 3, (b.total || b.v < 0 ? '' : '+') + yfmt(b.v), { fs: 10, anchor: 'middle', fill: P.mute, fw: 600 });
      s += '<text font-size="10.5" text-anchor="middle" fill="' + P.ink + '">' + tspans(wrap(b.label, mc, 2), x + bw * 0.36, H - pb + 14, 11) + '</text>';
    });
    return s + '</svg>';
  }

  function heatSvg(o, W) {
    var rows = o.rows || [], cols = o.cols || [], V = o.values || [], fl = [], fmt = o.fmt || function (v) { return fmtN(v); };
    V.forEach(function (r) { (r || []).forEach(function (v) { if (num(v)) fl.push(v); }); });
    var lo = o.min != null ? o.min : Math.min.apply(null, fl.concat([0])), hi = o.max != null ? o.max : Math.max.apply(null, fl.concat([1])); if (hi === lo) hi = lo + 1;
    var nrl = o.wrapRows === false ? 1 : (o.rowLines || (W < 420 ? 3 : 2)), maxL = Math.min(o.rowLabelWidth || (W < 420 ? 14 : 22), Math.max.apply(null, rows.map(function (r) { return nrl > 1 ? Math.max.apply(null, String(r).split(' ').map(function (w) { return w.length; })) : String(r).length; }).concat([3])));
    if (nrl > 1) maxL = Math.min(o.rowLabelWidth || (W < 420 ? 14 : 22), Math.max(maxL, Math.max.apply(null, rows.map(function (r) { return Math.ceil(String(r).length / nrl); }).concat([3]))));
    var RL = rows.map(function (r) { return o.wrapRows === false ? [clip(r, maxL)] : wrap(String(r), maxL); });
    var nl = Math.max.apply(null, RL.map(function (l) { return l.length; }).concat([1])), lw = Math.max.apply(null, RL.map(function (l) { return Math.max.apply(null, l.map(function (x) { return x.length; })); }).concat([3])) * cw(11) + 8, cwid = (W - lw - 4) / Math.max(1, cols.length), ch = Math.max(18, nl * 12.5 + 6, Math.min(30, cwid * 0.7)), LWd = Math.max.apply(null, cols.map(function (c) { return Math.max.apply(null, String(c).split(' ').map(function (w) { return w.length; })); }).concat([1])), hfs = 10; while (hfs > 8 && LWd * cw(hfs) > cwid - 2) hfs -= 0.5; var rotH = LWd * cw(hfs) > cwid - 2, CL2 = cols.map(function (c) { return rotH ? [String(c)] : wrap(c, Math.max(3, Math.floor(cwid / cw(hfs)))); }), th = rotH ? Math.max.apply(null, cols.map(function (c) { return String(c).length; })) * cw(hfs) + 14 : Math.max(30, Math.max.apply(null, CL2.map(function (l) { return l.length; }).concat([1])) * (hfs + 0.5) + 10), H = th + rows.length * ch + 4;
    function cc(v) { var t = (v - lo) / (hi - lo); t = Math.max(0, Math.min(1, t)); var a = [15, 76, 92], m = [251, 249, 242], b = [212, 161, 41]; var c0 = o.diverging ? (t < 0.5 ? a : m) : m, c1 = o.diverging ? (t < 0.5 ? m : b) : a, tt = o.diverging ? (t < 0.5 ? t * 2 : (t - 0.5) * 2) : t; if (!o.diverging) { c0 = m; c1 = [18, 48, 90]; } return 'rgb(' + [0, 1, 2].map(function (k) { return Math.round(c0[k] + (c1[k] - c0[k]) * tt); }).join(',') + ')'; }
    var s = svgOpen(W, H, o.label || o.title || 'Heat map'), mcc = Math.max(3, Math.floor(cwid / cw(10)));
    /* headers: shrink a step to fit whole words; if a word is still wider than its column, set the header at an angle */
    cols.forEach(function (c, j) { var hx = lw + j * cwid + cwid / 2; s += rotH ? '<text font-size="' + hfs + '" text-anchor="start" fill="' + P.mute + '" transform="translate(' + r1(hx + hfs * 0.35) + ',' + r1(th - 5) + ') rotate(-90)">' + esc(String(c)) + '</text>' : '<text font-size="' + hfs + '" text-anchor="middle" fill="' + P.mute + '">' + tspans(CL2[j], hx, 11, hfs + 0.5) + '</text>'; });
    rows.forEach(function (r, i) {
      var L = RL[i];
      s += '<text font-size="11" text-anchor="end" fill="' + P.ink + '">' + tspans(L, lw - 5, th + i * ch + ch / 2 + 4 - (L.length - 1) * 6.25, 12.5) + '</text>';
      cols.forEach(function (c, j) { var v = (V[i] || [])[j]; var bg = num(v) ? cc(v) : '#eee'; var t = num(v) ? (v - lo) / (hi - lo) : 0; if (o.dots) { var rr = num(v) ? Math.max(1.5, Math.sqrt(Math.max(0, t)) * Math.min(cwid, ch) * 0.42) : 0; s += '<circle cx="' + r1(lw + j * cwid + cwid / 2) + '" cy="' + r1(th + i * ch + ch / 2) + '" r="' + r1(Math.min(cwid, ch) * 0.42) + '" fill="none" stroke="#e6dfcc"/>' + (num(v) ? '<circle cx="' + r1(lw + j * cwid + cwid / 2) + '" cy="' + r1(th + i * ch + ch / 2) + '" r="' + r1(rr) + '" fill="' + (o.dotColor || P.teal) + '"><title>' + esc(r + ', ' + c + ': ' + fmt(v)) + '</title></circle>' : ''); return; } s += '<rect x="' + r1(lw + j * cwid + 1) + '" y="' + r1(th + i * ch + 1) + '" width="' + r1(cwid - 2) + '" height="' + r1(ch - 2) + '" rx="2" fill="' + bg + '"><title>' + esc(r + ', ' + c + ': ' + (num(v) ? fmt(v) : 'no data')) + '</title></rect>'; if (num(v) && cwid > 26) s += txt(lw + j * cwid + cwid / 2, th + i * ch + ch / 2 + 4, fmt(v), { fs: 10, anchor: 'middle', fill: ((!o.diverging && t > 0.5) || (o.diverging && t < 0.25)) ? '#fff' : P.ink }); });
    });
    return s + '</svg>';
  }

  function scatterSvg(o, W) {
    var pts = (o.points || []).filter(function (p) { return num(+p.x) && num(+p.y); }), H = o.height || (W < 420 ? 240 : 280);
    if (!pts.length) return svgOpen(W, 40, 'No data') + txt(8, 24, 'No data', { fill: P.mute }) + '</svg>';
    var xs = pts.map(function (p) { return +p.x; }), ys = pts.map(function (p) { return +p.y; }), xmn = Math.min.apply(null, xs), xmx = Math.max.apply(null, xs), ymn = Math.min.apply(null, ys), ymx = Math.max.apply(null, ys), xpd = (xmx - xmn || 1) * 0.08, ypd = (ymx - ymn || 1) * 0.1, xt = ticks(xmn >= 0 && xmn - xpd < 0 ? 0 : xmn - xpd, xmx + xpd, 5), yt = ticks(ymn >= 0 && ymn - ypd < 0 ? 0 : ymn - ypd, ymx + ypd, 5);
    var xlo = xt[0], xhi = xt[xt.length - 1], ylo = yt[0], yhi = yt[yt.length - 1], yf = o.yfmt || fmtN, xf = o.xfmt || fmtN, pl = Math.max(34, String(yf(yhi)).length * 6.4 + 12) + (o.ylabel ? 14 : 0), pb = o.xlabel ? 40 : 26, iw = W - pl - 12, ih = H - 10 - pb;
    function X(v) { return pl + (v - xlo) / (xhi - xlo || 1) * iw; } function Y(v) { return 10 + (1 - (v - ylo) / (yhi - ylo || 1)) * ih; }
    var s = svgOpen(W, H, o.label || o.title || 'Scatter chart');
    yt.forEach(function (t) { s += '<line x1="' + pl + '" x2="' + (W - 12) + '" y1="' + r1(Y(t)) + '" y2="' + r1(Y(t)) + '" stroke="#ece6d6"/>' + txt(pl - 5, Y(t) + 3.5, yf(t), { fs: 10.5, anchor: 'end', fill: P.mute }); });
    xt.forEach(function (t) { var xl = String(xf(t)).length * cw(10.5) / 2, xx = X(t); s += txt(xx + xl > W - 2 ? W - 2 : xx, 10 + ih + 15, xf(t), { fs: 10.5, anchor: xx + xl > W - 2 ? 'end' : 'middle', fill: P.mute }); });
    var placed = [];
    pts.forEach(function (p, i) {
      var cx = X(+p.x), cy = Y(+p.y), c = p.color || col(p.group || 0, o);
      s += '<circle cx="' + r1(cx) + '" cy="' + r1(cy) + '" r="' + (p.r || 4.5) + '" fill="' + c + '" fill-opacity=".85" stroke="#fff"><title>' + esc((p.name || p.label ? (p.name || p.label) + ': ' : '') + xf(+p.x) + ', ' + yf(+p.y)) + '</title></circle>';
      if (p.label && o.labels !== false) { var lt = W < 520 && p.short ? p.short : p.label, lw = String(lt).length * cw(10), lx = cx + 6, ly = cy + 3.5; if (lx + lw > W - 4) lx = cx - 6 - lw; var hit = lx < pl + 2 || lx + lw > W - 2 || pts.some(function (q, j) { if (j === i) return false; var qx = X(+q.x), qy = Y(+q.y); return qx > lx - 4 && qx < lx + lw + 4 && Math.abs(qy - (ly - 3.5)) < 9; }) || placed.some(function (q) { return Math.abs(q[1] - ly) < 11 && lx < q[0] + q[2] && lx + lw > q[0]; }); if (!hit) { placed.push([lx, ly, lw]); s += txt(lx, ly, lt, { fs: 10, fill: P.ink }); } }
    });
    if (o.xlabel) s += txt(pl + iw / 2, H - 4, o.xlabel, { fs: 10.5, anchor: 'middle', fill: P.mute });
    if (o.ylabel) s += txt(10, 10 + ih / 2, o.ylabel, { fs: 10.5, anchor: 'middle', fill: P.mute, rot: -90 });
    return s + '</svg>';
  }

  function tAccSvg(o, W) {
    var L = o.left || [], R = o.right || [], fmt = o.fmt || function (v) { return num(v) ? fmtN(v) : (v == null ? '' : String(v)); }, half = W / 2, fs = W < 420 ? 11 : 12, rows = Math.max(L.length, R.length, 1);
    var mc = Math.floor((half - 60) / cw(fs)), lines = [], rh = [];
    for (var i = 0; i < rows; i++) { var a = L[i] ? wrap(L[i][0], mc, 2) : [''], b = R[i] ? wrap(R[i][0], mc, 2) : ['']; rh[i] = Math.max(a.length, b.length) * fs * 1.25 + 8; lines.push([a, b]); }
    var th = o.title2 ? 22 : 0, H = th + 30 + rh.reduce(function (x, y) { return x + y; }, 0) + (o.totals !== false ? 28 : 6);
    var s = svgOpen(W, H, o.label || o.title || 'T-account');
    if (o.title2) s += txt(W / 2, 15, o.title2, { fs: 13, anchor: 'middle', fw: 700, fill: P.navy });
    s += txt(half / 2, th + 18, o.lt || 'Assets', { fs: 12, anchor: 'middle', fw: 700, fill: P.teal }) + txt(half + half / 2, th + 18, o.rt || 'Liabilities and equity', { fs: 12, anchor: 'middle', fw: 700, fill: P.teal });
    s += '<line x1="6" x2="' + (W - 6) + '" y1="' + (th + 26) + '" y2="' + (th + 26) + '" stroke="' + P.navy + '" stroke-width="2"/><line x1="' + half + '" x2="' + half + '" y1="' + (th + 26) + '" y2="' + (H - 4) + '" stroke="' + P.navy + '" stroke-width="2"/>';
    var y = th + 30, sl = 0, sr = 0;
    for (i = 0; i < rows; i++) {
      [[L[i], 0], [R[i], 1]].forEach(function (pr) { var it = pr[0]; if (!it) return; var x = pr[1] ? half + 8 : 8, hi = it[2]; if (hi) s += '<rect x="' + (x - 4) + '" y="' + r1(y) + '" width="' + r1(half - 8) + '" height="' + r1(rh[i] - 2) + '" fill="' + (hi === 'down' ? '#f6e1da' : '#f6ecd0') + '" rx="3"/>'; s += '<text font-size="' + fs + '" fill="' + P.ink + '">' + tspans(lines[i][pr[1]], x, y + fs + 2, fs * 1.25) + '</text>'; s += txt(x + half - 18, y + fs + 2, fmt(it[1]), { fs: fs, anchor: 'end', fw: 600, fill: P.navy }); if (num(it[1])) { if (pr[1]) sr += it[1]; else sl += it[1]; } });
      y += rh[i];
    }
    if (o.totals !== false) { s += '<line x1="6" x2="' + (W - 6) + '" y1="' + r1(y + 2) + '" y2="' + r1(y + 2) + '" stroke="' + P.line + '"/>' + txt(half - 10, y + 19, fmtN(sl), { fs: fs, anchor: 'end', fw: 700 }) + txt(W - 10, y + 19, fmtN(sr), { fs: fs, anchor: 'end', fw: 700 }) + txt(8, y + 19, 'Total', { fs: fs, fill: P.mute }); }
    return s + '</svg>';
  }

  function timelineSvg(o, W) {
    var ev = (o.events || []).slice(), fs = 11;
    if (W < 520 || o.vertical) {
      var mc = Math.floor((W - 92) / cw(fs)), y = 10, s2 = '', items = ev.map(function (e) { var l = wrap(e.label, mc, 3); var h = Math.max(30, l.length * 14 + 18); var r = { e: e, l: l, y: y, h: h }; y += h; return r; }), H2 = y + 6;
      s2 = svgOpen(W, H2, o.label || o.title || 'Timeline') + '<line x1="70" x2="70" y1="6" y2="' + (H2 - 6) + '" stroke="' + P.navy + '" stroke-width="2"/>';
      items.forEach(function (it, i) { var c = it.e.color || (i % 2 ? P.teal : P.gold); s2 += txt(62, it.y + 13, it.e.t, { fs: 11, anchor: 'end', fw: 700, fill: P.navy }) + '<circle cx="70" cy="' + (it.y + 9) + '" r="5" fill="' + c + '" stroke="#fff" stroke-width="1.5"/><text font-size="' + fs + '" fill="' + P.ink + '">' + tspans(it.l, 82, it.y + 13, 14) + '</text>'; });
      return s2 + '</svg>';
    }
    var n = ev.length, slot = (W - 20) / Math.max(1, n), mc2 = Math.max(6, Math.floor((slot * 1.7) / cw(fs))), H = 150, s = svgOpen(W, H, o.label || o.title || 'Timeline'), mid = 70;
    s += '<line x1="6" x2="' + (W - 6) + '" y1="' + mid + '" y2="' + mid + '" stroke="' + P.navy + '" stroke-width="2"/>';
    ev.forEach(function (e, i) { var x = 10 + slot * (i + 0.5), up = i % 2 === 0, c = e.color || (up ? P.gold : P.teal), l = wrap(e.label, mc2, 3);
      s += '<circle cx="' + r1(x) + '" cy="' + mid + '" r="5.5" fill="' + c + '" stroke="#fff" stroke-width="1.5"/>' + '<line x1="' + r1(x) + '" x2="' + r1(x) + '" y1="' + (up ? mid - 6 : mid + 6) + '" y2="' + (up ? mid - 16 : mid + 16) + '" stroke="' + P.line + '"/>';
      var lw = Math.max.apply(null, l.map(function (q) { return q.length * cw(fs); }).concat([String(e.t || '').length * cw(10.5)])) / 2 + 3, xl = Math.max(lw, Math.min(W - lw, x));
      s += txt(xl, up ? mid + 18 : mid - 10, e.t, { fs: 10.5, anchor: 'middle', fw: 700, fill: P.navy });
      s += '<text font-size="' + fs + '" text-anchor="middle" fill="' + P.ink + '">' + tspans(l, xl, up ? mid - 20 - (l.length - 1) * 13 : mid + 30, 13) + '</text>'; });
    return s + '</svg>';
  }

  function cycleSvg(o, W) {
    var st = o.steps || [], n = st.length || 1, H = Math.min(W, o.height || 340), cx = W / 2, cy = H / 2, R = Math.min(W, H) / 2 - (W < 420 ? 48 : 62), fs = W < 420 ? 10.5 : 11.5, bw = Math.min(140, Math.max(84, 2 * Math.PI * R / n * 0.78)), mc = Math.floor((bw - 10) / cw(fs));
    R = Math.max(40, Math.min(R, W / 2 - bw / 2 - 4));
    var s = svgOpen(W, H, o.label || o.title || 'Cycle diagram') + defs();
    s += '<circle cx="' + r1(cx) + '" cy="' + r1(cy) + '" r="' + r1(R) + '" fill="none" stroke="' + P.line + '" stroke-width="10" opacity=".55"/>';
    for (var i = 0; i < n; i++) { var a0 = -Math.PI / 2 + i * 2 * Math.PI / n + 0.32, a1 = -Math.PI / 2 + (i + 1) * 2 * Math.PI / n - 0.32; s += '<path d="M' + r1(cx + R * Math.cos(a0)) + ',' + r1(cy + R * Math.sin(a0)) + ' A' + r1(R) + ',' + r1(R) + ' 0 0 1 ' + r1(cx + R * Math.cos(a1)) + ',' + r1(cy + R * Math.sin(a1)) + '" fill="none" stroke="' + P.navy + '" stroke-width="1.8" marker-end="url(#vfa)"/>'; }
    st.forEach(function (t, i) { var a = -Math.PI / 2 + i * 2 * Math.PI / n, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a), l = wrap(typeof t === 'string' ? t : t.label, mc, 3), h = l.length * fs * 1.2 + 12;
      s += '<rect x="' + r1(x - bw / 2) + '" y="' + r1(y - h / 2) + '" width="' + r1(bw) + '" height="' + r1(h) + '" rx="8" fill="' + (i === 0 ? P.navy : P.paper) + '" stroke="' + P.navy + '"/><text font-size="' + fs + '" text-anchor="middle" font-weight="600" fill="' + (i === 0 ? '#fff' : P.ink) + '">' + tspans(l, x, y - h / 2 + 6 + fs, fs * 1.2) + '</text>'; });
    if (o.center) s += '<text font-size="' + (fs + 1) + '" text-anchor="middle" font-weight="700" fill="' + P.teal + '">' + tspans(wrap(o.center, Math.floor(R * 1.1 / cw(fs + 1)), 3), cx, cy, fs * 1.3) + '</text>';
    return s + '</svg>';
  }

  function matrixSvg(o, W) {
    var H = o.height || Math.min(W * 0.8, 320), pl = 26, pb = 24, gw = (W - pl - 6) / 2, gh = (H - pb - 6) / 2, cells = o.cells || [], fs = W < 420 ? 10.5 : 11.5, mc = Math.floor((gw - 14) / cw(fs));
    var fills = ['#eef3f8', '#f6ecd0', '#e3efee', '#f6e1da'], s = svgOpen(W, H, o.label || o.title || 'Two-by-two matrix');
    [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(function (p, k) { var x = pl + p[0] * gw, y = 4 + p[1] * gh, c = cells[k] || ''; var t = typeof c === 'string' ? { title: c } : c;
      s += '<rect x="' + r1(x + 2) + '" y="' + r1(y + 2) + '" width="' + r1(gw - 4) + '" height="' + r1(gh - 4) + '" rx="8" fill="' + (t.fill || fills[k]) + '"/>';
      s += '<text font-size="' + (fs + 0.5) + '" font-weight="700" fill="' + P.navy + '">' + tspans(wrap(t.title || '', mc, 2), x + 10, y + 20, fs * 1.25) + '</text>';
      if (t.text) s += '<text font-size="' + (fs - 0.5) + '" fill="' + P.ink + '">' + tspans(wrap(t.text, Math.floor((gw - 14) / cw(fs - 0.5)), 4), x + 10, y + 22 + fs * 1.25 * Math.min(2, wrap(t.title || '', mc, 2).length) + 4, fs * 1.2) + '</text>'; });
    (o.items || []).forEach(function (it) { var x = pl + it.x * 2 * gw, y = 4 + (1 - it.y) * 2 * gh; s += '<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="5" fill="' + (it.color || P.gold) + '" stroke="#fff"/>' + txt(x + 7, y + 4, it.label, { fs: 10.5, fw: 600 }); });
    var xa = o.x || ['Low', 'High'], ya = o.y || ['Low', 'High'];
    s += '<line x1="' + pl + '" x2="' + (W - 4) + '" y1="' + r1(H - pb + 2) + '" y2="' + r1(H - pb + 2) + '" stroke="' + P.navy + '" marker-end="url(#vfa)"/><line x1="' + (pl - 2) + '" x2="' + (pl - 2) + '" y1="' + r1(H - pb + 2) + '" y2="4" stroke="' + P.navy + '" marker-end="url(#vfa)"/>' + defs();
    s += txt(pl + gw * 0.5, H - 6, xa[0], { fs: 10.5, anchor: 'middle', fill: P.mute }) + txt(pl + gw * 1.5, H - 6, xa[1], { fs: 10.5, anchor: 'middle', fill: P.mute }) + (o.xlabel ? txt(W - 6, H - pb - 4, o.xlabel, { fs: 10.5, anchor: 'end', fill: P.teal, fw: 700 }) : '');
    s += txt(14, 4 + gh * 1.5, ya[0], { fs: 10.5, anchor: 'middle', fill: P.mute, rot: -90 }) + txt(14, 4 + gh * 0.5, ya[1], { fs: 10.5, anchor: 'middle', fill: P.mute, rot: -90 });
    return s + '</svg>';
  }

  function treeSvg(o, W) {
    var nodes = [], edges = [], k = 0;
    (function walk(n, parent) { var id = 't' + (k++); nodes.push({ id: id, label: n.label, sub: n.sub, href: n.href, kind: n.kind || (parent ? 'box' : 'start') }); if (parent) edges.push({ from: parent, to: id, label: n.edge }); (n.children || []).forEach(function (c) { walk(c, id); }); })(o.root || { label: '' }, null);
    return flowSvg({ nodes: nodes, edges: edges, dir: o.dir || 'TB', label: o.label || o.title || 'Tree diagram', maxLines: 4 }, W);
  }

  function sankeySvg(o, W) {
    var links = (o.links || []).map(function (l) { return Array.isArray(l) ? { from: l[0], to: l[1], value: +l[2] } : l; }).filter(function (l) { return l.value > 0; });
    var names = []; links.forEach(function (l) { if (names.indexOf(l.from) < 0) names.push(l.from); if (names.indexOf(l.to) < 0) names.push(l.to); });
    var depth = {}; names.forEach(function (n) { depth[n] = 0; }); for (var it = 0; it < names.length; it++) links.forEach(function (l) { depth[l.to] = Math.max(depth[l.to], depth[l.from] + 1); });
    var D = Math.max.apply(null, names.map(function (n) { return depth[n]; }).concat([1])), cols = []; names.forEach(function (n) { (cols[depth[n]] = cols[depth[n]] || []).push(n); });
    var val = {}; names.forEach(function (n) { var i = 0, ou = 0; links.forEach(function (l) { if (l.to === n) i += l.value; if (l.from === n) ou += l.value; }); val[n] = Math.max(i, ou); });
    var H = o.height || 260, nw = 12, gap = 10, maxSum = Math.max.apply(null, cols.map(function (c) { return c.reduce(function (a, n) { return a + val[n]; }, 0); })), maxN = Math.max.apply(null, cols.map(function (c) { return c.length; })), sc = (H - 12 - (maxN - 1) * gap) / maxSum;
    var lblW = W < 420 ? 70 : 110, x0 = 4, x1 = W - 4 - nw, step = (x1 - x0) / D, pos = {};
    cols.forEach(function (c, d) { var tot = c.reduce(function (a, n) { return a + val[n] * sc; }, 0) + (c.length - 1) * gap, y = (H - tot) / 2; c.forEach(function (n) { pos[n] = { x: x0 + d * step, y: y, h: Math.max(2, val[n] * sc), oo: 0, io: 0 }; y += pos[n].h + gap; }); });
    var s = svgOpen(W, H, o.label || o.title || 'Flow of value');
    links.forEach(function (l, i) { var a = pos[l.from], b = pos[l.to], th = l.value * sc, ya = a.y + a.oo + th / 2, yb = b.y + b.io + th / 2; a.oo += th; b.io += th; var xa = a.x + nw, xb = b.x, cxm = (xa + xb) / 2;
      s += '<path d="M' + r1(xa) + ',' + r1(ya) + ' C' + r1(cxm) + ',' + r1(ya) + ' ' + r1(cxm) + ',' + r1(yb) + ' ' + r1(xb) + ',' + r1(yb) + '" fill="none" stroke="' + (l.color || col(names.indexOf(l.from), o)) + '" stroke-opacity=".35" stroke-width="' + r1(Math.max(1, th)) + '"><title>' + esc(l.from + ' to ' + l.to + ': ' + fmtN(l.value) + (o.unit || '')) + '</title></path>'; });
    names.forEach(function (n, i) { var p = pos[n], d = depth[n], right = d < D, lx = right ? p.x + nw + 4 : p.x - 4; s += '<rect x="' + r1(p.x) + '" y="' + r1(p.y) + '" width="' + nw + '" height="' + r1(p.h) + '" fill="' + col(i, o) + '"/>';
      var tl = wrap(n, Math.floor(lblW / cw(10.5)), 2); if (o.showValues !== false) tl.push(fmtN(val[n]) + (o.unit || ''));
      var tw = Math.max.apply(null, tl.map(function (x) { return x.length; })) * cw(10.5) + 10, thh = tl.length * 12 + 6, ty0 = p.y + p.h / 2 - thh / 2, rx = right ? lx : lx - tw;
      s += '<rect x="' + r1(rx) + '" y="' + r1(ty0) + '" width="' + r1(tw) + '" height="' + r1(thh) + '" rx="5" fill="' + P.cream + '" fill-opacity=".94" stroke="' + P.line + '"/>';
      s += '<text font-size="10.5" fill="' + P.ink + '" font-weight="600">' + tspans(tl, rx + 5, ty0 + 12.5, 12) + '</text>'; });
    return s + '</svg>';
  }

  function payoffSvg(o, W) {
    var lo = (o.range || [50, 150])[0], hi = (o.range || [50, 150])[1], N = 121, legs = o.legs || [];
    function pay(S) { if (o.fn) return o.fn(S); return legs.reduce(function (a, l) { var q = l.qty == null ? 1 : l.qty, p = l.premium || 0, v = l.type === 'call' ? Math.max(0, S - l.K) - p : l.type === 'put' ? Math.max(0, l.K - S) - p : l.type === 'stock' ? S - (l.K || l.price || 0) : l.type === 'bond' ? (l.K || 0) : l.type === 'digital' ? (S > l.K ? (l.pay || 1) : 0) - p : 0; return a + q * v; }, 0); }
    var data = []; for (var i = 0; i < N; i++) { var S = lo + (hi - lo) * i / (N - 1); data.push([S, pay(S)]); }
    var marks = legs.filter(function (l) { return l.K && l.type !== 'stock' && l.type !== 'bond'; }).map(function (l) { return { x: l.K, label: 'K ' + fmtN(l.K) }; });
    var series = [{ name: o.name || 'Payoff at expiry', data: data, color: P.navy }];
    if (o.compare) series.push({ name: o.compareName || 'Compare', data: data.map(function (p) { return [p[0], o.compare(p[0])]; }), color: P.gold });
    return lineSvg({ series: series, marks: o.marks || marks, zero: false, xlabel: o.xlabel || 'Price at expiry', ylabel: o.ylabel || 'Profit', endLabels: false, height: o.height, label: o.label || o.title || 'Payoff diagram', legend: o.compare }, W);
  }

  /* ---------- icons (24-unit stroke icons) ---------- */
  var IC = {
    bank: 'M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18', coin: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M9 9h4.5a2 2 0 0 1 0 4H9.5a2 2 0 0 0 0 4H15M12 6v2M12 17v2',
    chart: 'M4 20V4M4 20h16M7 16l4-5 3 3 5-7', bars: 'M4 20h16M6 20V12M10 20V7M14 20V10M18 20V5', flow: 'M4 5h6v4H4zM14 15h6v4h-6zM7 9v3h10v3', book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 5v16',
    globe: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18', factory: 'M3 20V10l5 3V10l5 3V6h3v14zM3 20h18M18 20V4h2v16',
    ship: 'M3 16l2 4h14l2-4zM6 16V9h12v7M10 9V5h4v4', chip: 'M7 7h10v10H7zM9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4', scale: 'M12 4v16M5 20h14M4 8h16M4 8l-2 6h6zM20 8l-2 6h6z',
    clock: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7v5l3 3', shield: 'M12 3l8 3v6c0 5-4 8-8 9c-4-1-8-4-8-9V6z', link: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1',
    film: 'M4 5h16v14H4zM8 5v14M16 5v14M4 9h4M4 15h4M16 9h4M16 15h4', audio: 'M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2', brain: 'M9 4a3 3 0 0 0-3 3a3 3 0 0 0-2 5a3 3 0 0 0 2 5a3 3 0 0 0 6 1V5a3 3 0 0 0-3-1M15 4a3 3 0 0 1 3 3a3 3 0 0 1 2 5a3 3 0 0 1-2 5a3 3 0 0 1-6 1',
    sigma: 'M18 5H6l6 7-6 7h12', grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', fire: 'M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-7c2 1 3 2 3 4', drop: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11',
    bolt: 'M13 3L5 14h6l-1 7 8-11h-6z', leaf: 'M5 19c0-9 6-14 15-14c0 9-5 15-14 15M5 19l7-7', gem: 'M6 4h12l3 5-9 11L3 9zM3 9h18M9 4l3 16M15 4l-3 16', key: 'M14 4a5 5 0 1 0 0.01 0M10 13l-7 7M6 17l2 2',
    people: 'M8 11a3 3 0 1 0 0-6a3 3 0 0 0 0 6M2 20c0-4 3-6 6-6s6 2 6 6M17 10a2.5 2.5 0 1 0 0-5M16 14c3 0 6 2 6 6', doc: 'M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7', search: 'M10 4a6 6 0 1 0 0 12a6 6 0 1 0 0-12M15 15l6 6',
    target: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10M12 11a1 1 0 1 0 0 2', swap: 'M4 8h14l-4-4M20 16H6l4 4', curve: 'M3 20c4-1 6-14 18-15M3 20h18M3 20V4', dice: 'M5 5h14v14H5zM9 9h.01M15 15h.01M15 9h.01M9 15h.01',
    lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3', truck: 'M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-.01M17 19a2 2 0 1 0 0-.01', home: 'M3 11l9-7 9 7M5 10v10h14V10', play: 'M7 4l13 8-13 8z', layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17l9 5 9-5'
  };
  function icon(name, size, color) { var d = IC[name] || IC.grid; size = size || 24; return '<svg class="vf-ic" viewBox="0 0 24 24" width="' + size + '" height="' + size + '" aria-hidden="true" fill="none" stroke="' + (color || P.navy) + '" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg>'; }

  function iconCard(o) {
    var inner = '<div class="vf-icw">' + (o.img ? '<img src="' + esc(o.img) + '" alt="" loading="lazy" decoding="async">' : icon(o.icon, o.size || 30, o.color)) + '</div><div class="vf-ict"><div class="vf-ich">' + esc(o.title || '') + '</div>' + (o.text ? '<div class="vf-icx">' + esc(o.text) + '</div>' : '') + (o.cue ? '<div class="vf-icc">' + esc(o.cue) + '</div>' : '') + '</div>';
    return o.href ? '<a class="vf-iconcard" href="' + esc(o.href) + '">' + inner + '</a>' : '<div class="vf-iconcard">' + inner + '</div>';
  }
  function numbers(items, o) {
    o = o || {}; items = (items || []).slice(0, 6);
    return '<div class="vf-nums" role="list">' + items.map(function (it) { var v = num(it.v) ? fmtN(it.v, it.d) : esc(it.v); return '<div class="vf-num" role="listitem"><div class="vf-nv">' + v + (it.u ? '<span class="vf-nu">' + esc(it.u) + '</span>' : '') + '</div><div class="vf-nl">' + esc(it.l || '') + '</div>' + (it.src ? '<div class="vf-ns">' + (/[<]/.test(it.src) ? it.src : esc(it.src)) + '</div>' : '') + '</div>'; }).join('') + '</div>';
  }


  /* ---------- bullet gauge: value against bands ---------- */
  function bulletSvg(o, W) {
    var lo = o.min != null ? +o.min : 0, hi = o.max != null ? +o.max : 100, v = +o.value, bands = o.bands || [], fmt = o.fmt || function (x) { return fmtN(x) + (o.unit || ''); };
    var lw = o.name ? Math.min(W * 0.34, String(o.name).length * cw(11.5) + 10) : 0, H = o.height || 54, x0 = lw + 4, iw = W - x0 - 10, y = 14, bh = 18;
    function X(t) { return x0 + Math.max(0, Math.min(1, (t - lo) / (hi - lo || 1))) * iw; }
    var s = svgOpen(W, H, o.label || o.title || ((o.name || 'Value') + ' ' + fmt(v))), shade = ['#e3efee', '#f6ecd0', '#f6e1da', '#eef3f8'];
    if (o.name) s += '<text font-size="11.5" font-weight="700" fill="' + P.navy + '">' + tspans(wrap(o.name, Math.floor((lw - 6) / cw(11.5)), 2), 2, y + 12, 13) + '</text>';
    s += '<rect x="' + r1(x0) + '" y="' + y + '" width="' + r1(iw) + '" height="' + bh + '" rx="3" fill="#efeadb"/>';
    bands.forEach(function (b, i) { s += '<rect x="' + r1(X(b[0])) + '" y="' + y + '" width="' + r1(Math.max(1, X(b[1]) - X(b[0]))) + '" height="' + bh + '" fill="' + (b[3] || shade[i % 4]) + '"><title>' + esc((b[2] || '') + ' ' + fmt(b[0]) + ' to ' + fmt(b[1])) + '</title></rect>'; if (b[2] && X(b[1]) - X(b[0]) > String(b[2]).length * cw(9.5)) s += txt((X(b[0]) + X(b[1])) / 2, y + bh + 11, b[2], { fs: 9.5, anchor: 'middle', fill: P.mute }); });
    if (num(v)) s += '<rect x="' + r1(x0) + '" y="' + (y + 6) + '" width="' + r1(Math.max(1, X(v) - x0)) + '" height="6" rx="2" fill="' + P.navy + '"/><circle cx="' + r1(X(v)) + '" cy="' + (y + 9) + '" r="5" fill="' + P.navy + '" stroke="#fff" stroke-width="1.5"/>' + txt(Math.min(X(v), W - 24), y - 3, fmt(v), { fs: 11, anchor: 'middle', fw: 700, fill: P.navy });
    if (num(+o.target)) s += '<line x1="' + r1(X(+o.target)) + '" x2="' + r1(X(+o.target)) + '" y1="' + (y - 2) + '" y2="' + (y + bh + 2) + '" stroke="' + P.gold + '" stroke-width="3"><title>Target ' + esc(fmt(+o.target)) + '</title></line>';
    if (!bands.some(function (b) { return b[2]; })) s += txt(x0, y + bh + 12, fmt(lo), { fs: 9.5, fill: P.mute }) + txt(x0 + iw, y + bh + 12, fmt(hi), { fs: 9.5, anchor: 'end', fill: P.mute });
    return s + '</svg>';
  }

  /* ---------- bubble cluster map: labelled circles sized by value ---------- */
  function bubblesSvg(o, W) {
    var items = (o.items || []).filter(function (it) { return num(+it.value) && +it.value > 0; }).map(function (it) { return { label: it.label, short: it.short, value: +it.value, group: it.group, href: it.href, color: it.color }; }).sort(function (a, b) { return b.value - a.value; });
    if (!items.length) return svgOpen(W, 40, 'No data') + '</svg>';
    var H = o.height || Math.round(Math.min(W * 0.75, 420)), area = W * H * 0.5, tot = items.reduce(function (a, b) { return a + b.value; }, 0), k = Math.sqrt(area / (Math.PI * tot)), groups = [];
    items.forEach(function (it) { var sw = String(it.short || it.label).split(' '), lw = Math.max.apply(null, sw.map(function (w) { return w.length; })); it.need = o.labels === false ? (o.minR || 9) : Math.max(o.minR || 9, lw * cw(10) / 1.7 + 4, sw.length > 1 ? 15 : 11); it.r = Math.max(it.need, Math.sqrt(it.value) * k); if (groups.indexOf(it.group) < 0) groups.push(it.group); });
    var placed, cx = W / 2, cy = H / 2, tries = 0;
    do { placed = []; if (tries) items.forEach(function (it) { it.r = Math.max(it.need, it.r * 0.9); it.skip = 0; }); if (tries > 5) H = Math.round(H * 1.15); cy = H / 2; tries++;
    items.forEach(function (it, i) { if (!i) { it.x = cx; it.y = cy; placed.push(it); return; } for (var a = 0, t = 0; t < 4000; t++) { a += 0.35; var rr = 2.2 * a; var x = cx + rr * Math.cos(a) * (W / H), y = cy + rr * Math.sin(a); if (x - it.r < 2 || x + it.r > W - 2 || y - it.r < 2 || y + it.r > H - 2) continue; if (placed.every(function (p) { return Math.hypot(p.x - x, p.y - y) >= p.r + it.r + 2; })) { it.x = x; it.y = y; placed.push(it); return; } } it.skip = 1; });
    } while (placed.length < items.length && tries < 16);
    var y0 = Math.min.apply(null, placed.map(function (p) { return p.y - p.r; })) - 4, y1 = Math.max.apply(null, placed.map(function (p) { return p.y + p.r; })) + 4; placed.forEach(function (p) { p.y -= y0; }); H = Math.round(y1 - y0);
    var s = svgOpen(W, H, o.label || o.title || 'Bubble map');
    placed.forEach(function (it) { var c = it.color || col(Math.max(0, groups.indexOf(it.group)), o), mx = Math.max(2, Math.floor(it.r * 1.7 / cw(10.5))), lines = wrap(it.label, mx, 3), g;
      var fs = 10.5;
      if (!(lines.length * 12 <= it.r * 1.6 && lines.every(function (l) { return l.length <= mx && !/[-\u2026]$/.test(l); }))) { lines = String(it.short || it.label).split(' '); if (lines.length > 2) lines = [lines.slice(0, Math.ceil(lines.length / 2)).join(' '), lines.slice(Math.ceil(lines.length / 2)).join(' ')]; fs = 10; if (lines.join('').length <= 8 && lines.length === 2 && (lines.join(' ').length * cw(10)) < it.r * 1.7) lines = [lines.join(' ')]; }
      var show = o.labels !== false;
      g = '<circle cx="' + r1(it.x) + '" cy="' + r1(it.y) + '" r="' + r1(it.r) + '" fill="' + c + '" fill-opacity=".88"><title>' + esc(it.label + ': ' + fmtN(it.value) + (o.unit || '')) + '</title></circle>';
      if (show) g += '<text font-size="' + fs + '" text-anchor="middle" fill="' + (c === P.gold ? P.ink : '#fff') + '" font-weight="600">' + tspans(lines, it.x, it.y - (lines.length - 1) * 6 + 3.5, 12) + '</text>';
      s += it.href ? '<a href="' + esc(it.href) + '">' + g + '</a>' : g; });
    return s + '</svg>';
  }

  /* ---------- hub concept map: centre, branches, sub-nodes, feeds-into arrows ---------- */
  function hubSvg(o, W) {
    var br = o.branches || [];
    if (W < 520 || o.vertical) {
      var nodes = [{ id: 'c', label: o.center, kind: 'start', href: o.href }], edges = [];
      br.forEach(function (b, i) { nodes.push({ id: 'b' + i, label: b.label, sub: (b.children || []).slice(0, 4).map(function (c) { return typeof c === 'string' ? c : c.label; }).join(' · '), href: b.href, color: b.color }); edges.push({ from: 'c', to: 'b' + i }); });
      var cols = W >= 340 && br.length > 3 ? 2 : 1, H = 0, fsz = 11.5, gap = cols === 2 ? 36 : 0, ind = cols === 1 ? 26 : 6, gw = (W - ind - 6 - gap) / cols, mc = Math.floor((gw - 16) / cw(fsz)), mcs = Math.floor((gw - 16) / cw(10)), cells = [], y = 0, hcen = wrap(o.center, Math.floor((W - 40) / cw(13)), 2).length * 16 + 18;
      y = hcen + 26; var rowH = 0;
      br.forEach(function (b, i) { var l = wrap(b.label, mc, 3), sub = (b.children || []).map(function (c) { return typeof c === 'string' ? c : c.label; }).join(' · '), sl = sub ? wrap(sub, mcs, 3) : [], h = l.length * 14 + sl.length * 12.5 + 16, ci = i % cols; if (ci === 0 && i) { y += rowH + 10; rowH = 0; } rowH = Math.max(rowH, h); cells.push({ b: b, l: l, sl: sl, x: ind + ci * (gw + gap), y: y, h: h, ci: ci }); });
      H = y + rowH + 6; cells.forEach(function (c, i) { if (i % cols === cols - 1 || i === cells.length - 1) { } });
      var s = svgOpen(W, H, o.label || o.title || 'Concept map') + defs();
      s += '<rect x="6" y="4" width="' + (W - 12) + '" height="' + hcen + '" rx="12" fill="' + P.navy + '"/><text font-size="13" font-weight="700" text-anchor="middle" fill="#fff">' + tspans(wrap(o.center, Math.floor((W - 40) / cw(13)), 2), W / 2, 4 + 12 + 13, 16) + '</text>';
      var spx = cols === 2 ? W / 2 : 12, lastY = cells.length ? cells[cells.length - 1].y + 16 : 4 + hcen; s += '<line x1="' + r1(spx) + '" y1="' + (4 + hcen) + '" x2="' + r1(spx) + '" y2="' + r1(lastY) + '" stroke="' + P.navy + '" stroke-width="1.6" opacity=".6"/>';
      cells.forEach(function (c, i) { var ex = cols === 2 && c.ci === 0 ? c.x + gw + 2 : c.x - 2; s += '<line x1="' + r1(spx) + '" y1="' + r1(c.y + 16) + '" x2="' + r1(ex + (ex > spx ? -2 : 2)) + '" y2="' + r1(c.y + 16) + '" stroke="' + P.navy + '" stroke-width="1.4" opacity=".7" marker-end="url(#vfa)"/>';
        var g = '<rect x="' + r1(c.x) + '" y="' + r1(c.y) + '" width="' + r1(gw) + '" height="' + r1(c.h) + '" rx="8" fill="#fff" stroke="' + (c.b.color || P.navy) + '" stroke-width="1.4"/><rect x="' + r1(c.x) + '" y="' + r1(c.y) + '" width="4" height="' + r1(c.h) + '" rx="2" fill="' + (c.b.color || col(i, o)) + '"/><text font-size="' + fsz + '" font-weight="700" fill="' + P.navy + '">' + tspans(c.l, c.x + 10, c.y + 16, 14) + '</text>' + (c.sl.length ? '<text font-size="10" fill="' + P.mute + '">' + tspans(c.sl, c.x + 10, c.y + 16 + c.l.length * 14, 12.5) + '</text>' : '');
        s += c.b.href ? '<a href="' + esc(c.b.href) + '">' + g + '</a>' : g; });
      return s + '</svg>';
    }
    var n = br.length || 1, fs = 11.5, bw = 150, mxh = 0, mxk = 0; br.forEach(function (b) { mxh = Math.max(mxh, wrap(b.label, Math.floor((bw - 14) / cw(fs)), 3).length * 14 + 12); mxk = Math.max(mxk, Math.min(4, (b.children || []).length)); }); var ext = mxh / 2 + (mxk ? mxk * 12.5 + 10 : 0) + 8, H2 = o.height || Math.max(360 + (mxk > 2 ? 60 : 0), Math.min(620, W * 0.62)), cx = W / 2, cy = H2 / 2, Rx = W / 2 - bw / 2 - 12, Ry = Math.max(60, H2 / 2 - ext), s2 = svgOpen(W, H2, o.label || o.title || 'Concept map') + defs(), pos = [];
    br.forEach(function (b, i) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; pos.push({ x: cx + Rx * Math.cos(a), y: cy + Ry * Math.sin(a), a: a }); });
    br.forEach(function (b, i) { var p = pos[i], dx = p.x - cx, dy = p.y - cy, bh2 = wrap(b.label, Math.floor((bw - 14) / cw(fs)), 3).length * 7 + 6, sc = Math.min(Math.abs(dx) > 0.01 ? (bw / 2) / Math.abs(dx) : 1e9, Math.abs(dy) > 0.01 ? bh2 / Math.abs(dy) : 1e9, 1), ex = p.x - dx * sc, ey = p.y - dy * sc; s2 += '<line x1="' + r1(cx) + '" y1="' + r1(cy) + '" x2="' + r1(ex) + '" y2="' + r1(ey) + '" stroke="' + P.line + '" stroke-width="2"/>'; });
    function trim(p, q) { var dx = p.x - q.x, dy = p.y - q.y, sc = Math.min(Math.abs(dx) > 0.01 ? (bw / 2 + 4) / Math.abs(dx) : 1e9, Math.abs(dy) > 0.01 ? 20 / Math.abs(dy) : 1e9, 1); return { x: p.x - dx * sc, y: p.y - dy * sc }; }
    /* obstacles: every branch box and its child-label block, so part-to-part links route clear of them */
    var OB = []; br.forEach(function (b, i) { var p = pos[i], l = wrap(b.label, Math.floor((bw - 14) / cw(fs)), 3), kids = (b.children || []).slice(0, 4), h = l.length * 14 + 12; OB.push([p.x - bw / 2 - 2, p.y - h / 2 - 2, p.x + bw / 2 + 2, p.y + h / 2 + 2, i]); if (kids.length) { var ky = p.y + (Math.sin(p.a) >= -0.2 ? h / 2 + 13 : -h / 2 - 7 - (kids.length - 1) * 12.5), kw = Math.max.apply(null, kids.map(function (k) { return String(typeof k === 'string' ? k : k.label).length; })) * cw(10) / 2 + 4; OB.push([p.x - kw, ky - 11, p.x + kw, ky + (kids.length - 1) * 12.5 + 4, -1]); } });
    var cB = { x: cx, y: cy };
    (o.links || []).forEach(function (l) { var a0 = pos[l[0]], b0 = pos[l[1]]; if (!a0 || !b0) return; var m0x = (a0.x + b0.x) / 2, m0y = (a0.y + b0.y) / 2, best = null;
      [[0.25, 0], [0, 0.3], [0, 0.5], [0, 0.7], [-0.25, 0], [0.45, 0], [0.25, 0.3], [-0.25, 0.3], [0, -0.3]].forEach(function (cf) { var qx = m0x + (cy - m0y) * cf[0] + (cB.x - m0x) * cf[1], qy = m0y + (m0x - cx) * cf[0] + (cB.y - m0y) * cf[1], Qc = { x: qx, y: qy }, aa = trim(a0, Qc), bb = trim(b0, Qc), bad = 0;
        for (var st = 1; st < 24; st++) { var t = st / 24, u = 1 - t, px = u * u * aa.x + 2 * u * t * qx + t * t * bb.x, py = u * u * aa.y + 2 * u * t * qy + t * t * bb.y; OB.forEach(function (r) { if (px > r[0] && px < r[2] && py > r[1] && py < r[3]) bad++; }); if (Math.abs(px - cx) < 84 && Math.abs(py - cy) < 30) bad++; }
        if (!best || bad < best.bad) best = { bad: bad, x: qx, y: qy }; });
      var mx = best.x, my = best.y, Q = { x: mx, y: my }, a = trim(a0, Q), b = trim(b0, Q); s2 += '<path d="M' + r1(a.x) + ',' + r1(a.y) + ' Q' + r1(mx) + ',' + r1(my) + ' ' + r1(b.x) + ',' + r1(b.y) + '" fill="none" stroke="' + P.teal + '" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#vfag)" opacity=".85"/>' + (l[2] ? (function () { var lx = 0.25 * a.x + 0.5 * mx + 0.25 * b.x, ly = 0.25 * a.y + 0.5 * my + 0.25 * b.y, lw = String(l[2]).length * cw(10) + 10; return '<rect x="' + r1(lx - lw / 2) + '" y="' + r1(ly - 8) + '" width="' + r1(lw) + '" height="15" rx="7" fill="' + P.cream + '" stroke="' + P.teal + '" stroke-width=".6"/>' + txt(lx, ly + 3.5, l[2], { fs: 10, anchor: 'middle', fill: P.teal, fw: 700 }); })() : ''); });
    var cl = wrap(o.center, 16, 3), ch = cl.length * 15 + 18; s2 += '<rect x="' + r1(cx - 80) + '" y="' + r1(cy - ch / 2) + '" width="160" height="' + r1(ch) + '" rx="' + r1(ch / 2) + '" fill="' + P.navy + '"/><text font-size="13" font-weight="700" text-anchor="middle" fill="#fff">' + tspans(cl, cx, cy - ch / 2 + 9 + 13, 15) + '</text>';
    br.forEach(function (b, i) { var p = pos[i], l = wrap(b.label, Math.floor((bw - 14) / cw(fs)), 3), kids = (b.children || []).slice(0, 4), h = l.length * 14 + 12, c = b.color || col(i, o), g;
      g = '<rect x="' + r1(p.x - bw / 2) + '" y="' + r1(p.y - h / 2) + '" width="' + bw + '" height="' + r1(h) + '" rx="8" fill="#fff" stroke="' + c + '" stroke-width="1.8"/><text font-size="' + fs + '" font-weight="700" text-anchor="middle" fill="' + P.navy + '">' + tspans(l, p.x, p.y - h / 2 + 6 + fs, 14) + '</text>';
      var ky = p.y + (Math.sin(p.a) >= -0.2 ? h / 2 + 13 : -h / 2 - 7 - (kids.length - 1) * 12.5);
      kids.forEach(function (k, j) { var t = typeof k === 'string' ? k : k.label; g += '<text x="' + r1(p.x) + '" y="' + r1(ky + j * 12.5) + '" font-size="10" text-anchor="middle" fill="' + P.mute + '" stroke="' + P.cream + '" stroke-width="3" paint-order="stroke" stroke-linejoin="round">' + esc(t) + '</text>'; });
      s2 += b.href ? '<a href="' + esc(b.href) + '">' + g + '</a>' : g; });
    return s2 + '</svg>';
  }

  /* ---------- thumbnail mode: any component, no text ---------- */
  function miniSvg(k, o, W) {
    var base = Math.max(300, W * 2.2), full = SVGF[k](Object.assign({}, o, { mini: false, title: null }), base);
    full = full.replace(/<text[\s\S]*?<\/text>/g, '').replace(/<title>[\s\S]*?<\/title>/g, '').replace(/ width="[\d.]+" height="[\d.]+" role=/, ' width="100%" preserveAspectRatio="xMidYMid meet" role=');
    return full;
  }

  var SVGF = { bullet: bulletSvg, bubbles: bubblesSvg, hub: hubSvg, flow: flowSvg, line: lineSvg, bars: barsSvg, stackedBars: stackedSvg, waterfall: waterfallSvg, heatmap: heatSvg, scatter: scatterSvg, tAccount: tAccSvg, timeline: timelineSvg, cycle: cycleSvg, matrix2x2: matrixSvg, tree: treeSvg, sankeyLite: sankeySvg, payoff: payoffSvg };

  /* ---------- placeholder, lazy drawing, resize ---------- */
  function draw(el) {
    var id = el.getAttribute('data-vf'), spec = REG[id]; if (!spec) return;
    var w = Math.floor(el.clientWidth || el.getBoundingClientRect().width || 0); if (w < 40) { if (!el._vfwait) { el._vfwait = 1; requestAnimationFrame(function () { el._vfwait = 0; draw(el); }); } return; }
    if (el._vfw === w) return; el._vfw = w;
    var html; try { html = spec.o.mini ? miniSvg(spec.k, spec.o, w) : SVGF[spec.k](spec.o, w); } catch (e) { html = '<div class="vf-err">Diagram could not be drawn.</div>'; if (window.console) console.warn('vfkit', spec.k, e); }
    var box = el.querySelector('.vf-draw'); if (box) { box.innerHTML = html; box.style.minHeight = ''; }
    el.classList.add('vf-done');
  }
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target._vfseen = 1; draw(e.target); } }); }, { rootMargin: '300px 0px' }) : null;
  var ro = ('ResizeObserver' in window) ? new ResizeObserver(function (es) { es.forEach(function (e) { var el = e.target; if (el._vfseen || !io) { if (Math.abs((el._vfw || 0) - el.clientWidth) > 8) draw(el); } }); }) : null;
  function hydrate(root) {
    (root || document).querySelectorAll('.vf-fig[data-vf]:not(.vf-obs)').forEach(function (el) {
      el.classList.add('vf-obs'); if (io) io.observe(el); else { el._vfseen = 1; draw(el); } if (ro) ro.observe(el);
    });
  }
  function holder(k, o) {
    o = o || {}; var id = 'vf' + (++SEQ); REG[id] = { k: k, o: o };
    var minH = o.mini ? 0 : o.height || (k === 'flow' || k === 'tree' ? 120 : k === 'cycle' ? 260 : 160);
    var inner = '<div class="vf-draw" style="min-height:' + minH + 'px"></div>';
    var body = frame(inner, o);
    var mc = o.mini ? ' vf-mini' : ''; return (o.href ? '<a class="vf-fig vf-' + k + mc + ' vf-link" href="' + esc(o.href) + '"' : '<figure class="vf-fig vf-' + k + mc + '"') + ' data-vf="' + id + '">' + body + (o.href ? '</a>' : '</figure>');
  }
  var mo = ('MutationObserver' in window) ? new MutationObserver(function (ms) { var any = false; ms.forEach(function (m) { if (m.addedNodes && m.addedNodes.length) any = true; }); if (any) hydrate(document); }) : null;
  function start() { hydrate(document); if (mo && document.body) mo.observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

  var VF = {
    version: '1.0', palette: P, series: SER, esc: esc, fmt: fmtN, wrap: wrap, icon: icon, icons: Object.keys(IC),
    iconCard: iconCard, numbers: numbers, svg: SVGF, hydrate: hydrate,
    mount: function (el, k, o) { if (!el) return; el.innerHTML = holder(k, o); hydrate(el); var f = el.querySelector('.vf-fig'); if (f) { f._vfseen = 1; draw(f); } },
    redraw: function (root) { (root || document).querySelectorAll('.vf-fig[data-vf]').forEach(function (el) { el._vfw = 0; if (el._vfseen || !io) draw(el); }); },
    wordCount: function (el) { var t = (el && el.innerText) || ''; var m = t.match(/[A-Za-z0-9\u00C0-\u024F][A-Za-z0-9\u00C0-\u024F'’\-.,%]*/g); return m ? m.length : 0; },
    badge: function (o) { return '<a class="vf-badge" href="' + esc(o.href || '#') + '"' + (o.ext ? ' target="_blank" rel="noopener"' : '') + '>' + icon('clock', 14, '#12305A') + '<span>' + esc(o.text) + '</span></a>'; },
    more: function (href, text) { return '<a class="vf-more" href="' + esc(href) + '">' + esc(text || 'Read the full explanation') + ' →</a>'; }
  };
  Object.keys(SVGF).forEach(function (k) { VF[k] = function (o) { return holder(k, o); }; });
  window.VF = VF;
})();
