/* Core helpers, links, audio player, search and routing */
(function () {
'use strict';
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CAT = window.FX_CATALOG || { files: [], memoToc: [] };
const EPS = window.EPISODES || [];
const file = id => CAT.files.find(f => f.id === id);
const pad = n => String(n).padStart(2, '0');
const PRIMER = (file('primer-pdf') || {}).url || 'https://the-art-of-learning-audio-33.pplx.app/port/5000/prefs/a/prefs220-primer-pdf?v=19f73cd3d7';
const SLIDES = (file('slides-full') || {}).url || 'https://the-art-of-learning-audio-34.pplx.app/port/5000/prefs/a/prefs220-slides-full?v=31b61481e5';
const CHEAT = (file('cheatsheet-pdf') || {}).url || '';
const primerUrl = p => PRIMER + '#page=' + p;
const toc = CAT.memoToc || [];
function pageTitle(p) {
  let best = null;
  for (const e of toc) { if (e.p <= p && (!best || e.p >= best.p)) best = e; }
  return best ? best.t : '';
}
function epOfPage(p) {
  const f = CAT.files.find(x => x.forEp && x.pages && x.pages.indexOf(p) >= 0);
  return f ? f.forEp : null;
}
function fmtT(s) { s = Math.round(s); const m = Math.floor(s / 60), x = s % 60; if (m >= 60) return Math.floor(m / 60) + ':' + pad(m % 60) + ':' + pad(x); return m + ':' + pad(x); }
const words = t => String(t).toLowerCase().replace(/^chapter \d+:\s*/, '').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 3);
function slideUrl(ep, chTitle) {
  const f = file('slides-ep' + pad(ep)); if (!f) return SLIDES;
  if (!chTitle || !f.toc) return f.url;
  const w = words(chTitle); let best = null, bs = 0;
  for (const e of f.toc) { const ew = words(e.t); const sc = w.filter(x => ew.indexOf(x) >= 0).length; if (sc > bs) { bs = sc; best = e; } }
  return f.url + (best ? '#page=' + best.p : '');
}
const pagesUrl = ep => { const f = file('pages-ep' + pad(ep)); return f ? f.url : PRIMER; };

/* player */
let audio, pl;
function play(ep, start, label) {
  const e = EPS.find(x => x.n === ep); if (!e) return;
  pl = pl || $('#player'); audio = audio || $('#aud');
  pl.classList.add('on'); document.body.classList.add('playing');
  const t = label || (e.ch && e.ch[0] ? e.ch[0].t : '');
  $('#nowt').innerHTML = '<b>Episode ' + e.n + ': ' + esc(e.name) + '</b><span class="muted">' + esc(t) + ' · from ' + fmtT(start || 0) + '</span>';
  const go = () => { try { audio.currentTime = start || 0; } catch (_) {} const pr = audio.play(); if (pr && pr.catch) pr.catch(() => {}); };
  if (audio.dataset.src !== e.src) { audio.dataset.src = e.src; audio.src = e.src; audio.addEventListener('loadedmetadata', go, { once: true }); audio.load(); }
  else go();
}
function closePlayer() { if (audio) audio.pause(); if (pl) pl.classList.remove('on'); document.body.classList.remove('playing'); }

/* reading card for [ep, chIndex] */
function readCard(ep, ci) {
  const e = EPS.find(x => x.n === ep); if (!e) return '';
  const ch = (e.ch || [])[ci] || e.ch[0] || { t: e.name, s: 0 };
  return '<div class="read"><b>' + esc(ch.t.replace(/^Chapter \d+:\s*/, '')) + '</b><span>Episode ' + e.n + ' · ' + esc(e.vol) + ' · starts at ' + fmtT(ch.s) + '</span>' +
    '<div class="acts"><button data-play="' + ep + '" data-at="' + ch.s + '" data-lab="' + esc(ch.t) + '">Listen here</button>' +
    '</div></div>';
}
function pageChips(pages) {
  return '';
  return pages.map(p => '<a class="chip" href="' + esc(primerUrl(p)) + '" target="_blank" rel="noopener" title="' + esc(pageTitle(p)) + '">p. ' + p + (pageTitle(p) ? ': ' + esc(pageTitle(p).slice(0, 48)) + (pageTitle(p).length > 48 ? '…' : '') : '') + '</a>').join(' ');
}
const tag = code => { const c = D.codes[code] || { n: code, c: 'hv' }; return '<span class="tag ' + c.c + '" title="' + esc(c.d || '') + '">' + esc(c.n) + '</span>'; };

/* cookies (publishing blocks web storage) */
function getCk(k) { const m = document.cookie.match(new RegExp('(?:^|; )' + k + '=([^;]*)')); if (!m) return null; try { return JSON.parse(decodeURIComponent(m[1])); } catch (_) { return null; } }
function setCk(k, v) { try { document.cookie = k + '=' + encodeURIComponent(JSON.stringify(v)) + '; max-age=31536000; path=/; SameSite=Lax'; } catch (_) {} }

/* routing */
const views = {};
function show(view, arg, noHash) {
  if (!Object.prototype.hasOwnProperty.call(views, view)) view = 'start';
  $$('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.view === view ? 'true' : 'false'));
  $$('.view').forEach(v => v.classList.toggle('on', v.id === 'v-' + view));
  const v = views[view]; if (v.render && !v.done) { v.render(); v.done = true; }
  if (v.open) v.open(arg);
  if (!noHash) { try { const h = '#' + view + (arg ? '/' + arg : ''); if (location.hash !== h) history.replaceState(null, '', h); } catch (_) {} }
  const tb = $('.tabs button[aria-selected="true"]'); if (tb && tb.scrollIntoView) { try { tb.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (_) {} }
}
function go(view, arg) { show(view, arg); const m = $('#main'); if (m) window.scrollTo({ top: m.offsetTop - 4, behavior: 'smooth' }); }

/* delegated clicks */
document.addEventListener('click', ev => {
  const p = ev.target.closest('[data-play]');
  if (p) { ev.preventDefault(); play(+p.dataset.play, +p.dataset.at || 0, p.dataset.lab); return; }
  const g = ev.target.closest('[data-go]');
  if (g) { ev.preventDefault(); const [v, a] = g.dataset.go.split('/'); go(v, a); return; }
});

/* search */
function buildIndex() {
  const ix = [];
  D.instruments.forEach(i => ix.push({ t: i.name, s: 'Instrument page · ' + i.headline, go: 'inst/' + i.id, k: (i.name + ' ' + i.headline + ' ' + i.mechanics + ' ' + i.terms.join(' ')).toLowerCase() }));
  D.flows.forEach(f => ix.push({ t: f.name, s: 'Flowchart · ' + f.intro, go: 'flows/' + f.id, k: (f.name + ' ' + f.intro).toLowerCase() }));
  D.master.forEach(r => ix.push({ t: r[0] + ' ' + r[1], s: 'Master table · IFRS ' + D.codes[r[2]].n + ', SEC ' + D.codes[r[3]].n + ', private ' + D.codes[r[4]].n, go: 'inst/' + r[6], k: (r[0] + ' ' + r[1]).toLowerCase() }));
  D.glossary.forEach(g => ix.push({ t: g[0], s: 'Glossary · ' + g[1], go: 'guide', k: (g[0] + ' ' + g[1]).toLowerCase() }));
  D.deals.forEach(d => ix.push({ t: d[0], s: 'Real deal · ' + d[2], go: 'deals', k: (d.join(' ')).toLowerCase() }));
  EPS.forEach(e => (e.ch || []).forEach(c => { if (!/^Recap/.test(c.t)) ix.push({ t: c.t.replace(/^Chapter \d+:\s*/, ''), s: 'Audio · Episode ' + e.n + ' at ' + fmtT(c.s), play: [e.n, c.s, c.t], k: (c.t + ' ' + e.name).toLowerCase() }); }));
  if (APP.lessonIndex) APP.lessonIndex().forEach(x => ix.push(x));
  return ix;
}
function initSearch() {
  const inp = $('#q'), out = $('#sres'); let ix = null;
  const run = () => {
    const q = inp.value.trim().toLowerCase(); if (q.length < 2) { out.hidden = true; return; }
    ix = ix || buildIndex(); const terms = q.split(/\s+/);
    const hits = ix.filter(x => terms.every(t => x.k.indexOf(t) >= 0)).slice(0, 30);
    out.innerHTML = hits.length ? hits.map((h, i) => '<button data-i="' + i + '"><b>' + esc(h.t) + '</b><span>' + esc(h.s.slice(0, 140)) + '</span></button>').join('') : '<div style="padding:.6rem .8rem" class="small muted">Nothing found. Try “holder put”, “92.4”, “temporary equity” or “Boeing”.</div>';
    out.hidden = false; out._hits = hits;
  };
  inp.addEventListener('input', run);
  inp.addEventListener('keydown', e => { if (e.key === 'Escape') { out.hidden = true; inp.blur(); } if (e.key === 'Enter') { const b = out.querySelector('button'); if (b) b.click(); } });
  out.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const h = out._hits[+b.dataset.i]; out.hidden = true;
    if (h.go) { const [v, a] = h.go.split('/'); go(v, a); } else if (h.play) play(h.play[0], h.play[1], h.play[2]); else if (h.url) window.open(h.url, '_blank', 'noopener');
  });
  document.addEventListener('click', e => { if (!e.target.closest('.searchbox')) out.hidden = true; });
}

window.APP = { $, $$, esc, CAT, EPS, file, pad, PRIMER, SLIDES, CHEAT, primerUrl, pageTitle, epOfPage, fmtT, slideUrl, pagesUrl, play, closePlayer, readCard, pageChips, tag, getCk, setCk, views, show, go, initSearch };
})();
/* Start here, instrument pages */
(function () {
'use strict';
const { $, $$, esc, views, readCard, pageChips, tag, primerUrl, go } = APP;
const POS = { EQ: 0, TE: 1, SP: 2, DV: 3, LI: 4 };
const POSN = ['Equity', 'Temporary equity', 'Split: part liability', 'Liability + derivative', 'Liability'];

function spectrumSVG() {
  const list = D.instruments, W = 760, L = 210, R = 20, top = 46, rh = 25, H = top + list.length * rh + 14;
  const cw = (W - L - R) / 5, cx = i => L + cw * i + cw / 2;
  const col = ['var(--c-eq)', 'var(--c-te)', 'var(--c-sp)', 'var(--c-dv)', 'var(--c-li)'];
  let s = '<svg class="spec" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Where each instrument sits between equity and liability, IFRS circle against US GAAP square">';
  for (let i = 0; i < 5; i++) {
    s += '<rect class="band" x="' + (L + cw * i + 1) + '" y="' + (top - 8) + '" width="' + (cw - 2) + '" height="' + (H - top) + '" fill="' + col[i] + '"/>';
    const lines = [['Equity'], ['Temporary', 'equity'], ['Split', '(part liability)'], ['Liability', '+ derivative'], ['Liability']][i];
    lines.forEach((t, k) => { s += '<text class="hd" x="' + cx(i) + '" y="' + (14 + k * 14) + '" text-anchor="middle">' + esc(t) + '</text>'; });
  }
  list.forEach((it, r) => {
    const y = top + r * rh + rh / 2, a = POS[it.out.ifrs[0]], b = POS[it.out.us[0]];
    s += '<g class="lab" tabindex="0" role="link" data-go="inst/' + it.id + '"><title>' + esc(it.name + ': IFRS ' + D.codes[it.out.ifrs[0]].n + ', US GAAP ' + D.codes[it.out.us[0]].n) + '</title>';
    s += '<line class="gl" x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '"/>';
    s += '<rect x="0" y="' + (y - rh / 2) + '" width="' + W + '" height="' + rh + '" fill="transparent"/>';
    s += '<text x="' + (L - 10) + '" y="' + (y + 4) + '" text-anchor="end">' + esc(it.short) + '</text>';
    if (a !== b) s += '<line class="conn" x1="' + cx(a) + '" x2="' + cx(b) + '" y1="' + y + '" y2="' + y + '"/>';
    const off = a === b ? 9 : 0;
    s += '<circle cx="' + (cx(a) - off) + '" cy="' + y + '" r="7" fill="' + col[a] + '" stroke="var(--surface)" stroke-width="1.5"/>';
    s += '<rect x="' + (cx(b) + off - 6.5) + '" y="' + (y - 6.5) + '" width="13" height="13" rx="2" fill="' + col[b] + '" stroke="var(--text)" stroke-width="1.2"/>';
    s += '</g>';
  });
  return s + '</svg>';
}

views.start = { render() {
  const v = $('#v-start');
  v.innerHTML = `
  <div class="hero">
    <div class="card">
      <p class="eyebrow">The one question</p>
      <p class="bigq">Who decides whether cash leaves the issuer?</p>
      <p>If only the issuer decides, the instrument is equity. If the holder, or an event nobody controls, can force cash out, IFRS calls that part a liability. US GAAP asks the same question in three steps, <b>Certain, Could, Cut</b>, and for SEC registrants keeps a middle shelf, temporary equity, for “could”.</p>
      <div class="seatpair">
        <div class="seat"><h3>Seat 1: the issuer</h3><p class="small">Liability or equity? IFRS uses IAS 32; US GAAP uses ASC 480, the SEC’s temporary-equity rule and ASC 815. The answer decides whether dividends hit profit or retained earnings.</p></div>
        <div class="seat"><h3>Seat 2: the holder</h3><p class="small">How is the asset measured? IFRS 9 starts from the issuer’s label; US GAAP from what the investor can demand. The holder’s answer is often a mirror image of the issuer’s.</p></div>
      </div>
      <div class="explain"><b>Memory hook.</b> “Issuer decides: equity. Anyone else: IFRS liability. US GAAP: certain, liability; could, mezzanine.”</div>
    </div>
    <div class="card">
      <p class="eyebrow">How to use this dashboard</p>
      <ul class="terms small">
        <li><b>Instrument pages</b>: 18 designs, each with a 60-second view for five seats, the step-by-step reasoning, worked entries, traps, similar instruments, recall cards and the chapters to read or play.</li>
        <li><b>Term-sheet lab</b>: tick features and watch every seat’s answer change, with the reason.</li>
        <li><b>Numbers lab</b>: the convertible split, the AG37 split, accretion and EPS, with sliders.</li>
        <li><b>Flowcharts</b>: 41 yes-or-no walks through the standards, the issuer’s tests, the investor’s labels, consolidation and the agencies’ criteria.</li>
        <li><b>Master tables and memory aids</b>: five colour-coded master tables, six memory-aid lessons with checklists and tap-to-reveal mix-ups, and a drill.</li>
        <li><b>Issuer: preference shares</b>: 25 lessons on how the issuer classifies a preference share, feature by feature, with fourteen calculators.</li>
        <li><b>Issuer: convertible bonds</b>: 25 lessons from the split to buy-backs, with twelve worked IFRS bonds, the US GAAP casebook and fifteen calculators.</li>
        <li><b>Issuer: convertible prefs, warrants, private companies</b>: 36 lessons on mandatory convertibles, warrants, SAFEs, venture rounds and tranches, with nineteen calculators.</li>
        <li><b>Investor accounting</b>: 24 lessons on how the holder books preference shares, convertibles, warrants and AT1 under IFRS 9 and US GAAP, with seven calculators.</li>
        <li><b>Consolidation</b>: 69 lessons from building group accounts to designing deals, with seven calculators.</li>
        <li><b>Rating agencies</b>: 25 lessons, 16 of them worked examples, on S&amp;P, Moody’s and Fitch, with a hybrid scorer, a leverage calculator and a notching ladder.</li>
        <li><b>Real deals</b>: 12 case pages and 17 worked examples with structure diagrams, timelines, entries and the agency view.</li>
        <li><b>Memory gym</b>: cards, label drills, number recall and “which framework?”.</li>
        <li>Every audio chapter plays inline from its start.</li>
      </ul>
      <div class="btns" style="margin-top:.6rem"><button class="btn" data-go="inst/perpetual">Begin with the base case</button><button class="btn ghost" data-go="lab">Open the term-sheet lab</button></div>
    </div>
  </div>

  <h2 class="h">The map: 18 instruments between equity and liability</h2>
  <div class="explain">Each row is one instrument. The <b>circle</b> is where IFRS puts it for the issuer; the <b>square</b> is where US GAAP puts it for an SEC registrant. Columns run from pure equity on the left to a pure liability on the right. A dashed line means the frameworks disagree, and its length shows how far apart they are. Click any row to open its page.</div>
  <div class="legendrow"><span><svg width="14" height="14"><circle cx="7" cy="7" r="6" fill="var(--muted)"/></svg> IFRS issuer</span><span><svg width="14" height="14"><rect x="1" y="1" width="12" height="12" rx="2" fill="var(--muted)" stroke="var(--text)"/></svg> US GAAP issuer (SEC)</span><span>Rows where the two coincide show both shapes side by side.</span></div>
  <div class="card" style="padding:.5rem;overflow-x:auto"><div style="min-width:560px">${spectrumSVG()}</div></div>
  <div class="explain"><b>What the map teaches.</b> Three patterns stand out. First, anything with a holder put or an outside trigger is an IFRS liability but only temporary equity under US GAAP, because US GAAP keeps the liability label for cash that is <b>certain</b>. Second, mandatory dividends move IFRS to the right but do not move US GAAP at all, because IFRS tests every payment while US GAAP tests the redemption. Third, the convertible bond flips the pattern: IFRS splits it, US GAAP keeps one liability.</div>

  <h2 class="h">Seven questions every instrument must answer</h2>
  <div class="axes">${D.axes.map((a, i) => `<div class="axis"><h3><i>${i + 1}</i>${esc(a[0])}</h3><p class="small muted">${esc(a[1])}</p><p style="margin-top:.35rem">${pageChips(a[2])}</p></div>`).join('')}</div>

  <h2 class="h">The two checklists</h2>
  <div class="grid2">
    <div class="card"><h3>IFRS: AVOID</h3><p class="small muted">Run it on every payment the share can require.</p><ol class="steps">
      <li><b>Avoidable?</b> Cash the issuer cannot refuse is a liability: fixed redemption, holder puts, mandatory dividends.</li>
      <li><b>Variable shares?</b> Shares worth a fixed amount are a liability; a fixed number for a fixed amount is equity.</li>
      <li><b>Outside triggers?</b> Events neither side controls count as unavoidable, unless liquidation-only or not genuine.</li>
      <li><b>Ignore pressure.</b> History, intentions and step-ups create nothing; nor do the issuer’s own options.</li>
      <li><b>Divide.</b> Liability first, at present value; equity is the remainder.</li></ol></div>
    <div class="card"><h3>US GAAP: Certain, Could, Cut</h3><p class="small muted">Three questions, always in this order.</p><ol class="steps">
      <li><b>Certain.</b> ASC 480. Must redeem, or must settle in shares worth a fixed amount: liability.</li>
      <li><b>Could.</b> SEC temporary equity. The holder or an outside event could force cash; probability is ignored.</li>
      <li><b>Cut.</b> ASC 815. Cut out an embedded feature only if both locks open: not clearly and closely related to the host, and a derivative on its own.</li></ol>
      <p class="small muted" style="margin-top:.4rem">Private companies: step 1 reaches only fixed dates and fixed or index-linked amounts, and step 2 is optional.</p></div>
  </div>

  <h2 class="h">Redemption grid: one row per way the 100 can come back</h2>
  <div class="explain">Read across a row to see the three issuer answers. Colours match the map. The pattern is the whole of Part B: the further the decision moves from the issuer, the further right the answer moves.</div>
  <div class="tablewrap"><table class="t"><thead><tr><th>How can the 100 come back?</th><th>IFRS</th><th>US GAAP, SEC</th><th>US GAAP, private</th></tr></thead><tbody>
    <tr class="click" data-go="inst/perpetual"><td>Perpetual, issuer call, or only on liquidation</td><td>${tag('EQ')}</td><td>${tag('EQ')}</td><td>${tag('EQ')}</td></tr>
    <tr class="click" data-go="inst/contingent"><td>On an outside event (change of control, deemed liquidation)</td><td>${tag('LI')} unless not genuine</td><td>${tag('TE')}</td><td>${tag('EQ')} temporary optional</td></tr>
    <tr class="click" data-go="inst/holder-put"><td>At the holder’s option</td><td>${tag('SP')} 79.4 and 20.6 if dividends discretionary</td><td>${tag('TE')}</td><td>${tag('EQ')} temporary optional</td></tr>
    <tr class="click" data-go="inst/mandatory-redeemable"><td>On a fixed date</td><td>${tag('SP')} 68.1 and 31.9 (AG37) if dividends discretionary</td><td>${tag('LI')} ASC 480</td><td>${tag('LI')}</td></tr>
    <tr class="click" data-go="inst/perp-mandatory"><td>Never, but dividends are mandatory</td><td>${tag('LI')} 8 at 8% = 100</td><td>${tag('EQ')}</td><td>${tag('EQ')}</td></tr>
  </tbody></table></div>

  <h2 class="h">Twelve memory hooks</h2>
  <div class="hooks">${D.hooks.map(h => `<div class="hook"><q>${esc(h[0])}</q><span>${esc(h[1])}</span></div>`).join('')}</div>

  <h2 class="h">Reading paths</h2>
  <div class="grid2">${D.paths.map(p => `<div class="card"><h3>${esc(p[0])}</h3><p class="small muted">${esc(p[1])}</p><div class="jump" style="margin-top:.4rem">${p[2].map(id => { const i = D.instruments.find(x => x.id === id); return `<button data-go="inst/${id}">${esc(i.short)}</button>`; }).join('')}</div></div>`).join('')}</div>`;
} };

/* instrument pages */
let cur = null;
function navHTML() {
  let h = '<select id="isel" aria-label="Choose an instrument">';
  D.groups.forEach(g => { h += '<optgroup label="' + esc(g.name) + '">' + D.instruments.filter(i => i.group === g.id).map(i => '<option value="' + i.id + '">' + esc(i.name) + '</option>').join('') + '</optgroup>'; });
  h += '</select>';
  D.groups.forEach(g => { h += '<h4>' + esc(g.name) + '</h4>' + D.instruments.filter(i => i.group === g.id).map(i => '<button data-inst="' + i.id + '">' + esc(i.name) + '</button>').join(''); });
  return h;
}
const SEATN = { ifrs: 'IFRS issuer', us: 'US GAAP issuer, SEC', usp: 'US GAAP issuer, private', hifrs: 'IFRS 9 holder', hus: 'US GAAP holder' };

function payoffSVG() {
  return `<div class="card"><h3>The convertible in one picture</h3>
  <div class="explain">At maturity the holder takes the better of two things: the 100 back as a lender, or 4 shares as an owner. The red line is parity, 4 × the share price. The dark line is what the holder gets. Below 25 the bond floor protects; above 25 the holder converts and rides the share. The gap between the two lines at 20 is why the option is worth something at issue: 7.6 in this example. Move the slider.</div>
  <label class="small muted" style="display:flex;gap:.6rem;align-items:center">Share price <input id="pS" type="range" min="0" max="50" step="0.5" value="30" style="flex:1;accent-color:var(--primary)"> <b id="pSv">30</b></label>
  <svg class="payoff" id="poff" viewBox="0 0 560 260" role="img" aria-label="Convertible payoff at maturity against the share price"></svg>
  <p id="pTxt" class="small"></p></div>`;
}
function drawPayoff() {
  const svg = $('#poff'); if (!svg) return; const S = +$('#pS').value; $('#pSv').textContent = S;
  const W = 560, H = 260, l = 40, b = 30, t = 10, r = 10, xs = s => l + s / 50 * (W - l - r), ys = v => H - b - v / 200 * (H - b - t);
  let s = '';
  for (let v = 0; v <= 200; v += 50) s += `<line x1="${l}" x2="${W - r}" y1="${ys(v)}" y2="${ys(v)}" stroke="var(--rule)"/><text x="${l - 6}" y="${ys(v) + 4}" text-anchor="end">${v}</text>`;
  for (let x = 0; x <= 50; x += 10) s += `<text x="${xs(x)}" y="${H - 10}" text-anchor="middle">${x}</text>`;
  s += `<line x1="${xs(0)}" y1="${ys(0)}" x2="${xs(50)}" y2="${ys(200)}" stroke="var(--c-li)" stroke-width="1.5" stroke-dasharray="5 4"/>`;
  s += `<polyline fill="none" stroke="var(--text)" stroke-width="2.6" points="${xs(0)},${ys(100)} ${xs(25)},${ys(100)} ${xs(50)},${ys(200)}"/>`;
  s += `<line x1="${xs(25)}" x2="${xs(25)}" y1="${ys(0)}" y2="${ys(200)}" stroke="var(--muted)" stroke-dasharray="2 3"/><text x="${xs(25) + 4}" y="${ys(190)}">conversion price 25</text>`;
  s += `<text x="${xs(2)}" y="${ys(108)}">bond floor: 100 at maturity</text><text x="${xs(37)}" y="${ys(118)}" fill="var(--c-li)">parity = 4 × share</text>`;
  const val = Math.max(100, 4 * S);
  s += `<circle cx="${xs(S)}" cy="${ys(val)}" r="6" fill="var(--primary)"/>`;
  svg.innerHTML = s;
  $('#pTxt').innerHTML = S > 25 ? `At ${S} the holder converts: 4 shares worth <b>${(4 * S).toFixed(0)}</b>, a gain of ${(4 * S - 100).toFixed(0)} over the 100. Physically settled, both frameworks move the carrying amount to equity with no gain or loss; settled net in cash, IFRS books a loss on the derivative option.` : `At ${S} conversion would give ${(4 * S).toFixed(0)}, less than 100, so the holder takes the 100 back. The option expires; under IFRS the 7.6 stays in equity and is never revisited.`;
}

function ddMount(el, key, title) {
  if (!el || !window.AOL_ADDON || !window.AOL_ADDON_CFG) return;
  try {
    const C = window.AOL_ADDON_CFG, M = C.mod || {}, id = String(M[key] || ''), by = {};
    if (!id) return;
    ((C.rd || {}).ch || []).forEach(x => { by[x.k] = { code: x.lab || '', t: x.t }; });
    const old = document.getElementById('aoladd'); if (old) old.remove();
    const host = document.createElement('div'); host.className = 'aoladd'; host.id = 'aoladd'; el.appendChild(host);
    window.AOL_ADDON.mount(host, { id: id, title: title, pk: (C.pk || {})[key], byId: by, onGo: m => { const k = Object.keys(M).find(x => M[x] === m); if (!k) return; const i = k.indexOf(':'); go(k.slice(0, i), k.slice(i + 1)); } });
  } catch (err) { console.error(err); }
}
APP.ddMount = ddMount;
function openInst(id) {
  const it = D.instruments.find(x => x.id === id) || D.instruments[0]; cur = it;
  $$('#inav button').forEach(b => b.setAttribute('aria-current', b.dataset.inst === it.id ? 'true' : 'false'));
  const sel = $('#isel'); if (sel) sel.value = it.id;
  const g = D.groups.find(x => x.id === it.group);
  const tiles = Object.keys(SEATN).map(k => { const o = it.out[k], c = D.codes[o[0]]; return `<div class="tile ${c.c}"><span class="who">${SEATN[k]}</span><span class="what">${esc(c.n)}</span><p>${esc(o[1])}</p></div>`; }).join('');
  const nt = it.numbers;
  const table = `<div class="tablewrap"><table class="t"><thead><tr>${nt.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${nt.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const calcBtn = it.calc ? `<p style="margin-top:.5rem"><button class="mini" data-go="nums/${it.calc}">Try it with your own numbers in the Numbers lab</button></p>` : '';
  const sim = it.similar.map(s => { const o = D.instruments.find(x => x.id === s[0]); return `<div class="card" style="cursor:pointer" data-go="inst/${s[0]}"><h3>${esc(o.short)}</h3><p class="small muted">${esc(s[1])}</p><p class="small" style="margin-top:.3rem">IFRS ${tag(o.out.ifrs[0])} · US GAAP ${tag(o.out.us[0])}</p></div>`; }).join('');
  const rows = D.master.filter(r => r[6] === it.id);
  const mrows = rows.length ? `<div class="tablewrap" style="margin-top:.5rem"><table class="t"><thead><tr><th>Ref</th><th>Variant</th><th>IFRS</th><th>US SEC</th><th>US private</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r[0]}</td><td>${esc(r[1])}</td><td>${tag(r[2])}</td><td>${tag(r[3])}</td><td>${tag(r[4])}</td></tr>`).join('')}</tbody></table></div>` : '';
  $('#ibody').innerHTML = `
    <div class="ihead"><span class="grp">${esc(g.name)}</span><h2>${esc(it.name)}</h2></div>
    <p class="headline">${esc(it.headline)}</p>
    <div class="jump">${['60 seconds', 'Term sheet', 'Reasoning', 'Numbers', 'Traps', 'Similar', 'Recall', 'Read and listen'].map((t, i) => `<button data-jump="s${i}">${t}</button>`).join('')}</div>
    <section class="sec" id="s0"><h3>The 60-second view: five seats</h3>
      <div class="explain">Each tile is one seat at the table. The colour band on top is the answer (green equity, amber temporary equity, purple split, blue host plus derivative, red liability, grey a holder measurement basis); the text says why.</div>
      <div class="tiles">${tiles}</div>
      ${mrows}
      <p class="hookline" style="margin-top:.6rem">${esc(it.hook)}</p></section>
    <section class="sec" id="s1"><h3>Term sheet and mechanics</h3><div class="grid2"><div class="card"><h3>Terms</h3><ul class="terms">${it.terms.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div><div class="card"><h3>What is really going on</h3><p>${esc(it.mechanics)}</p></div></div></section>
    <section class="sec" id="s2"><h3>The reasoning, step by step</h3>
      <div class="explain">Press “Next step” to walk through each framework one question at a time, as the standard would ask it.</div>
      <div class="grid2"><div class="card"><h3>IFRS (IAS 32)</h3><ol class="steps" data-walk>${it.ifrsSteps.map(s => `<li>${esc(s)}</li>`).join('')}</ol><div class="steprow"><button class="mini" data-step="next">Next step</button><button class="mini" data-step="all">Show all</button></div></div>
      <div class="card"><h3>US GAAP</h3><ol class="steps" data-walk>${it.usSteps.map(s => `<li>${esc(s)}</li>`).join('')}</ol><div class="steprow"><button class="mini" data-step="next">Next step</button><button class="mini" data-step="all">Show all</button></div></div></div></section>
    <section class="sec" id="s3"><h3>The numbers: ${esc(nt.title)}</h3>
      <div class="explain">Worked entries. Read each row as one event; the columns show how each framework records it. ${it.holderNumbers ? esc(it.holderNumbers) : ''}</div>
      ${table}${calcBtn}${it.payoff ? '<div style="margin-top:.75rem">' + payoffSVG() + '</div>' : ''}</section>
    <section class="sec" id="s4"><h3>Traps and salient points</h3><div class="card"><ul class="traps">${it.traps.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div></section>
    <section class="sec" id="s5"><h3>Similar instruments: change one term, see what moves</h3><div class="grid3">${sim}</div></section>
    <section class="sec" id="s6"><h3>Recall cards</h3><p class="small muted" style="margin-bottom:.4rem">Click a card to turn it over. All cards also feed the Memory gym.</p><div class="grid3">${it.cards.map(c => `<div class="flip" tabindex="0" role="button" aria-label="Recall card: ${esc(c[0])}"><div class="flipin"><div class="face"><small>Question</small>${esc(c[0])}</div><div class="face back"><small>Answer</small>${esc(c[1])}</div></div></div>`).join('')}</div></section>
    <section class="sec" id="s7"><h3>Listen</h3><p class="small muted" style="margin-bottom:.4rem">Each audio chapter plays here from its start.</p><div class="reads">${it.reads.map(r => readCard(r[0], r[1])).join('')}</div></section>`;
  if (it.payoff) { $('#pS').addEventListener('input', drawPayoff); drawPayoff(); }
  ddMount($('#ibody'), 'inst:' + it.id, it.name);
}
views.inst = {
  render() {
    $('#v-inst').innerHTML = '<div class="ilayout"><nav class="inav" id="inav" aria-label="Instruments">' + navHTML() + '</nav><div id="ibody"></div></div>';
    $('#inav').addEventListener('click', e => { const b = e.target.closest('[data-inst]'); if (b) { APP.show('inst', b.dataset.inst); $('#ibody').scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
    $('#isel').addEventListener('change', e => APP.show('inst', e.target.value));
    $('#v-inst').addEventListener('click', e => {
      const j = e.target.closest('[data-jump]'); if (j) { const s = document.getElementById(j.dataset.jump); if (s) s.scrollIntoView({ behavior: 'smooth' }); return; }
      const st = e.target.closest('[data-step]'); if (st) { const ol = st.closest('.card').querySelector('[data-walk]'); const lis = $$('li', ol); if (st.dataset.step === 'all') lis.forEach(l => l.classList.add('lit')); else { const n = lis.find(l => !l.classList.contains('lit')); if (n) n.classList.add('lit'); else lis.forEach(l => l.classList.remove('lit')); } return; }
      const f = e.target.closest('.flip'); if (f) f.classList.toggle('on');
    });
    $('#v-inst').addEventListener('keydown', e => { const f = e.target.closest('.flip'); if (f && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); f.classList.toggle('on'); } });
  },
  open(id) { openInst(id || (cur && cur.id) || 'perpetual'); }
};
})();
/* Term-sheet lab and Numbers lab */
(function () {
'use strict';
const { $, $$, esc, views, tag } = APP;
const f1 = x => (Math.round(x * 10) / 10).toFixed(1);
const f2 = x => (Math.round(x * 100) / 100).toFixed(2);

/* ---------- term-sheet engine ---------- */
const DEF = { kind: 'share', red: 'none', div: 'disc', conv: 'none', settle: 'gross', reset: false, fx: false, listed: true };
const PRESETS = [
  ['Perpetual, discretionary (P1)', {}],
  ['Holder put (P7)', { red: 'put' }],
  ['Fixed date (P8, AG37)', { red: 'date' }],
  ['Mandatory dividends (P2)', { div: 'mand' }],
  ['Convertible pref, fixed ratio (CP1)', { conv: 'fixedopt' }],
  ['Boeing-style collar (CP4)', { conv: 'collar' }],
  ['Down-round convertible (CP6)', { conv: 'fixedopt', reset: true }],
  ['Venture Series A, unlisted (PC1)', { red: 'event', conv: 'fixedopt', reset: true, listed: false }],
  ['Classic convertible bond (C1)', { kind: 'bond', conv: 'fixedopt' }],
  ['Instrument B: issuer may pay cash (C4)', { kind: 'bond', conv: 'fixedopt', settle: 'issuer' }],
  ['FCCB (C6)', { kind: 'bond', conv: 'fixedopt', fx: true }],
  ['Shares worth a fixed amount (CP5)', { conv: 'valuemand' }]
];
function engine(s) {
  const bond = s.kind === 'bond';
  const mandConv = ['fixedmand', 'collar', 'valuemand'].indexOf(s.conv) >= 0;
  const red = bond ? 'date' : (mandConv ? 'none' : s.red);
  const div = bond ? 'mand' : s.div;
  const fixed = s.conv === 'fixedopt' || s.conv === 'fixedmand';
  const value = s.conv === 'valueopt' || s.conv === 'valuemand';
  const notes = [];
  if (!bond && mandConv && s.red !== 'none') notes.push('The share must convert, so the redemption term is ignored here.');
  /* IFRS issuer */
  const I = [], liab = [], eqp = []; let deriv = [];
  if (bond) { liab.push('principal and coupons'); I.push('Coupons and principal are cash the issuer cannot refuse: liability.'); }
  else {
    if (red === 'date') { liab.push('the redemption on a fixed date'); I.push('Avoidable? Redemption on a fixed date is certain: liability at its present value.'); }
    if (red === 'put') { liab.push('the redemption the holder can demand'); I.push('Avoidable? The holder can demand the cash: liability at the present value of the earliest put.'); }
    if (red === 'event') { liab.push('the redemption on an outside event'); I.push('Outside trigger? A genuine event neither side controls counts as unavoidable: liability (IAS 32.25).'); }
    if (red === 'call') I.push('Issuer call: the issuer’s own choice, so it creates nothing, step-up or not.');
    if (red === 'none' && !mandConv) I.push('No maturity and no holder right to redemption.');
    if (div === 'mand') { liab.push('the mandatory dividends'); I.push('Each mandatory dividend is unavoidable: its present value is a liability.'); }
    else { eqp.push('the discretionary dividends'); I.push('Dividends at the board’s discretion: avoidable, so they belong to equity.'); }
  }
  if (value) { liab.push('the conversion into shares worth a fixed amount'); I.push('Variable shares? Shares worth a fixed amount are cash in disguise: liability.'); }
  if (s.conv === 'collar') { liab.push('the collar, where the value is fixed inside the band'); I.push('A collar fixes the value inside the band: a liability, with the cap and floor as embedded derivatives (IFRIC, 2014).'); }
  if (fixed) {
    if (s.settle !== 'gross') deriv.push(s.settle === 'issuer' ? 'the issuer’s choice of cash or net shares (IAS 32.26)' : 'the holder’s right to cash');
    if (s.reset) deriv.push('the down-round reset');
    if (s.fx) deriv.push('the foreign-currency strike');
    if (deriv.length) I.push('Fixed for fixed fails because of ' + deriv.join(' and ') + ': the conversion right is a derivative at FVTPL.');
    else { eqp.push('the conversion right'); I.push('Fixed number of shares for a fixed amount, delivered gross: the conversion right is equity.'); }
  }
  let ifrs;
  if (deriv.length) ifrs = 'DV'; else if (!liab.length) ifrs = 'EQ'; else if (eqp.length) ifrs = 'SP'; else ifrs = 'LI';
  I.push(ifrs === 'SP' ? 'Divide: value ' + liab.join(' and ') + ' first; equity takes the residual for ' + eqp.join(' and ') + '.' : ifrs === 'EQ' ? 'Nothing the issuer cannot avoid: equity.' : ifrs === 'LI' ? 'Nothing left for equity: liability.' : (liab.length ? 'Host liability plus a derivative.' : 'A derivative liability for the conversion right; the rest stays in equity.'));
  /* US GAAP: SEC registrant and private company */
  function us(priv) {
    const U = []; let code = 'EQ';
    if (bond) {
      if (s.conv === 'none') { U.push('A plain bond: liability at amortised cost.'); return ['LI', U]; }
      if (value) { U.push('Settled in shares worth a fixed amount: stock-settled debt, one liability.'); return ['LI', U]; }
      U.push('Five questions: share-settled debt? fair value option? a derivative to cut out? a substantial premium? Otherwise conventional.');
      if (fixed && s.settle === 'holder') { U.push('Cash at the holder’s choice is net settlement by contract, and cash is not indexed to own equity: cut out the option.'); return ['DV', U]; }
      if (fixed && s.fx) { if (s.listed) { U.push('A foreign-currency strike is not indexed to own shares (ASC 815-40-15-7I), and listed shares are net settleable: host plus derivative.'); return ['DV', U]; } U.push('Foreign-currency strike, but unlisted shares cannot be net settled: no derivative.'); }
      if (s.reset) U.push('A down-round reset is ignored in the indexation test (ASU 2017-11).');
      if (s.settle === 'issuer') U.push('The issuer can always deliver shares: nothing others can force, one liability (check the ASC 815-40 equity conditions).');
      U.push('Since ASU 2020-06: one liability of 100 at amortised cost; interest is the coupon.');
      return ['LI', U];
    }
    /* share */
    if (s.conv === 'valuemand') { U.push('Certain: must settle in shares worth a fixed amount (ASC 480-10-25-14): liability.'); return ['LI', U]; }
    if (red === 'date' && !fixed) { U.push('Certain: mandatorily redeemable on a fixed date: ASC 480 liability.'); return ['LI', U]; }
    if (red === 'date' && fixed) U.push('A substantive conversion right makes redemption conditional, so ASC 480 does not apply.');
    else U.push('Certain? Nothing must be redeemed: not an ASC 480 liability.');
    const could = red === 'put' || red === 'event' || (red === 'date' && fixed) || (fixed && s.settle === 'holder');
    if (could) {
      if (priv) { U.push('Could: cash could be forced, but a private company need not use temporary equity: equity, with the option to present it as temporary.'); if (red === 'event') U.push('Private companies apply ASC 480 only to fixed dates and amounts.'); code = 'EQ'; }
      else { U.push('Could: ' + (red === 'put' ? 'the holder' : red === 'event' ? 'an outside event' : 'the holder') + ' could force cash. SEC rule: temporary equity, whatever the probability; accrete once probable.'); code = 'TE'; }
    } else { U.push('Could? No one but the issuer can force cash: permanent equity.' + (red === 'call' ? ' (Unless the preferred holders control the board’s decision to call.)' : '')); }
    if (s.conv === 'collar') U.push('Collar: a liability only if the fixed-value band is the predominant outcome at issue; Boeing’s was not.');
    if (s.conv === 'valueopt') U.push('Fixed-value conversion at the holder’s option: outside ASC 480, tested as a redemption feature.');
    if (s.reset) U.push('Down-round reset: ignored in indexation; a deemed dividend when triggered.');
    if (fixed && s.settle === 'issuer') U.push('Issuer may choose cash: equity if nothing can force cash.');
    const debtHost = red === 'date' || red === 'put';
    if (fixed && s.fx && s.listed && debtHost) { U.push('Cut: in a debt-like host a foreign-currency conversion option is not clearly and closely related, and listed shares are net settleable: bifurcate.'); code = 'DV'; }
    else if (fixed) U.push('Cut? The conversion right stays in the share: clearly and closely related to an equity-like host, or within the own-equity scope exception' + (s.listed ? '' : '; unlisted shares also fail net settlement') + '.');
    return [code, U];
  }
  const [usc, U] = us(false), [upc, UP] = us(true);
  /* holders */
  let hi, HI;
  if (ifrs === 'EQ') { hi = 'FVTPL'; HI = 'An equity instrument of the issuer: FVTPL, or FVOCI by irrevocable election at purchase (gains never recycled).'; }
  else if (s.conv !== 'none') { hi = 'FVTPL'; HI = 'A conversion or share-linked return fails SPPI: the whole instrument at FVTPL. Nothing is split out of an asset.'; }
  else if (!bond && div === 'disc') { hi = 'FVTPL'; HI = 'Discretionary dividends usually fail SPPI: FVTPL.'; }
  else if (bond || red === 'date' || red === 'put') { hi = 'AC'; HI = 'Fixed cash flows can pass SPPI: amortised cost if held to collect, FVOCI if held to collect and sell.'; }
  else { hi = 'FVTPL'; HI = 'Not equity of the issuer and no clear SPPI profile: usually FVTPL.'; }
  let hu, HU;
  if (bond || red === 'date' || red === 'put') { hu = 'AFS'; HU = 'Debt security (it must be redeemed, or the investor can demand it): ' + (s.conv !== 'none' ? 'AFS or trading, never HTM; the conversion option is separated if net settleable' + (s.listed ? ' (listed shares: yes).' : ' (unlisted shares: usually no).') : 'HTM, AFS or trading.'); }
  else if (red === 'event') { hu = s.listed ? 'FVNI' : 'MA'; HU = 'An equity security until the event happens, then a debt security. ' + (s.listed ? 'FV-NI.' : 'Unlisted: measurement alternative.'); }
  else { hu = s.listed ? 'FVNI' : 'MA'; HU = 'Equity security (ASC 321): ' + (s.listed ? 'fair value through net income.' : 'no readily determinable fair value, so the measurement alternative.'); }
  const flow = c => c === 'EQ' || c === 'TE' ? 'Payments to retained earnings' : c === 'SP' ? 'Interest on the liability part in P&L; the rest to equity' : 'Interest and fair value changes in P&L';
  return { notes, seats: [['IFRS issuer', ifrs, I, flow(ifrs)], ['US GAAP issuer, SEC', usc, U, flow(usc)], ['US GAAP issuer, private', upc, UP, flow(upc)], ['IFRS 9 holder', hi, [HI], ''], ['US GAAP holder', hu, [HU], '']] };
}
let S = Object.assign({}, DEF);
function radio(name, label, opts) { return '<fieldset class="card" style="padding:.6rem .7rem"><legend class="small" style="font-weight:700;padding:0 .3rem">' + esc(label) + '</legend><div class="toggles">' + opts.map(o => '<label class="tog"><input type="radio" name="' + name + '" value="' + o[0] + '"' + (S[name] === o[0] ? ' checked' : '') + '><span>' + esc(o[1]) + '</span></label>').join('') + '</div></fieldset>'; }
function check(name, label) { return '<label class="tog"><input type="checkbox" name="' + name + '"' + (S[name] ? ' checked' : '') + '><span>' + esc(label) + '</span></label>'; }
function labForm() {
  const bond = S.kind === 'bond';
  return radio('kind', 'Instrument', [['share', 'Preference share'], ['bond', 'Bond (fixed maturity, fixed coupons)']]) +
    (bond ? '' : radio('red', 'How can the 100 come back?', [['none', 'Never (perpetual)'], ['call', 'Issuer call, with or without a step-up'], ['event', 'On an outside event (change of control, deemed liquidation)'], ['put', 'At the holder’s option'], ['date', 'On a fixed date']])) +
    (bond ? '' : radio('div', 'Dividends', [['disc', 'At the board’s discretion'], ['mand', 'Mandatory']])) +
    radio('conv', 'Conversion', [['none', 'None'], ['fixedopt', 'Holder may convert into a fixed number of shares'], ['fixedmand', 'Must convert into a fixed number'], ['collar', 'Must convert, number floats inside a collar'], ['valueopt', 'Holder may convert into shares worth a fixed amount'], ['valuemand', 'Must convert into shares worth a fixed amount']]) +
    (S.conv === 'fixedopt' || S.conv === 'fixedmand' ? radio('settle', 'How is conversion settled?', [['gross', 'Shares delivered gross'], ['issuer', 'Issuer may pay cash or net shares instead'], ['holder', 'Holder may demand cash']]) : '') +
    '<fieldset class="card" style="padding:.6rem .7rem"><legend class="small" style="font-weight:700;padding:0 .3rem">Other features</legend><div class="toggles">' + check('reset', 'Down-round reset of the conversion price') + check('fx', 'Strike in a foreign currency') + check('listed', 'Shares listed (readily convertible to cash)') + '</div></fieldset>';
}
function labOut() {
  const r = engine(S);
  $('#labout').innerHTML = (r.notes.length ? '<div class="explain">' + r.notes.map(esc).join(' ') + '</div>' : '') + r.seats.map(x => {
    const c = D.codes[x[1]];
    return '<div class="card leaf ' + c.c + '" style="border-left-width:5px"><div style="display:flex;justify-content:space-between;gap:.5rem;flex-wrap:wrap;align-items:center"><h3 style="margin:0">' + esc(x[0]) + '</h3>' + tag(x[1]) + '</div>' + (x[3] ? '<p class="small muted" style="margin:.2rem 0">' + esc(x[3]) + '</p>' : '') + '<ol class="steps">' + x[2].map(t => '<li class="lit">' + esc(t) + '</li>').join('') + '</ol></div>';
  }).join('');
}
views.lab = { render() {
  const v = $('#v-lab');
  v.innerHTML = '<h2 class="h" style="margin-top:0">Term-sheet lab: change a term, watch every seat move</h2><div class="explain">Pick the terms on the left. The right side gives the answer for each seat and the chain of reasoning that produces it, in the order the standards ask. Start from a preset, then change one thing at a time: that is the fastest way to see which terms matter and which do not. The engine applies the standard rules for the common cases; edge cases on the instrument pages take precedence.</div><div class="subtabs" id="presets">' + PRESETS.map((p, i) => '<button class="mini" data-p="' + i + '">' + esc(p[0]) + '</button>').join('') + '</div><div class="labgrid"><form id="labf" class="ctrl" onsubmit="return false"></form><div id="labout" class="trail"></div></div>';
  const form = $('#labf');
  const redraw = () => { form.innerHTML = labForm(); labOut(); };
  form.addEventListener('change', e => { const t = e.target; S[t.name] = t.type === 'checkbox' ? t.checked : t.value; $$('#presets .mini').forEach(b => b.setAttribute('aria-pressed', 'false')); redraw(); });
  $('#presets').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; S = Object.assign({}, DEF, PRESETS[+b.dataset.p][1]); $$('#presets .mini').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); redraw(); });
  redraw();
} };
APP.engine = engine;

/* ---------- Numbers lab ---------- */
function slider(id, label, min, max, step, val, unit) { return '<label>' + esc(label) + ' <b id="' + id + 'v">' + val + (unit || '') + '</b><input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"></label>'; }
function lineChart(series, opts) {
  const W = 560, H = 240, l = 44, r = 12, t = 14, b = 28;
  const all = series.flatMap(s => s.pts.map(p => p[1])); let lo = Math.min.apply(null, all.concat(opts.lo != null ? [opts.lo] : [])), hi = Math.max.apply(null, all);
  if (hi - lo < 1) hi = lo + 1; const pad = (hi - lo) * .1; lo -= pad; hi += pad;
  const xm = Math.max.apply(null, series.flatMap(s => s.pts.map(p => p[0]))) || 1;
  const X = x => l + x / xm * (W - l - r), Y = y => H - b - (y - lo) / (hi - lo) * (H - b - t);
  let s = '';
  for (let k = 0; k <= 4; k++) { const v = lo + (hi - lo) * k / 4; s += '<line x1="' + l + '" x2="' + (W - r) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="var(--rule)"/><text x="' + (l - 5) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + f1(v) + '</text>'; }
  for (let x = 0; x <= xm; x++) s += '<text x="' + X(x) + '" y="' + (H - 9) + '" text-anchor="middle">' + (opts.xl ? opts.xl(x) : x) + '</text>';
  series.forEach(se => { s += '<polyline fill="none" stroke="' + se.c + '" stroke-width="2.4"' + (se.dash ? ' stroke-dasharray="6 4"' : '') + ' points="' + se.pts.map(p => X(p[0]) + ',' + Y(p[1])).join(' ') + '"/>'; se.pts.forEach(p => { s += '<circle cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="3.2" fill="' + se.c + '"/>'; }); });
  return '<svg class="payoff" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(opts.aria || 'chart') + '">' + s + '</svg><div class="legendrow">' + series.map(se => '<span><i style="display:inline-block;width:14px;height:3px;background:' + se.c + ';vertical-align:middle;margin-right:.3rem"></i>' + esc(se.n) + '</span>').join('') + '</div>';
}
function bars(items) {
  const mx = Math.max.apply(null, items.map(i => Math.abs(i[1]))) || 1;
  return '<div style="display:grid;gap:.35rem">' + items.map(i => '<div style="display:grid;grid-template-columns:minmax(0,11rem) 1fr 3.5rem;gap:.5rem;align-items:center;font-size:.84rem"><span>' + esc(i[0]) + '</span><span style="background:var(--surface2);border-radius:.3rem;height:1.1rem;overflow:hidden"><i style="display:block;height:100%;width:' + (Math.abs(i[1]) / mx * 100) + '%;background:' + i[2] + '"></i></span><b class="num" style="text-align:right">' + f1(i[1]) + '</b></div>').join('') + '</div>';
}
const CALCS = {
  cb: { name: 'Convertible bond split', html() {
    return '<div class="labgrid"><div class="ctrl">' + slider('cc', 'Coupon (%)', 0, 10, 0.5, 6, '%') + slider('cr', 'Plain-bond rate (%)', 1, 15, 0.5, 9, '%') + slider('cn', 'Years to maturity', 1, 10, 1, 3) + slider('ck', 'Shares per 100 of bond', 1, 10, 0.5, 4) + slider('cs', 'Share price at maturity', 0, 60, 1, 30) +
      '<p class="small muted">Face value 100, issued at par. Base case: 6% coupon, 9% plain rate, 3 years, 4 shares, share price 30 at maturity.</p></div><div id="cbo"></div></div>';
  }, run() {
    const c = +$('#cc').value / 100, r = +$('#cr').value / 100, n = +$('#cn').value, k = +$('#ck').value, ST = +$('#cs').value;
    ['cc', 'cr', 'cn', 'ck', 'cs'].forEach(id => { $('#' + id + 'v').textContent = $('#' + id).value + (id === 'cc' || id === 'cr' ? '%' : ''); });
    let pv = 0; for (let t = 1; t <= n; t++) pv += c * 100 / Math.pow(1 + r, t); pv += 100 / Math.pow(1 + r, n);
    const eq = 100 - pv; let open = pv, tot = 0; const rows = [], ifrsPts = [[0, pv]], usPts = [[0, 100]];
    for (let t = 1; t <= n; t++) { const i = open * r, cl = open + i - c * 100; rows.push([t, open, i, c * 100, cl]); tot += i; open = cl; ifrsPts.push([t, cl]); usPts.push([t, 100]); }
    const usTot = c * 100 * n, par = k * ST, conv = par > 100, opt = Math.max(par - 100, 0), net = tot + opt - eq;
    const neg = eq < 0;
    $('#cbo').innerHTML = '<div class="card"><h3>Day one: how IFRS splits the 100</h3><div class="splitbar"><div style="width:' + Math.max(0, Math.min(100, pv)) + '%;background:var(--c-li)">Liability ' + f1(pv) + '</div><div style="width:' + Math.max(0, eq) + '%;background:var(--c-eq)">' + (eq > 4 ? 'Equity ' + f1(eq) : '') + '</div></div>' +
      '<div class="explain">' + (neg ? 'The coupon is above the plain-bond rate, so the cash flows alone are worth more than 100: there is no equity part to recognise, which is not a realistic convertible. Lower the coupon.' : 'The liability is the bond floor: the coupons and principal discounted at the rate a plain bond would pay, ' + f1(pv) + '. The equity part is what is left, ' + f1(eq) + ': the price the holder paid for the option by accepting a lower coupon. US GAAP records one liability of 100.') + '</div>' +
      '<div class="stat"><div><span>IFRS interest, ' + n + ' years</span><b>' + f1(tot) + '</b></div><div><span>US GAAP interest</span><b>' + f1(usTot) + '</b></div><div><span>Parity at maturity</span><b>' + f1(par) + '</b></div><div><span>Holder</span><b>' + (conv ? 'Converts' : 'Takes 100') + '</b></div></div></div>' +
      '<div class="card" style="margin-top:.6rem"><h3>Carrying amount of the liability</h3>' + lineChart([{ n: 'IFRS: unwinds from ' + f1(pv) + ' to 100 at ' + (r * 100).toFixed(1) + '%', c: 'var(--c-li)', pts: ifrsPts }, { n: 'US GAAP: 100 throughout', c: 'var(--c-dv)', pts: usPts, dash: 1 }], { aria: 'Liability carrying amount by year', xl: x => 'Yr ' + x }) +
      '<div class="explain">The IFRS line climbs because each year’s interest at the plain-bond rate exceeds the coupon paid; the excess is the option discount unwinding. That climb is the whole difference in profit between the frameworks.</div>' +
      '<div class="tablewrap"><table class="t"><thead><tr><th>Year</th><th class="n">Opening</th><th class="n">IFRS interest</th><th class="n">Coupon paid</th><th class="n">Closing</th><th class="n">US GAAP interest</th></tr></thead><tbody>' + rows.map(x => '<tr><td>' + x[0] + '</td><td class="n">' + f1(x[1]) + '</td><td class="n">' + f1(x[2]) + '</td><td class="n">' + f1(x[3]) + '</td><td class="n">' + f1(x[4]) + '</td><td class="n">' + f1(c * 100) + '</td></tr>').join('') + '</tbody></table></div></div>' +
      '<div class="card" style="margin-top:.6rem"><h3>Total profit or loss charge over the life</h3>' + bars([['IFRS, physical settlement', tot, 'var(--c-sp)'], ['US GAAP, physical', usTot, 'var(--c-dv)'], ['IFRS, settled net (option a derivative)', net, 'var(--c-li)'], ['US GAAP, settled net (Instrument C)', usTot, 'var(--c-dv)']]) +
      '<div class="explain">Physical settlement: no gain or loss on conversion in either framework; the carrying amount moves to equity. Settled net: IFRS carries the option as a derivative, so its fair value moves from ' + f1(eq) + ' to ' + f1(opt) + ', a ' + (opt - eq >= 0 ? 'loss' : 'gain') + ' of ' + f1(Math.abs(opt - eq)) + ' on top of the interest, total ' + f1(net) + '. US GAAP usually keeps one liability for Instrument C.</div></div>';
  } },
  ag37: { name: 'Compound preference split (AG37)', html() {
    return '<div class="labgrid"><div class="ctrl"><label>Redemption<select id="ar"><option value="date">On a fixed date</option><option value="put">Holder put from year N</option><option value="none">Never (perpetual)</option></select></label>' + slider('an', 'Year N', 1, 10, 1, 5) + slider('arate', 'Market rate for similar debt (%)', 1, 15, 0.5, 8, '%') + slider('ad', 'Annual dividend', 0, 12, 0.5, 0) + '<label>Dividends<select id="am"><option value="disc">Discretionary</option><option value="mand">Mandatory</option></select></label><p class="small muted">Issued for 100, redeemable at 100. Try: fixed date, 5 years, 8%: 68.1 and 31.9. Holder put from year 3: 79.4. Mandatory dividend of 5: 88.0 and 12.0. Perpetual, mandatory 8 at 8%: all liability.</p></div><div id="ago"></div></div>';
  }, run() {
    const red = $('#ar').value, n = +$('#an').value, r = +$('#arate').value / 100, d = +$('#ad').value, m = $('#am').value;
    $('#anv').textContent = n; $('#aratev').textContent = (r * 100).toFixed(1) + '%'; $('#adv').textContent = d;
    let pvR = 0, pvD = 0;
    if (red !== 'none') pvR = 100 / Math.pow(1 + r, n);
    if (m === 'mand' && d > 0) { if (red === 'none') pvD = d / r; else for (let t = 1; t <= n; t++) pvD += d / Math.pow(1 + r, t); }
    const L = Math.min(100, pvR + pvD), E = 100 - L;
    const code = L <= 0.001 ? 'EQ' : E <= 0.05 ? 'LI' : 'SP';
    let open = L, rows = []; if (red !== 'none' && L > 0) for (let t = 1; t <= n; t++) { const i = open * r, pay = m === 'mand' ? d : 0, cl = open + i - pay; rows.push([t, open, i, pay, cl]); open = cl; }
    $('#ago').innerHTML = '<div class="card"><h3>IFRS split of the 100 ' + tag(code) + '</h3><div class="splitbar"><div style="width:' + (pvR) + '%;background:var(--c-li)">' + (pvR > 10 ? 'Redemption ' + f1(pvR) : '') + '</div><div style="width:' + Math.min(pvD, 100 - pvR) + '%;background:color-mix(in srgb,var(--c-li) 60%,var(--surface))">' + (pvD > 10 ? 'Dividends ' + f1(pvD) : '') + '</div><div style="width:' + E + '%;background:var(--c-eq)">' + (E > 6 ? 'Equity ' + f1(E) : '') + '</div></div>' +
      '<div class="stat"><div><span>PV of redemption</span><b>' + f1(pvR) + '</b></div><div><span>PV of mandatory dividends</span><b>' + f1(pvD) + '</b></div><div><span>Liability</span><b>' + f1(L) + '</b></div><div><span>Equity</span><b>' + f1(E) + '</b></div></div>' +
      '<div class="explain">IFRS values every payment the issuer cannot avoid at the rate for similar debt; that is the liability. Whatever is left of the 100 is equity, paying for the payments the issuer can avoid (here, ' + (m === 'disc' ? 'the discretionary dividends' : 'nothing beyond the mandatory stream') + '). US GAAP does not split: ' + (red === 'date' ? 'a fixed date is an ASC 480 liability of 100.' : red === 'put' ? 'a holder put is temporary equity of 100 for an SEC registrant.' : 'a perpetual share is equity, mandatory dividends or not.') + '</div>' +
      (rows.length ? '<div class="tablewrap"><table class="t"><thead><tr><th>Year</th><th class="n">Opening liability</th><th class="n">Interest in P&L</th><th class="n">Mandatory dividend paid</th><th class="n">Closing</th></tr></thead><tbody>' + rows.map(x => '<tr><td>' + x[0] + '</td><td class="n">' + f1(x[1]) + '</td><td class="n">' + f1(x[2]) + '</td><td class="n">' + f1(x[3]) + '</td><td class="n">' + f1(x[4]) + '</td></tr>').join('') + '</tbody></table></div><p class="small muted" style="margin-top:.3rem">The liability unwinds to 100 at the redemption date; discretionary dividends, when paid, go to equity.</p>' : '') + '</div>';
  } },
  temp: { name: 'Temporary equity accretion', html() {
    return '<div class="labgrid"><div class="ctrl">' + slider('tx', 'Net issue proceeds', 50, 100, 1, 90) + slider('tr', 'Redemption amount', 80, 150, 1, 100) + slider('tn', 'Years to earliest redemption', 1, 8, 1, 2) + '<label>Method<select id="tm"><option value="int">Accrete by the interest method</option><option value="imm">Recognise the change immediately</option></select></label><p class="small muted">Worked example: 90 to 100 over two years at 5.41%: 90, 94.9, 100.</p></div><div id="tto"></div></div>';
  }, run() {
    const X = +$('#tx').value, R = +$('#tr').value, n = +$('#tn').value, m = $('#tm').value; $('#txv').textContent = X; $('#trv').textContent = R; $('#tnv').textContent = n;
    const up = R >= X, rate = up ? Math.pow(R / X, 1 / n) - 1 : 0; const pts = [[0, X]]; const rows = []; let o = X;
    for (let t = 1; t <= n; t++) { let a; if (m === 'imm') a = t === 1 ? (up ? R - X : 0) : 0; else a = up ? o * rate : 0; const c = o + a; rows.push([t, o, a, c]); pts.push([t, c]); o = c; }
    if (m === 'imm' && up) { pts[0] = [0, R]; rows[0] = [0, X, R - X, R]; }
    $('#tto').innerHTML = '<div class="card"><div class="stat"><div><span>Implied accretion rate</span><b>' + (rate * 100).toFixed(2) + '%</b></div><div><span>Total accreted</span><b>' + f1(up ? R - X : 0) + '</b></div></div>' +
      lineChart([{ n: 'Carrying amount of temporary equity', c: 'var(--c-te)', pts }], { aria: 'Temporary equity carrying amount', xl: x => 'Yr ' + x }) +
      '<div class="explain">' + (up ? 'Once redemption is probable (or the share is redeemable now), US GAAP moves the carrying amount to the redemption amount. Each step is a <b>deemed dividend</b>: retained earnings fall and income available to ordinary shareholders falls, so EPS falls, but profit does not. The same climb under IFRS, where the share is a liability, is <b>interest expense</b> in profit or loss.' : 'The redemption amount is below the issue amount. US GAAP never remeasures temporary equity below the amount first recorded, so nothing is accreted.') + '</div>' +
      '<div class="tablewrap"><table class="t"><thead><tr><th>Year</th><th class="n">Opening</th><th class="n">Accretion</th><th class="n">Closing</th><th>US GAAP</th><th>IFRS</th></tr></thead><tbody>' + rows.map(x => '<tr><td>' + x[0] + '</td><td class="n">' + f1(x[1]) + '</td><td class="n">' + f1(x[2]) + '</td><td class="n">' + f1(x[3]) + '</td><td>Dr Retained earnings, Cr Temporary equity</td><td>Dr Interest expense, Cr Liability</td></tr>').join('') + '</tbody></table></div></div>';
  } },
  eps: { name: 'Earnings per share', html() {
    return '<div class="grid2"><div class="card"><h3>Convertible preference shares (if-converted)</h3><div class="ctrl">' + slider('en', 'Net income', -5000, 20000, 500, 10000) + slider('es', 'Ordinary shares', 5000, 20000, 500, 10000) + slider('ed', 'Cumulative preference dividends', 0, 2000, 50, 600) + slider('ec', 'Shares on conversion', 0, 6000, 250, 2000) + '</div><div id="epo1"></div></div>' +
      '<div class="card"><h3>Convertible bond: IFRS against US GAAP</h3><div class="ctrl">' + slider('bp', 'Profit', 500, 5000, 100, 2000) + slider('bs', 'Ordinary shares', 500, 3000, 50, 1000) + slider('bc', 'Shares on conversion', 0, 600, 10, 250) + slider('bt', 'Tax rate (%)', 0, 40, 1, 25, '%') + '<p class="small muted">Bond of 1,000: IFRS interest 83.2 (effective rate), US GAAP 60 (coupon).</p></div><div id="epo2"></div></div></div>';
  }, run() {
    const N = +$('#en').value, Sh = +$('#es').value, Dv = +$('#ed').value, C = +$('#ec').value; ['en', 'es', 'ed', 'ec'].forEach(i => $('#' + i + 'v').textContent = $('#' + i).value);
    const basic = (N - Dv) / Sh, dil = N / (Sh + C), anti = dil >= basic || N - Dv < 0;
    $('#epo1').innerHTML = '<div class="stat"><div><span>Basic</span><b>' + f2(basic) + '</b></div><div><span>If converted</span><b>' + f2(dil) + '</b></div><div><span>Diluted reported</span><b>' + f2(anti ? basic : dil) + '</b></div></div><div class="explain">Basic deducts the cumulative dividend, declared or not. If-converted assumes conversion at the start of the year: the dividend disappears and ' + C + ' shares are added. ' + (anti ? '<b>Anti-dilutive</b>: assuming conversion would raise EPS or reduce a loss per share, so it is ignored.' : '<b>Dilutive</b>: the converted figure is lower, so it is reported.') + ' Worked example: 0.94 basic, 0.833 diluted.</div>';
    const P = +$('#bp').value, B = +$('#bs').value, K = +$('#bc').value, T = +$('#bt').value / 100; ['bp', 'bs', 'bc', 'bt'].forEach(i => $('#' + i + 'v').textContent = $('#' + i).value + (i === 'bt' ? '%' : ''));
    const b0 = P / B, di = (P + 83.2 * (1 - T)) / (B + K), du = (P + 60 * (1 - T)) / (B + K);
    $('#epo2').innerHTML = '<div class="stat"><div><span>Basic</span><b>' + f2(b0) + '</b></div><div><span>Diluted, IFRS</span><b>' + f2(Math.min(di, b0)) + '</b></div><div><span>Diluted, US GAAP</span><b>' + f2(Math.min(du, b0)) + '</b></div></div><div class="explain">Diluted EPS adds back the after-tax interest the bond would no longer cost and adds the conversion shares. IFRS adds back more (' + f1(83.2 * (1 - T)) + ' against ' + f1(60 * (1 - T)) + ') because its interest includes the unwinding of the equity part, so IFRS diluted EPS comes out slightly higher. Worked example: 1.65 against 1.64, basic 2.00.</div>';
  } }
};
let curCalc = 'cb';
views.nums = { render() {
  $('#v-nums').innerHTML = '<h2 class="h" style="margin-top:0">Numbers lab</h2><div class="explain">Four calculators that rebuild the worked examples. They open on the worked-example numbers, so you can check each figure first and then move a slider to see what drives it.</div><div class="subtabs" id="ctabs">' + Object.keys(CALCS).map(k => '<button class="mini" data-c="' + k + '">' + esc(CALCS[k].name) + '</button>').join('') + '</div><div id="calc"></div>';
  $('#ctabs').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) APP.show('nums', b.dataset.c); });
}, open(k) {
  curCalc = Object.prototype.hasOwnProperty.call(CALCS, k) ? k : curCalc; $$('#ctabs .mini').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === curCalc ? 'true' : 'false'));
  const c = CALCS[curCalc]; $('#calc').innerHTML = c.html(); $$('#calc input, #calc select').forEach(i => i.addEventListener('input', c.run)); c.run();
} };
})();
/* Flowcharts, comparison, agencies, deals, master, gym, listen, guide */
(function () {
'use strict';
const { $, $$, esc, views, tag, primerUrl, pageChips, readCard, EPS, fmtT, slideUrl, pagesUrl, getCk, setCk } = APP;

/* flowcharts */
let fcur = null, path = [];
function drawFlow() {
  const f = fcur; let id = f.start, h = '<div class="explain">' + esc(f.intro) + '</div>';
  const seen = [];
  for (let k = 0; k <= path.length; k++) {
    const n = f.nodes[id];
    if (n.r) { const c = D.codes[n.r]; h += '<div class="qnode leaf ' + c.c + '"><div style="display:flex;gap:.5rem;align-items:center;flex-wrap:wrap"><b>Answer</b>' + tag(n.r) + '</div><p style="margin-top:.3rem">' + esc(n.t) + '</p><div class="ans"><button data-fr="1">Start again</button>' + (path.length ? '<button data-fb="1">Back one step</button>' : '') + '</div></div>'; break; }
    const ans = path[k];
    h += '<div class="qnode' + (ans ? ' past' : '') + '"><b>' + esc(n.q) + '</b><p class="h">' + esc(n.h) + '</p>' + (ans ? '<p class="chosen">You answered: ' + (ans === 'y' ? 'Yes' : 'No') + '</p>' : '<div class="ans"><button class="yes" data-a="y">Yes</button><button class="no" data-a="n">No</button>' + (path.length ? '<button data-fb="1">Back</button>' : '') + '</div>') + '</div>';
    if (!ans) break;
    h += '<div class="arrow">▼</div>';
    seen.push(id); id = ans === 'y' ? n.y : n.n;
  }
  $('#ftrail').innerHTML = h;
}
views.flows = { render() {
  $('#v-flows').innerHTML = '<h2 class="h" style="margin-top:0">Flowcharts: walk the standards one question at a time</h2><div class="explain">Pick a chart, then answer each question for the instrument you have in mind. Each step shows a hint; the answer box at the end uses the same colours as the rest of the dashboard. Use “Back” to test the other branch: seeing what one different answer changes is the quickest way to learn the tree.</div><div class="flowwrap"><div class="flist" id="flist">' + D.flows.map(f => '<button data-f="' + f.id + '">' + esc(f.name) + '</button>').join('') + '</div><div id="ftrail" class="trail"></div></div>';
  $('#flist').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) APP.show('flows', b.dataset.f); });
  $('#ftrail').addEventListener('click', e => {
    const a = e.target.closest('[data-a]'); if (a) { path.push(a.dataset.a); drawFlow(); return; }
    if (e.target.closest('[data-fb]')) { path.pop(); drawFlow(); return; }
    if (e.target.closest('[data-fr]')) { path = []; drawFlow(); }
  });
}, open(id) {
  const f = D.flows.find(x => x.id === id) || fcur || D.flows[0]; if (f !== fcur) path = []; fcur = f;
  $$('#flist button').forEach(b => b.setAttribute('aria-current', b.dataset.f === f.id ? 'true' : 'false')); drawFlow();
} };

/* comparison */
function tbl(cols, rows, extra) { return '<div class="tablewrap"' + (extra || '') + '><table class="t"><thead><tr>' + cols.map(c => '<th>' + esc(c) + '</th>').join('') + '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>'; }
views.compare = { render() {
  $('#v-compare').innerHTML = '<h2 class="h" style="margin-top:0">IFRS against US GAAP: where the frameworks part company</h2>' +
  '<div class="explain"><b>The root of every difference.</b> IFRS tests each payment and asks whether the issuer can avoid it, so it splits instruments into pieces. US GAAP tests the instrument as a whole and keeps the liability label for what is certain, with a separate shelf for what could happen; it splits the holder’s asset instead. Memory hook: “Issuer’s promise for IFRS; investor’s power for US GAAP.”</div>' +
  '<h3 style="margin-top:.8rem">Same cash, different profit</h3><p class="small muted" style="margin-bottom:.4rem">Identical cash flows; the totals differ only because of where each framework draws the line.</p>' +
  tbl(['Case', 'IFRS', 'US GAAP', 'Why'], D.sameCash.map(r => '<tr><td>' + esc(r[0]) + '</td><td class="n">' + esc(r[1]) + '</td><td class="n">' + esc(r[2]) + '</td><td>' + esc(r[3]) + '</td></tr>')) +
  '<h3 style="margin-top:1rem">Fourteen differences that matter</h3>' + tbl(['Point', 'IFRS', 'US GAAP'], D.diff.map(r => '<tr><td><b>' + esc(r[0]) + '</b></td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td></tr>')) +
  '<h3 style="margin-top:1rem">Puts, forwards and swaps on own shares: profit or loss if the share ends at 80</h3><div class="explain">A share issued at 100 with an obligation to buy it back at 108. IFRS reads through the paper: a physical buy-back is a liability for the present value of the strike wherever it is written, so the cost is the 8 of interest. US GAAP follows the paper: a separate written put is its own liability at fair value (108 − 80 = 28, less the 6 premium), while a put inside the share is temporary equity with the 8 in retained earnings. Cash settlement means fair value under both.</div>' +
  tbl(['Contract', 'IFRS P&L', 'US GAAP P&L'], D.puts.map(r => '<tr><td>' + esc(r[0]) + '</td><td class="n">' + esc(r[1]) + '</td><td class="n">' + esc(r[2]) + '</td></tr>')) +
  '<h3 style="margin-top:1rem">The holder side at a glance</h3>' + tbl(['Ref', 'Instrument', 'IFRS 9 investor', 'US GAAP investor'], D.holderTable.map(r => '<tr><td>' + r[0] + '</td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td><td>' + esc(r[3]) + '</td></tr>')) + '<p class="small"><button class="mini" data-go="holder/why">Open the Investor accounting module</button> for the entries, worked numbers and calculators.</p>' +
  '<div class="explain" style="margin-top:.6rem"><b>Standard-setting to watch.</b> The IASB’s FICE project is in redeliberation, with final amendments expected in 2027; current IAS 32 applies until then. The FASB’s November 2026 proposal would widen what passes the indexation test. ASU 2025-07 takes EBITDA-type step-ups out of derivative accounting, and ASU 2026-01 measures PIK dividends at the stated rate.</div>';
} };

/* agencies and consolidation */
function waterfall() {
  const A = D.att, items = [[A.start[0], A.start[1], 'base']].concat(A.steps.map(s => [s[0], s[1], s[2] ? 'hl' : 'adj'])).concat([[A.end[0], A.end[1], 'base']]);
  const W = 640, rh = 26, L = 250, R = 70, H = items.length * rh + 30, mx = 200000, X = v => L + v / mx * (W - L - R);
  let run = 0, s = '';
  for (let v = 0; v <= mx; v += 50000) s += '<line x1="' + X(v) + '" x2="' + X(v) + '" y1="8" y2="' + (H - 18) + '" stroke="var(--rule)"/><text class="lbl" x="' + X(v) + '" y="' + (H - 4) + '" text-anchor="middle">' + (v / 1000) + 'bn</text>';
  items.forEach((it, i) => {
    const y = 10 + i * rh; let x0, x1, col;
    if (it[2] === 'base') { x0 = 0; x1 = it[1]; run = it[1]; col = 'var(--muted)'; }
    else { x0 = run; x1 = run + it[1]; run = x1; col = it[2] === 'hl' ? 'var(--c-li)' : (it[1] < 0 ? 'var(--c-eq)' : 'var(--c-te)'); }
    const a = Math.min(x0, x1), b = Math.max(x0, x1);
    s += '<text x="' + (L - 8) + '" y="' + (y + 15) + '" text-anchor="end"' + (it[2] === 'hl' ? ' font-weight="700"' : '') + '>' + esc(it[0].length > 40 ? it[0].slice(0, 39) + '…' : it[0]) + '</text>';
    s += '<rect x="' + X(a) + '" y="' + (y + 3) + '" width="' + Math.max(1.5, X(b) - X(a)) + '" height="' + (rh - 8) + '" rx="2" fill="' + col + '"/>';
    s += '<text x="' + (X(b) + 4) + '" y="' + (y + 15) + '">' + (it[2] === 'base' ? '' : (it[1] > 0 ? '+' : '')) + it[1].toLocaleString('en-GB', { maximumFractionDigits: 1 }) + '</text>';
  });
  return '<svg class="wf" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Waterfall from AT&T reported debt to S&P adjusted debt">' + s + '</svg>';
}
APP.waterfall = waterfall;
views.agencies = { render() {
  const A = D.att;
  $('#v-agencies').innerHTML = '<h2 class="h" style="margin-top:0">Rating agencies and consolidation</h2><div class="explain"><b>Accounting and ratings ask different questions.</b> The accounts ask who decides whether cash leaves; the agencies ask how much loss-absorbing cushion an instrument gives senior creditors. So the same preference share can be equity in the accounts and debt to S&P. Memory hook: “Ranks, waits, stays”: equity credit needs subordination, at least five years of deferral and permanence.</div>' +
  '<h3 style="margin-top:.8rem">How the three agencies score a hybrid</h3>' + tbl(D.agencies.cols, D.agencies.rows.map(r => '<tr><td><b>' + esc(r[0]) + '</b></td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td><td>' + esc(r[3]) + '</td></tr>')) +
  '<h3 style="margin-top:1rem">Three instruments, three agencies (issuer rated BBB)</h3><div class="explain">Instrument A gets half credit everywhere. Instrument B, the same paper but issued by a subsidiary to two investors with a downgrade step-up and a redemption after missed distributions, gets nothing, yet it is still NCI in equity under US GAAP. Instrument C, the mandatory convertible, scores best.</div>' + tbl(['Instrument', 'S&P', 'Moody’s', 'Fitch'], D.threeInstr.map(r => '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td><td>' + esc(r[3]) + '</td></tr>')) +
  '<h3 style="margin-top:1rem">' + esc(A.title) + '</h3><div class="explain">Read the chart top to bottom. Grey bars are totals; amber bars add to debt; green bars reduce it; <b>red bars are the three preferred lines</b> explained here. The Tower Holdings preferred is NCI in AT&T’s equity, but holders can force redemption after two missed distributions or a downgrade, so S&P gives it no equity content. Mobility II was already a liability after the holder’s put notice but sat outside reported debt.</div><div class="card" style="overflow-x:auto"><div style="min-width:520px">' + waterfall() + '</div></div>' +
  '<div class="grid2" style="margin-top:.6rem"><div class="card"><h3>Adjusted EBITDA</h3>' + tbl(['Line', '$m'], A.ebitda.map(r => '<tr' + (r[0] === 'Adjusted EBITDA' ? ' class="hl"' : '') + '><td>' + esc(r[0]) + '</td><td class="n">' + r[1].toLocaleString('en-GB', { minimumFractionDigits: 1 }) + '</td></tr>')) + '</div><div class="card"><h3>What it does to leverage</h3><div class="stat"><div><span>Unadjusted</span><b>3.5×</b></div><div><span>S&P adjusted</span><b>3.8×</b></div></div><p class="small">' + esc(A.note) + '</p></div></div>' +
  '<h3 style="margin-top:1rem">Consolidation: who includes the subsidiary, and what the outsiders become</h3><div class="grid2"><div class="card"><h3>IFRS 10</h3><p class="small">Control is power over the relevant activities, exposure to variable returns and the ability to use the power to affect the returns. 48% with widely dispersed other holders can be control; 35% usually is not; substantive removal rights held by others can defeat it.</p></div><div class="card"><h3>US GAAP</h3><p class="small">First ask what the entity is: a variable interest entity (any of five characteristics) is consolidated by its primary beneficiary, the party with power and a potentially significant economic interest. Otherwise the voting model applies, usually over 50%.</p></div></div>' +
  '<div class="explain">Once consolidated, outside holders of a subsidiary’s preferred are <b>non-controlling interest</b>. Their dividends are allocated profit, not an expense, and deemed dividends on redemption reduce the parent’s share. In PwC FG 7-5 the group earns 65,000; the NCI takes a 10,000 dividend and a 25,000 deemed dividend; net income attributable to the parent, the start of EPS, is 30,000. Memory hook: “IFRS asks who steers; US GAAP first asks what the entity is.”</div>' +
  '<div class="btns" style="margin-top:.4rem"><button class="btn ghost" data-go="flows/consol">Walk the consolidation flowchart</button><button class="btn ghost" data-go="inst/sme">Structured minority equity page</button></div>' +
  '<h3 style="margin-top:1rem">Chapters to play</h3><div class="reads">' + [[50, 0], [51, 0], [52, 0], [43, 0], [44, 0], [57, 2]].map(r => readCard(r[0], r[1])).join('') + '</div>';
} };

/* deals */
views.deals = { render() {
  $('#v-deals').innerHTML = '<h2 class="h" style="margin-top:0">Real deals gallery</h2><div class="explain">Every deal, with the lesson it teaches. For structured minority equity, read each against the five dials: return, exit, contract support, control and ranking. The further the dials sit towards a guaranteed return, a sponsor put and parent minimums, the more debt-like the deal is for the accounts and the agencies.</div>' +
  '<div class="grid3">' + D.deals.map(d => '<div class="card"><p class="eyebrow">' + esc(d[3]) + '</p><h3>' + esc(d[0]) + '</h3><p class="small"><b>' + esc(d[1]) + '</b></p><p class="small muted">' + esc(d[2]) + '</p><p class="small" style="margin-top:.3rem">' + esc(d[4]) + '</p></div>').join('') + '</div>';
} };

/* master */
views.master = { render() {
  const v = $('#v-master');
  v.innerHTML = '<h2 class="h" style="margin-top:0">Master table: every design, every issuer seat</h2><div class="explain">39 designs, from plain perpetual preference shares to the real deals. Filter by framework and answer to find, say, everything that is temporary equity for an SEC registrant but a liability under IFRS. Click a row to open its instrument page.</div>' +
  '<div class="filters"><input type="search" id="mq" placeholder="Filter designs, e.g. warrant, collar, put"><select id="mf"><option value="">Any framework</option><option value="2">IFRS</option><option value="3">US GAAP, SEC</option><option value="4">US GAAP, private</option></select><select id="mc"><option value="">Any answer</option>' + ['EQ', 'TE', 'SP', 'DV', 'LI'].map(c => '<option value="' + c + '">' + D.codes[c].n + '</option>').join('') + '</select><label class="small"><input type="checkbox" id="md"> Only where IFRS and US GAAP (SEC) differ</label><span id="mn" class="small muted"></span></div><div class="tablewrap" style="max-height:70vh"><table class="t"><thead><tr><th>Ref</th><th>Design</th><th>IFRS</th><th>US GAAP, SEC</th><th>US GAAP, private</th></tr></thead><tbody id="mb"></tbody></table></div><div class="legendrow" style="margin-top:.5rem">' + ['EQ', 'TE', 'SP', 'DV', 'LI'].map(c => tag(c) + ' <span>' + esc(D.codes[c].d) + '</span>').join('') + '</div>';
  const run = () => {
    const q = $('#mq').value.toLowerCase(), f = $('#mf').value, c = $('#mc').value, d = $('#md').checked;
    const rows = D.master.filter(r => (!q || (r[0] + ' ' + r[1]).toLowerCase().indexOf(q) >= 0) && (!c || (f ? r[+f] === c : [r[2], r[3], r[4]].indexOf(c) >= 0)) && (!d || r[2] !== r[3]));
    $('#mn').textContent = rows.length + ' of ' + D.master.length;
    $('#mb').innerHTML = rows.map(r => '<tr class="click" data-go="inst/' + r[6] + '"><td>' + r[0] + '</td><td>' + esc(r[1]) + '</td><td>' + tag(r[2]) + '</td><td>' + tag(r[3]) + '</td><td>' + tag(r[4]) + '</td></tr>').join('');
  };
  $$('#mq,#mf,#mc,#md', v).forEach(i => i.addEventListener('input', run)); run();
} };

/* memory gym */
const G = (function () { const g = getCk('pgym') || {}; return { a: Number(g.a) || 0, r: Number(g.r) || 0, k: Array.isArray(g.k) ? g.k.filter(x => typeof x === 'string') : [] }; })();
function saveG() { if (G.k.length > 120) G.k = G.k.slice(-120); setCk('pgym', G); }
function allCards() {
  const c = []; D.instruments.forEach(i => i.cards.forEach((x, j) => c.push({ id: i.id + j, q: x[0], a: x[1], src: i.id })));
  D.hooks.forEach((h, j) => c.push({ id: 'h' + j, q: 'Which memory hook covers: ' + h[1], a: h[0] }));
  if (APP.lessonCards) APP.lessonCards().forEach(x => c.push(x));
  return c;
}
let mode = 'cards', item = null;
function score() { $('#gsc').innerHTML = '<div>Attempts<b>' + G.a + '</b></div><div>Right<b>' + G.r + '</b></div><div>Accuracy<b>' + (G.a ? Math.round(G.r / G.a * 100) : 0) + '%</b></div><div>Cards known<b>' + G.k.length + ' / ' + allCards().length + '</b></div>'; $('#gmeter').style.width = (allCards().length ? Math.min(100, G.k.length / allCards().length * 100) : 0) + '%'; }
function mark(ok) { G.a++; if (ok) G.r++; saveG(); score(); }
const rnd = a => a[Math.floor(Math.random() * a.length)];
function next() {
  const st = $('#gstage');
  if (mode === 'cards') {
    const cs = allCards(), un = cs.filter(c => G.k.indexOf(c.id) < 0); item = rnd(un.length ? un : cs);
    st.innerHTML = '<p class="eyebrow">Recall card</p><p class="gym-q">' + esc(item.q) + '</p><div id="gans" hidden class="explain"><b>Answer.</b> ' + esc(item.a) + '</div><div class="steprow"><button class="mini" id="gshow">Show answer</button><button class="mini" id="gknow" hidden>I knew it</button><button class="mini" id="gnot" hidden>Not yet</button>' + (item.src || item.go ? '<button class="mini" data-go="' + (item.go || 'inst/' + item.src) + '">Open the page</button>' : '') + '</div>';
    $('#gshow').onclick = () => { $('#gans').hidden = false; $('#gknow').hidden = false; $('#gnot').hidden = false; $('#gshow').hidden = true; };
    $('#gknow').onclick = () => { if (G.k.indexOf(item.id) < 0) G.k.push(item.id); mark(true); next(); };
    $('#gnot').onclick = () => { G.k = G.k.filter(x => x !== item.id); mark(false); next(); };
  } else if (mode === 'label') {
    const r = rnd(D.master), fw = rnd([[2, 'IFRS'], [3, 'US GAAP for an SEC registrant'], [4, 'US GAAP for a private company']]);
    const right = r[fw[0]];
    st.innerHTML = '<p class="eyebrow">Label drill</p><p class="gym-q">' + esc(r[1]) + ': how does the issuer classify it under ' + fw[1] + '?</p><div class="gym-opts">' + ['EQ', 'TE', 'SP', 'DV', 'LI'].map(c => '<button data-c="' + c + '">' + esc(D.codes[c].n) + '</button>').join('') + '</div><div class="gym-fb" id="gfb"></div>';
    $$('.gym-opts button', st).forEach(b => b.onclick = () => {
      if (st.dataset.done === '1') return; st.dataset.done = '1'; const ok = b.dataset.c === right; mark(ok);
      b.classList.add(ok ? 'right' : 'wrong'); $$('.gym-opts button', st).forEach(x => { if (x.dataset.c === right) x.classList.add('right'); });
      $('#gfb').innerHTML = (ok ? '<b>Right.</b> ' : '<b>Not quite.</b> The answer is ' + esc(D.codes[right].n) + '. ') + 'All three: IFRS ' + tag(r[2]) + ' SEC ' + tag(r[3]) + ' private ' + tag(r[4]) + '. <button class="mini" data-go="inst/' + r[6] + '">Open the page</button> <button class="mini" id="gnext">Next</button>';
      $('#gnext').onclick = next;
    });
    st.dataset.done = '0';
  } else if (mode === 'num') {
    item = rnd(D.gymNumbers);
    st.innerHTML = '<p class="eyebrow">Number recall</p><p class="gym-q">' + esc(item[0]) + '</p><div class="gym-num"><input id="gin" inputmode="decimal" aria-label="Your answer"><button class="mini" id="gchk">Check</button></div><div class="gym-fb" id="gfb"></div>';
    const chk = () => { const v = parseFloat(($('#gin').value || '').replace(/,/g, '')); if (isNaN(v)) return; const ok = Math.abs(v - item[1]) <= Math.max(0.05, Math.abs(item[1]) * 0.02); mark(ok); $('#gfb').innerHTML = (ok ? '<b>Right.</b> ' : '<b>The answer is ' + item[1] + '.</b> ') + esc(item[2]) + '. <button class="mini" id="gnext">Next</button>'; $('#gnext').onclick = next; };
    $('#gchk').onclick = chk; $('#gin').addEventListener('keydown', e => { if (e.key === 'Enter') chk(); });
  } else {
    const r = rnd(D.diff), side = Math.random() < .5 ? 1 : 2;
    st.innerHTML = '<p class="eyebrow">Which framework?</p><p class="small muted">' + esc(r[0]) + '</p><p class="gym-q">“' + esc(r[side]) + '”</p><div class="gym-opts"><button data-s="1">IFRS</button><button data-s="2">US GAAP</button></div><div class="gym-fb" id="gfb"></div>';
    st.dataset.done = '0';
    $$('.gym-opts button', st).forEach(b => b.onclick = () => { if (st.dataset.done === '1') return; st.dataset.done = '1'; const ok = +b.dataset.s === side; mark(ok); b.classList.add(ok ? 'right' : 'wrong'); $('#gfb').innerHTML = (ok ? '<b>Right.</b> ' : '<b>No: that is ' + (side === 1 ? 'IFRS' : 'US GAAP') + '.</b> ') + 'The other side says: “' + esc(r[3 - side]) + '” <button class="mini" id="gnext">Next</button>'; $('#gnext').onclick = next; });
  }
}
views.gym = { render() {
  $('#v-gym').innerHTML = '<h2 class="h" style="margin-top:0">Memory gym</h2><div class="explain">Four ways to train. <b>Recall cards</b> uses every card from the instrument pages plus the memory hooks; mark what you knew and the meter fills. <b>Label drill</b> asks how an issuer classifies one of the 39 master-table designs. <b>Number recall</b> tests the figures worth knowing by heart. <b>Which framework?</b> shows a rule and asks whether it is IFRS or US GAAP. Your score is kept in this browser.</div>' +
  '<div class="gymtop"><div class="subtabs" id="gmodes" style="margin:0"><button class="mini" data-m="cards" aria-pressed="true">Recall cards</button><button class="mini" data-m="label">Label drill</button><button class="mini" data-m="num">Number recall</button><button class="mini" data-m="fw">Which framework?</button></div><div class="gym-score" id="gsc"></div></div><div class="gym-meter"><i id="gmeter"></i></div><div class="gym-stage" id="gstage"></div><p style="margin-top:.5rem"><button class="mini" id="greset">Reset my score</button></p>';
  $('#gmodes').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; mode = b.dataset.m; $$('#gmodes .mini').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); next(); });
  $('#greset').onclick = () => { G.a = 0; G.r = 0; G.k = []; saveG(); score(); next(); };
  score(); next();
} };

/* listen */
views.listen = { render() {
  const groups = []; EPS.forEach(e => { if (groups.indexOf(e.group) < 0) groups.push(e.group); });
  const tot = EPS.reduce((a, e) => a + (e.dur || 0), 0);
  $('#v-listen').innerHTML = '<h2 class="h" style="margin-top:0">Chapters and audio</h2><div class="explain">All ' + EPS.length + ' episodes, ' + Math.floor(tot / 3600) + ' h ' + Math.round(tot % 3600 / 60) + ' min. Open an episode to see its chapters; each plays here from its start in the bar at the foot of the page. For offline listening and downloads, use the full player.</div><div class="btns" style="margin-bottom:.6rem"><a class="btn ghost" href="../index.html">Open in the player</a></div>' +
  '<div class="groupbar" id="gbar">' + ['All'].concat(groups).map((g, i) => '<button class="mini" data-g="' + esc(g) + '" aria-pressed="' + (i ? 'false' : 'true') + '">' + esc(g) + '</button>').join('') + '</div><div class="eps" id="eplist">' +
  EPS.map(e => '<details class="ep" data-group="' + esc(e.group) + '"><summary><span class="n">' + e.n + '</span><span class="nm">' + esc(e.name) + '</span><span class="d">' + esc(e.vol) + ' · ' + fmtT(e.dur || 0) + '</span></summary><div class="body"><div class="chs">' + (e.ch || []).map(c => '<button data-play="' + e.n + '" data-at="' + c.s + '" data-lab="' + esc(c.t) + '"><span>' + fmtT(c.s) + '</span>' + esc(c.t) + '</button>').join('') + '</div><div class="acts" style="display:flex;gap:.3rem;flex-wrap:wrap"><button data-play="' + e.n + '" data-at="0">Play from the start</button></div></div></details>').join('') + '</div>';
  $('#gbar').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; $$('#gbar .mini').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); $$('#eplist .ep').forEach(d => { d.hidden = !(b.dataset.g === 'All' || d.dataset.group === b.dataset.g); }); });
} };

/* guide */
views.guide = { render() {
  $('#v-guide').innerHTML = '<h2 class="h" style="margin-top:0">How to read this dashboard</h2><div class="grid2"><div class="card"><h3>The colours</h3><div style="display:grid;gap:.45rem">' + Object.keys(D.codes).filter(c => ['EQ', 'TE', 'SP', 'DV', 'LI'].indexOf(c) >= 0).map(c => '<p class="small">' + tag(c) + ' ' + esc(D.codes[c].d) + '</p>').join('') + '<p class="small">' + tag('FVTPL') + ' Grey marks a holder’s measurement basis rather than an issuer label: FVTPL, FVOCI, amortised cost, a debt security (AFS, HTM or trading), FV-NI or the measurement alternative.</p></div></div>' +
  '<div class="card"><h3>The five seats</h3><ul class="terms small">' + D.seats.map(s => '<li><b>' + esc(s[1]) + '</b>: ' + esc(s[2]) + '</li>').join('') + '</ul><p class="small muted" style="margin-top:.4rem">A US private company follows the same standards as an SEC registrant except the SEC’s temporary-equity rule, and its ASC 480 redemption test reaches only fixed dates and fixed or index-linked amounts.</p></div></div>' +
  '<div class="card" style="margin-top:.75rem"><h3>Links</h3><p class="small">Every answer, entry and number is on the page itself. “Listen here” plays the chapter from its start inside this page.</p></div>' +
  '<h2 class="h">Glossary</h2><dl class="glossary grid2">' + D.glossary.map(g => '<div class="card"><dt>' + esc(g[0]) + '</dt><dd>' + esc(g[1]) + '</dd></div>').join('') + '</dl>';
} };
})();
/* Lesson modules: consolidation, rating agencies, real deals */
(function () {
'use strict';
const { $, $$, esc, views, tag, pageChips, readCard } = APP;
const fmt = (v, d) => (v < 0 ? '−' : '') + Math.abs(v).toLocaleString('en-GB', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
const md = s => esc(String(s)).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
const safeUrl = u => /^https:\/\/[^\s"'<>]+$/.test(u) ? u : '#';
const cls = c => (['eq', 'te', 'li', 'sp', 'dv', 'hv'].indexOf(c) >= 0 ? c : 'hv');

const isNum = c => /^[(+−\-]?(A\$|C\$|US\$|\$|SAR )?[0-9][0-9.,]*\)?(×|%|bn|m)?$/.test(String(c).trim());
function table(cols, rows, note) {
  const nc = cols.map((_, i) => i > 0 && rows.every(r => !String(r[i] == null ? '' : r[i]).trim() || /^[–—-]$/.test(String(r[i]).trim()) || isNum(r[i])) && rows.some(r => isNum(r[i])));
  return '<div class="tablewrap"><table class="t"><thead><tr>' + cols.map((c, i) => '<th' + (nc[i] ? ' class="n"' : '') + '>' + md(c) + '</th>').join('') + '</tr></thead><tbody>' +
    rows.map(r => '<tr' + (/^(Goodwill|Total|Gain|Net debt with|With preferred)/.test(r[0]) ? ' class="hl"' : '') + '>' + r.map((c, i) => '<td' + (nc[i] ? ' class="n"' : '') + '>' + md(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>' + (note ? '<p class="small muted tnote">' + md(note) + '</p>' : '');
}

/* flow outline: the whole tree on the page */
function outline(f) {
  const seen = {};
  function node(id, depth) {
    const n = f.nodes[id]; if (!n || depth > 12) return '';
    if (n.r) { const c = D.codes[n.r] || { n: n.r, c: 'hv' }; return '<li class="ol-leaf ' + cls(c.c) + '">' + tag(n.r) + ' <span>' + esc(n.t) + '</span></li>'; }
    if (seen[id]) return '<li class="small muted">(continues as above: ' + esc(n.q) + ')</li>';
    seen[id] = 1;
    return '<li><b>' + esc(n.q) + '</b><ul><li><span class="yn y">Yes</span><ul>' + node(n.y, depth + 1) + '</ul></li><li><span class="yn n">No</span><ul>' + node(n.n, depth + 1) + '</ul></li></ul></li>';
  }
  return '<ul class="outline">' + node(f.start, 0) + '</ul>';
}

/* the block renderer */
function block(b) {
  const k = b[0];
  if (k === 'key') return '<div class="explain keyidea">' + md(b[1]) + '</div>';
  if (k === 'p') return '<p class="lp">' + md(b[1]) + '</p>';
  if (k === 'tbl') return table(b[1], b[2], b[3]);
  if (k === 'je') return '<div class="je"><p class="je-h">' + md(b[1]) + '</p><div class="tablewrap"><table class="t"><thead><tr><th>Account</th><th class="n">Debit</th><th class="n">Credit</th></tr></thead><tbody>' + b[2].map(r => '<tr><td' + (r[2] && !r[1] ? ' class="cr"' : '') + '>' + md(r[0]) + '</td><td class="n">' + esc(r[1]) + '</td><td class="n">' + esc(r[2]) + '</td></tr>').join('') + '</tbody></table></div>' + (b[3] ? '<p class="small muted tnote">' + md(b[3]) + '</p>' : '') + '</div>';
  if (k === 'steps') return '<ol class="steps">' + b[1].map(s => '<li>' + md(s) + '</li>').join('') + '</ol>';
  if (k === 'struct') return '<figure class="struct">' + b[1].map(t => t.arrows ? '<div class="st-arrows">' + t.arrows.map(a => '<div class="st-arrow"><span aria-hidden="true">▼</span>' + md(a) + '</div>').join('') + '</div>' : '<div class="st-row">' + t.boxes.map(x => '<div class="st-box ' + cls(x.c) + '"><b>' + md(x.t) + '</b><span>' + md(x.s) + '</span></div>').join('') + '</div>').join('') + (b[2] ? '<figcaption class="small">' + md(b[2]) + '</figcaption>' : '') + '</figure>';
  if (k === 'vs') return '<div class="vs">' + '<div class="vs-h"><span></span><span>IFRS</span><span>US GAAP</span></div>' + b[1].map(r => '<div class="vs-r"><b>' + md(r[0]) + '</b><div class="vs-i"><em>IFRS</em>' + md(r[1]) + '</div><div class="vs-u"><em>US GAAP</em>' + md(r[2]) + '</div></div>').join('') + '</div>';
  if (k === 'traps') return '<div class="traps"><p class="eyebrow">Points often missed</p><ul>' + b[1].map(t => '<li>' + md(t) + '</li>').join('') + '</ul></div>';
  if (k === 'calc') return '<div class="card calc" data-calc="' + esc(b[1]) + '"></div>';
  if (k === 'flow') { const f = D.flows.find(x => x.id === b[1]); if (!f) return ''; return '<div class="flowcta"><div><p class="eyebrow">Flowchart</p><b>' + esc(f.name) + '</b><p class="small muted">' + esc(f.intro) + '</p></div><div class="btns"><button class="btn" data-go="flows/' + esc(f.id) + '">' + esc(b[2] || 'Walk it step by step') + '</button><button class="btn ghost" data-ol="1" aria-expanded="false">Show the whole tree here</button></div><div class="olbox" hidden>' + outline(f) + '</div></div>'; }
  if (k === 'bars') { const mx = Math.max.apply(null, b[2].map(r => Math.abs(r[1]))) || 1; const dp = b[2].some(r => r[1] % 1) ? (b[3] === '×' ? 2 : 1) : 0; return '<figure class="cbars"><p class="je-h">' + md(b[1]) + '</p>' + b[2].map(r => '<div class="cb-r"><span class="cb-l">' + md(r[0]) + '</span><span class="cb-t"><i class="' + cls(r[2]) + '" style="width:' + Math.max(2, Math.abs(r[1]) / mx * 100).toFixed(1) + '%"></i></span><b class="cb-v">' + fmt(r[1], dp) + esc(b[3] || '') + '</b></div>').join('') + (b[4] ? '<figcaption class="small">' + md(b[4]) + '</figcaption>' : '') + '</figure>'; }
  if (k === 'grid') return '<div class="lgrid">' + b[1].map(g => '<div class="card"><h4>' + md(g[0]) + '</h4><p class="small">' + md(g[1]) + '</p></div>').join('') + '</div>';
  if (k === 'events') return '<ol class="events">' + b[1].map(e => '<li><span class="ev-d">' + esc(e[0]) + '</span><div class="ev-b"><p>' + md(e[1]) + '</p>' + (e[2] ? '<p class="ev-a"><b>Accounting:</b> ' + md(e[2]) + '</p>' : '') + '</div></li>').join('') + '</ol>';
  if (k === 'timeline') return '<figure class="tline">' + b[1].map(r => '<div class="tl-r"><b>' + md(r[0]) + '</b><div class="tl-t">' + r[1].map(s => '<i class="' + cls(s[2]) + '" style="left:' + (s[0] / 60 * 100) + '%;width:' + ((s[1] - s[0]) / 60 * 100) + '%"></i>').join('') + '</div><div class="tl-x"><span>0</span><span>20</span><span>40</span><span>60</span></div><p class="small">' + md(r[2]) + '</p></div>').join('') + (b[2] ? '<figcaption class="small">' + md(b[2]) + '</figcaption>' : '') + '</figure>';
  if (k === 'quad') return '<figure><div class="quad">' + b[1].map(q => '<div class="q ' + cls(q[2]) + '"><b>' + md(q[0]) + '</b><p class="small">' + md(q[1]) + '</p></div>').join('') + '</div>' + (b[2] ? '<figcaption class="small">' + md(b[2]) + '</figcaption>' : '') + '</figure>';
  if (k === 'ladder') return '<figure class="nladder">' + b[1].map((r, i) => '<div class="nl-r' + (i === 3 ? ' ig' : '') + '"><span class="nl-g">' + esc(r[0]) + '</span><span class="nl-i">' + (r[1].length ? r[1].map(x => '<em>' + esc(x) + '</em>').join('') : '<span class="muted small">–</span>') + '</span></div>').join('') + (b[2] ? '<figcaption class="small">' + md(b[2]) + '</figcaption>' : '') + '</figure>';
  if (k === 'src') return '<p class="srcs small"><b>Filings behind these numbers:</b> ' + b[1].map(s => '<a href="' + esc(safeUrl(s[1])) + '" target="_blank" rel="noopener noreferrer">' + esc(s[0]) + '</a>').join(' · ') + '</p>';
  if (k === 'wf') return APP.waterfall ? '<div class="card" style="overflow-x:auto"><div style="min-width:520px">' + APP.waterfall() + '</div></div><p class="small muted tnote">Read top to bottom. Grey bars are totals; amber bars add to debt; green bars reduce it; red bars are the three preferred lines.</p>' : '';
  if (k === 'mt') return '<div class="tablewrap mtw"><table class="t mt"><thead><tr><th>No.</th><th>Design</th>' + b[1].map(c => '<th>' + esc(c) + '</th>').join('') + '<th><span class="sr">Lesson</span></th></tr></thead><tbody>' + b[2].map(r => '<tr><td class="mt-n">' + esc(r[0]) + '</td><td class="mt-d">' + md(r[1]) + '</td>' + r[2].map(c => '<td class="mt-c">' + tag(c[0]) + '<span class="small">' + md(c[1]) + '</span></td>').join('') + '<td>' + (r[3] ? '<button class="btn ghost sm" data-go="' + esc(r[3]) + '">Open the lesson</button>' : '') + '</td></tr>').join('') + '</tbody></table></div>' + (b[3] ? '<p class="small muted tnote">' + md(b[3]) + '</p>' : '');
  if (k === 'mnem') return '<figure class="mnem"><p class="je-h">' + md(b[1]) + '</p><p class="small muted">' + md(b[2]) + '</p><div class="mn-row">' + b[3].map(m => '<div class="mn"><span class="mn-l" aria-hidden="true">' + esc(m[0]) + '</span><div><b>' + md(m[1]) + '</b><p class="small">' + md(m[2]) + '</p>' + (m[3] ? '<p class="small mn-x"><em>Example:</em> ' + md(m[3]) + '</p>' : '') + '</div></div>').join('') + '</div></figure>';
  if (k === 'phr') return '<div class="phr">' + b[1].map(p => '<div class="card ph"><p class="eyebrow">' + esc(p[0]) + '</p><p class="ph-q"><span>' + md(p[1]) + '</span><span>' + md(p[2]) + '</span></p><p class="small">' + md(p[3]) + '</p></div>').join('') + '</div>';
  if (k === 'conf') return '<div class="confs">' + b[1].map(c => '<details class="conf"><summary><span class="eyebrow">If you are thinking</span><span class="cf-q">' + md(c[0]) + '</span><span class="cf-t small muted">Tap to see the correction</span></summary><div class="cf-a"><p><b>Remember:</b> ' + md(c[1]) + '</p>' + (c[2] ? '<button class="btn ghost sm" data-go="' + esc(c[2]) + '">Open the lesson</button>' : '') + '</div></details>').join('') + '</div>';
  if (k === 'links') return '<div class="tablewrap"><table class="t"><thead><tr><th>If the question is…</th><th>Go to</th></tr></thead><tbody>' + b[1].map(r => '<tr class="click" data-go="' + esc(r[1]) + '"><td>' + md(r[0]) + '</td><td><b>' + esc(r[2]) + ' →</b></td></tr>').join('') + '</tbody></table></div>';
  if (k === 'legacyAg') return legacyAg();
  if (k === 'gallery') return '<div class="grid3">' + D.deals.map(d => '<div class="card"><p class="eyebrow">' + esc(d[3]) + '</p><h3>' + esc(d[0]) + '</h3><p class="small"><b>' + esc(d[1]) + '</b></p><p class="small muted">' + esc(d[2]) + '</p><p class="small" style="margin-top:.3rem">' + esc(d[4]) + '</p><p style="margin-top:.4rem">' + pageChips([d[5]]) + '</p></div>').join('') + '</div>';
  return '';
}
function legacyAg() {
  const A = D.att;
  return '<h3>How the three agencies score a hybrid: summary</h3>' + table(D.agencies.cols, D.agencies.rows) +
    '<h3 style="margin-top:1rem">Three instruments, three agencies (issuer rated BBB)</h3>' + table(['Instrument', 'S&P', 'Moody’s', 'Fitch'], D.threeInstr) +
    '<h3 style="margin-top:1rem">AT&T 2022: adjusted EBITDA</h3>' + table(['Line', '$m'], A.ebitda.map(r => [r[0], r[1].toLocaleString('en-GB', { minimumFractionDigits: 1 })]), A.note) +
    '<h3 style="margin-top:1rem">Chapters to play</h3><div class="reads">' + [[50, 0], [51, 0], [52, 0], [43, 0], [44, 0], [57, 2]].map(r => readCard(r[0], r[1])).join('') + '</div>';
}

/* calculators */
function sl(id, label, min, max, step, val, unit) { return '<label class="cl">' + esc(label) + ' <b data-v="' + id + '">' + val + (unit || '') + '</b><input type="range" data-k="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"></label>'; }
function rd(id, label, opts, val) { const nm = id + Math.random().toString(36).slice(2, 7); return '<fieldset class="cf"><legend>' + esc(label) + '</legend><div class="toggles">' + opts.map(o => '<label class="tog"><input type="radio" data-k="' + id + '" name="' + nm + '" value="' + o[0] + '"' + (o[0] === val ? ' checked' : '') + '><span>' + esc(o[1]) + '</span></label>').join('') + '</div></fieldset>'; }
function out(rows) { return '<div class="tablewrap"><table class="t"><tbody>' + rows.map(r => '<tr' + (r[2] ? ' class="hl"' : '') + '><td>' + md(r[0]) + '</td><td class="n">' + md(r[1]) + '</td></tr>').join('') + '</tbody></table></div>'; }
function barsOut(rows, unit, ref) { const mx = Math.max.apply(null, rows.map(r => r[1]).concat(ref || 0)) || 1; return '<div class="cbars">' + rows.map(r => '<div class="cb-r"><span class="cb-l">' + md(r[0]) + '</span><span class="cb-t"><i class="' + cls(r[2]) + '" style="width:' + Math.max(2, r[1] / mx * 100).toFixed(1) + '%"></i></span><b class="cb-v">' + r[1].toFixed(2) + esc(unit) + '</b></div>').join('') + '</div>'; }

function barsN(rows, title) { const mx = Math.max.apply(null, rows.map(r => Math.abs(r[1]))) || 1; return '<div class="cbars">' + (title ? '<p class="je-h">' + md(title) + '</p>' : '') + rows.map(r => '<div class="cb-r"><span class="cb-l">' + md(r[0]) + '</span><span class="cb-t"><i class="' + cls(r[1] < 0 ? 'li' : r[2]) + '" style="width:' + Math.max(2, Math.abs(r[1]) / mx * 100).toFixed(1) + '%"></i></span><b class="cb-v">' + fmt(r[1]) + '</b></div>').join('') + '</div>'; }
const CALC = {
  gw: { t: 'Goodwill calculator: the NCI choice', d: 'Move the sliders. The parent’s goodwill never depends on how NCI is measured; measuring NCI at fair value only adds the outsiders’ own goodwill.',
    c: () => sl('C', 'Consideration paid by the parent', 600, 1600, 10, 1000) + sl('p', 'Stake bought (%)', 51, 100, 1, 80, '%') + sl('N', 'Identifiable net assets at fair value', 500, 1400, 10, 960) + sl('F', 'Fair value of the NCI stake', 0, 600, 5, 230),
    r: v => { const n = 1 - v.p / 100, share = n * v.N, gP = v.C + share - v.N, gF = v.C + v.F - v.N; return out([['NCI at share of net assets', fmt(share, 1)], ['Goodwill, NCI at share of net assets (partial)', fmt(gP, 1), 1], ['Goodwill, NCI at fair value (full; always under US GAAP)', fmt(gF, 1), 1], ['of which the NCI’s own goodwill', fmt(gF - gP, 1)]]) + (gP < 0 ? '<p class="small"><b>Negative goodwill</b>: a bargain purchase gain in profit after reassessing the fair values.</p>' : ''); } },
  defacto: { t: 'De facto control: share of votes actually cast', d: 'A holder below 50% can still win every vote if enough others stay away. Share of votes cast = stake ÷ turnout.',
    c: () => sl('s', 'Your stake (%)', 20, 50, 1, 38, '%') + sl('t', 'Turnout at meetings (% of all votes)', 40, 100, 1, 70, '%') + sl('o', 'Largest other holder (%)', 1, 40, 1, 5, '%'),
    r: v => { const t = Math.max(v.t, v.s), share = v.s / t * 100, ok = share > 50; return out([['Share of votes cast', share.toFixed(1) + '%', 1], ['Others who vote (% of all votes)', (t - v.s).toFixed(0) + '%'], ['Largest other holder', v.o + '%']]) + '<p class="small"><b>' + (ok ? 'You carry the vote at this turnout.' : 'You can be outvoted at this turnout.') + '</b> ' + (ok && v.o < v.s / 2 ? 'With dispersed, unorganised others this points to IFRS control (IFRS 10.B41–B42); US GAAP still needs a majority of votes, so it would be the equity method there.' : ok ? 'But a large other holder could organise opposition: IFRS looks at how organised the others are, not just one turnout.' : 'No de facto power on these facts under IFRS; equity method under both frameworks if you have significant influence.') + '</p>'; } },
  hlbv: { t: 'HLBV: who would get what if the entity were liquidated at book value?', d: 'Investor I put in 600 with an 8% simple preferred return, D put in 400; after I’s capital and preference and D’s capital, the rest is split 50:50. Each year’s income is the change in what each would get.',
    c: () => sl('r', 'I’s preferred return (%)', 0, 15, 1, 8, '%') + sl('a', 'Profit in year 1', -200, 400, 10, 40) + sl('b', 'Profit in year 2', -200, 600, 10, 260),
    r: v => { const claim = (bv, yrs) => { const pref = 600 + 600 * v.r / 100 * yrs; let I = Math.min(bv, pref), rest = bv - I; let Dd = Math.min(Math.max(rest, 0), 400); rest -= Dd; if (rest > 0) { I += rest / 2; Dd += rest / 2; } return [I, Dd]; };
      const b1 = 1000 + v.a, b2 = b1 + v.b, c1 = claim(b1, 1), c2 = claim(b2, 2);
      return table(['', 'Book value', 'I would get', 'D would get', 'I’s income', 'D’s income'], [['Start', '1,000', '600', '400', '', ''], ['Year 1', fmt(b1), fmt(c1[0]), fmt(c1[1]), fmt(c1[0] - 600), fmt(c1[1] - 400)], ['Year 2', fmt(b2), fmt(c2[0]), fmt(c2[1]), fmt(c2[0] - c1[0]), fmt(c2[1] - c1[1])]], 'Ownership percentages never appear: the waterfall decides. A junior holder can book a loss in a profitable year.'); } },
  ncput: { t: 'Put over NCI: the IFRS liability and its two methods', d: 'The parent writes a put letting the NCI sell its stake for a fixed price. IFRS records the present value of the price as a liability on day one, whichever method it uses for the NCI itself.',
    c: () => sl('K', 'Strike price', 150, 450, 5, 300) + sl('y', 'Years to exercise', 1, 6, 1, 3) + sl('r', 'Discount rate (%)', 2, 12, 0.5, 6, '%') + sl('N', 'NCI carrying amount', 100, 400, 5, 240) + rd('m', 'IFRS method for the NCI', [['a', '(a) Anticipated acquisition'], ['b', '(b) Present access']], 'a'),
    r: v => { const pv = v.K / Math.pow(1 + v.r / 100, v.y), i1 = pv * v.r / 100; let rows = [['Day-one liability (strike ÷ (1 + rate)^years)', fmt(pv, 1), 1], ['Interest in year 1', fmt(i1, 1)], ['Liability at end of year 1', fmt(pv + i1, 1)]];
      rows = rows.concat(v.m === 'a' ? [['NCI derecognised', fmt(v.N, 1)], ['Parent equity debited for the difference', fmt(pv - v.N, 1)], ['Profit attributed to NCI', 'none: treated as already bought']] : [['NCI stays in equity', fmt(v.N, 1)], ['Other parent equity debited', fmt(pv, 1)], ['Profit attributed to NCI', 'its normal share']]);
      return out(rows) + '<p class="small">Under US GAAP a put inside the shares makes the NCI redeemable (temporary equity, accreted to the redemption amount); a freestanding put is an ASC 480 liability at fair value.</p>'; } },
  ag29: { t: 'Guaranteed distributions (IAS 32.AG29): splitting the sponsor’s money', d: 'A sponsor pays for shares in a subsidiary and a group company guarantees a fixed distribution each year. Under IFRS the guaranteed stream is a liability; only the rest is NCI.',
    c: () => sl('P', 'Sponsor pays', 500, 2000, 50, 1000) + sl('g', 'Guaranteed distribution each year', 0, 150, 5, 70) + sl('n', 'Years guaranteed', 1, 30, 1, 10) + sl('r', 'Discount rate (%)', 3, 12, 0.5, 7, '%'),
    r: v => { const a = v.g * (1 - Math.pow(1 + v.r / 100, -v.n)) / (v.r / 100), L = Math.min(a, v.P); return out([['Liability: present value of the guaranteed stream', fmt(L, 1), 1], ['NCI: the remainder', fmt(v.P - L, 1), 1], ['Interest in year 1', fmt(L * v.r / 100, 1)]]) + '<p class="small">US GAAP keeps the whole stake in NCI and assesses the guarantee as a separate contract. Agencies would add the guaranteed stream to debt too.</p>'; } },
  ladder: { t: 'Selling part of a subsidiary: keep control or lose it', d: 'Parent owns a share of a subsidiary with net assets of 1,200 in the group accounts. Choose what is sold and whether control survives.',
    c: () => sl('o', 'Parent’s holding before (%)', 51, 100, 1, 80, '%') + sl('x', 'Percentage of the subsidiary sold', 1, 80, 1, 50, '%') + sl('P', 'Sale price', 100, 1500, 10, 700) + sl('F', 'Fair value of the stake kept (if control is lost)', 0, 1200, 10, 420) + sl('O', 'Parent’s OCI on the subsidiary (e.g. currency)', -100, 200, 5, 60) + rd('k', 'After the sale', [['lost', 'Control lost'], ['kept', 'Control kept']], 'lost'),
    r: v => { const NA = 1200, NCI = NA * (1 - v.o / 100), x = Math.min(v.x, v.o); if (v.k === 'kept' && v.o - x <= 50) return '<p class="small"><b>The parent would hold ' + (v.o - x) + '%.</b> At 50% or less control is unlikely by votes alone; choose “Control lost” or sell less.</p>';
      if (v.k === 'kept') { const add = NA * x / 100; return out([['NCI increases by the share of net assets sold', fmt(add), 1], ['Parent equity takes the rest (price − that)', fmt(v.P - add), 1], ['Gain in profit', 'none: equity transaction'], ['OCI', 'reattributed in part to NCI, not recycled']]); }
      const g = v.P + v.F + NCI - NA + v.O; return out([['Proceeds', fmt(v.P)], ['+ fair value of the stake kept', fmt(v.F)], ['+ NCI derecognised', fmt(NCI)], ['− net assets derecognised', fmt(-NA)], ['+ OCI recycled to profit', fmt(v.O)], ['Gain in profit or loss', fmt(g), 1]]) + '<p class="small">The stake kept starts again at fair value, as an associate, joint venture or investment.</p>'; } },
  eqloss: { t: 'Equity-method losses: when the stake hits zero', d: 'Losses first reduce the stake, then long-term loans that are part of the net investment; anything beyond is tracked off the books until profits return.',
    c: () => sl('S', 'Carrying amount of the stake', 0, 300, 5, 100) + sl('L', 'Long-term loan to the investee', 0, 200, 5, 80) + sl('X', 'Share of loss this year', 0, 500, 5, 230) + sl('Y', 'Share of profit next year', 0, 300, 5, 70),
    r: v => { const s1 = Math.min(v.X, v.S), l1 = Math.min(v.X - s1, v.L), memo = v.X - s1 - l1, rec = Math.max(0, v.Y - memo); return out([['Loss taken against the stake', fmt(s1)], ['Loss taken against the loan', fmt(l1)], ['Held in a memorandum account (not recognised)', fmt(memo), 1], ['Next year: profit first absorbed by memo losses', fmt(Math.min(v.Y, memo))], ['Profit recognised next year', fmt(rec), 1]]) + '<p class="small">Recognised profit restores the loan first, then the stake (reverse order). If the investor has guaranteed the investee’s debts, losses continue as a liability.</p>'; } },
  hybrid: { t: 'Hybrid scorer: the accounts and the three agencies', d: 'Set the terms of a hybrid issued by a BBB company. Each answer shows the reason, so you can see which single feature moves it.',
    c: () => rd('iss', 'Issuer', [['par', 'Parent'], ['sub', 'Subsidiary']], 'par') + rd('mat', 'Maturity', [['perp', 'Perpetual'], ['60', '60-year'], ['10', 'Fixed within 10 years']], 'perp') + rd('def', 'Payments', [['nc', 'Non-cumulative, skippable'], ['cu', 'Cumulative, deferrable 5+ years'], ['mand', 'Must be paid']], 'nc') + rd('su', 'Step-up above 100bp', [['0', 'None'], ['10', 'At year 10'], ['25', 'At year 25']], '0') + rd('put', 'Holder put for cash', [['n', 'No'], ['y', 'Yes, from year 5']], 'n') + rd('trg', 'Downgrade trigger or forced redemption', [['n', 'No'], ['y', 'Yes']], 'n') + rd('hold', 'Holders', [['many', 'Widely placed'], ['few', 'One or two investors']], 'many') + rd('mc', 'Mandatory conversion into a fixed number of shares within 3 years', [['n', 'No'], ['y', 'Yes']], 'n'),
    r: v => {
      const em = Math.min(v.mat === 'perp' ? 999 : +v.mat, v.su === '0' ? 999 : +v.su, v.put === 'y' ? 5 : 999), R = [];
      let sp, mo, fi, ifrs, us;
      if (v.mc === 'y') { sp = ['High: 0% debt', 'Converts into shares within three years']; mo = ['Basket H: 100% equity', 'Fixed number of shares within three years']; fi = ['Up to 100%', 'Mandatory conversion']; }
      else {
        const kill = v.put === 'y' ? 'holder put' : v.trg === 'y' ? 'credit-linked trigger' : v.def === 'mand' ? 'no ability to defer' : '';
        sp = kill ? ['None: 100% debt', 'Disqualified by the ' + kill] : v.hold === 'few' ? ['None: 100% debt', 'One or two investors (paragraph 20)'] : v.iss === 'sub' ? ['None at group level', 'A subsidiary issue counts only if its loss absorption helps the group'] : em > 20 ? ['Intermediate: 50% debt', em >= 999 ? 'Over 20 years to effective maturity, for life' : 'Until year ' + (em - 20) + ', when 20 years remain to the effective maturity (year ' + em + ')'] : ['None: 100% debt', 'Effective maturity at year ' + em + ' is under 20 years away'];
        mo = kill ? ['Basket L: 0% equity', 'Disqualified by the ' + kill] : v.iss === 'sub' ? ['Typically none', 'Structurally senior to the parent’s creditors'] : em < 30 ? ['Basket L: 0% equity', 'Effective maturity under 30 years (a step-up makes the call the maturity)'] : ['Basket M: 50% equity', em >= 999 ? 'Perpetual with an unrestricted skip' : 'Until 10 years remain'];
        fi = kill ? ['0% equity credit', 'Disqualified by the ' + kill] : v.iss === 'sub' ? ['Not automatic', 'Must not subordinate the parent’s senior debt or stop dividends to it'] : em <= 5 ? ['0%', 'Less than five years remain'] : [v.def === 'nc' && em >= 999 ? 'Up to 100%' : '50%', (v.def === 'cu' ? 'Cumulative caps credit at 50%; ' : '') + (em >= 999 ? 'perpetual' : 'until year ' + (em - 5))];
      }
      if (v.mc === 'y') ifrs = 'Equity (fixed number of shares)'; else if (v.mat !== 'perp' || v.put === 'y' || v.def === 'mand' || v.trg === 'y') ifrs = 'Liability' + (v.def !== 'mand' && v.mat !== 'perp' ? ' (fixed redemption date)' : v.put === 'y' ? ' (holder can demand cash)' : v.trg === 'y' ? ' (redemption on an event outside the issuer’s control)' : ' (payments unavoidable)'); else ifrs = 'Equity (step-ups and incentives are ignored)';
      if (v.iss === 'sub' && ifrs.indexOf('Equity') === 0) ifrs = 'NCI in equity, unless the group must pay';
      if (v.mc === 'y') us = 'Equity'; else if (v.mat !== 'perp') us = 'Liability (mandatorily redeemable)'; else if (v.put === 'y' || v.trg === 'y') us = 'Temporary equity for an SEC registrant (redemption outside the issuer’s control)'; else us = v.iss === 'sub' ? 'NCI in equity' : 'Equity';
      return table(['Who', 'Answer', 'Why'], [['IFRS', ifrs, ''], ['US GAAP', us, ''], ['S&P', sp[0], sp[1]], ['Moody’s', mo[0], mo[1]], ['Fitch', fi[0], fi[1]]], 'Simplified for a BBB issuer; real assessments weigh more terms. Try adding a 150bp step-up at year 25: the accounts do not move, S&P content ends at year 5.');
    } },
  lens: { t: 'Adjusted-leverage calculator: one deal, eight lenses', d: 'A parent sells a stake in its asset company and repays debt with the cash. Each lens is a way an agency might treat the sponsor’s stake; watch how far each pulls back towards the starting multiple.',
    c: () => sl('D', 'Parent debt before', 1000, 6000, 100, 3000) + sl('E', 'Group EBITDA', 500, 2000, 50, 1000) + sl('e', 'AssetCo EBITDA', 50, 600, 10, 200) + sl('s', 'Stake sold (%)', 10, 49, 1, 49, '%') + sl('P', 'Cash received (repays debt)', 0, 2500, 50, 1000),
    r: v => { const s = v.s / 100, d1 = Math.max(0, v.D - v.P), m = (a, b) => b > 0 ? a / b : 0, L = [['Before the deal', m(v.D, v.E), 'hv'], ['Accounts: stake as equity (NCI)', m(d1, v.E), 'eq'], ['EBITDA less the sponsor’s share', m(d1, v.E - s * v.e), 'eq'], ['Proportionate consolidation', m(d1, v.E - s * v.e), 'eq'], ['Equity method (AssetCo out)', m(d1, v.E - v.e), 'te'], ['Equity method + dividends received', m(d1, v.E - v.e + (1 - s) * v.e), 'te'], ['Stake half debt', m(d1 + v.P / 2, v.E), 'te'], ['Stake all debt', m(d1 + v.P, v.E), 'li']];
      return barsOut(L.map(x => [x[0], x[1], x[2]]), '×') + '<p class="small">Default numbers give the worked example: 3.0 before; 2.0 in the accounts; 2.22 on attributable or proportionate EBITDA (2,000 ÷ 902); 2.5 under the equity method (2,000 ÷ 800); 2.22 with the 102 of dividends; 2.5 half debt; 3.0 all debt.</p>'; } },
  notch: { t: 'Notching ladder: from issuer rating to the preferred', d: 'Pick the issuer rating and the notches taken off. The preferred’s rating, and whether it is still investment grade, follow.',
    c: () => rd('ag', 'Scale', [['sp', 'S&P / Fitch'], ['m', 'Moody’s']], 'sp') + sl('i', 'Issuer rating (notches above BBB−)', 0, 6, 1, 1) + sl('n', 'Notches for subordination and deferral', 1, 4, 1, 2),
    r: v => { const sc = v.ag === 'm' ? ['Ba3', 'Ba2', 'Ba1', 'Baa3', 'Baa2', 'Baa1', 'A3', 'A2', 'A1', 'Aa3'] : ['BB−', 'BB', 'BB+', 'BBB−', 'BBB', 'BBB+', 'A−', 'A', 'A+', 'AA−'], ii = 2 + v.i + 1, pi = Math.max(0, ii - v.n);
      return '<div class="nladder">' + sc.slice().reverse().map((g, j) => { const idx = sc.length - 1 - j; return '<div class="nl-r' + (idx === 3 ? ' ig' : '') + '"><span class="nl-g">' + g + '</span><span class="nl-i">' + (idx === ii ? '<em>Issuer and senior bonds</em>' : '') + (idx === pi ? '<em class="pf">Preferred</em>' : '') + '</span></div>'; }).join('') + '</div><p class="small"><b>Preferred: ' + sc[pi] + ' — ' + (pi >= 3 ? 'investment grade' : 'speculative grade') + '.</b> AT&T: BBB issuer, two notches, BB+ preferred at S&P; BBB+ at Fitch gives BBB−. The investment-grade line is the bold rule under ' + sc[3] + '.</p>'; } },
  h_classify: { t: 'Holder classifier: the labels for your term sheet', d: 'Choose the terms of the preference share you hold. The IFRS 9 and US GAAP labels update, each with its reason.',
    c: () => rd('f', 'Who can force the money back?', [['none', 'Nobody: perpetual'], ['ev', 'Only on a change of control'], ['hold', 'The holder, by a put'], ['date', 'Fixed redemption date']], 'none') + rd('dv', 'Dividends', [['disc', 'Discretionary'], ['fix', 'Fixed and must be paid']], 'disc') + rd('cv', 'Conversion into ordinary shares', [['no', 'None'], ['fix', 'A fixed number'], ['var', 'A variable number worth a fixed amount']], 'no') + rd('ls', 'Are the ordinary shares listed?', [['y', 'Yes'], ['n', 'No']], 'n') + rd('in', 'Why you hold it', [['col', 'To collect the cash flows'], ['cs', 'To collect and sell'], ['tr', 'To trade']], 'col'),
    r: v => {
      let I, Ir, U, Ur;
      const eqIss = v.f === 'none' && v.dv === 'disc' && v.cv !== 'var';
      if (eqIss) { I = v.in === 'tr' ? 'FVTPL' : 'FVTPL, or FVOCI by election'; Ir = 'The issuer has no obligation to pay cash and any conversion is fixed for fixed, so this is an equity instrument of the issuer. The only choice is the FVOCI election, closed for trading holdings.'; }
      else {
        const fail = v.cv === 'fix' ? 'conversion into a fixed number of shares links the return to the share price' : v.dv === 'disc' ? 'discretionary dividends are not interest on the principal' : '';
        if (fail) { I = 'FVTPL'; Ir = 'Not equity for the issuer, so the SPPI test applies, and it fails: ' + fail + '.'; }
        else { I = v.in === 'col' ? 'Amortised cost' : v.in === 'cs' ? 'FVOCI (debt, recycled)' : 'FVTPL'; Ir = 'Not equity for the issuer; fixed dividends ' + (v.cv === 'var' ? 'and shares used only as currency (worth the amount owed) ' : '') + 'pass SPPI, so the business model decides.'; }
      }
      const debt = v.f === 'date' || v.f === 'hold';
      if (!debt) {
        U = v.ls === 'y' ? 'Equity security at FV-NI' : 'Equity security: measurement alternative';
        Ur = 'You cannot force redemption now or with time' + (v.f === 'ev' ? ' (a change of control is outside your control: if it happens, the share becomes a debt security)' : '') + '. ' + (v.cv === 'no' ? '' : 'The conversion right stays inside an equity host. ') + (v.ls === 'y' ? 'A readily determinable fair value means FV-NI.' : 'No readily determinable fair value: cost, less impairment, adjusted for observable prices.');
      } else if (v.in === 'tr') { U = 'Debt security: trading'; Ur = 'You can force the cash back, so it is a debt security; trading puts the whole at FV-NI and nothing is separated.'; }
      else if (v.cv === 'fix') {
        U = v.ls === 'y' ? 'AFS host + separated derivative' : 'AFS, nothing separated';
        Ur = 'A debt security, never HTM because it converts. ' + (v.ls === 'y' ? 'Listed shares make the conversion feature net settleable, so it is lifted out of the debt host.' : 'Unlisted shares: the conversion feature cannot be settled net, so it is not a derivative.') + (v.f === 'hold' ? ' The fair value option is closed: an SEC issuer shows this in temporary equity.' : ' The fair value option is an alternative.');
      } else { U = v.in === 'col' ? 'Debt security: HTM (or AFS)' : 'Debt security: AFS'; Ur = 'You can force the cash back, so it is a debt security; with no conversion right it can be held to maturity if you intend and are able to.'; }
      return table(['Framework', 'Label', 'Why'], [['IFRS 9', '**' + I + '**', Ir], ['US GAAP', '**' + U + '**', Ur]], 'Change one term at a time to see which fact moves which framework.');
    } },
  h_mirror: { t: 'Four seats, one contract', d: 'Pick a design. The four cards show what the IFRS issuer, the IFRS 9 investor, the US issuer and the US investor each record.',
    c: () => rd('d', 'Design', [['p', 'Perpetual, discretionary dividends'], ['r', 'Redeemable on a fixed date'], ['h', 'Holder can redeem'], ['c', 'Redeemable on a change of control'], ['pc', 'Perpetual, converts into a fixed number'], ['cb', 'Convertible bond']], 'p'),
    r: v => {
      const M = { p: [['Equity', 'eq', 'No obligation to pay'], ['FVTPL or FVOCI by election', 'hv', 'Equity of the issuer'], ['Equity', 'eq', 'No redemption feature'], ['Equity security: FV-NI or measurement alternative', 'hv', 'Investor cannot force cash']],
        r: [['Liability', 'li', 'Must pay on the date'], ['Amortised cost, if SPPI and held to collect', 'hv', 'Fixed dividends and par repayment'], ['Liability (ASC 480)', 'li', 'Mandatorily redeemable'], ['Debt security: HTM or AFS', 'hv', 'It must be redeemed']],
        h: [['Liability', 'li', 'Holder can demand cash'], ['SPPI test: amortised cost or FVTPL', 'hv', 'Depends on the dividends'], ['Temporary equity (SEC)', 'te', 'Redemption outside the issuer’s control'], ['Debt security', 'hv', 'Investor can force redemption']],
        c: [['Liability', 'li', 'Event outside the issuer’s control'], ['Usually FVTPL', 'hv', 'Discretionary dividends fail SPPI'], ['Temporary equity (SEC)', 'te', 'Contingent redemption'], ['Equity security until triggered', 'hv', 'Then a debt security']],
        pc: [['Equity', 'eq', 'Fixed for fixed, no obligation'], ['FVTPL or FVOCI by election', 'hv', 'Equity of the issuer'], ['Equity', 'eq', 'No redemption'], ['Equity security, option inside', 'hv', 'Clearly and closely related to an equity host']],
        cb: [['Liability + equity (split)', 'sp', 'Bond 92.4, option 7.6'], ['FVTPL', 'hv', 'Fails SPPI: whole bond'], ['One liability', 'li', 'No split for most convertibles'], ['AFS host + derivative (or trading)', 'dv', 'Host 92.4, option 7.6; never HTM']] }[v.d];
      const seats = ['IFRS issuer', 'IFRS 9 investor', 'US issuer', 'US investor'];
      const same = (M[0][0] === 'Equity' && /Equity security|FVOCI/.test(M[1][0])) ? 'Both sides see equity here.' : 'The two sides give different kinds of answer: the issuer a caption, the investor a measurement label.';
      return '<div class="lgrid">' + M.map((m, i) => '<div class="card"><p class="eyebrow">' + seats[i] + '</p><p><span class="tag wrap ' + cls(m[1]) + '">' + esc(m[0]) + '</span></p><p class="small">' + esc(m[2]) + '</p></div>').join('') + '</div><p class="small">' + same + '</p>';
    } },
  h_routes: { t: 'Five routes for one perpetual preference share', d: 'Bought for 1,000. Set the dividend, the year-1 fair value and the sale price at the end of year 2. The cash is the same in every route; watch where and when the gains land.',
    c: () => sl('d', 'Dividend each year', 0, 150, 5, 70) + sl('f', 'Fair value at end of year 1', 800, 1250, 10, 1040) + sl('s', 'Sale price at end of year 2', 800, 1300, 10, 1100) + rd('o', 'US unlisted: observable price for a similar security in year 1?', [['y', 'Yes'], ['n', 'No']], 'n') + rd('m', 'US unlisted: impairment indicator if the value falls?', [['y', 'Yes'], ['n', 'No']], 'y'),
    r: v => {
      const fv = [2 * v.d + v.s - 1000];
      const R = [['IFRS 9 FVTPL', v.d + v.f - 1000, '–', v.d + v.s - v.f, '–', v.f], ['IFRS 9 FVOCI', v.d, v.f - 1000, v.d, v.s - v.f, v.f], ['US FV-NI (listed)', v.d + v.f - 1000, '–', v.d + v.s - v.f, '–', v.f]];
      let ma, why;
      if (v.o === 'y') { ma = [v.d + v.f - 1000, v.d + v.s - v.f, v.f]; why = 'An observable price remeasures it to fair value, up or down.'; }
      else if (v.f < 1000 && v.m === 'y') { ma = [v.d + v.f - 1000, v.d + v.s - v.f, v.f]; why = 'The indicator triggers a write-down to fair value.'; }
      else { ma = [v.d, v.d + v.s - 1000, 1000]; why = v.f < 1000 ? 'No indicator, so it stays at cost: the fall waits for the sale.' : 'No observable price, so it stays at cost: the gain waits for the sale.'; }
      R.push(['US measurement alternative', ma[0], '–', ma[1], '–', ma[2]]);
      const f = x => typeof x === 'number' ? fmt(x) : x;
      const tot = R.map(r => [r[0], r[1] + r[3]]);
      return table(['Route', 'Year 1 profit', 'Year 1 OCI', 'Year 2 profit', 'Year 2 OCI', 'Carrying amount, year 1', 'Total profit'], R.map(r => [r[0], f(r[1]), f(r[2]), f(r[3]), f(r[4]), f(r[5]), '**' + fmt(r[1] + r[3]) + '**'])) +
        barsN(tot.map((t, i) => [t[0], t[1], i === 1 ? 'te' : 'li']), 'Total profit over two years') +
        '<p class="small"><b>Measurement alternative:</b> ' + why + ' <b>FVOCI:</b> the ' + fmt(v.s - 1000) + ' change in value never reaches profit; it moves from the OCI reserve to retained earnings on sale. Every route except FVOCI totals ' + fmt(fv[0]) + '.</p>';
    } },
  h_eir: { t: 'Redeemable preference bought at a discount', d: 'Set the price, dividend, years to redemption at par of 1,000 and the year-1 fair value. Fixed cumulative dividends give one answer; discretionary dividends split the frameworks.',
    c: () => sl('p', 'Price paid', 850, 1050, 5, 950) + sl('c', 'Dividend rate (%)', 0, 10, 0.5, 6, '%') + sl('n', 'Years to redemption', 1, 10, 1, 3) + sl('f', 'Fair value at end of year 1', 850, 1100, 5, 970) + rd('k', 'Dividends', [['fix', 'Fixed and cumulative'], ['disc', 'Discretionary']], 'fix'),
    r: v => {
      const C = 1000 * v.c / 100, pv = r => { let s = 0; for (let t = 1; t <= v.n; t++) s += (C + (t === v.n ? 1000 : 0)) / Math.pow(1 + r, t); return s; };
      let lo = -0.5, hi = 1; for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (pv(m) > v.p) lo = m; else hi = m; } const e = (lo + hi) / 2;
      if (v.k === 'fix') {
        const rows = []; let o = v.p; for (let t = 1; t <= v.n; t++) { const inc = o * e, cl = t === v.n ? 1000 : o + inc - C; rows.push([String(t), fmt(o, 1), fmt(inc, 1), fmt(C, 1), fmt(cl, 1)]); o = o + inc - C; }
        const ac1 = v.p * (1 + e) - C;
        return out([['Effective rate', (e * 100).toFixed(2) + '%', 1], ['Year-1 income, IFRS amortised cost and US HTM or AFS', fmt(v.p * e, 1), 1], ['US AFS only: OCI in year 1 (fair value less amortised cost)', fmt(v.f - ac1, 1)]]) + table(['Year', 'Opening', 'Income', 'Dividend', 'Closing'], rows, 'Income = opening × effective rate; the discount (or premium) unwinds to 1,000 at redemption.');
      }
      const a = Math.pow(1000 / v.p, 1 / v.n) - 1, acc = v.p * a, ac = v.p + acc;
      return out([['IFRS 9: FVTPL profit (dividend + fair value change)', fmt(C + v.f - v.p, 1), 1], ['US AFS: accretion rate on the redemption amount only', (a * 100).toFixed(2) + '%'], ['US AFS: profit (accretion + dividend declared)', fmt(acc + C, 1), 1], ['US AFS: amortised cost at year end', fmt(ac, 1)], ['US AFS: OCI (fair value less amortised cost)', fmt(v.f - ac, 1)]]) + '<p class="small">Discretionary dividends fail SPPI, so IFRS puts the whole change in profit. US GAAP still sees a debt security; only the redemption is contractual, so it accretes the discount alone and puts the rest in OCI. Dividends are assumed declared.</p>';
    } },
  h_cb: { t: 'Convertible bond from purchase to the end', d: 'Face 100, 6% coupon, three years, converts into 4 shares; bought at 100 (US: host 92.4, option 7.6, 9% plain rate). Set the share price, bond value and host value each year.',
    c: () => sl('s1', 'Share price, year 1', 10, 40, 0.5, 26) + sl('b1', 'Whole bond value, year 1', 90, 160, 0.1, 112) + sl('h1', 'Host fair value, year 1', 85, 100, 0.1, 95) + sl('s2', 'Share price, year 2', 10, 40, 0.5, 28) + sl('b2', 'Whole bond value, year 2', 90, 160, 0.1, 115.2) + sl('h2', 'Host fair value, year 2', 85, 100, 0.1, 97.2) + sl('s3', 'Share price, year 3', 10, 40, 0.5, 30) + rd('e', 'Ending', [['m', 'Hold to maturity: convert if worth it'], ['x', 'Convert at the end of year 2']], 'm'),
    r: v => {
      const H0 = 92.405, O0 = 7.595, A = [H0, H0 * 1.09 - 6]; A.push(A[1] * 1.09 - 6); A.push(100);
      const H = [H0, v.h1, v.h2, 100], B = [100, Math.max(v.b1, 4 * v.s1, v.h1), Math.max(v.b2, 4 * v.s2, v.h2), Math.max(4 * v.s3, 100)];
      const clamp = B[1] !== v.b1 || B[2] !== v.b2;
      const yrs = v.e === 'm' ? 3 : 2, rows = [], tI = [0, 0], tO = [0];
      for (let t = 1; t <= yrs; t++) {
        let ip = 6 + B[t] - B[t - 1], int = A[t - 1] * 0.09, oc = (B[t] - H[t]) - (B[t - 1] - H[t - 1]), oci = (H[t] - A[t]) - (H[t - 1] - A[t - 1]), up = int + oc, conv = 0;
        if (v.e === 'x' && t === 2) { conv = 4 * v.s2 - B[2]; ip += conv; up += conv + (H[2] - A[2]); oci -= (H[2] - A[2]); }
        rows.push(['Year ' + t, fmt(ip, 1), fmt(int, 1), fmt(oc, 1), conv ? fmt(conv, 1) : '–', '**' + fmt(up, 1) + '**', fmt(oci, 1)]);
        tI[0] += ip; tI[1] += up; tO[0] += oci;
      }
      rows.push(['**Total**', '**' + fmt(tI[0], 1) + '**', '', '', '', '**' + fmt(tI[1], 1) + '**', fmt(tO[0], 1)]);
      const endv = v.e === 'm' ? (4 * v.s3 > 100 ? 'converts into shares worth ' + fmt(4 * v.s3, 1) : 'is repaid at 100: the option expires worthless') : 'converts into shares worth ' + fmt(4 * v.s2, 1) + ', against a bond worth ' + fmt(B[2], 1) + ': the gap is time value given up';
      return table(['', 'IFRS 9 profit', 'US interest at 9%', 'US option change', 'Conversion gain or loss', 'US profit', 'US OCI'], rows, 'The bond ' + endv + '. Cash in less cash out is the same total in both frameworks.') + (clamp ? '<p class="small"><b>Note:</b> a bond is never worth less than its shares or its host, so the value was raised to ' + fmt(B[1], 1) + ' and ' + fmt(B[2], 1) + '.</p>' : '');
    } },
  h_ecl: { t: 'Credit loss allowance on a held preference share or bond', d: 'Amortised cost 1,000. Set the year-end fair value, the probabilities of default and the loss if default happens. Each label gets its own allowance.',
    c: () => sl('f', 'Fair value at year end', 880, 1010, 5, 960) + sl('a', '12-month probability of default (%)', 0, 10, 0.5, 1, '%') + sl('b', 'Lifetime probability of default (%)', 0, 30, 0.5, 4, '%') + sl('g', 'Loss given default (%)', 10, 100, 5, 60, '%') + rd('s', 'Credit risk increased significantly since purchase?', [['n', 'No'], ['y', 'Yes']], 'n'),
    r: v => {
      const L12 = 1000 * v.a / 100 * v.g / 100, LL = 1000 * Math.max(v.a, v.b) / 100 * v.g / 100, I = v.s === 'y' ? LL : L12, gap = Math.max(0, 1000 - v.f), afs = Math.min(LL, gap);
      return out([['IFRS amortised cost: allowance (' + (v.s === 'y' ? 'lifetime' : '12-month') + ')', fmt(I, 1), 1], ['IFRS FVOCI debt: loss in profit / rest of the change in OCI', fmt(I, 1) + ' / ' + fmt(v.f - 1000 + I, 1)], ['US HTM (CECL): lifetime allowance from day one', fmt(LL, 1), 1], ['US AFS: allowance, capped at the fall below cost (' + fmt(gap) + ')', fmt(afs, 1), 1], ['FVTPL, trading, fair value option, FVOCI equity', 'none']]) + '<p class="small">' + (afs < LL ? 'The fair value floor binds: the AFS allowance cannot exceed 1,000 less fair value.' : 'The floor does not bind: the whole lifetime loss fits within the fall below cost.') + ' The 12-month figure is ' + fmt(L12, 1) + '; the lifetime figure is ' + fmt(LL, 1) + '.</p>';
    } },
  h_assoc: { t: 'Associate with preference shares', d: 'Part 1: your share of profit after dividends on cumulative preference shares held by others. Part 2: how losses run through your ordinary stake and the preference shares you hold.',
    c: () => sl('P', 'Associate’s profit', 0, 3000, 50, 1000) + sl('D', 'Dividend on others’ preference shares', 0, 300, 10, 100) + rd('k', 'Those preference shares are', [['c', 'Cumulative'], ['d', 'Non-cumulative, declared'], ['u', 'Non-cumulative, not declared']], 'c') + sl('s', 'Your stake in the ordinary shares (%)', 20, 50, 1, 30, '%') + sl('I', 'Your ordinary investment', 0, 200, 5, 50) + sl('H', 'Preference shares you hold (carrying amount)', 0, 200, 5, 40) + sl('L', 'Your share of losses', 0, 400, 5, 70),
    r: v => {
      const ded = v.k === 'u' ? 0 : v.D, sh = v.s / 100 * (v.P - ded), a = Math.min(v.L, v.I), b = Math.min(v.L - a, v.H), c = v.L - a - b;
      return out([['Share of profit: ' + v.s + '% × (' + fmt(v.P) + ' − ' + fmt(ded) + ')', fmt(sh, 1), 1], ['Losses against the ordinary investment', fmt(a)], ['Losses against the preference shares held', fmt(b)], ['Left unrecognised (unless you must fund)', fmt(c), 1]]) + barsN([['Ordinary investment', a, 'li'], ['Preference shares held', b, 'te'], ['Unrecognised', c, 'hv']], 'Where the losses go') + '<p class="small">' + (v.k === 'c' ? 'Cumulative dividends held by others come off whether or not declared.' : v.k === 'd' ? 'Non-cumulative dividends come off because they were declared.' : 'Non-cumulative and undeclared: nothing comes off.') + ' Losses run down the most junior claim first.</p>';
    } }
  ,
  i_split: { t: 'IFRS split of a redeemable or perpetual preference share', d: 'Set the proceeds, redemption amount, years (0 means perpetual), the market rate for a similar non-convertible instrument and how the dividend works. The liability is the present value of every payment the issuer cannot avoid; equity is the rest.',
    c: () => sl('P', 'Proceeds received', 50, 150, 0.5, 100) + sl('R', 'Redemption amount', 0, 150, 0.5, 100) + sl('n', 'Years to redemption (0 = perpetual)', 0, 15, 1, 5) + sl('r', 'Market rate (%)', 1, 15, 0.5, 8, '%') + sl('D', 'Annual dividend', 0, 15, 0.5, 8) + rd('k', 'The dividend is', [['disc', 'Discretionary'], ['mand', 'Mandatory (cumulative, must be paid)']], 'disc'),
    r: v => {
      const r = v.r / 100, n = v.n; let pvR = 0, pvD = 0;
      if (n > 0) { pvR = v.R / Math.pow(1 + r, n); pvD = v.k === 'mand' ? v.D * (1 - Math.pow(1 + r, -n)) / r : 0; } else { pvD = v.k === 'mand' ? v.D / r : 0; }
      const L = Math.min(v.P, pvR + pvD), E = v.P - L, i1 = L * r, cl = L + i1 - (v.k === 'mand' ? v.D : 0);
      return out([['Redemption: ' + fmt(v.R) + ' discounted ' + n + ' years at ' + v.r + '%', n > 0 ? fmt(pvR, 1) : 'none (perpetual)'], ['Dividends the issuer cannot avoid', fmt(pvD, 1)], ['**Liability**', fmt(L, 1), 1], ['**Equity**', fmt(E, 1), 1], ['Year-1 interest expense in P&L (liability × rate)', fmt(i1, 1)], ['Liability at end of year 1', fmt(cl, 1)]]) + barsN([['Liability', L, 'li'], ['Equity', E, 'eq']], 'How the proceeds split') +
        '<p class="small">' + (v.k === 'mand' ? 'Mandatory dividends are part of the liability, so they reduce it when paid and the interest runs through P&L.' : 'Discretionary dividends sit with the equity part and go straight to equity when declared.') + ' Defaults reproduce IAS 32 AG37: 100 redeemable in 5 years at 8% gives 68.1 and 31.9. Set rate 9% and the dividend mandatory to see P1 per 100: 96.11 and 3.89, which is 96,110 and 3,890 on 100,000. Under US GAAP none of this is split.</p>';
    } },
  i_tempeq: { t: 'US GAAP temporary equity: accrete or remeasure', d: 'An SEC registrant issues a redeemable share below its redemption amount. Choose whether redemption is probable and the policy. Increases go to retained earnings as deemed dividends, never to P&L.',
    c: () => sl('P', 'Carrying amount at issue (after costs)', 50, 100, 0.5, 90) + sl('R', 'Redemption amount', 80, 130, 0.5, 100) + sl('n', 'Years until the holder can redeem', 1, 10, 1, 2) + rd('pr', 'Is redemption probable?', [['y', 'Yes (only time must pass)'], ['n', 'No (depends on an unlikely trigger)']], 'y') + rd('m', 'Policy', [['acc', 'Accrete by the interest method'], ['imm', 'Remeasure to the redemption amount at once']], 'acc'),
    r: v => {
      if (v.pr === 'n') return out([['Carrying amount', fmt(v.P, 1), 1], ['Deemed dividends', '0']]) + '<p class="small">Not probable: the share stays at its initial amount. Reassess each period; once probable, start accreting.</p>';
      const g = v.R > v.P ? Math.pow(v.R / v.P, 1 / v.n) - 1 : 0; const rows = []; let o = v.P;
      for (let t = 1; t <= v.n; t++) { const c = v.m === 'imm' ? v.R : (t === v.n ? v.R : o * (1 + g)); rows.push([String(t), fmt(o, 2), fmt(c - o, 2), fmt(c, 2)]); o = c; if (v.m === 'imm') { for (let u = t + 1; u <= v.n; u++) rows.push([String(u), fmt(v.R, 2), '0.00', fmt(v.R, 2)]); break; } }
      return out([['Implied accretion rate', (g * 100).toFixed(2) + '%', 1], ['Total deemed dividends to retained earnings', fmt(Math.max(0, v.R - v.P), 2), 1]]) + table(['Year', 'Opening', 'Deemed dividend', 'Closing'], rows, 'Each deemed dividend reduces income available to ordinary shareholders in EPS. IFRS would instead show a liability with interest expense in P&L. Defaults: 90 to 100 over two years at 5.41%, closing 94.87 then 100.');
    } },
  i_conv: { t: 'Convertible preference share: conversion price and the split', d: 'A share redeemable at 100 unless converted into a fixed number of shares, with a mandatory dividend. A cheaper conversion price lets the issuer pay a lower dividend, so more of the 100 is equity.',
    c: () => sl('D', 'Mandatory annual dividend', 0, 8, 0.5, 5) + sl('r', 'Yield on similar non-convertible debt (%)', 3, 12, 0.5, 8, '%') + sl('n', 'Years to redemption', 1, 10, 1, 5),
    r: v => { const r = v.r / 100, pd = v.D * (1 - Math.pow(1 + r, -v.n)) / r, pr = 100 / Math.pow(1 + r, v.n), L = Math.min(100, pd + pr), E = 100 - L;
      return out([['Dividends: present value', fmt(pd, 1)], ['Redemption: 100 discounted', fmt(pr, 1)], ['**Liability**', fmt(L, 1), 1], ['**Equity (the conversion right)**', fmt(E, 1), 1]]) + barsN([['Liability', L, 'li'], ['Equity: conversion right', E, 'eq']], 'IFRS split of 100') + '<p class="small">Dividend 5 (conversion at a 25% premium) gives 88.0 and 12.0; dividend 3 (conversion at today’s price) gives 80.0 and 20.0. US GAAP: not split; temporary equity for an SEC registrant.</p>'; } },
  i_collar: { t: 'A collar on a mandatory conversion (PwC FG 7-6)', d: 'Move the share price at conversion. Below the floor price the holder gets a fixed number of shares; above the cap price a smaller fixed number; in between, shares worth a fixed amount.',
    c: () => sl('S', 'Share price at conversion', 20, 100, 0.5, 55) + sl('lo', 'Lower price (1 share below this)', 30, 60, 0.5, 50) + sl('hi', 'Upper price (fewer shares above this)', 55, 90, 0.5, 62.5),
    r: v => { const hi = Math.max(v.hi, v.lo + 0.5), nLo = 1, nHi = v.lo / hi; let sh, band; if (v.S <= v.lo) { sh = nLo; band = 'Fixed number (owner-like)'; } else if (v.S >= hi) { sh = nHi; band = 'Fixed number (owner-like)'; } else { sh = v.lo / v.S; band = 'Fixed value (lender-like)'; }
      return out([['Shares delivered', sh.toFixed(3), 1], ['Value delivered', fmt(sh * v.S, 2), 1], ['Band', band], ['Shares above the upper price', nHi.toFixed(3)]]) + barsN([['Value delivered', sh * v.S, sh * v.S === v.lo ? 'li' : 'eq'], ['Fixed value in the middle band', v.lo, 'hv']], 'Value to the holder') + '<p class="small">IFRS: the whole obligation is a liability (a variable number of shares), with the cap and floor as embedded derivatives. US GAAP: a liability under ASC 480 only if the fixed-value band was the predominant outcome at issue.</p>'; } },
  i_settle: { t: 'Five ways to pay one conversion', d: 'A perpetual share issued for 100 converts into 4 shares. Move the share price at conversion and choose how it is paid to see what the holder gets and where any excess over 100 lands.',
    c: () => sl('S', 'Share price at conversion', 15, 50, 0.5, 30) + rd('m', 'Settlement', [['phys', 'Physical: 4 new shares'], ['net', 'Net share'], ['cash', 'Net cash'], ['hold', 'Holder chooses'], ['iss', 'Issuer chooses']], 'phys'),
    r: v => { const val = 4 * v.S, ex = val - 100; let get, I, U;
      if (v.m === 'phys') { get = '4 shares worth ' + fmt(val, 1); I = 'Equity; nothing in P&L'; U = 'Equity; nothing in retained earnings'; }
      else if (v.m === 'net') { get = ex > 0 ? '100 cash + ' + (ex / v.S).toFixed(2) + ' shares (worth ' + fmt(ex, 1) + ')' : fmt(val, 1) + ' in cash (no gain)'; I = 'Liability: P&L ' + (ex >= 0 ? 'loss ' : 'gain ') + fmt(Math.abs(ex), 1); U = 'Temporary equity: ' + fmt(Math.max(0, ex), 1) + ' to retained earnings'; }
      else if (v.m === 'cash' || v.m === 'hold') { get = fmt(val, 1) + ' in cash'; I = 'Liability: P&L ' + (ex >= 0 ? 'loss ' : 'gain ') + fmt(Math.abs(ex), 1); U = 'Temporary equity: ' + fmt(Math.max(0, ex), 1) + ' to retained earnings (never below 100)'; }
      else { get = 'Issuer’s pick: 4 shares worth ' + fmt(val, 1) + ' or that in cash'; I = 'Equity if the share carries no other liability; otherwise a derivative liability'; U = 'Equity if nothing can force cash'; }
      return out([['Value of 4 shares', fmt(val, 1), 1], ['Holder receives', get], ['IFRS', I], ['US GAAP, SEC registrant', U]]) + barsN([['Value delivered', val, 'eq'], ['First recorded', 100, 'hv']], 'Value against the 100 recorded') + '<p class="small">Physical settlement never records the excess: existing shareholders bear it by dilution. In the cash routes the cash is the same; only the route of the excess differs.</p>'; } },
  i_f4f: { t: 'Fixed-for-fixed tester: add one clause to a plain warrant', d: 'Start with a warrant over 100 shares at $10. Choose one exercise trigger and one price adjustment to see the answer under US GAAP Step 1 and Step 2, IFRS, and the FASB’s November 2026 proposal.',
    c: () => rd('t', 'Exercise trigger (the door)', [['none', 'None'], ['ipo', 'Only after an IPO'], ['sales', 'Once own sales pass $100m'], ['price', 'Own share price above $15'], ['spx', 'S&P 500 up 500 points'], ['gold', 'Gold below a set level']], 'none') + rd('a', 'Price adjustment (the dial)', [['none', 'None'], ['split', 'Split / anti-dilution'], ['reset', 'Strike falls if share price falls'], ['rev', 'Strike cut after weak revenue'], ['down', 'Down-round reset'], ['fx', 'Strike in a foreign currency'], ['pct', '5% of shares outstanding'], ['time', 'Pre-set step-up over time'], ['holder', 'Terms differ by holder']], 'none'),
    r: v => { const s1 = (v.t === 'spx' || v.t === 'gold') ? 'Fails' : v.t === 'none' ? 'Skipped (no contingency)' : 'Passes';
      const s2m = { none: 'Passes', split: 'Passes', reset: 'Passes', rev: 'Fails', down: 'Set aside; deemed dividend when triggered', fx: 'Fails', pct: 'Fails', time: 'Passes', holder: 'Fails' };
      const ifm = { none: 'Equity', split: 'Equity', reset: 'Derivative liability', rev: 'Derivative liability', down: 'Derivative liability', fx: 'Derivative liability', pct: 'Derivative liability', time: 'Equity', holder: 'Derivative liability' };
      const prm = { none: 'Passes', split: 'Passes', reset: 'Passes', rev: 'Passes (own operations)', down: 'Passes; no deemed dividend', fx: 'Fails', pct: 'Fails', time: 'Passes', holder: 'Fails' };
      const s2 = s1 === 'Fails' ? 'Not reached' : s2m[v.a], us = s1 === 'Fails' || /^Fails/.test(s2) ? 'Liability at fair value' : 'Indexed: equity if the settlement conditions are met';
      const pr = s1 === 'Fails' ? 'Still fails Step 1' : prm[v.a];
      const ifr = ifm[v.a] + (v.t === 'spx' || v.t === 'gold' ? ' (the trigger itself does not matter under IFRS)' : '');
      return out([['US GAAP Step 1: the door', s1], ['US GAAP Step 2: the price tag', s2], ['**US GAAP result**', us, 1], ['**IFRS result**', ifr, 1], ['US GAAP as proposed (Nov 2026)', pr]]) + '<p class="small">US GAAP polices both the door and the dial; IFRS only the dial, and lets it turn only to keep the holder level with shareholders or with pre-set time steps. A share-price reset is the mirror image: priced by option inputs, so it passes US GAAP, but it shields the holder from a fall shareholders bear, so it fails IFRS.</p>'; } },
  i_switch: { t: 'Switch or dial: EY’s three revenue warrants', d: 'Strike $10. Move the share price and the issuer’s revenue to compare each warrant’s payoff with a plain warrant over 100 shares.',
    c: () => sl('S', 'Share price ($)', 10, 20, 0.5, 12) + sl('R', 'Revenue ($m)', 50, 200, 5, 120),
    r: v => { const g = Math.max(0, v.S - 10), p = 100 * g, w1 = v.R > 100 ? 100 * g : null, w2 = (v.R > 150 ? 150 : v.R > 100 ? 100 : 50) * g, w3 = v.R > 150 ? 150 * g : v.R > 100 ? 100 * g : null; const f = x => x === null ? 'Cannot exercise' : '$' + fmt(x);
      return out([['Plain warrant, 100 shares', f(p)], ['Warrant 1: switch only (Step 2 passes)', f(w1)], ['Warrant 2: dial only (Step 2 fails)', f(w2)], ['Warrant 3: switch and dial (Step 2 fails)', f(w3)]]) + barsN([['Plain', p, 'eq'], ['Warrant 1', w1 || 0, 'eq'], ['Warrant 2', w2, 'li'], ['Warrant 3', w3 || 0, 'li']], 'Payoff at this share price') + '<p class="small">Once exercisable, Warrant 1 always matches the plain warrant: revenue only opens the door. Warrants 2 and 3 pay more for the same share price when revenue is higher, a hidden second bet on revenue.</p>'; } },
  i_pctout: { t: 'Why “a percentage of shares outstanding” fails', d: 'A warrant over 5% of the shares outstanding at exercise. Change the share count: the payoff changes although the share price does not, and the count of shares is not an option input.',
    c: () => sl('q', 'Shares outstanding at exercise (m)', 1, 15, 0.5, 5) + sl('p', 'Percentage granted (%)', 1, 20, 0.5, 5, '%') + sl('K', 'Strike ($)', 5, 30, 0.5, 15) + sl('S', 'Share price ($)', 5, 40, 0.5, 18),
    r: v => { const n = v.q * 1e6 * v.p / 100, pay = n * Math.max(0, v.S - v.K);
      return out([['Shares under the warrant', fmt(n), 1], ['Settlement value', '$' + fmt(pay), 1]]) + '<p class="small">At $18 against $15, 5% pays $750,000 with 5 million shares out and $1,125,000 with 7.5 million: same price, same date, different amount. It fails US GAAP Step 2 and IFRS, and it is not anti-dilution, because an issue at fair value harms no one yet still changes it.</p>'; } },
  i_rights: { t: 'IFRS: adjusting a conversion price for a rights issue (BDO 7.2.2)', d: 'A CU1,000 note converts at CU5. A one-for-one rights issue is made at a discount and partly taken up. Only an adjustment that treats the holder as if it took up its rights like the group keeps the holder level.',
    c: () => sl('C', 'Conversion price before (CU)', 2, 10, 0.25, 5) + sl('X', 'Rights issue price (CU)', 1, 8, 0.25, 3) + sl('M', 'Market price before the issue (CU)', 2, 10, 0.25, 4) + sl('u', 'Take-up (%)', 0, 100, 5, 60, '%'),
    r: v => { const u = v.u / 100, ok = (v.C + v.X * u) / (1 + u), bad = (v.M + v.X * u) / (1 + u);
      return out([['Passing price: [' + v.C + ' + ' + v.X + ' × ' + u.toFixed(2) + '] ÷ ' + (1 + u).toFixed(2), 'CU' + ok.toFixed(3), 1], ['Shares for CU1,000', fmt(1000 / ok), 1], ['Failing price built on the market price', 'CU' + bad.toFixed(3)], ['Shares for CU1,000 on that basis', fmt(1000 / bad)]]) + barsN([['Before', 1000 / v.C, 'hv'], ['Passing adjustment', 1000 / ok, 'eq'], ['Failing adjustment', 1000 / bad, 'li']], 'Shares the holder would get') + '<p class="small">The failing formula also hands the holder the fall from the conversion price to the market price, a loss ordinary shareholders bear themselves. Defaults: CU4.25 (about 235 shares) passes; CU3.625 fails.</p>'; } },
  i_locks: { t: 'US GAAP: is an embedded put cut out? The two locks', d: 'Choose the host, the put price as a percentage of par, whether the put is contingent and whether the shares are listed.',
    c: () => rd('h', 'Host', [['d', 'Debt-like'], ['e', 'Equity-like']], 'd') + sl('p', 'Put price (% of par, before unpaid dividends)', 100, 130, 1, 112, '%') + rd('c', 'Put exercisable', [['c', 'On a contingent event'], ['a', 'At any time / on a date']], 'c') + rd('l', 'Shares', [['u', 'Unlisted'], ['l', 'Listed / net settleable']], 'u'),
    r: v => { const A = v.h === 'e' ? true : (v.p - 100 >= 10 && v.c === 'c'), B = v.h === 'd' ? true : v.l === 'l', cut = A && B;
      return out([['Lock A: foreign to the host?', A ? 'Open' : 'Closed', 1], ['Lock B: a derivative on its own?', B ? 'Open' : 'Closed', 1], ['**Result**', cut ? 'Cut out at fair value through earnings' : 'Stays inside the share', 1]]) + '<p class="small">' + (v.h === 'd' ? 'Debt-like host: look at the price. Only a premium of 10% or more on a contingent trigger opens Lock A; Lock B is always open.' : 'Equity-like host: look at the market. Lock A is always open; Lock B opens only if the shares are readily convertible to cash.') + ' Either way an SEC registrant’s share stays in temporary equity.</p>'; } },
  i_host: { t: 'Weigh the host: debt-like or equity-like?', d: 'Score each term of the preference share. Heavy terms count double. The result decides which features are cut out, not the share’s classification.',
    c: () => rd('r', 'Redemption (heavy)', [['d', 'Mandatory or holder put'], ['e', 'Perpetual; issuer call only']], 'd') + rd('v', 'Dividends (heavy)', [['d', 'Fixed, cumulative'], ['e', 'Discretionary or participating']], 'd') + rd('o', 'Votes', [['d', 'None or protective only'], ['e', 'Vote as converted']], 'd') + rd('c', 'Conversion right', [['d', 'Deep out of the money'], ['e', 'At or near the money']], 'd') + rd('q', 'Liquidation', [['d', 'Fixed amount ahead'], ['e', 'Shares in the residual']], 'd'),
    r: v => { const w = { r: 2, v: 2, o: 1, c: 1, q: 1 }; let d = 0, e = 0; Object.keys(w).forEach(k => { if (v[k] === 'd') d += w[k]; else e += w[k]; }); const host = d > e ? 'Debt-like' : d < e ? 'Equity-like' : 'Borderline: judgement, document it';
      return out([['Points to debt', String(d)], ['Points to equity', String(e)], ['**Host**', host, 1], ['Conversion into a fixed number of shares', d > e ? 'Foreign: stays inside only via the own-equity exception' : 'Clearly and closely related: stays inside'], ['Holder put at par plus unpaid dividends', d > e ? 'Related: stays inside' : 'Foreign: cut out if a derivative on its own']]) + barsN([['Debt', d, 'li'], ['Equity', e, 'eq']], 'Weight of the terms') + '<p class="small">A simple scoring aid: in practice ASU 2014-16 weighs every substantive term on the facts, including the feature being tested. P1 (all debt) is debt-like; P2 (all equity) equity-like.</p>'; } },
  i_sixc: { t: 'Six contracts on own shares: P&L for the year', d: 'Share worth 100 today, one year at 8%, so the strike or forward price is 108; put premium 6. Move the year-end share price.',
    c: () => sl('S', 'Share price at year end', 50, 150, 1, 80),
    r: v => { const pu = 6 - Math.max(0, 108 - v.S), fc = v.S - 108; const f = x => (x > 0 ? '+' : '') + fmt(x);
      return table(['Contract and settlement', 'IFRS', 'US GAAP'], [['Written put, physical', '−8', f(pu)], ['Written put, cash', f(pu), f(pu)], ['Forward purchase, physical', '−8', '−8'], ['Forward purchase, cash', f(fc), f(fc)], ['TRS, physical', '−8', '−8'], ['TRS, cash', f(fc), f(fc)]], 'A −8 is interest on the 100 set aside as a loan; every other figure is a change in fair value. Only the physical written put differs between frameworks.') + barsN([['Physical put, IFRS', -8, 'li'], ['Physical put, US GAAP', pu, 'dv'], ['Cash forward or TRS', fc, 'dv']], 'Profit or loss'); } },
  i_alloc: { t: 'Sharing proceeds between a preference share and warrants', d: 'A unit sells for one price. Set the stand-alone fair values to see the three allocation methods.',
    c: () => sl('U', 'Unit price', 50, 150, 1, 100) + sl('A', 'Share alone worth', 40, 140, 1, 90) + sl('W', 'Warrants alone worth', 0, 50, 1, 15),
    r: v => { const t = v.A + v.W, ra = v.U * v.A / t, rw = v.U * v.W / t, la = v.U - Math.min(v.U, v.W), lw = Math.min(v.U, v.W), ia = Math.min(v.U, v.A), iw = v.U - ia;
      return table(['Method', 'Preference share', 'Warrants'], [['US GAAP, both in equity: relative fair values', fmt(ra, 1), fmt(rw, 1)], ['US GAAP, warrants a liability: warrants at fair value first', fmt(la, 1), fmt(lw, 1)], ['IFRS, share a liability, warrants equity: liability first', fmt(ia, 1), fmt(iw, 1)]], 'Defaults: 85.7/14.3, 85.0/15.0 and 90.0/10.0. Whatever is measured at fair value takes its value first; equity is the residual.') + barsN([['Warrants, relative', rw, 'eq'], ['Warrants, liability', lw, 'li'], ['Warrants, IFRS residual', iw, 'eq']], 'Amount given to the warrants'); } },
  i_redeem: { t: 'Redeeming or changing a preference share', d: 'Set the carrying amount and the redemption price (or the new share’s fair value), and the classification.',
    c: () => sl('C', 'Carrying amount', 50, 150, 1, 100) + sl('X', 'Redemption price or new fair value', 50, 150, 1, 112) + rd('k', 'The share is', [['eq', 'Equity or temporary equity'], ['li', 'A liability (IFRS, or ASC 480)']], 'eq'),
    r: v => { const d = v.X - v.C;
      return out([['Difference', fmt(d), 1], ['Where it goes', v.k === 'eq' ? (d >= 0 ? 'Retained earnings down ' + fmt(d) + '; deducted from earnings for ordinary shareholders in EPS' : 'Retained earnings up ' + fmt(-d) + '; added in EPS') : (d >= 0 ? 'Loss on extinguishment of ' + fmt(d) + ' in P&L' : 'Gain of ' + fmt(-d) + ' in P&L'), 1]]) + '<p class="small">Owners’ amounts go to retained earnings; lenders’ amounts go to P&L. The same logic applies to a US GAAP extinguishment (new share worth 108 for one at 100: retained earnings down 8) and to an induced conversion.</p>'; } },
  c_payoff: { t: 'The convertible at maturity: floor, parity and payoff', d: 'Face 100, converts into 4 shares, bond floor 92.4 at issue. Move the share price at maturity.',
    c: () => sl('S', 'Share price at maturity', 0, 50, 0.5, 30) + sl('n', 'Shares per 100 (conversion ratio)', 2, 6, 0.5, 4),
    r: v => { const par = v.n * v.S, pay = Math.max(100, par), conv = par > 100;
      return out([['Conversion price', fmt(100 / v.n, 2)], ['Parity (ratio × share price)', fmt(par, 1), 1], ['Holder receives', fmt(pay, 1) + (conv ? ' in shares: converts' : ' in cash: takes repayment'), 1], ['Option value at maturity', fmt(pay - 100, 1)]]) + barsN([['Repayment (floor at maturity)', 100, 'li'], ['Parity', par, 'eq'], ['Payoff', pay, conv ? 'eq' : 'li']], 'At maturity') + '<p class="small">Below the conversion price the holder keeps the bond; above it the bond behaves like shares. At issue the floor is 92.4 (the cash flows at 9%) and the option 7.6; at maturity the floor has pulled up to 100. Default: at 30, parity 120.</p>'; } },
  c_buyback: { t: 'Buying back a convertible early: IFRS against US GAAP', d: 'IAS 32 Example 11 defaults: paid 1,700; IFRS liability carried at 962 and worth 1,081 today; US GAAP one liability of 1,000.',
    c: () => sl('P', 'Price paid', 900, 2500, 10, 1700) + sl('L', 'IFRS liability carried at', 800, 1000, 1, 962) + sl('F', 'Fair value of the liability alone today', 800, 1200, 1, 1081) + sl('U', 'US GAAP carrying amount', 800, 1050, 1, 1000),
    r: v => { const il = v.F - v.L, ie = v.P - v.F, ul = v.P - v.U;
      return out([['IFRS: loss on the liability (P&L)', fmt(il), 1], ['IFRS: paid for the equity part (equity)', fmt(ie), 1], ['US GAAP: loss on extinguishment (P&L)', fmt(ul), 1]]) + barsN([['IFRS P&L', il, 'li'], ['IFRS equity', ie, 'eq'], ['US GAAP P&L', ul, 'li']], 'Where the price goes') + '<p class="small">IFRS splits the price at today’s values: the liability part against its carrying amount in P&L, the rest buys back equity. US GAAP has no equity component, so the whole excess is a loss. Defaults: 119 and 619 against 700.</p>'; } },
  c_induce: { t: 'A sweetener: lowering the conversion price', d: 'Face 1,000. Cut the conversion price for a limited time and set the share price when holders accept.',
    c: () => sl('o', 'Original conversion price', 10, 50, 1, 25) + sl('n', 'New conversion price', 5, 50, 1, 20) + sl('S', 'Share price', 5, 100, 1, 40) + sl('F', 'Face', 100, 5000, 100, 1000),
    r: v => { const a = v.F / v.o, b = v.F / v.n, x = (b - a) * v.S;
      return out([['Shares on original terms', fmt(a, 1)], ['Shares under the offer', fmt(b, 1)], ['Extra shares', fmt(b - a, 1)], ['**Loss / induced conversion expense**', fmt(x), 1]]) + barsN([['Original terms', a * v.S, 'eq'], ['With the offer', b * v.S, 'eq'], ['Expense', x, 'li']], 'Value of shares delivered') + '<p class="small">IFRS (IAS 32 Example 12): measured when terms are amended. US GAAP: measured at acceptance, if the three ASU 2024-04 conditions hold. Defaults: 10 extra shares worth 400; set 35 for KPMG’s 350.</p>'; } },
  c_capped: { t: 'Capped call: lifting the effective conversion price', d: 'Bond converts into 4 shares per 100 (price 25). Buy a call at 25, sell one at 35. Move the share price at conversion.',
    c: () => sl('S', 'Share price at conversion', 10, 60, 0.5, 40) + sl('K', 'Cap (sold strike)', 26, 60, 1, 35) + sl('b', 'Premium paid for bought call', 0, 20, 0.5, 8) + sl('w', 'Premium received for sold call', 0, 20, 0.5, 3),
    r: v => { const par = 4 * v.S, owed = Math.max(0, par - 100), hedge = 4 * Math.max(0, Math.min(v.S, v.K) - 25), net = owed - hedge;
      return out([['Net premium paid (reduces paid-in capital)', fmt(v.b - v.w, 1), 1], ['Value above 100 owed to holders', fmt(owed, 1)], ['Received from the call spread', fmt(hedge, 1)], ['Net dilution value', fmt(net, 1), 1], ['Effective conversion price up to the cap', fmt(v.K, 1)]]) + barsN([['Owed above face', owed, 'li'], ['Call spread pays', hedge, 'eq'], ['Net', net, 'dv']], 'Per 100 of bonds') + '<p class="small">Up to the cap the hedge pays for all dilution, so the issuer behaves as if it had issued at 35. Above the cap dilution returns. Equity if both calls qualify; otherwise both are derivatives at fair value. Diluted EPS ignores the bought call.</p>'; } },
  c_eps: { t: 'Diluted EPS with a convertible: IFRS against US GAAP', d: 'Profit 2,000, 1,000 shares, bonds convertible into 250, tax 25%. IFRS interest is higher because it unwinds the option discount.',
    c: () => sl('P', 'Profit', 500, 5000, 50, 2000) + sl('N', 'Shares in issue', 500, 3000, 50, 1000) + sl('C', 'Shares on conversion', 0, 1000, 10, 250) + sl('t', 'Tax rate', 0, 40, 1, 25, '%') + sl('i', 'IFRS interest', 0, 200, 0.1, 83.2) + sl('u', 'US GAAP interest', 0, 200, 0.1, 60),
    r: v => { const t = v.t / 100, b = v.P / v.N, di = (v.P + v.i * (1 - t)) / (v.N + v.C), du = (v.P + v.u * (1 - t)) / (v.N + v.C), dI = Math.min(b, di), dU = Math.min(b, du);
      return out([['Basic EPS', fmt(b, 2)], ['IFRS add-back after tax', fmt(v.i * (1 - t), 1)], ['**IFRS diluted EPS**', fmt(dI, 2), 1], ['US GAAP add-back after tax', fmt(v.u * (1 - t), 1)], ['**US GAAP diluted EPS**', fmt(dU, 2), 1]]) + barsN([['Basic', b, 'hv'], ['IFRS diluted', dI, 'eq'], ['US diluted', dU, 'eq']], 'EPS') + '<p class="small">If-converted: add back the after-tax interest the bond would no longer cost and add the shares. The higher IFRS interest makes the add-back bigger, so IFRS dilution is slightly smaller. If diluted would exceed basic, the bond is antidilutive and ignored. Defaults: 1.65 against 1.64.</p>'; } },
  c_bdo1: { t: 'BDO Example 1: split, costs, effective rate and deferred tax', d: 'CU1,000, three years, 10% annual coupon, plain note would yield 12%, issue costs 100, tax 30%.',
    c: () => sl('c', 'Coupon (%)', 0, 15, 0.5, 10, '%') + sl('y', 'Market rate for a plain note (%)', 1, 20, 0.5, 12, '%') + sl('n', 'Years', 1, 10, 1, 3) + sl('k', 'Issue costs', 0, 200, 5, 100) + sl('t', 'Tax rate (%)', 0, 40, 1, 30, '%'),
    r: v => { const F = 1000, cp = F * v.c / 100, y = v.y / 100; let L = 0; for (let i = 1; i <= v.n; i++) L += cp / Math.pow(1 + y, i); L += F / Math.pow(1 + y, v.n); const E = F - L, kl = v.k * L / F, ke = v.k - kl, Ln = L - kl;
      const irr = P => { let lo = -0.5, hi = 1; for (let j = 0; j < 100; j++) { const m = (lo + hi) / 2; let pv = 0; for (let i = 1; i <= v.n; i++) pv += cp / Math.pow(1 + m, i); pv += F / Math.pow(1 + m, v.n); if (pv > P) lo = m; else hi = m; } return (lo + hi) / 2; };
      const ei = irr(Ln), eu = irr(F - v.k), dtl = (F - v.k - Ln) * v.t / 100;
      return out([['IFRS liability before costs', fmt(L, 0), 1], ['IFRS equity before costs', fmt(E, 0), 1], ['Costs to liability | equity', fmt(kl, 0) + ' | ' + fmt(ke, 0)], ['Liability after costs', fmt(Ln, 0), 1], ['IFRS effective rate', (ei * 100).toFixed(2) + '%', 1], ['US GAAP: one liability of', fmt(F - v.k, 0)], ['US GAAP effective rate', (eu * 100).toFixed(2) + '%'], ['IFRS deferred tax liability (charged to equity)', fmt(dtl, 0)]]) + barsN([['Liability', Ln, 'li'], ['Equity', E - ke, 'eq'], ['Costs', v.k, 'hv']], 'IFRS at issue, after costs') + '<p class="small">Defaults: 952/48, costs 95/5, liability 857, 16.41% against 14.33%. The deferred tax arises because the tax base (900, if the tax system ignores the split) exceeds the IFRS liability (857).</p>'; } },
  c_mand: { t: 'Must convert (BDO Example 7): only the coupons are a liability', d: 'CU1,000 note that must convert into a fixed number of shares at maturity, paying coupons until then.',
    c: () => sl('c', 'Coupon (%)', 0, 15, 0.5, 10, '%') + sl('y', 'Market rate (%)', 1, 20, 0.5, 12, '%') + sl('n', 'Years', 1, 10, 1, 3),
    r: v => { const cp = 1000 * v.c / 100, y = v.y / 100; let L = 0; for (let i = 1; i <= v.n; i++) L += cp / Math.pow(1 + y, i);
      return out([['Liability: present value of the coupons', fmt(L, 0), 1], ['Equity: the shares to be delivered', fmt(1000 - L, 0), 1]]) + barsN([['Liability', L, 'li'], ['Equity', 1000 - L, 'eq']], 'At issue') + '<p class="small">The principal is never paid in cash, so it is equity from day one; only coupons the issuer cannot avoid are a liability. Under US GAAP it is one liability until conversion. Defaults: 240 and 760.</p>'; } },
  c_collar2: { t: 'Shares worth CU1,000 between 80 and 130 shares', d: 'Move the share price: inside the band the holder always gets CU1,000; outside it the cap or floor bites.',
    c: () => sl('S', 'Share price (CU)', 3, 20, 0.1, 10) + sl('lo', 'Minimum shares', 50, 100, 1, 80) + sl('hi', 'Maximum shares', 100, 200, 1, 130),
    r: v => { const n = Math.min(v.hi, Math.max(v.lo, 1000 / v.S)), val = n * v.S;
      return out([['Band of share prices', 'CU' + (1000 / v.hi).toFixed(2) + ' to CU' + (1000 / v.lo).toFixed(2)], ['Shares delivered', fmt(n, 1), 1], ['Value received', 'CU' + fmt(val), 1], ['Where are we?', v.S < 1000 / v.hi ? 'Below the band: the 130 cap bites, holder loses' : v.S > 1000 / v.lo ? 'Above the band: the 80 floor bites, holder gains' : 'Inside the band: a fixed CU1,000, like cash', 1]]) + barsN([['Value received', val, val === 1000 ? 'li' : 'dv'], ['CU1,000', 1000, 'hv']], 'Value of the shares') + '<p class="small">IFRS: a liability, with the cap and floor as embedded derivatives (IFRIC, May 2014). Defaults: band 7.69 to 12.50.</p>'; } },
  c_mix: { t: 'Instrument X: pay conversion value in shares, cash or a mix', d: '1,000 bonds of $1,000 each into 20 shares ($50); carried at $1,000,000. Set the share price and the issuer’s choice.',
    c: () => sl('S', 'Share price at conversion ($)', 50, 150, 1, 75) + rd('m', 'Issuer pays', [['s', 'All shares'], ['p', 'Principal in cash, rest in shares'], ['c', 'All cash']], 'p'),
    r: v => { const V = 20000 * v.S, cash = v.m === 's' ? 0 : v.m === 'p' ? 1e6 : V, sh = v.m === 's' ? 20000 : v.m === 'p' ? (V - 1e6) / v.S : 0, eq = 1e6 - cash;
      return out([['Conversion value', '$' + fmt(V)], ['Cash paid', '$' + fmt(cash), 1], ['Shares issued', fmt(sh), 1], ['Net change in equity (stock + APIC)', '$' + fmt(eq), 1], ['Profit or loss', 'None', 1]]) + barsN([['Carrying amount', 1e6, 'li'], ['Cash out', cash, 'hv'], ['Equity change', eq, 'eq']], 'US GAAP conversion') + '<p class="small">Equity moves by the carrying amount less cash paid; the value of the shares never reaches P&L. Defaults at $75: +$1.0m, nil or −$0.5m; 6,666 shares in the middle case.</p>'; } },
  c_mod: { t: 'US GAAP: modification or extinguishment of a convertible?', d: 'Enter the carrying amount, the option’s fair value before and after the change and the present values of cash flows.',
    c: () => sl('C', 'Carrying amount', 1000, 1000000, 1000, 994000) + sl('a', 'Option value before', 0, 200000, 1000, 25000) + sl('b', 'Option value after', 0, 200000, 1000, 105000) + sl('o', 'PV old cash flows', 1000, 1200000, 1000, 994000) + sl('n', 'PV new cash flows', 1000, 1200000, 1000, 1048000) + rd('x', 'Substantive option added or removed?', [['n', 'No'], ['y', 'Yes']], 'n'),
    r: v => { const t1 = Math.abs(v.b - v.a) / v.C * 100, t2 = Math.abs(v.n - v.o) / v.o * 100, ext = v.x === 'y' || t1 >= 10 || t2 >= 10;
      return out([['Option value change ÷ carrying amount', t1.toFixed(2) + '%', 1], ['Change in PV of cash flows', t2.toFixed(2) + '%', 1], ['**Result**', ext ? 'Extinguishment: new debt at fair value, gain or loss' : 'Modification: increase in option value (' + fmt(Math.max(0, v.b - v.a)) + ') to APIC as a discount; new effective rate', 1]]) + '<p class="small">Any one test at 10% or more is enough. Defaults (KPMG 4.6.30): 8.05% and 5.4%, a modification. EY 2-23: 23%, an extinguishment.</p>'; } },
  c_exch: { t: 'Exchangeable into MNO shares: what XYZ delivers and keeps', d: '$20 bond settled in MNO: one share below $20, $20 of shares from $20 to $25, 0.8 of a share above $25. XYZ holds one MNO share.',
    c: () => sl('S', 'MNO share price at maturity ($)', 5, 50, 0.5, 30),
    r: v => { const d = v.S < 20 ? 1 : v.S <= 25 ? 20 / v.S : 0.8, val = d * v.S, keep = (1 - d) * v.S;
      return out([['Shares delivered', d.toFixed(3), 1], ['Value delivered', '$' + fmt(val, 2), 1], ['Value XYZ keeps', '$' + fmt(keep, 2), 1]]) + barsN([['Delivered', val, 'li'], ['Kept', keep, 'eq']], 'Per bond') + '<p class="small">Below $20 the investor’s put takes the whole share; between $20 and $25 XYZ keeps all the upside; above $25 it keeps a fifth. Default at $30: delivers 24, keeps 6. Both options are a compound derivative: another company’s shares are never own equity.</p>'; } },
  c_eps2: { t: 'ASC 260 Example 11: three settlement methods', d: '$1,000 bond into 20 shares ($50); after-tax interest $26; 2,000 shares; market trigger $65 ignored.',
    c: () => sl('P', 'Average share price ($)', 30, 120, 1, 64) + sl('I', 'Income to common shareholders', 5000, 15000, 10, 9980) + rd('k', 'Settlement', [['a', 'Case A: 20 shares'], ['b', 'Case B: principal in cash'], ['c', 'Case C: any mix']], 'b'),
    r: v => { const sh = v.k === 'b' ? (v.P > 50 ? 20 * (v.P - 50) / v.P : 0) : 20, inc = v.I + (v.k === 'b' ? 0 : 26), d = Math.min(v.I / 2000, inc / (2000 + sh));
      return out([['Basic EPS', fmt(v.I / 2000, 2)], ['Shares added', sh.toFixed(2), 1], ['Interest added back', v.k === 'b' ? 'None' : '26'], ['**Diluted EPS**', d.toFixed(2), 1]]) + '<p class="small">The $65 trigger is ignored. Case B adds only the spread shares at the average price; Cases A and C add all 20 shares and the interest. Defaults: 4.98 (Case B); Case C gives 4.95; Case A with income 10,000 gives 4.96.</p>'; } }
,
  p_boeing: { t: 'Boeing’s mandatory convertible: shares and value at conversion', d: 'Per $1,000 preferred share: maximum 6.9940 shares below $142.98, $1,000 of shares up to $171.59, minimum 5.8280 above.',
    c: () => sl('S', 'Boeing share price at conversion ($)', 50, 300, 1, 160),
    r: v => { const lo = 142.9797, hi = 171.5854, n = v.S <= lo ? 6.994 : v.S >= hi ? 5.828 : 1000 / v.S, val = n * v.S, who = v.S < lo ? 'Holder bears the fall' : v.S > hi ? 'Holder keeps 83% of the rise' : 'Fixed $1,000: issuer bears the price';
      return out([['Conversion rate', n.toFixed(4), 1], ['Value delivered', '$' + fmt(val, 2), 1], ['Who bears the price', who, 1], ['Same money in ordinary shares at $142.98', '$' + fmt(6.994 * v.S, 2)]]) + barsN([['Preferred holder', val, 'eq'], ['Ordinary shares bought instead', 6.994 * v.S, 'hv'], ['$1,000', 1000, 'li']], 'Value per $1,000 share') + '<p class="small">Inside the band the holder gets exactly $1,000, which is why IFRS sees a liability with cap and floor derivatives; US GAAP sees too little fixed value to be predominantly fixed, so equity. Defaults: $160 gives 6.25 shares.</p>'; } },
  p_mand: { t: 'Mandatory convertible with mandatory dividends: the IFRS split', d: 'Issued for 100,000; converts into a fixed 4,000 shares; dividends the issuer must pay.',
    c: () => sl('D', 'Mandatory dividend a year', 0, 15000, 500, 6000) + sl('r', 'Market rate (%)', 1, 15, 0.5, 8, '%') + sl('n', 'Years to conversion', 1, 10, 1, 3),
    r: v => { const r = v.r / 100, a = (1 - Math.pow(1 + r, -v.n)) / r, L = v.D * a; let o = L, rows = []; for (let i = 1; i <= v.n; i++) { const it = o * r, c = o + it - v.D; rows.push([String(i), fmt(o), fmt(it), fmt(v.D), fmt(Math.max(0, c))]); o = c; }
      return out([['Annuity factor', a.toFixed(4)], ['Liability (PV of dividends)', fmt(L), 1], ['Equity', fmt(100000 - L), 1]]) + table(['Year', 'Opening', 'Interest', 'Dividend', 'Closing'], rows, 'Defaults: 15,463 and 84,537; closing 10,700, 5,556, 0.'); } },
  p_divadj: { t: 'Dividend above a threshold: the conversion-rate adjustment', d: 'CR₁ = CR₀ × SP ÷ [SP − (D − T)]. Only the excess dividend moves the rate.',
    c: () => sl('C', 'Conversion rate before', 1, 50, 1, 20) + sl('S', 'Share price before ex-date', 5, 100, 1, 40) + sl('D', 'Dividend paid', 0, 5, 0.05, 1) + sl('T', 'Threshold dividend', 0, 5, 0.05, 0.5),
    r: v => { const x = Math.max(0, v.D - v.T), n = v.C * v.S / (v.S - x), before = v.C * v.S, after = n * (v.S - x) + v.C * x;
      return out([['New conversion rate', n.toFixed(4), 1], ['Value of conversion before', fmt(before, 2)], ['Value after the ex-date with the adjustment', fmt(n * (v.S - x), 2), 1]]) + '<p class="small">The share price falls by the excess dividend; the extra shares put the holder back exactly where it was. Passes fixed for fixed in both frameworks. Default: 20 → 20.2532.</p>'; } },
  p_settle3: { t: 'One conversion, three settlement methods', d: '1,000 convertible preference shares of $1,000 carried at 1,000,000, each into 20 shares.',
    c: () => sl('S', 'Ordinary share price at conversion', 50, 150, 1, 80) + rd('m', 'Method', [['g', 'Gross physical'], ['n', 'Net share'], ['c', 'Net cash']], 'n'),
    r: v => { const V = 20000 * v.S, ex = Math.max(0, V - 1e6), cash = v.m === 'g' ? 0 : v.m === 'n' ? 1e6 : V, sh = v.m === 'g' ? 20000 : v.m === 'n' ? ex / v.S : 0;
      return out([['Conversion value', fmt(V)], ['Cash paid', fmt(cash), 1], ['Ordinary shares issued', fmt(sh, 2), 1], ['US GAAP', v.m === 'c' ? 'Equity only if the issuer chooses cash; ' + fmt(Math.max(0, V - 1e6)) + ' above carrying amount reduces income to ordinary shareholders' : 'Can be equity; carrying amount transferred, no gain or loss', 1], ['IFRS', v.m === 'g' ? 'Equity if fixed for fixed' : 'Not equity for the conversion option', 1]]); } },
  p_eps: { t: 'Basic and diluted EPS with convertible preference shares', d: 'If-converted: remove the dividend and add the shares.',
    c: () => sl('I', 'Net income', -5000, 30000, 500, 10000) + sl('N', 'Ordinary shares', 1000, 30000, 500, 10000) + sl('D', 'Cumulative preference dividend', 0, 3000, 50, 600) + sl('C', 'Shares on conversion', 0, 10000, 100, 2000),
    r: v => { const b = (v.I - v.D) / v.N, d = v.I / (v.N + v.C), dil = d < b;
      return out([['Basic EPS', b.toFixed(3), 1], ['If-converted', d.toFixed(3)], ['**Diluted EPS**', (dil ? d : b).toFixed(3), 1], ['Included?', dil ? 'Yes: dilutive' : 'No: antidilutive', 1]]) + '<p class="small">Defaults: 0.94 and 0.833. Set a loss to see the shares excluded.</p>'; } },
  p_holdco: { t: 'Holdco: what the holder gets, as proposed against redesigned', d: 'Per $1,000 preference share. Move Holdco’s third-party valuation per ordinary share.',
    c: () => sl('V', 'TPV per share ($)', 2, 40, 0.5, 14),
    r: v => { const pn = Math.min(1000 / v.V, Infinity), pv = Math.min(1250, Math.max(1000, 100 * v.V)), pns = pv / v.V; const rn = v.V < 10 ? 1000 / Math.max(7.5, v.V) : 100, rv0 = Math.min(rn * v.V, 2500), rns = rv0 / v.V;
      return table(['', 'Shares', 'Value'], [['As proposed (reset, no floor, $1,250 cap)', fmt(pns, 2), fmt(pv)], ['Redesigned (floor $7.50, $2,500 cap, 200 limit)', fmt(Math.min(200, rns), 2), fmt(rv0)], ['100 ordinary shares held outright', '100', fmt(100 * v.V)]], 'As proposed the holder never gets less than 1,000 or more than 1,250: a promise of a fixed sum, which pushes US GAAP to a derivative and temporary equity. The redesign loses value below 7.50 like an owner. Check: 4.00 → 133.33 / 533; 30 → 83.33 / 2,500.') + barsN([['As proposed', pv, 'li'], ['Redesigned', rv0, 'eq'], ['Ordinary', 100 * v.V, 'hv']], 'Value received'); } },
  w_payoff: { t: 'A warrant’s payoff and the dilution', d: 'Warrants over new shares at a fixed strike.',
    c: () => sl('S', 'Share price at exercise', 0, 30, 0.5, 15) + sl('K', 'Strike', 1, 20, 0.5, 10) + sl('n', 'Warrants', 100, 10000, 100, 1000) + sl('N', 'Shares in issue before', 1000, 100000, 1000, 10000),
    r: v => { const ex = v.S > v.K, post = ex ? (v.N * v.S + v.n * v.K) / (v.N + v.n) : v.S, g = ex ? v.n * (post - v.K) : 0;
      return out([['Exercised?', ex ? 'Yes' : 'No', 1], ['Holders’ gain before dilution', fmt(ex ? v.n * (v.S - v.K) : 0)], ['Holders’ gain after dilution', fmt(g), 1], ['Cash to the issuer', fmt(ex ? v.n * v.K : 0)], ['Value per existing share after exercise', fmt(post, 3)], ['Cost to existing shareholders', fmt(ex ? v.N * (v.S - post) : 0), 1]]) + '<p class="small">The holders’ gain is paid by existing shareholders through dilution: value per share falls from the share price toward the strike, and the holders’ gain after dilution equals the existing shareholders’ cost. Defaults: 5,000 before dilution; 14.545 per share; 4,545.</p>'; } },
  w_alloc: { t: 'A note sold with a warrant: four answers', d: 'Package price and stand-alone fair values. Defaults: 10,000; note 9,500; warrant 1,000.',
    c: () => sl('P', 'Package price', 5000, 15000, 100, 10000) + sl('N', 'Note alone', 5000, 15000, 100, 9500) + sl('W', 'Warrant alone', 0, 5000, 50, 1000) + sl('Y', 'Warrant fair value a year later', 0, 5000, 50, 1400),
    r: v => { const rn = v.P * v.N / (v.N + v.W), ifn = Math.min(v.P, v.N);
      return table(['', 'Note', 'Warrant', 'Year 1 P&L on warrant'], [['US GAAP, warrant in equity', fmt(rn), fmt(v.P - rn), 'None'], ['US GAAP, warrant a liability', fmt(v.P - v.W), fmt(v.W), fmt(v.W - v.Y)], ['IFRS, warrant in equity', fmt(ifn), fmt(v.P - ifn), 'None'], ['IFRS, warrant a liability', fmt(v.P - v.W), fmt(v.W), fmt(v.W - v.Y)]], 'Defaults: 9,048/952, 9,000/1,000, 9,500/500, 9,000/1,000; a liability warrant loses 400 in year 1. The note discount unwinds as interest.'); } },
  w_liab: { t: 'A liability warrant from issue to exercise (IFRS)', d: '1,000 warrants at strike 10 sold for 1,000; cashless option makes them a liability.',
    c: () => sl('F1', 'Fair value at year 1', 0, 5000, 50, 1400) + sl('S', 'Share price at exercise', 10, 30, 0.5, 15),
    r: v => { const F2 = 1000 * (v.S - 10);
      return out([['Year 1 P&L', fmt(1000 - v.F1), 1], ['Year 2 P&L (to intrinsic ' + fmt(F2) + ')', fmt(v.F1 - F2), 1], ['Total P&L over the life', fmt(1000 - F2), 1], ['Equity on exercise (cash + liability)', fmt(10000 + F2), 1]]) + '<p class="small">Defaults: losses of 400 and 3,600, total 4,000; equity rises by 15,000, the fair value of the shares.</p>'; } },
  w_down: { t: 'A down-round trigger: value transferred', d: 'Equity warrants under US GAAP whose strike resets when shares are sold below it.',
    c: () => sl('n', 'Warrants', 100, 10000, 100, 1000) + sl('a', 'Fair value at the old strike', 0, 10, 0.05, 2.1) + sl('b', 'Fair value at the new strike', 0, 10, 0.05, 3),
    r: v => { const x = v.n * (v.b - v.a);
      return out([['Value transferred', fmt(x), 1], ['US GAAP entry', 'Dr Retained earnings ' + fmt(x) + '; Cr Paid-in capital ' + fmt(x), 1], ['Net income', 'Unchanged; ' + fmt(x) + ' deducted in basic EPS'], ['IFRS', 'Already a liability at FVTPL: the change is in profit']]) + '<p class="small">Default: 1,000 × (3.00 − 2.10) = 900.</p>'; } },
  w_settle: { t: 'One warrant exercise, four settlement methods', d: 'Net shares = N × (S − K) ÷ S.',
    c: () => sl('n', 'Warrants', 100, 10000, 100, 1000) + sl('K', 'Strike', 1, 20, 0.5, 10) + sl('S', 'Share price', 1, 40, 0.5, 15),
    r: v => { const iv = v.n * Math.max(0, v.S - v.K), ns = iv / v.S;
      return table(['Method', 'Holder pays → receives', 'US GAAP equity?', 'IFRS equity?'], [['Gross physical', fmt(v.n * v.K) + ' → ' + fmt(v.n) + ' shares', 'Yes, if 480 and 815-40 pass', 'Yes'], ['Net share', '0 → ' + fmt(ns, 2) + ' shares', 'Yes, if shares can be delivered', 'No'], ['Net cash, issuer’s choice', '0 → ' + fmt(iv) + ' cash', 'Yes', 'No unless every choice is equity'], ['Net cash, holder’s choice', '0 → ' + fmt(iv) + ' cash', 'No', 'No']], 'Intrinsic value ' + fmt(iv) + ' in every row. Defaults: 333.33 shares, 5,000.'); } },
  w_oxy: { t: 'Redeeming Occidental preferred early', d: '$10bn face carried at $9,762m; mandatory redemption at 110%.',
    c: () => sl('F', 'Face redeemed ($m)', 100, 10000, 100, 1000) + sl('p', 'Redemption price (% of face)', 100, 115, 1, 110, '%'),
    r: v => { const cash = v.F * v.p / 100, ca = 9762 * v.F / 10000, hit = cash - ca;
      return out([['Cash paid', '$' + fmt(cash, 1) + 'm'], ['Carrying amount of the slice', '$' + fmt(ca, 1) + 'm'], ['**Reduction in income to ordinary shareholders**', '$' + fmt(hit, 1) + 'm', 1], ['Net income', 'Unchanged: equity preferred']]) + '<p class="small">Default: 1,100 − 976.2 = 123.8.</p>'; } },
  v_netset: { t: 'A private warrant with and without net share settlement', d: 'Warrant over private shares; US GAAP derivative test.',
    c: () => sl('n', 'Shares under warrant', 10, 1000, 10, 100) + sl('K', 'Strike ($)', 1, 30, 1, 10) + sl('S', 'Share value ($)', 1, 50, 1, 20) + rd('m', 'Settlement terms', [['g', 'Gross physical only'], ['n', 'Net share permitted']], 'g') + rd('l', 'Shares', [['p', 'Private'], ['l', 'Listed']], 'p'),
    r: v => { const ns = v.n * Math.max(0, v.S - v.K) / v.S, d = v.m === 'n' || v.l === 'l';
      return out([['Net shares if permitted', fmt(ns, 2)], ['Route to net settlement', v.m === 'n' ? 'Route 1: contract terms' : v.l === 'l' ? 'Route 3: listed shares readily convertible' : 'None', 1], ['US GAAP derivative?', d ? 'Yes' : 'No (still ASC 480 / 815-40 classification)', 1], ['IFRS derivative?', 'Derivative unless fixed for fixed over equity shares']]) + '<p class="small">Defaults: gross physical over private shares is not a derivative; net share gives 50 shares and is.</p>'; } },
  v_wavg: { t: 'Broad-based weighted-average anti-dilution', d: 'CP₂ = CP₁ × (A + B) ÷ (A + C).',
    c: () => sl('P', 'Series A conversion price', 1, 10, 0.25, 5) + sl('A', 'Fully diluted shares before (m)', 1, 50, 0.5, 10) + sl('X', 'New round price', 0.5, 10, 0.25, 4) + sl('C', 'New shares issued (m)', 0.1, 10, 0.1, 1) + sl('S', 'Series A shares (m)', 0.5, 10, 0.5, 2),
    r: v => { const B = v.C * v.X / v.P, cp = v.P * (v.A + B) / (v.A + v.C), r = v.P / cp;
      return out([['B: shares the money would buy at the old price (m)', B.toFixed(3)], ['New conversion price', cp.toFixed(3), 1], ['Ordinary shares per Series A', r.toFixed(4), 1], ['Total on conversion', fmt(v.S * 1e6 * r), 1], ['Full ratchet for comparison', v.X.toFixed(2) + ' (' + fmt(v.S * 1e6 * v.P / v.X) + ' shares)']]) + '<p class="small">Defaults: 4.909, 1.0185 and 2,037,037. IFRS: a clause responding to the issuer’s later pricing fails fixed for fixed.</p>'; } },
  v_safe: { t: 'A SAFE converting at the next round', d: 'Converts at the lower of the cap price and a discount to the round price.',
    c: () => sl('I', 'Amount invested ($)', 100000, 5000000, 100000, 1000000) + sl('c', 'Cap price ($)', 1, 20, 0.25, 5) + sl('d', 'Discount (%)', 0, 40, 1, 20, '%') + sl('R', 'Round price ($)', 1, 30, 0.25, 8),
    r: v => { const dp = v.R * (1 - v.d / 100), p = Math.min(v.c, dp), sh = v.I / p, val = sh * v.R;
      return out([['Discount price', '$' + dp.toFixed(2)], ['Price that applies', '$' + p.toFixed(2) + (p === v.c ? ' (cap)' : ' (discount)'), 1], ['Shares', fmt(sh), 1], ['Value at the round', '$' + fmt(val), 1], ['Fair value loss over the life', '$' + fmt(val - v.I), 1]]) + '<p class="small">A liability at fair value under ASC 480 and IAS 32. Defaults: 200,000 shares, $1.6m, loss $600,000.</p>'; } },
  v_ccps: { t: 'Indian CCPS with a mandatory cumulative dividend', d: '₹100m issued; dividends the issuer must pay until conversion into a fixed number of shares.',
    c: () => sl('D', 'Dividend (% of issue price)', 0, 15, 0.5, 8, '%') + sl('r', 'Market rate (%)', 1, 20, 0.5, 12, '%') + sl('n', 'Years to conversion', 1, 20, 1, 10) + rd('k', 'Ratio', [['f', 'Fixed (1:1)'], ['v', 'Set by fair value at conversion']], 'f'),
    r: v => { const r = v.r / 100, a = (1 - Math.pow(1 + r, -v.n)) / r, L = v.k === 'v' ? 100 : v.D * a;
      return out([['Annuity factor', a.toFixed(4)], ['Liability (₹m)', L.toFixed(1), 1], ['Equity (₹m)', (100 - L).toFixed(1), 1], ['Year 1 interest (₹m)', (L * r).toFixed(1)]]) + '<p class="small">Defaults: 5.6502, ₹45.2m and ₹54.8m. A fair-value ratio makes all ₹100m a liability; a fixed ratio with discretionary dividends (set 0%) makes it all equity.</p>'; } },
  v_hold: { t: 'Holder of Series A: measurement alternative against FVTPL', d: '200,000 Series A bought at $5.00. A later round gives a similar-security price.',
    c: () => sl('V', 'Judged value of Series A ($)', 1, 10, 0.05, 4.5) + rd('o', 'Observable price for an identical or similar security this year?', [['y', 'Yes'], ['n', 'No']], 'y'),
    r: v => { const ch = 200000 * (v.V - 5);
      return out([['IFRS 9 FVTPL', fmt(ch), 1], ['US GAAP measurement alternative', v.o === 'y' ? fmt(ch) : (ch < 0 ? 'Only if impaired: ' + fmt(ch) : 'No entry'), 1]]) + '<p class="small">Default: 200,000 × (4.50 − 5.00) = −100,000 in both. IFRS remeasures every period; the alternative only on an observable price or impairment.</p>'; } },
  t_tranche: { t: 'A tranched Series A: the issuer’s numbers', d: '10m Series A at $2 ($20m) plus a right to buy 10m more at $2.',
    c: () => sl('R0', 'Right fair value at issue ($m)', 0, 10, 0.1, 3) + sl('S', 'Series A value at exercise ($)', 0.5, 5, 0.05, 2.6) + rd('k', 'Classification', [['l', 'Liability (shares puttable)'], ['e', 'Equity (no put, fixed for fixed)']], 'l'),
    r: v => { const R1 = Math.max(0, 10 * (v.S - 2)), ex = v.S > 2;
      return v.k === 'l' ? out([['Right (liability) at issue', fmt(v.R0, 1)], ['Series A at issue (residual)', fmt(20 - v.R0, 1)], ['P&L before exercise', fmt(v.R0 - R1, 1), 1], [ex ? 'Series A credited on exercise (cash 20 + right)' : 'Right lapses unexercised', ex ? fmt(20 + R1, 1) : 'Liability already at 0', 1]]) : out([['Equity at issue', '20.0', 1], ['Remeasurement', 'None', 1], ['On exercise', ex ? 'Cash 20.0 to equity' : 'Right lapses: no entry', 1]]); } },
  f_tranche: { t: 'Tranche right: liability against equity allocation', d: '100 raised for Series A plus a right to Series B.',
    c: () => sl('P', 'Proceeds', 50, 200, 1, 100) + sl('S', 'Series A alone worth', 50, 200, 1, 100) + sl('R', 'Right worth', 0, 30, 0.5, 8),
    r: v => { const ra = v.P * v.S / (v.S + v.R);
      return table(['Right classified as', 'Series A', 'Right', 'Afterwards'], [['Liability', fmt(v.P - v.R, 1), fmt(v.R, 1), 'Right remeasured through earnings'], ['Equity (relative fair value)', fmt(ra, 1), fmt(v.P - ra, 1), 'Never remeasured']], 'Defaults: 92 / 8 against 92.6 / 7.4.'); } }
,
  mt_drill: { t: 'Master-table drill', d: 'Choose a table and a row, give your answer for each seat, then reveal.',
    c: () => rd('tb', 'Table', [['0', 'Preference shares'], ['1', 'Convertible bonds'], ['2', 'Holder and bank capital'], ['3', 'Convertible prefs and warrants'], ['4', 'Private companies']], '0') + sl('i', 'Row', 1, 16, 1, 1) + rd('s', 'Answer', [['h', 'Hidden'], ['r', 'Revealed']], 'h'),
    r: v => { const L = (D.summ || []).filter(l => l.g === 'mt'), T = [];
      L.forEach((l, li) => l.blocks.filter(b => b[0] === 'mt').forEach(b => b[2].forEach(r => T.push({ t: li, cols: b[1], r: r }))));
      const rows = T.filter(x => String(x.t) === v.tb); if (!rows.length) return '';
      const x = rows[(v.i - 1) % rows.length], show = v.s === 'r';
      return '<p class="small muted">Row ' + (((v.i - 1) % rows.length) + 1) + ' of ' + rows.length + ' in this table' + (v.i > rows.length ? ' (the slider wraps round)' : '') + '.</p><p class="je-h">' + esc(x.r[0]) + ': ' + md(x.r[1]) + '</p>' +
        '<div class="tablewrap"><table class="t"><tbody>' + x.cols.map((c, j) => '<tr><td><b>' + esc(c) + '</b></td><td>' + (show ? tag(x.r[2][j][0]) + ' <span class="small">' + md(x.r[2][j][1]) + '</span>' : '<span class="muted">Say your answer, then reveal</span>') + '</td></tr>').join('') + '</tbody></table></div>' +
        (show && x.r[3] ? '<p><button class="btn ghost sm" data-go="' + esc(x.r[3]) + '">Open the lesson for this row</button></p>' : ''); } }

};
APP.calcCount = Object.keys(CALC).length;
function readVals(el) { const v = {}; $$('[data-k]', el).forEach(i => { if (i.type === 'radio') { if (i.checked) v[i.dataset.k] = i.value; } else v[i.dataset.k] = +i.value; }); return v; }
function mountCalcs(root) {
  $$('.calc[data-calc]', root).forEach(el => {
    const C = Object.prototype.hasOwnProperty.call(CALC, el.dataset.calc) ? CALC[el.dataset.calc] : null; if (!C) { el.remove(); return; }
    el.innerHTML = '<p class="eyebrow">Try it</p><h3>' + esc(C.t) + '</h3><p class="small muted">' + esc(C.d) + '</p><div class="labgrid" style="margin-top:.5rem"><div class="ctrl">' + C.c() + '</div><div class="cres" aria-live="polite"></div></div>';
    const run = () => { const v = readVals(el); $$('[data-v]', el).forEach(b => { const i = $('[data-k="' + b.dataset.v + '"]', el); b.textContent = i.value + (/%$/.test(b.textContent) ? '%' : ''); }); $('.cres', el).innerHTML = C.r(v); };
    el.addEventListener('input', run); el.addEventListener('change', run); run();
  });
}

/* lesson module factory */
function makeModule(name, opt) {
  const L = opt.lessons, G = opt.groups;
  let cur = null;
  function nav() {
    return G.map(g => { const ls = L.filter(l => (l.g || G[0][0]) === g[0]); return ls.length ? '<h4>' + esc(g[1]) + '</h4>' + ls.map(l => '<button data-l="' + esc(l.id) + '">' + esc(l.t) + '</button>').join('') : ''; }).join('') +
      '<select aria-label="Choose a lesson">' + G.map(g => '<optgroup label="' + esc(g[1]) + '">' + L.filter(l => (l.g || G[0][0]) === g[0]).map(l => '<option value="' + esc(l.id) + '">' + esc(l.t) + '</option>').join('') + '</optgroup>').join('') + '</select>';
  }
  function body(l) {
    const i = L.indexOf(l), gp = G.find(g => g[0] === (l.g || G[0][0]));
    let h = '<p class="eyebrow">' + esc(opt.label) + ' · ' + esc(gp ? gp[1] : '') + ' · ' + (i + 1) + ' of ' + L.length + '</p><h2 class="h" style="margin-top:.1rem">' + esc(l.t) + '</h2><p class="lede">' + md(l.sum) + '</p>';
    h += l.blocks.map(block).join('');
    if (l.hook) h += '<div class="hookline" style="margin-top:1rem"><b>Memory hook:</b> “' + esc(l.hook[0]) + '” <span class="small muted">' + esc(l.hook[1]) + '</span></div>';
    if (l.cards && l.cards.length) h += '<h3 style="margin-top:1rem">Recall cards</h3><p class="small muted">Answer in your head, then tap the card to check.</p><div class="lcards">' + l.cards.map(c => '<button class="lcard"><span class="lq">' + md(c[0]) + '</span><span class="la" hidden>' + md(c[1]) + '</span></button>').join('') + '</div>';
    h += '<div class="lnext">' + (i > 0 ? '<button class="btn ghost" data-l="' + L[i - 1].id + '">← ' + esc(L[i - 1].t) + '</button>' : '<span></span>') + (i < L.length - 1 ? '<button class="btn" data-l="' + L[i + 1].id + '">' + esc(L[i + 1].t) + ' →</button>' : '') + '</div>';
    return h;
  }
  views[name] = { render() {
    const v = $('#v-' + name);
    v.innerHTML = opt.intro + '<div class="ilayout" style="margin-top:.8rem"><nav class="inav" aria-label="' + esc(opt.label) + ' lessons">' + nav() + '</nav><article class="lbody" id="lb-' + name + '"></article></div>';
    v.addEventListener('click', e => {
      const b = e.target.closest('[data-l]'); if (b) { APP.show(name, b.dataset.l); const t = $('#lb-' + name); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      const c = e.target.closest('.lcard'); if (c) { const a = $('.la', c); a.hidden = !a.hidden; c.classList.toggle('open', !a.hidden); return; }
      const o = e.target.closest('[data-ol]'); if (o) { const bx = $('.olbox', o.closest('.flowcta')); bx.hidden = !bx.hidden; o.setAttribute('aria-expanded', String(!bx.hidden)); o.textContent = bx.hidden ? 'Show the whole tree here' : 'Hide the tree'; }
    });
    $('select', v).addEventListener('change', e => APP.show(name, e.target.value));
  }, open(id) {
    const l = L.find(x => x.id === id) || cur || L[0]; cur = l;
    const b = $('#lb-' + name); b.innerHTML = body(l); mountCalcs(b);
    APP.ddMount(b, name + ':' + l.id, l.t);
    $$('#v-' + name + ' .inav button').forEach(x => x.setAttribute('aria-current', x.dataset.l === l.id ? 'true' : 'false'));
    const s = $('#v-' + name + ' .inav select'); if (s) s.value = l.id;
  } };
}

const mapCards = (arr) => '<div class="lgrid">' + arr.map(a => '<button class="card mapc" data-l="' + a[0] + '"><b>' + esc(a[1]) + '</b><span class="small muted">' + esc(a[2]) + '</span></button>').join('') + '</div>';

makeModule('consol', { label: 'Consolidation', groups: D.consolGroups, lessons: D.consol,
  intro: '<h2 class="h" style="margin-top:0">Consolidation: whose accounts, and what the outsiders become</h2><div class="explain"><b>Why this comes first.</b> A preference share issued by a subsidiary is judged in the group accounts, and the group answer depends on who controls the subsidiary. This module builds it from the ground up: what consolidation does, how IFRS and US GAAP decide control, how preference shares and puts become NCI or liabilities, what happens when stakes are bought and sold, joint arrangements and the equity method, how to read filings and design deals, and finally how control was decided in the real deals (CIMIC, Intel, Rogers, AT&T and five more). 69 lessons. Every lesson has worked numbers, entries, a flowchart where one exists and recall cards. Memory hook: “IFRS asks who steers; US GAAP first asks what the entity is.”</div>' });

const agL = D.agency.map(l => Object.assign({ g: 'ag' }, l)).concat([{ id: 'ref', g: 'ref', t: 'Summary tables and chapters to play', sum: 'The one-page summary tables kept from the first version, and the audio chapters for this part.', blocks: [['legacyAg']], cards: [], pages: [176, 177] }]);
makeModule('agencies', { label: 'Rating agencies', groups: (D.agencyGroups || [['ag', 'Rating agencies, step by step']]).concat([['ref', 'Reference']]), lessons: agL,
  intro: '<h2 class="h" style="margin-top:0">Rating agencies: how S&P, Moody’s and Fitch rebuild the numbers</h2><div class="explain"><b>The accounts read the contract; the agencies read the incentives.</b> The accounts ask whether the issuer can avoid paying cash. The agencies ask how much loss-absorbing cushion an instrument gives senior creditors, and for how long. So the same preference share can be equity in the accounts and debt to S&P, and a sponsor stake that is NCI in the balance sheet can be added to adjusted debt. Twenty-five lessons, sixteen of them worked examples with full numbers, and three calculators: the hybrid scorer, the adjusted-leverage lens and the notching ladder.</div>' });

const dl = D.dealPages.concat([{ id: 'gallery', g: 'att', t: 'Casebook: every deal in one place', sum: 'All the deals, with the lesson each teaches.', blocks: [['gallery']], cards: [], pages: [185] }]);
const dg = D.dealGroups.slice();
makeModule('deals', { label: 'Real deals', groups: dg, lessons: dl,
  intro: '<h2 class="h" style="margin-top:0">Real deals: the structures, the entries, the agency view</h2><div class="explain"><b>Every deal read the same way.</b> Find control; collect every promise any group company has made to the sponsor; apply the group test under IFRS and US GAAP; price the parent’s options; then check how each agency sees it. Each case below sets out the structure as a diagram, the timeline of what happened, the journal entries in the parent’s accounts, IFRS against US GAAP, and the rating-agency view, all on the page. Filing links are given only so you can verify the numbers.</div>' +
  mapCards([['cimic', 'CIMIC · Elliott · Thiess', 'Derivative → gross put liability A$1,073m → equity buy-out'], ['intel', 'Intel · Brookfield and Apollo', 'Same NCI, opposite S&P answers'], ['rogers', 'Rogers · Blackstone and Kilmer', 'No put = NCI; fair-value put = liability'], ['five', 'AB InBev, Aramco, DIRECTV, Air France-KLM, Meta', 'Five dials, five lessons'], ['att', 'AT&T preferred programme', '$25.5bn issued in three subsidiaries'], ['attag', 'AT&T through the agencies', '3.13× → 3.49×, and a $15.4bn cliff']]) });

makeModule('iprefs', { label: 'Issuer: preference shares', groups: D.iprefsGroups, lessons: D.iprefs,
  intro: '<h2 class="h" style="margin-top:0">Issuer: how a preference share is classified</h2><div class="explain"><b>One question, asked feature by feature.</b> Can the issuer avoid handing over cash or a variable number of its own shares? IFRS asks it of every payment and splits the instrument where the answers differ. US GAAP asks first whether redemption is certain (liability), then whether it could happen outside the issuer’s control (temporary equity for SEC registrants), then whether any embedded feature must be cut out as a derivative. Each lesson gives the rule in plain English, the entries, the numbers and a calculator or flowchart. Memory hook: “Certain, Could, Cut.”</div>' +
  mapCards([['blocks', 'The building blocks', 'Dividend, redemption, conversion: who decides each'], ['tempeq', 'Temporary equity', 'The middle shelf for “could”'], ['f4f1', 'Fixed for fixed', 'Own shares as currency'], ['life1', 'The whole life', 'Issue to conversion, entry by entry']]) });

makeModule('iconv', { label: 'Issuer: convertible bonds', groups: D.iconvGroups, lessons: D.iconv,
  intro: '<h2 class="h" style="margin-top:0">Issuer: the convertible bond from issue to conversion</h2><div class="explain"><b>IFRS splits; US GAAP usually does not.</b> Under IFRS the issuer measures the bond as if it had no conversion right, and the rest of the proceeds is the equity conversion option, provided the conversion is fixed for fixed. Under US GAAP (after ASU 2020-06) the whole bond is usually one liability at amortised cost, unless the conversion right is a derivative that must be separated. The lessons work through settlement, buy-backs, inducements, twelve worked IFRS bonds and the US GAAP casebook, with calculators on every number.</div>' +
  mapCards([['how', 'How a convertible works', 'Floor, parity, option'], ['ifrs', 'The IFRS split', 'Bond first, equity is the rest'], ['bdo1', 'Twelve worked bonds', 'One question at a time'], ['us1', 'US GAAP casebook', 'One liability, and when it is not']]) });

makeModule('icpw', { label: 'Issuer: convertible prefs, warrants, private companies', groups: D.icpwGroups, lessons: D.icpw,
  intro: '<h2 class="h" style="margin-top:0">Issuer: convertible preference shares, warrants and private companies</h2><div class="explain"><b>Same tests, harder instruments.</b> A convertible preference share combines a preference share’s redemption and dividend questions with a convertible’s conversion question. A warrant is the conversion right on its own. Private companies and venture rounds add SAFEs, anti-dilution clauses, tranche rights and local designs such as Indian CCPS. Each lesson sets out the rule, the entries and the worked numbers, with calculators for Boeing’s mandatory convertible, Holdco, warrants, SAFEs and tranches.</div>' +
  mapCards([['cp1', 'Convertible preference shares', 'Two questions in one instrument'], ['w1', 'Warrants', 'Issue, remeasure, exercise'], ['pv1', 'Private companies', 'SAFEs, rounds and anti-dilution'], ['tr1', 'Tranched rounds', 'A right to buy more later']]) });

makeModule('summ', { label: 'Master tables and memory aids', groups: D.summGroups, lessons: D.summ,
  intro: '<h2 class="h" style="margin-top:0">Master tables and memory aids: the whole subject on a few pages</h2><div class="explain"><b>Everything in one place, built for recall.</b> Five master tables give the answer for every design in every seat, colour-coded, with a link from each row to the lesson that explains it. Six memory-aid lessons turn the logic into checklists (AVOID; Certain, Could, Cut; FRIES; NET), pairs of short phrases, and the mix-ups that come back most often, each with a tap-to-reveal correction. Finish with the drill: classify any row from memory, then check.</div>' +
  mapCards([['mt1', 'Preference shares', 'Sixteen designs, three seats'], ['mt2', 'Convertible bonds', 'Nine designs, IFRS against US GAAP'], ['ma1', 'AVOID; Certain, Could, Cut', 'The two checklists'], ['drill', 'The drill', 'Classify from memory']]) });

makeModule('holder', { label: 'Investor accounting', groups: D.holderGroups, lessons: D.holder,
  intro: '<h2 class="h" style="margin-top:0">Investor accounting: what the holder books</h2><div class="explain"><b>The other side of every instrument.</b> The issuer asks whether it can be made to pay; the investor asks what it owns and where the value changes should go. IFRS 9 classifies the whole asset: equity of the issuer, then the cash-flow (SPPI) test, then the business model. US GAAP starts from the investor’s own rights: can it force the money back? Then trading, the fair value option, and whether a conversion feature must be lifted out. Each lesson gives the rule, the entries and the numbers, with calculators and flowcharts you can walk. Start with the first lesson, or pick any lesson on the left.</div>' +
  mapCards([['labels', 'What each label does', 'Six labels, six year-one results'], ['perp', 'Perpetual preference held four ways', 'Profit 240 against 140 on the same cash'], ['cbpath', 'Convertible from purchase to conversion', 'Total 38 everywhere; the lines differ'], ['assoc', 'Preference shares in an associate', '30% × (1,000 − 100) = 270']]) });

/* gym and search hooks */
APP.lessonCards = function () {
  const c = [];
  [['summ', D.summ], ['iprefs', D.iprefs], ['iconv', D.iconv], ['icpw', D.icpw], ['holder', D.holder], ['consol', D.consol], ['agencies', D.agency], ['deals', D.dealPages]].forEach(m => m[1].forEach(l => (l.cards || []).forEach((x, j) => c.push({ id: (m[0][0] === 'i' || m[0] === 'summ' ? m[0] : m[0][0]) + '_' + l.id + j, q: x[0].replace(/\*\*/g, ''), a: x[1].replace(/\*\*/g, ''), go: m[0] + '/' + l.id }))));
  return c;
};
APP.lessonIndex = function () {
  const ix = [];
  [['summ', D.summ, 'Master tables and memory aids'], ['iprefs', D.iprefs, 'Issuer: preference shares'], ['iconv', D.iconv, 'Issuer: convertible bonds'], ['icpw', D.icpw, 'Issuer: convertible prefs and warrants'], ['holder', D.holder, 'Investor accounting'], ['consol', D.consol, 'Consolidation'], ['agencies', D.agency, 'Rating agencies'], ['deals', D.dealPages, 'Real deal']].forEach(m => m[1].forEach(l => ix.push({ t: l.t, s: m[2] + ' · ' + l.sum, go: m[0] + '/' + l.id, k: (l.t + ' ' + l.sum + ' ' + JSON.stringify(l.blocks).replace(/\*\*/g, '')).toLowerCase() })));
  return ix;
};
})();
(function () {
'use strict';
const { $, $$, EPS, CAT, PRIMER, SLIDES, CHEAT, show, initSearch, closePlayer } = APP;
const tot = EPS.reduce((a, e) => a + (e.dur || 0), 0);
const nl = (D.summ || []).length + (D.iprefs || []).length + (D.iconv || []).length + (D.icpw || []).length + (D.holder || []).length + (D.consol || []).length + (D.agency || []).length + (D.dealPages || []).length;
const kp = [['Instrument pages', String(D.instruments ? D.instruments.length : 18)], ['Module lessons', String(nl)], ['Flowcharts', String(D.flows.length)], ['Calculators', String((APP.calcCount || 0) + 4)], ['Audio', tot ? Math.floor(tot / 3600) + ' h ' + Math.round(tot % 3600 / 60) + ' min' : '13 h 49 min'], ['Episodes', String(EPS.length || 59)]];
$('#kpis').innerHTML = kp.map(k => '<div class="kpi"><span>' + k[0] + '</span><b>' + k[1] + '</b></div>').join('');
$$('.tabs button').forEach(b => b.addEventListener('click', () => show(b.dataset.view)));
$('#pclose').addEventListener('click', closePlayer);
initSearch();
function route() { const h = (location.hash || '').replace(/^#/, '').split('/'); show(h[0] || 'start', h[1], true); }
window.addEventListener('hashchange', route);
route();
})();
