/* The business of commodities: a cross-commodity desk. Self-contained; no storage APIs. */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const L = (n, u) => `<a href="${u}" target="_blank" rel="noopener">${esc(n)}</a>`;
  const NAVY = '#12305A', GOLD = '#D4A129', TEAL = '#0F4C5C', RED = '#9C3D2E', OLIVE = '#6B7F3A', PLUM = '#5B4B8A';
  const fm = (x, d = 1) => (x < 0 ? '−' : '') + '$' + Math.abs(x).toFixed(d) + 'm';
  const pc = (x, d = 1) => (x * 100).toFixed(d) + '%';

  /* ---------- sources ---------- */
  const S = {
    r22: ['Reuters, 9 Sep 2022, Coalition Greenwich data', 'https://www.reuters.com/business/finance/big-banks-rake-record-profits-commodities-this-year-2022-09-09/'],
    r20: ['Reuters, 5 Mar 2021, Coalition data', 'https://www.reuters.com/business/top-banks-2020-commodities-revenue-soars-85-consultancy-coalition-2021-03-05/'],
    gs: ['GreySpark Partners, 2025', 'https://www.greyspark.com/wp-content/uploads/2025/02/GSP-Article-Changing-the-role-of-sellside-in-Dynamic-Commodities-Markets-final.pdf'],
    ifr: ['IFR, Commodity Derivatives House: Citigroup', 'https://www.ifre.com/ifr-awards/1444129/commodity-derivatives-house-citigroup'],
    vit25: ['Reuters, 10 Jun 2026', 'https://www.reuters.com/business/energy/vitol-profit-drops-45-billion-2025-sources-say-2026-06-10'],
    gun: ['Reuters, 1 Apr 2025', 'https://www.reuters.com/markets/commodities/commodity-trader-gunvor-reports-2024-revenue-136-billion-2025-04-01/'],
    bbg23: ['Bloomberg via Moneyweb, 9 Apr 2024', 'https://www.moneyweb.co.za/news/markets/commodity-traders-rake-in-billions/'],
    cre52: ['Basel Framework CRE52, Table 2', 'https://www.bis.org/committees/bcbs/basel-framework/standard/cre/52/inforce/2019-12-15/published/2019-12-15'],
    mar21: ['EU Regulation 2021/424 (FRTB SA commodity buckets)', 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32021R0424'],
    sama: ['SAMA rulebook, Table 14 commodity delta risk weights', 'https://rulebook.sama.gov.sa/en/minimum-capital-requirements-counterparty-credit-risk-ccr-and-credit-valuation-adjustment-cva'],
    ifrs9: ['IFRS 9 Financial Instruments, IFRS Foundation', 'https://www.ifrs.org/issued-standards/list-of-standards/ifrs-9-financial-instruments/'],
    ias2: ['IAS 2 Inventories, IFRS Foundation', 'https://www.ifrs.org/issued-standards/list-of-standards/ias-2-inventories/'],
    ifrs13: ['IFRS 13 Fair Value Measurement, IFRS Foundation', 'https://www.ifrs.org/issued-standards/list-of-standards/ifrs-13-fair-value-measurement/'],
    ifrs15: ['IFRS 15 Revenue, IFRS Foundation', 'https://www.ifrs.org/issued-standards/list-of-standards/ifrs-15-revenue-from-contracts-with-customers/'],
    asc815: ['FASB ASC 815 Derivatives and Hedging', 'https://asc.fasb.org/815'],
    volcker: ['Federal Reserve, Volcker rule', 'https://www.federalreserve.gov/supervisionreg/volcker-rule.htm'],
    cftc: ['CFTC, Position limits for derivatives (final rule, 2020)', 'https://www.cftc.gov/LawRegulation/FederalRegister/finalrules/2020-28483.html'],
    remit: ['ACER, REMIT', 'https://www.acer.europa.eu/remit'],
    emir: ['ESMA, EMIR', 'https://www.esma.europa.eu/esmas-activities/post-trading/emir'],
    mifid: ['ESMA, MiFID II commodity derivatives', 'https://www.esma.europa.eu/esmas-activities/markets-and-infrastructure/commodity-derivatives'],
    sbbg24: ['Bloomberg, 11 Dec 2024, Coalition Greenwich', 'https://www.bloomberg.com/news/articles/2024-12-11/wall-street-commodity-traders-set-for-worst-year-since-pre-covid'],
    yh25: ['Bloomberg via Yahoo Finance, 2025 commodity revenue', 'https://sg.finance.yahoo.com/news/wall-street-macro-traders-eye-044828757.html'],
    ow: ['eFinancialCareers on Oliver Wyman trading-house estimates', 'https://www.efinancialcareers.co.uk/news/commodities-trading-houses'],
    fid: ['FI Desk, Q4 FICC results', 'https://www.fi-desk.com/mixed-results-at-dealers-as-rates-and-fx-power-us-q4-ficc-trading/'],
    par23: ['Par Pacific 10-K, inventory intermediation note (2023)', 'https://www.sec.gov/Archives/edgar/data/821483/000082148324000008/R20.htm'],
    nsfr: ['Basel Framework NSF30 (NSFR required stable funding)', 'https://www.bis.org/basel_framework/chapter/NSF/30.htm']
  };
  const src = k => L(S[k][0], S[k][1]);

  /* ---------- icons (picture for memory aids and engines) ---------- */
  const IC = {
    flow: '<path d="M6 30h30M30 22l8 8-8 8M42 18H12M18 10l-8 8 8 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    bank: '<path d="M8 20 24 10l16 10M10 22v14M18 22v14M30 22v14M38 22v14M6 38h36" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    puzzle: '<path d="M10 10h10a4 4 0 1 1 8 0h10v10a4 4 0 1 1 0 8v10H28a4 4 0 1 0-8 0H10V28a4 4 0 1 0 0-8z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>',
    barrel: '<ellipse cx="24" cy="11" rx="12" ry="4" fill="none" stroke="currentColor" stroke-width="3"/><path d="M12 11v26c0 2 5 4 12 4s12-2 12-4V11M12 20c0 2 5 4 12 4s12-2 12-4M12 29c0 2 5 4 12 4s12-2 12-4" fill="none" stroke="currentColor" stroke-width="3"/>',
    chart: '<path d="M8 38V10M8 38h32M14 30l8-8 6 5 10-12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    scale: '<path d="M24 8v32M14 40h20M10 14h28M10 14l-6 12h12zM38 14l-6 12h12z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>',
    house: '<path d="M8 22 24 9l16 13M12 20v18h24V20M20 38V28h8v10" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    clock: '<circle cx="24" cy="24" r="15" fill="none" stroke="currentColor" stroke-width="3"/><path d="M24 15v10l7 4" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    shield: '<path d="M24 7 38 12v11c0 9-6 15-14 18-8-3-14-9-14-18V12z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="m18 24 4 4 8-8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    stack: '<path d="M24 8 40 16 24 24 8 16zM8 24l16 8 16-8M8 32l16 8 16-8" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>',
    eye: '<path d="M4 24s7-12 20-12 20 12 20 12-7 12-20 12S4 24 4 24z" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="24" cy="24" r="5" fill="none" stroke="currentColor" stroke-width="3"/>',
    ship: '<path d="M6 30h36l-5 9H11zM14 30V18h20v12M20 18v-7h8v7" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>',
    funnel: '<path d="M8 10h32L28 25v12l-8 3V25z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>',
    key: '<circle cx="16" cy="24" r="7" fill="none" stroke="currentColor" stroke-width="3"/><path d="M23 24h18M35 24v6M41 24v5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    book: '<path d="M8 10h12a4 4 0 0 1 4 4v26a3 3 0 0 0-3-3H8zM40 10H28a4 4 0 0 0-4 4v26a3 3 0 0 1 3-3h13z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>',
    target: '<circle cx="24" cy="24" r="15" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="24" cy="24" r="8" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="24" cy="24" r="2" fill="currentColor"/>'
  };
  const icon = (k, c) => `<svg viewBox="0 0 48 48" width="28" height="28" style="color:${c || TEAL}" aria-hidden="true">${IC[k]}</svg>`;

  /* ---------- small SVG charts ---------- */
  function bars(data, o) {
    const W = 700, H = o.h || 280, Lm = o.lm || 54, B = 34, T = 14, R = 10, mx = o.max || Math.max(...data.map(d => d.v)) * 1.12;
    const bw = (W - Lm - R) / data.length;
    const ticks = [0, .25, .5, .75, 1].map(f => { const v = mx * f, y = T + (H - T - B) * (1 - f); return `<line x1="${Lm}" x2="${W - R}" y1="${y}" y2="${y}" stroke="currentColor" stroke-opacity=".1"/><text x="${Lm - 6}" y="${y + 4}" font-size="11" text-anchor="end" fill="currentColor" fill-opacity=".6">${o.fmt(v)}</text>`; }).join('');
    const bs = data.map((d, i) => { const h = (H - T - B) * d.v / mx, x = Lm + i * bw + bw * .16, y = H - B - h; return `<rect x="${x}" y="${y}" width="${bw * .68}" height="${h}" rx="3" fill="${d.c || NAVY}" ${d.est ? 'fill-opacity=".55" stroke="' + (d.c || NAVY) + '" stroke-dasharray="4 3"' : ''}/><text x="${x + bw * .34}" y="${y - 5}" font-size="11.5" text-anchor="middle" font-weight="700" fill="currentColor">${o.fmt(d.v)}</text><text x="${x + bw * .34}" y="${H - B + 15}" font-size="11" text-anchor="middle" fill="currentColor" fill-opacity=".75">${esc(d.l)}</text>${d.l2 ? `<text x="${x + bw * .34}" y="${H - B + 28}" font-size="10" text-anchor="middle" fill="currentColor" fill-opacity=".55">${esc(d.l2)}</text>` : ''}`; }).join('');
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label)}">${ticks}${bs}</svg>`;
  }

  /* ---------- KPIs ---------- */
  const KPIS = [
    ['$20.1bn', 'Bank commodity revenue forecast for 2022, a record', 'r22'],
    ['$4.6bn', 'Bank commodity net earnings in 2017, the trough', 'r22'],
    ['$104bn', 'Record commodity trading profits in 2023 across banks, hedge funds and traders', 'gs'],
    ['20–30%', 'Share of Citi commodities revenue from financing', 'ifr'],
    ['~$4.5bn', 'Vitol net profit in 2025, after $15bn in 2022', 'vit25'],
    ['40% / 18%', 'SA-CCR supervisory factor: electricity / other commodities', 'cre52']
  ];
  $('#kpis').innerHTML = KPIS.map(k => `<div class="kpi"><b>${k[0]}</b><span>${esc(k[1])}</span>${src(k[2])}</div>`).join('');

  /* ---------- tabs ---------- */
  const TABS = [['map', 'The map'], ['atlas', 'Trade atlas'], ['deals', 'Deal book'], ['blow', 'When trades blow up'], ['catalogue', 'Trade catalogue'], ['inter', 'Physical and financial intermediation'], ['revenue', 'Revenue pools'], ['pnl', 'How a trade makes money'], ['accounting', 'Accounting deep dive'], ['capital', 'Capital calculators'], ['rules', 'Regulation'], ['landscape', 'Competitive landscape'], ['remember', 'Remember'], ['films', 'Films']];
  $('#tabs').innerHTML = TABS.map((t, i) => `<button role="tab" data-t="${t[0]}" aria-selected="${!i}">${t[1]}</button>`).join('');
  const built = {};
  function show(k) { $$('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === k)); $$('.panel').forEach(p => p.hidden = p.id !== 'p-' + k); if (!built[k]) { built[k] = 1; R[k]($('#p-' + k)); } }
  $('#tabs').onclick = e => { const b = e.target.closest('button'); if (b) { show(b.dataset.t); window.scrollTo({ top: $('#tabs').offsetTop - 2 }); } };
  const R = {};
  R.films = p => { if (window.BizFilms) window.BizFilms.render(p); };
  window.BizShow = k => { show(k); window.scrollTo({ top: $('#tabs').offsetTop - 2 }); };

  /* ================= 1. THE MAP ================= */
  const ENG = [
    { k: 'flow', t: 'Flow hedging', c: TEAL, ic: 'flow', s: 'Swaps, futures and vanilla options for producers, consumers and funds.', d: 'The bank quotes a two-way price, hedges on exchange or with another dealer, and keeps the bid–offer plus a credit and funding charge. Clients: airlines (jet fuel), utilities (power and gas), miners (copper, gold), food companies (grains, sugar). Margin per trade is thin; volume and client breadth make the money.', m: 'Bid–offer, client margin in the price' },
    { k: 'struct', t: 'Structured solutions', c: NAVY, ic: 'puzzle', s: 'Collars, swaptions, extendibles, Asian and average-price options, hybrid notes.', d: 'Tailored pay-offs that solve a client problem: a zero-cost collar for a producer, a participating swap for a consumer, a commodity-linked note for an investor. The margin is wider (often 0.5–2% of notional upfront, illustrative), but the bank keeps model and liquidity risk and must hold valuation reserves.', m: 'Day-one structuring margin, less reserves' },
    { k: 'fin', t: 'Financing', c: GOLD, ic: 'bank', s: 'Prepayments, inventory monetisation, repo, reserve-based and borrowing-base lending.', d: 'The bank lends against commodity flows or stock: a prepay to a producer repaid in barrels or tonnes, an inventory repo for a refiner or trader, a gold loan to a miner. Revenue is a credit spread plus the hedge that sits alongside it. At Citi, financing is 20–30% of commodities revenue (IFR).', m: 'Credit spread plus attached hedges' },
    { k: 'phys', t: 'Physical intermediation', c: RED, ic: 'barrel', s: 'Bank buys and sells the physical commodity: bullion, base metals, some energy.', d: 'The bank takes title to physical goods to serve a client: supply-and-offtake for a refinery, metal consignment to a jeweller, LME warrant financing. It earns storage and location spreads and the financing carry, but carries operational, reputational and regulatory risk. US banks face limits on physical holdings.', m: 'Carry, location and timing spreads' },
    { k: 'inv', t: 'Investor products', c: PLUM, ic: 'chart', s: 'Commodity index swaps, QIS strategies, notes and ETF hedging.', d: 'Pension funds, insurers and wealth clients buy commodity exposure through total-return swaps on an index or a bank QIS strategy. The bank earns a fee (spread over the index) and a hedging margin on rolls. See the QIS desk for the models.', m: 'Index fee and roll execution' }
  ];
  R.map = p => {
    p.innerHTML = `
      <div class="sec-h"><div><p class="eyebrow">Where the bank sits</p><h2>The commodity value chain and the bank's five engines</h2><p class="muted">The bank sits between the people who produce commodities and the people who use them, and earns its money from five activities. Click an engine to see who the client is and where the money comes from.</p></div></div>
      <div class="card"><div class="flow">
        <div class="node"><b>Producers</b><span>Miners, oil and gas companies, farmers, generators</span></div><div class="arr">→</div>
        <div class="node"><b>Merchants</b><span>Trading houses, the logistics, storage and blending</span></div><div class="arr">→</div>
        <div class="node hl"><b>Bank commodity desk</b><span>Risk transfer, financing and structuring between all of them</span></div><div class="arr">→</div>
        <div class="node"><b>Consumers</b><span>Refiners, utilities, airlines, manufacturers, food companies</span></div><div class="arr">→</div>
        <div class="node"><b>Investors</b><span>Pensions, insurers, hedge funds, wealth</span></div>
      </div><p class="tiny muted" style="margin-top:.5rem">The bank holds little physical stock. Its core job is to move price risk, credit risk and liquidity between these groups, and to be paid for the balance sheet it uses.</p></div>
      <div class="engines" id="engines">${ENG.map((e, i) => `<button class="eng" style="--c:${e.c}" data-i="${i}" aria-pressed="${!i}"><span class="ic">${icon(e.ic, e.c)}</span><b>${i + 1}. ${esc(e.t)}</b><small>${esc(e.s)}</small></button>`).join('')}</div>
      <div class="detail" id="engd"></div>
      <div class="card"><p class="eyebrow">The flow of one trade through the bank</p><h3>From client call to capital charge</h3>
        <div class="flow" style="margin-top:.5rem">
          ${[['Sales', 'Client need: hedge, finance or invest'], ['Structuring', 'Design the pay-off, the term sheet and the price'], ['Trading', 'Hedge the market risk, run the book'], ['XVA desk', 'Price credit, funding and capital: CVA, FVA, KVA'], ['Finance', 'Fair value, level, day-one profit, reserves'], ['Risk and capital', 'FRTB SA, SA-CCR, limits, stress']].map((n, i, a) => `<div class="node"><b>${n[0]}</b><span>${n[1]}</span></div>${i < a.length - 1 ? '<div class="arr">→</div>' : ''}`).join('')}
        </div></div>`;
    const sh = i => { const e = ENG[i]; $('#engd', p).innerHTML = `<h3 style="color:${e.c}">${esc(e.t)}</h3><p>${esc(e.d)}</p><p class="small"><b>Where the money comes from:</b> ${esc(e.m)}.</p>${e.k === 'fin' ? `<p class="src">${src('ifr')}</p>` : ''}`; $$('.eng', p).forEach((b, j) => b.setAttribute('aria-pressed', j === i)); };
    $('#engines', p).onclick = e => { const b = e.target.closest('.eng'); if (b) sh(+b.dataset.i); }; sh(0);
  };

  /* ================= 2. REVENUE POOLS ================= */
  R.revenue = p => {
    const hist = [{ l: '2008–09', l2: 'a year', v: 16, c: '#7a8aa8' }, { l: '2017', v: 4.6 }, { l: '2020', v: 7.5 }, { l: '2022', l2: 'forecast', v: 20.1, c: GOLD }];
    const h1 = [{ l: 'Oil and gas', v: 6.6, c: NAVY }, { l: 'Metals', v: 3.1, c: TEAL }, { l: 'Agriculture', v: 0.6, c: OLIVE }];
    const y21 = [{ l: 'Oil and gas', l2: '≈ H1 2022', v: 6.6, c: NAVY, est: 1 }, { l: 'Metals', v: 4.6, c: TEAL }, { l: 'Agriculture', v: 0.3, c: OLIVE }];
    p.innerHTML = `
      <div class="sec-h"><div><p class="eyebrow">How big is the pool</p><h2>Bank commodity revenue</h2><p class="muted">Bank commodity revenue fell from about $16bn a year in the 2008–09 boom to $4.6bn in 2017 as Volcker and Basel III bit. It then rebounded to a record of about $20bn in 2022 on volatility. Energy is two-thirds of the pool, metals most of the rest, and agriculture small. That is why power, gas, oil and metals get the most space in this library.</p></div></div>
      <div class="grid2">
        <div class="card"><h3>Industry revenue through the cycle</h3><p class="small muted">US$ billion. Coalition Greenwich and Vali Analytics figures as reported by Reuters.</p>${bars(hist, { label: 'Bank commodity revenue', fmt: v => '$' + v.toFixed(v < 10 ? 1 : 0) + 'bn' })}<p class="src">2008–09 (Vali), 2017 and 2022: ${src('r22')}. 2020: ${src('r20')}.</p></div>
        <div class="card"><h3>Where it comes from: first half of 2022</h3><p class="small muted">US$ billion, January–June 2022.</p>${bars(h1, { label: 'H1 2022 revenue by commodity', fmt: v => '$' + v.toFixed(1) + 'bn' })}<p class="src">${src('r22')}. Oil and gas in H1 2022 almost equalled all of 2021.</p></div>
      </div>
      <div class="grid2">
        <div class="card"><h3>Full-year 2021 by commodity</h3>${bars(y21, { label: '2021 revenue by commodity', fmt: v => '$' + v.toFixed(1) + 'bn', h: 240 })}<p class="src">Metals and agriculture: ${src('r22')}. Oil and gas shown as approximately the H1 2022 figure, which Reuters says was "almost the same" as full-year 2021 (dashed bar).</p></div>
        <div class="card"><h3>What sits inside a bank commodity division</h3><p class="small muted">Illustrative split for a top-five commodity bank in a normal year, with financing anchored to the disclosed Citi range.</p>
          ${[['Flow hedging (swaps, futures, vanilla options)', 35, TEAL], ['Financing (prepays, inventory, borrowing base)', 25, GOLD], ['Structured solutions', 20, NAVY], ['Investor products (index, QIS)', 10, PLUM], ['Physical intermediation', 10, RED]].map(r => `<div class="wf-row"><span>${r[0]}</span><span class="wf-bar"><i style="left:0;width:${r[1] * 2.5}%;background:${r[2]}"></i></span><span class="n">${r[1]}%</span></div>`).join('')}
          <p class="src">Financing share: ${src('ifr')} (20–30% at Citi). Other shares: illustrative.</p></div>
      </div>
      <div class="card"><h3>Why revenue swings so much</h3><div class="grid3">
        <div><b>Volatility is the fuel.</b><p class="small">Clients hedge more when prices move, bid–offer widens and option premiums rise. 2022, with gas at record highs after the invasion of Ukraine, was the extreme.</p></div>
        <div><b>Balance sheet is the brake.</b><p class="small">Capital (FRTB, SA-CCR, CVA) and funding (NSFR) make long-dated, uncollateralised trades expensive. Banks with cheaper balance sheets win those trades.</p></div>
        <div><b>Regulation shapes the menu.</b><p class="small">The Volcker rule ended proprietary trading at US banks; physical holdings are capped for US bank holding companies. European banks and Macquarie run more physical business.</p></div>
      </div></div>
      <div class="grid2">
        <div class="card"><h3>After the 2022 peak</h3><p class="small muted">US$ billion, bank commodity revenue (Coalition Greenwich, top banks).</p>${bars([{ l: '2022', v: 20.1, c: GOLD }, { l: '2024', v: 10.6 }, { l: '2025', l2: 'about', v: 11 }], { label: 'Bank commodity revenue after 2022', fmt: v => '$' + v.toFixed(1) + 'bn', h: 240 })}<p class="src">2022: ${src('r22')}. 2024: ${src('sbbg24')}. 2025: ${src('yh25')}. Trading houses earned far more: Oliver Wyman put the merchant pool near $92bn at its peak (${src('ow')}). Power and gas swung results at several US dealers (${src('fid')}).</p></div>
        <div class="card"><h3>Where a dollar of desk revenue comes from</h3><p class="small muted">Illustrative decomposition for a power, gas and oil franchise in a normal year.</p>
          <div class="revbar">${[['Bid–offer on flow', 30, TEAL], ['Structuring margin', 20, NAVY], ['XVA and credit charges', 12, PLUM], ['Financing spread', 20, GOLD], ['Carry and storage', 8, OLIVE], ['Fees (arranging, intermediation)', 10, RED]].map(r => `<i style="width:${r[1]}%;background:${r[2]}" title="${r[0]} ${r[1]}%"></i>`).join('')}</div>
          <div class="legend">${[['Bid–offer on flow', 30, TEAL], ['Structuring margin', 20, NAVY], ['XVA and credit charges', 12, PLUM], ['Financing spread', 20, GOLD], ['Carry and storage', 8, OLIVE], ['Fees (arranging, intermediation)', 10, RED]].map(r => `<span><i class="dot" style="background:${r[2]}"></i>${r[0]} ${r[1]}%</span>`).join('')}</div>
          <p class="small" style="margin-top:.5rem"><b>Power and gas</b> earn most from structuring and XVA on long-dated, uncollateralised utility and developer hedges, plus pipeline and storage optimisation. <b>Oil</b> earns from producer hedges tied to reserve-based loans, refinery intermediation and fund option flow. <b>Metals</b> earn from financing, leasing and consumer hedges. A real fee line: Par Pacific paid intermediation fees of $101m in 2022 and $56m in 2023 (${src('par23')}).</p>
          <p class="src">Shares illustrative; open the Trade atlas for trade-level revenue arithmetic.</p></div>
      </div>`;
  };

  /* ================= 3. HOW A TRADE MAKES MONEY (P&L waterfall) ================= */
  const TR = {
    swap: { t: 'Airline jet-fuel swap', n: 100, T: 2, m: 1.0, sf: 0.18, cr: 'BBB', pd: 0.004, lgd: 0.6, col: 0, rw: 1, d: 'An airline fixes the price of 1.2m barrels of jet fuel over two years. The bank pays floating, receives fixed, and hedges with ICE gasoil and Brent swaps. Unsecured; no collateral agreement.' },
    collar: { t: 'Copper miner zero-cost collar', n: 150, T: 3, m: 1.2, sf: 0.18, cr: 'BB', pd: 0.012, lgd: 0.55, col: 0, rw: 1, d: 'A copper miner buys puts and sells calls on 30,000 tonnes over three years, at zero upfront premium. The bank keeps a structuring margin and the vega and skew risk.' },
    ppa: { t: 'Utility power swap (fixed for floating)', n: 200, T: 5, m: 1.0, sf: 0.40, cr: 'A', pd: 0.0015, lgd: 0.6, col: 0, rw: 0.65, d: 'A utility fixes baseload power for five years. Electricity carries a 40% SA-CCR factor, so the counterparty capital is high and long tenor makes KVA expensive.' },
    prepay: { t: 'Oil producer prepay plus swap', n: 300, T: 4, m: 2.5, sf: 0.18, cr: 'BB', pd: 0.015, lgd: 0.45, col: 0, rw: 1, d: 'The bank advances $300m to a producer, repaid in crude cargoes over four years, and hedges the flat price with a swap. Revenue is mostly the credit spread; the swap adds flow margin.' }
  };
  R.pnl = p => {
    const st = { k: 'swap', h: 0.11, fund: 0.006, cet1: 0.13 };
    p.innerHTML = `
      <div class="sec-h"><div><p class="eyebrow">The economics of one trade</p><h2>From headline margin to return on capital</h2><p class="muted">Pick a trade. The client pays a margin built into the price. The bank then charges itself for credit (CVA), funding (FVA) and capital (KVA). What is left is the real profit, and the return on the capital the trade consumes decides whether the bank does the trade at all.</p></div></div>
      <div class="seg" id="trs">${Object.entries(TR).map(([k, t]) => `<button data-k="${k}" aria-pressed="${k === st.k}">${esc(t.t)}</button>`).join('')}</div>
      <div class="calc">
        <div class="card ctl" id="pctl"></div>
        <div class="stack"><div class="card"><h3 id="ptitle"></h3><p class="small muted" id="pdesc"></p><div id="wf"></div></div><div class="card" id="pwork"></div></div>
      </div>`;
    const ctl = () => {
      const t = TR[st.k];
      const rows = [['n', 'Notional, US$ million', 20, 500, 10, v => '$' + v + 'm'], ['T', 'Tenor, years', 0.5, 10, 0.5, v => v + ' y'], ['m', 'Client margin, % of notional', 0.1, 4, 0.1, v => v.toFixed(1) + '%'], ['pd', 'Counterparty default probability, a year', 0.0005, 0.04, 0.0005, v => pc(v, 2)], ['lgd', 'Loss given default', 0.2, 0.8, 0.05, v => pc(v, 0)], ['col', 'Collateralised? 0 no, 1 yes', 0, 1, 1, v => v ? 'yes, daily margin' : 'no']];
      $('#pctl', p).innerHTML = rows.map(r => `<label><span>${r[1]}</span><input type="range" min="${r[2]}" max="${r[3]}" step="${r[4]}" value="${t[r[0]]}" data-p="${r[0]}"><output>${r[5](t[r[0]])}</output></label>`).join('') +
        `<label><span>Hurdle rate on capital (cost of equity)</span><input type="range" min="0.06" max="0.16" step="0.01" value="${st.h}" data-s="h"><output>${pc(st.h, 0)}</output></label>
         <label><span>Funding spread for uncollateralised exposure</span><input type="range" min="0" max="0.015" step="0.0005" value="${st.fund}" data-s="fund"><output>${pc(st.fund, 2)}</output></label>`;
      $$('input', $('#pctl', p)).forEach(inp => inp.oninput = () => { const v = +inp.value; if (inp.dataset.p) TR[st.k][inp.dataset.p] = v; else st[inp.dataset.s] = v; const r = [...rows, ['h', '', 0, 0, 0, v => pc(v, 0)], ['fund', '', 0, 0, 0, v => pc(v, 2)]].find(r => r[0] === (inp.dataset.p || inp.dataset.s)); inp.nextElementSibling.textContent = r[5](v); calc(); });
      calc();
    };
    const calc = () => {
      const t = TR[st.k], N = t.n, T = t.T;
      const gross = N * t.m / 100;
      const mf = t.col ? 1.5 * Math.sqrt(10 / 250) : Math.sqrt(Math.min(T, 1));
      const addon = t.sf * N * mf, ead = 1.4 * (0 + addon);                                  // at inception RC = 0
      const epe = (t.col ? 0.02 : 0.5 * t.sf * Math.sqrt(Math.min(T, 1)) * 0.8) * N;          // illustrative expected positive exposure
      const cva = t.lgd * t.pd * epe * T, fva = t.col ? 0 : st.fund * epe * T;
      const rwaCCR = ead * t.rw, rwaCVA = ead * 0.5, rwaMkt = 0.03 * N * 12.5 * 0.08 * (st.k === 'collar' ? 2 : 1);  // illustrative CVA and residual market risk
      const cap = st.cet1 * (rwaCCR + rwaCVA + rwaMkt);
      const kva = cap * st.h * T * 0.55;                                                       // capital declines as the trade amortises
      const ops = 0.05 * gross + 0.05;
      const pre = gross - cva - fva - ops, net = pre - kva, roe = pre / (cap * 0.55 * T);
      $('#ptitle', p).textContent = t.t; $('#pdesc', p).textContent = t.d;
      const items = [['Client margin (gross)', gross, TEAL], ['Credit valuation (CVA)', -cva, RED], ['Funding valuation (FVA)', -fva, RED], ['Capital valuation (KVA)', -kva, RED], ['Costs and reserves', -ops, '#999'], ['Net to the desk', net, net >= 0 ? NAVY : RED]];
      const mx = Math.max(gross, Math.abs(net)) || 1; let run = 0;
      $('#wf', p).innerHTML = items.map((it, i) => { const last = i === items.length - 1; let a, b; if (i === 0 || last) { a = 0; b = it[1]; } else { a = run; b = run + it[1]; } if (!last) run = i === 0 ? it[1] : run + it[1]; const lo = Math.min(a, b), hi = Math.max(a, b); const x0 = 50 + lo / mx * 48, w = Math.max(0.6, (hi - lo) / mx * 48); return `<div class="wf-row"><span>${it[0]}</span><span class="wf-bar"><i style="left:${x0}%;width:${w}%;background:${it[2]}"></i></span><span class="n">${fm(it[1], 2)}</span></div>`; }).join('') +
        `<div class="stat" style="margin-top:.7rem"><div><b>${fm(ead, 1)}</b><span>SA-CCR exposure at default</span></div><div><b>${fm(cap, 1)}</b><span>Capital consumed (CET1 at ${pc(st.cet1, 0)} of RWA)</span></div><div><b style="color:${roe >= st.h ? TEAL : RED}">${pc(roe, 1)}</b><span>Return on average capital a year, before the capital charge</span></div><div><b>${roe >= st.h ? 'Do it' : 'Reprice or restructure'}</b><span>Against a ${pc(st.h, 0)} hurdle</span></div></div>`;
      $('#pwork', p).innerHTML = `<p class="eyebrow">The working</p>
        <div class="math">EAD = 1.4 × (RC + PFE) = 1.4 × (0 + SF × <i>N</i> × MF) = 1.4 × ${t.sf} × ${N} × ${mf.toFixed(3)} = <span class="res">${fm(ead, 1)}</span><br>
        CVA ≈ LGD × PD × EPE × <i>T</i> = ${t.lgd} × ${pc(t.pd, 2)} × ${fm(epe, 1)} × ${T} = <span class="res">${fm(cva, 2)}</span><br>
        FVA ≈ <i>s</i><sub>fund</sub> × EPE × <i>T</i> = ${pc(st.fund, 2)} × ${fm(epe, 1)} × ${T} = <span class="res">${fm(fva, 2)}</span><br>
        KVA ≈ <i>h</i> × <i>K</i> × <i>T</i> × 0.55 = ${pc(st.h, 0)} × ${fm(cap, 1)} × ${T} × 0.55 = <span class="res">${fm(kva, 2)}</span><br>
        Return on capital = <span class="fr"><span>margin − CVA − FVA − costs</span><span>0.55 × <i>K</i> × <i>T</i></span></span> = <span class="fr"><span>${pre.toFixed(2)}</span><span>0.55 × ${cap.toFixed(1)} × ${T}</span></span> = <span class="res">${pc(roe, 1)}</span></div>
        <p class="small">MF is the SA-CCR maturity factor: √min(<i>M</i>, 1) unmargined, or 1.5 × √(10/250) with daily margin. SF is ${pc(t.sf, 0)} (${t.sf === 0.4 ? 'electricity' : 'oil, gas, metals and agriculture'}), from ${src('cre52')}. EPE, the CVA and market-risk capital proxies and the 0.55 amortisation factor are illustrative simplifications. The trade clears the hurdle exactly when the net after KVA is positive. Collateral removes most CVA and all FVA, which is why banks push clients to sign a credit support annex.</p>`;
    };
    $('#trs', p).onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; st.k = b.dataset.k; $$('#trs button', p).forEach(x => x.setAttribute('aria-pressed', x.dataset.k === st.k)); ctl(); };
    ctl();
  };

  /* ================= 4. ACCOUNTING ================= */
  const QS = [
    { id: 'nf', q: 'Is the contract to buy or sell a non-financial item (barrels, tonnes, MWh)?', o: [['Yes', 'ns'], ['No: it is cash-settled on an index', 'V_DER']] },
    { id: 'ns', q: 'Can it be settled net in cash, or is the item readily convertible to cash (an exchange-traded grade)?', o: [['Yes', 'own'], ['No', 'V_EXEC']] },
    { id: 'own', q: 'Was it entered into, and is it still held, to deliver or receive the item for the entity\'s own expected purchase, sale or usage needs?', o: [['Yes, and we have no practice of net settling similar contracts', 'fvo'], ['No, or we often net settle or resell quickly for a dealer margin', 'V_DER']] },
    { id: 'fvo', q: 'Would fair-valuing the contract remove an accounting mismatch with derivatives you already hold?', o: [['Yes, elect fair value (IFRS 9 para 2.5)', 'V_FVO'], ['No', 'V_OWN']] }
  ];
  const VERD = {
    V_DER: { t: 'Derivative at fair value through profit or loss', b: 'The contract is in scope of IFRS 9 as a derivative. Measure it at fair value every period, with changes in profit or loss, unless you designate it in a hedge relationship (cash-flow hedge: effective part to other comprehensive income). US GAAP reaches the same place under ASC 815 unless the normal purchases and normal sales exception is documented.', c: 'ifrs9' },
    V_EXEC: { t: 'Executory contract: no entry until delivery', b: 'Not net-settleable, so outside IFRS 9. Nothing is recognised until delivery (then inventory or revenue under IFRS 15), except an onerous-contract provision under IAS 37 if it becomes loss-making.', c: 'ifrs9' },
    V_OWN: { t: 'Own-use exemption: off balance sheet until delivery', b: 'An own-use contract (IFRS 9 para 2.4) is accounted for as an executory contract. A US company gets the same result by documenting normal purchases and normal sales under ASC 815. The exemption is lost for a whole class of contracts if the entity starts to net settle them: this is the "tainting" risk.', c: 'asc815' },
    V_FVO: { t: 'Own use, but fair value elected', b: 'IFRS 9 para 2.5 lets the entity designate an own-use contract at fair value through profit or loss, at inception and irrevocably, if that eliminates or significantly reduces an accounting mismatch. Utilities and traders with large derivative hedges often use it.', c: 'ifrs9' }
  };
  const JE = {
    cfh: { t: 'Client: airline cash-flow hedge of jet fuel', s: 'Airline pays fixed $80/bbl and receives floating on 1m bbl. It designates the Brent component of forecast jet fuel purchases (IFRS 9 para 6.3.7 allows a separately identifiable, reliably measurable risk component). Brent rises to $88.', rows: [['Quarter end: swap value rises', [['Derivative asset', 8, ''], ['Cash-flow hedge reserve (OCI)', '', 7.6], ['Profit or loss: ineffectiveness (jet–Brent basis)', '', 0.4]]], ['Fuel bought at $90/bbl', [['Fuel inventory', 90, ''], ['Cash', '', 90]]], ['Basis adjustment (mandatory for a non-financial item, para 6.5.11(d)(i))', [['Cash-flow hedge reserve (OCI)', 7.6, ''], ['Fuel inventory', '', 7.6]]], ['Swap settles', [['Cash', 8, ''], ['Derivative asset', '', 8]]]], n: 'Effective fuel cost: $90m − $7.6m = $82.4m. The $0.4m ineffectiveness is the jet–Brent basis the swap does not cover. US GAAP (ASC 815 after ASU 2017-12) allows a contractually specified component and reclassifies OCI to earnings when the fuel is burned.', c: ['ifrs9', 'asc815'] },
    bank: { t: 'Bank: the other side of the same swap', s: 'The bank books the swap in its trading book at fair value through profit or loss and hedges it with exchange futures. Its fair value includes CVA on the airline and FVA, and the day-one margin depends on the fair-value level.', rows: [['Trade date: client margin $0.6m, all inputs observable (Level 2)', [['Derivative asset', 0.6, ''], ['Trading revenue (day-one profit)', '', 0.6]]], ['Trade date: CVA and FVA charge', [['Trading revenue', 0.35, ''], ['Derivative asset (valuation adjustment)', '', 0.35]]], ['Brent +$8: swap loses value to the bank', [['Trading revenue', 8, ''], ['Derivative liability', '', 8]]], ['Futures hedge gains', [['Exchange margin receivable', 8, ''], ['Trading revenue', '', 8]]]], n: 'Net daily P&L is near zero except the margin, the valuation adjustments and the basis between jet fuel and the futures hedge. If the trade had a material unobservable input (Level 3, say a long-dated power curve), IFRS 9 para B5.1.2A requires the day-one profit to be deferred and released as inputs become observable.', c: ['ifrs9', 'ifrs13'] },
    prepay: { t: 'Producer and bank: oil prepay', s: 'The bank advances $300m; the producer repays with crude cargoes over four years, priced at market, and the cash is netted. Economically this is a loan, not a sale.', rows: [['Producer: receive the advance', [['Cash', 300, ''], ['Financial liability (borrowing)', '', 300]]], ['Producer: interest at the effective rate (year 1)', [['Finance cost', 24, ''], ['Financial liability', '', 24]]], ['Bank: make the advance', [['Prepayment loan receivable', 300, ''], ['Cash', '', 300]]], ['Bank: if repayment value varies with the oil price, the loan fails the solely-payments-of-principal-and-interest test', [['Loan measured at fair value through profit or loss', 'FVTPL', ''], ['(or separate swap hedged in the trading book)', '', '']]]], n: 'If the producer delivers physical cargoes in the normal course and the bank takes title, the producer may instead show a contract liability under IFRS 15 with a significant financing component. The test is substance: who carries the price risk, and is the repayment really cash?', c: ['ifrs9', 'ifrs15'] },
    inv: { t: 'Trader: inventory repo and broker-trader stock', s: 'A trader sells 500,000 bbl to the bank for $40m and agrees to buy it back in 90 days for $40.6m. A repurchase at a price at or above the sale price is a financing (IFRS 15 para B66). The trader is a broker-trader, so it measures stock at fair value less costs to sell (IAS 2 para 3(b)).', rows: [['Trader: cash received, oil stays on balance sheet', [['Cash', 40, ''], ['Repo financing liability', '', 40]]], ['Trader: 90 days of financing cost', [['Finance cost', 0.6, ''], ['Repo financing liability', '', 0.6]]], ['Trader: oil price rises 5%, stock at fair value less costs to sell', [['Inventory', 2, ''], ['Profit or loss', '', 2]]], ['Bank: reverse repo', [['Reverse repo receivable (collateral: title to oil)', 40, ''], ['Cash', '', 40]]]], n: 'The bank records a secured receivable, not oil. It still needs physical-commodity permissions, warehouse checks and insurance, because it holds title as collateral. Under NSFR a reverse repo to a non-bank of under six months attracts a lower funding charge than holding physical oil (85%).', c: ['ias2', 'ifrs15', 'nsfr'] }
  };
  const accBasics = p => {
    p.innerHTML = `
      <div class="sec-h"><div><p class="eyebrow">Two sets of books</p><h2>Accounting for the client and the bank</h2><p class="muted">The same trade lands very differently. A client wants hedge accounting so earnings are not whipped around by marks. The bank marks everything to fair value and fights over day-one profit and valuation reserves. Start with the decision tree, then step through four worked sets of journal entries.</p></div></div>
      <div class="grid2">
        <div class="card"><h3>Client decision tree: is my contract a derivative?</h3><p class="small muted">IFRS 9 paras 2.4–2.7, with the US GAAP equivalent noted.</p><div class="tree" id="tree"></div></div>
        <div class="card"><h3>How each party measures it</h3><div class="tblwrap"><table class="grid"><thead><tr><th>Item</th><th>Client (corporate)</th><th>Bank</th></tr></thead><tbody>
          <tr><td>Commodity derivative</td><td>Fair value through profit or loss, or hedge accounting (IFRS 9 ch. 6; ASC 815)</td><td>Trading book at fair value through profit or loss</td></tr>
          <tr><td>Own-use physical contract</td><td>Off balance sheet until delivery (or fair value option)</td><td>Rare: banks seldom have own-use needs</td></tr>
          <tr><td>Physical inventory</td><td>Lower of cost and net realisable value (IAS 2), or fair value less costs to sell for broker-traders (IAS 2 para 3(b))</td><td>Fair value as trading inventory; gold often at fair value</td></tr>
          <tr><td>Prepay or commodity loan</td><td>Financial liability at amortised cost; embedded price link may be bifurcated</td><td>Amortised cost if the cash flows are solely principal and interest, otherwise fair value</td></tr>
          <tr><td>Day-one profit</td><td>Not applicable</td><td>Recognised if Level 1 or 2; deferred if it rests on unobservable inputs (IFRS 9 B5.1.2A)</td></tr>
          <tr><td>Valuation adjustments</td><td>Own credit (DVA) in OCI for liabilities designated at fair value</td><td>CVA, DVA, FVA, bid–offer, model and concentration reserves (IFRS 13; prudent valuation)</td></tr>
        </tbody></table></div><p class="src">${src('ifrs9')}; ${src('ias2')}; ${src('ifrs13')}; ${src('asc815')}.</p></div>
      </div>
      <div class="card"><h3>The fair-value hierarchy decides who keeps day-one profit</h3><div class="grid3">
        <div><span class="pill g">Level 1</span><p class="small"><b>Quoted price, same instrument.</b> Exchange futures: Brent on ICE, copper on the LME. Day-one profit is recognised.</p></div>
        <div><span class="pill a">Level 2</span><p class="small"><b>Observable inputs.</b> A two-year jet swap priced from the gasoil curve plus a quoted crack spread. Day-one profit recognised.</p></div>
        <div><span class="pill r">Level 3</span><p class="small"><b>A significant unobservable input.</b> A ten-year power swap beyond the liquid curve, nickel options in illiquid strikes. Day-one profit is deferred and released over the life of the trade or as inputs become observable.</p></div>
      </div><p class="src">${src('ifrs13')}; ${src('ifrs9')} para B5.1.2A.</p></div>
      <div class="card"><h3>Worked journal entries</h3><p class="small muted">US$ million. Pick a case.</p><div class="seg" id="jes">${Object.entries(JE).map(([k, j], i) => `<button data-k="${k}" aria-pressed="${!i}">${esc(j.t)}</button>`).join('')}</div><div id="jeb" style="margin-top:.7rem"></div></div>`;
    const path = ['nf'];
    const drawTree = () => {
      let h = '';
      path.forEach((id, i) => { if (id.startsWith('V_')) { const v = VERD[id]; h += `<div class="verdict"><b>Result:</b> ${esc(v.t)}<p class="small" style="margin-top:.3rem">${esc(v.b)}</p><p class="tiny">${L(S[v.c][0], S[v.c][1])}</p></div>`; return; } const q = QS.find(x => x.id === id), nxt = path[i + 1]; h += `<div class="q"><p>${i + 1}. ${esc(q.q)}</p><div class="seg">${q.o.map(o => `<button data-from="${i}" data-to="${o[1]}" aria-pressed="${nxt === o[1]}">${esc(o[0])}</button>`).join('')}</div></div>`; });
      h += `<button class="btn sm" id="treer">Start again</button>`;
      $('#tree', p).innerHTML = h;
    };
    $('#tree', p).onclick = e => { if (e.target.id === 'treer') { path.length = 1; drawTree(); return; } const b = e.target.closest('[data-to]'); if (!b) return; path.length = +b.dataset.from + 1; path.push(b.dataset.to); drawTree(); };
    drawTree();
    const drawJE = k => { const j = JE[k]; $('#jeb', p).innerHTML = `<p class="small">${esc(j.s)}</p>${j.rows.map(r => `<h4>${esc(r[0])}</h4><div class="tblwrap"><table class="je"><thead><tr><th>Account</th><th class="n">Debit</th><th class="n">Credit</th></tr></thead><tbody>${r[1].map(x => `<tr class="${x[1] === '' ? 'cr' : ''}"><td>${esc(x[0])}</td><td class="n">${x[1] === '' ? '' : (typeof x[1] === 'number' ? x[1].toFixed(2) : esc(x[1]))}</td><td class="n">${x[2] === '' ? '' : (typeof x[2] === 'number' ? x[2].toFixed(2) : esc(x[2]))}</td></tr>`).join('')}</tbody></table></div>`).join('')}<p class="detail small" style="margin-top:.7rem">${esc(j.n)}</p><p class="src">${j.c.map(src).join('; ')}. Amounts illustrative.</p>`; $$('#jes button', p).forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); };
    $('#jes', p).onclick = e => { const b = e.target.closest('[data-k]'); if (b) drawJE(b.dataset.k); }; drawJE('cfh');
  };

  R.accounting = p => window.BizAcct.render(p, accBasics);
  R.atlas = p => window.BizAtlas.render(p);
  R.deals = p => window.BizDeals.render(p);
  R.catalogue = p => window.BizAtlas.renderCat(p);
  R.inter = p => window.BizX.inter(p);
  R.blow = p => window.BizX.blow(p);
  window.bizGo = (k, page) => { show(k); if (page && window.BizAcct.go) window.BizAcct.go('pages', page); const t = document.getElementById('p-' + k); if (t) window.scrollTo({ top: t.offsetTop - 8 }); };

  /* ================= 5. CAPITAL CALCULATORS ================= */
  const BK = [[1, 'Energy: solid combustibles (coal, uranium)', .30], [2, 'Energy: liquid combustibles (crude, products)', .35], [3, 'Energy: electricity and carbon', .60], [4, 'Freight', .80], [5, 'Metals: non-precious (copper, aluminium, nickel, zinc)', .40], [6, 'Gaseous combustibles (natural gas, LNG)', .45], [7, 'Precious metals including gold', .20], [8, 'Grains and oilseed', .35], [9, 'Livestock and dairy', .25], [10, 'Softs and other agriculturals', .35], [11, 'Other commodity', .50]];
  R.capital = p => {
    const s = { cls: 'oil', N: 100, M: 3, mtm: 0, col: 0, margined: 0, rw: 1 };
    const f = { b: 2, s1: 50, s2: -30, rho: .95 };
    p.innerHTML = `
      <div class="sec-h"><div><p class="eyebrow">The price of the balance sheet</p><h2>Counterparty and market-risk capital, by hand</h2><p class="muted">Two numbers set what a commodity trade costs the bank: the SA-CCR exposure on the client, and the FRTB standardised charge on the risk the desk keeps. Move the inputs and read the working.</p></div></div>
      <div class="card"><h3>SA-CCR exposure on a commodity derivative</h3>
        <div class="math">EAD = <i>α</i>(RC + PFE), &nbsp; <i>α</i> = 1.4, &nbsp; PFE = multiplier × AddOn, &nbsp; AddOn = SF × <i>d</i> × MF × <i>δ</i></div>
        <div class="calc" style="margin-top:.7rem"><div class="ctl" id="sactl">
          <label><span>Commodity class</span><select id="sacls"><option value="elec">Electricity (SF 40%)</option><option value="oil" selected>Oil and gas (SF 18%)</option><option value="met">Metals (SF 18%)</option><option value="ag">Agricultural (SF 18%)</option></select></label>
          ${[['N', 'Adjusted notional (price × quantity), US$ million', 10, 500, 10, v => '$' + v + 'm'], ['M', 'Remaining maturity, years', 0.25, 10, 0.25, v => v + ' y'], ['mtm', 'Current mark-to-market to the bank, US$ million', -40, 40, 1, v => fm(v, 0)], ['col', 'Collateral held, US$ million', 0, 40, 1, v => fm(v, 0)], ['margined', 'Daily variation margin? 0 no, 1 yes', 0, 1, 1, v => v ? 'yes' : 'no'], ['rw', 'Counterparty risk weight', 0.2, 1.5, 0.05, v => pc(v, 0)]].map(r => `<label><span>${r[1]}</span><input type="range" min="${r[2]}" max="${r[3]}" step="${r[4]}" value="${s[r[0]]}" data-p="${r[0]}"><output>${r[5](s[r[0]])}</output></label>`).join('')}
        </div><div id="saout"></div></div><p class="src">Parameters: ${src('cre52')}. A single trade in one hedging set; the delta is +1 (a swap).</p></div>
      <div class="card"><h3>FRTB standardised approach: commodity delta charge</h3>
        <div class="math"><i>WS</i><sub><i>k</i></sub> = RW<sub><i>b</i></sub> × <i>s</i><sub><i>k</i></sub>, &nbsp; <i>K</i><sub><i>b</i></sub> = √( Σ<i>WS</i><sub><i>k</i></sub><sup>2</sup> + Σ<sub><i>k</i>≠<i>l</i></sub> <i>ρ</i><sub><i>kl</i></sub> <i>WS</i><sub><i>k</i></sub> <i>WS</i><sub><i>l</i></sub> )</div>
        <div class="calc" style="margin-top:.7rem"><div class="ctl" id="frctl">
          <label><span>Bucket</span><select id="frb">${BK.map(b => `<option value="${b[0]}" ${b[0] === 2 ? 'selected' : ''}>${b[0]}. ${esc(b[1])}: ${pc(b[2], 0)}</option>`).join('')}</select></label>
          ${[['s1', 'Sensitivity, position 1 (e.g. long front year), US$ million', -200, 200, 5, v => fm(v, 0)], ['s2', 'Sensitivity, position 2 (e.g. short second year), US$ million', -200, 200, 5, v => fm(v, 0)], ['rho', 'Correlation between the two (same commodity, different tenor: about 0.99 × 0.999 × commodity factor)', 0, 1, 0.01, v => v.toFixed(2)]].map(r => `<label><span>${r[1]}</span><input type="range" min="${r[2]}" max="${r[3]}" step="${r[4]}" value="${f[r[0]]}" data-f="${r[0]}"><output>${r[5](f[r[0]])}</output></label>`).join('')}
        </div><div id="frout"></div></div>
        <p class="src">Risk weights: ${src('mar21')}; also ${src('sama')}. Sensitivity <i>s</i><sub><i>k</i></sub> is the change in value for a 1% relative move, divided by 0.01, so a long $50m position has <i>s</i> ≈ $50m.</p>
        <div class="tblwrap" style="margin-top:.6rem"><table class="grid"><thead><tr><th>Bucket</th><th>Commodity group</th><th>Risk weight</th></tr></thead><tbody>${BK.map(b => `<tr><td>${b[0]}</td><td>${esc(b[1])}</td><td><span class="wf-bar" style="display:inline-block;width:120px;vertical-align:middle"><i style="left:0;width:${b[2] / .8 * 100}%;background:${b[2] >= .6 ? RED : b[2] >= .4 ? GOLD : TEAL}"></i></span> ${pc(b[2], 0)}</td></tr>`).join('')}</tbody></table></div></div>`;
    const sa = () => {
      const SF = s.cls === 'elec' ? .4 : .18, sig = s.cls === 'elec' ? 1.5 : .7;
      const mf = s.margined ? 1.5 * Math.sqrt(10 / 250) : Math.sqrt(Math.min(s.M, 1));
      const addon = SF * s.N * mf, V = s.mtm, C = s.col;
      const rc = s.margined ? Math.max(V - C, 0) : Math.max(V - C, 0);
      const mult = Math.min(1, 0.05 + 0.95 * Math.exp((V - C) / (2 * 0.95 * Math.max(addon, 1e-9))));
      const pfe = mult * addon, ead = 1.4 * (rc + pfe), rwa = ead * s.rw, cap = rwa * 0.08;
      $('#saout', p).innerHTML = `<div class="math">MF = ${s.margined ? '1.5 × √(10/250)' : '√min(' + s.M + ', 1)'} = ${mf.toFixed(3)}<br>AddOn = ${SF} × ${s.N} × ${mf.toFixed(3)} × 1 = <span class="res">${fm(addon, 2)}</span><br>
        multiplier = min(1, 0.05 + 0.95 e<sup>(${V} − ${C}) / (2 × 0.95 × ${addon.toFixed(2)})</sup>) = ${mult.toFixed(3)}<br>
        RC = max(${V} − ${C}, 0) = ${fm(rc, 1)}<br>EAD = 1.4 × (${rc.toFixed(1)} + ${mult.toFixed(3)} × ${addon.toFixed(2)}) = <span class="res">${fm(ead, 2)}</span></div>
        <div class="stat" style="margin-top:.6rem"><div><b>${fm(ead, 1)}</b><span>Exposure at default</span></div><div><b>${fm(rwa, 1)}</b><span>Risk-weighted assets</span></div><div><b>${fm(cap, 2)}</b><span>Minimum capital at 8%</span></div><div><b>${pc(ead / s.N, 0)}</b><span>Exposure as % of notional</span></div></div>
        <p class="small" style="margin-top:.5rem">${s.cls === 'elec' ? 'Electricity carries 40% against 18% for other commodities, so a power hedge uses more than twice the counterparty capital of an equal oil hedge. This is a big reason why long-dated power purchase agreements are expensive for banks.' : 'Out-of-the-money trades (negative mark) and excess collateral shrink the multiplier towards its 5% floor; margin cuts the maturity factor to about 0.30.'} Supervisory option volatility for this class: ${pc(sig, 0)}.</p>`;
    };
    const fr = () => {
      const b = BK.find(x => x[0] === f.b), rw = b[2], w1 = rw * f.s1, w2 = rw * f.s2;
      const kb = Math.sqrt(Math.max(0, w1 * w1 + w2 * w2 + 2 * f.rho * w1 * w2)), gross = Math.abs(w1) + Math.abs(w2);
      $('#frout', p).innerHTML = `<div class="math"><i>WS</i><sub>1</sub> = ${pc(rw, 0)} × ${f.s1} = ${w1.toFixed(1)}, &nbsp; <i>WS</i><sub>2</sub> = ${pc(rw, 0)} × ${f.s2} = ${w2.toFixed(1)}<br>
        <i>K</i><sub><i>b</i></sub> = √(${w1.toFixed(1)}<sup>2</sup> + ${w2.toFixed(1)}<sup>2</sup> + 2 × ${f.rho.toFixed(2)} × ${w1.toFixed(1)} × ${w2.toFixed(1)}) = <span class="res">${fm(kb, 2)}</span></div>
        <div class="stat" style="margin-top:.6rem"><div><b>${fm(kb, 1)}</b><span>Bucket delta charge</span></div><div><b>${fm(gross, 1)}</b><span>Charge with no offset</span></div><div><b>${gross ? pc(1 - kb / gross, 0) : '0%'}</b><span>Saved by hedging</span></div></div>
        <p class="small" style="margin-top:.5rem">A calendar spread (long one tenor, short another) nets almost entirely because tenors of the same commodity are correlated at about 0.99. Cross-commodity hedges net far less: across buckets the correlation is only 20%. Vega and curvature charges, default risk and the residual risk add-on come on top.</p>`;
    };
    $$('input[data-p]', p).forEach(i => i.oninput = () => { s[i.dataset.p] = +i.value; const fmts = { N: v => '$' + v + 'm', M: v => v + ' y', mtm: v => fm(v, 0), col: v => fm(v, 0), margined: v => v ? 'yes' : 'no', rw: v => pc(v, 0) }; i.nextElementSibling.textContent = fmts[i.dataset.p](+i.value); sa(); });
    $('#sacls', p).onchange = e => { s.cls = e.target.value; sa(); };
    $$('input[data-f]', p).forEach(i => i.oninput = () => { f[i.dataset.f] = +i.value; i.nextElementSibling.textContent = i.dataset.f === 'rho' ? (+i.value).toFixed(2) : fm(+i.value, 0); fr(); });
    $('#frb', p).onchange = e => { f.b = +e.target.value; fr(); };
    sa(); fr();
  };

  /* ================= 6. REGULATION ================= */
  const RULES = [
    { r: 'Volcker rule', j: 'US', w: 'US banking entities', what: 'Bans proprietary trading in derivatives and futures; permits market making and risk-mitigating hedging. Spot physical commodities are outside the definition of financial instruments.', hit: 'Ended US bank prop desks; client flow and hedging remain.', c: 'volcker', lv: 3 },
    { r: 'Physical commodity limits for bank holding companies', j: 'US', w: 'US bank holding companies (Federal Reserve "complementary" orders)', what: 'Physical commodity holdings permitted as complementary to financial activity, capped at a share of tier 1 capital; no owning or operating of storage, shipping or extraction assets.', hit: 'Why JPMorgan and Goldman sold warehouses and power plants in 2013–15.', c: 'volcker', lv: 3 },
    { r: 'CFTC federal position limits', j: 'US', w: 'All traders in 25 core referenced futures and economically equivalent swaps', what: 'Spot-month limits on 25 energy, metals and agricultural contracts; all-months limits on nine legacy agricultural contracts; bona fide hedging exemptions.', hit: 'Banks need hedge exemptions to warehouse client risk near expiry.', c: 'cftc', lv: 2 },
    { r: 'Dodd-Frank swap dealer rules', j: 'US', w: 'Swap dealers above the de minimis level', what: 'Registration, business-conduct rules, reporting to swap data repositories, uncleared margin.', hit: 'Fixed compliance cost; clients must be eligible contract participants.', c: 'cftc', lv: 2 },
    { r: 'EMIR', j: 'EU and UK', w: 'Financial and non-financial counterparties to derivatives', what: 'Trade reporting, clearing above thresholds, risk mitigation and margin for uncleared trades.', hit: 'Corporate hedgers below the clearing threshold stay unmargined: CVA and FVA for the bank.', c: 'emir', lv: 2 },
    { r: 'MiFID II commodity rules', j: 'EU', w: 'Investment firms; commodity firms not using the ancillary-activity exemption', what: 'Position limits (narrowed since 2021 to critical contracts and agricultural products), position reporting, ancillary-activity test.', hit: 'Defines who needs a licence; trading houses manage their activity to stay exempt.', c: 'mifid', lv: 2 },
    { r: 'REMIT', j: 'EU', w: 'All wholesale energy market participants', what: 'Bans insider trading and manipulation in wholesale power and gas; requires registration and transaction reporting to ACER.', hit: 'Surveillance and inside-information controls for every power and gas desk.', c: 'remit', lv: 2 },
    { r: 'FRTB (market risk)', j: 'Global (Basel)', w: 'Banks\' trading books', what: 'Standardised (sensitivities, default and residual risk) or internal models with desk-level approval; commodity risk weights 20–80%.', hit: 'Power and freight are capital-heavy; desks fail model approval and fall to SA.', c: 'mar21', lv: 3 },
    { r: 'SA-CCR and CVA capital', j: 'Global (Basel)', w: 'Banks\' derivative counterparties', what: 'Exposure = 1.4 × (replacement cost + potential future exposure); commodity SF 18%, electricity 40%; separate CVA capital.', hit: 'Long-dated uncollateralised corporate hedges are the most expensive trades.', c: 'cre52', lv: 3 },
    { r: 'Net Stable Funding Ratio', j: 'Global (Basel)', w: 'Banks', what: 'Physical traded commodities, including gold, need 85% stable funding.', hit: 'Holding physical metal or oil is costly to fund; prepays and repos are compared on this basis.', c: 'nsfr', lv: 2 }
  ];
  R.rules = p => {
    let fj = 'All';
    p.innerHTML = `
      <div class="sec-h"><div><p class="eyebrow">The rulebook</p><h2>Ten rules that shape a commodity desk</h2><p class="muted">Three families: rules on what a bank may do (Volcker, physical limits), rules on how markets must behave (position limits, REMIT, EMIR, MiFID II), and rules on how much capital and funding a trade needs (FRTB, SA-CCR, NSFR). The bar shows how strongly each one changes a bank's economics.</p></div></div>
      <div class="seg" id="rj">${['All', 'US', 'EU and UK', 'EU', 'Global (Basel)'].map((j, i) => `<button data-j="${j}" aria-pressed="${!i}">${j}</button>`).join('')}</div>
      <div class="card"><div class="tblwrap"><table class="grid" id="rt"></table></div></div>
      <div class="grid3">
        <div class="card"><span class="ic">${icon('key', NAVY)}</span><h3>What a bank may do</h3><p class="small">Volcker and the Federal Reserve's physical-commodity limits explain why US banks run client books and little physical, while Macquarie, BNP Paribas and Société Générale keep larger physical franchises.</p></div>
        <div class="card"><span class="ic">${icon('eye', NAVY)}</span><h3>How markets must behave</h3><p class="small">Position limits, REMIT and EMIR reporting turn every desk into a surveillance operation. Breaches bring fines and, under REMIT, criminal exposure in some member states.</p></div>
        <div class="card"><span class="ic">${icon('scale', NAVY)}</span><h3>What a trade costs</h3><p class="small">FRTB, SA-CCR, CVA and NSFR set the price of every trade through KVA and FVA. See the capital calculators tab for the working.</p></div>
      </div>`;
    const draw = () => { const rs = RULES.filter(r => fj === 'All' || r.j === fj); $('#rt', p).innerHTML = `<thead><tr><th>Rule</th><th>Where</th><th>Who it catches</th><th>What it requires</th><th>Effect on the desk</th><th>Impact</th></tr></thead><tbody>${rs.map(r => `<tr><td><b>${esc(r.r)}</b><br><span class="tiny">${src(r.c)}</span></td><td><span class="pill">${esc(r.j)}</span></td><td class="small">${esc(r.w)}</td><td class="small">${esc(r.what)}</td><td class="small">${esc(r.hit)}</td><td>${'<span class="dot" style="background:' + RED + '"></span>'.repeat(r.lv)}</td></tr>`).join('')}</tbody>`; };
    $('#rj', p).onclick = e => { const b = e.target.closest('[data-j]'); if (!b) return; fj = b.dataset.j; $$('#rj button', p).forEach(x => x.setAttribute('aria-pressed', x.dataset.j === fj)); draw(); };
    draw();
  };

  /* ================= 7. COMPETITIVE LANDSCAPE ================= */
  const PL = [
    { n: 'Bulge-bracket US banks', e: 'JPMorgan, Goldman Sachs (J. Aron), Morgan Stanley, Citi, Bank of America', x: 25, y: 70, c: NAVY, s: 'Client risk transfer, structuring, financing; capped physical.' },
    { n: 'European and Australian banks', e: 'Macquarie, BNP Paribas, Société Générale, ING', x: 45, y: 58, c: TEAL, s: 'More physical (gas, power, metals) and trade finance.' },
    { n: 'Independent trading houses', e: 'Vitol, Trafigura, Mercuria, Gunvor, Glencore marketing', x: 82, y: 40, c: GOLD, s: 'Physical arbitrage in space, time and quality; own assets.' },
    { n: 'Agricultural merchants', e: 'ADM, Bunge, Cargill, Louis Dreyfus', x: 75, y: 22, c: OLIVE, s: 'Origination, crushing, export terminals.' },
    { n: 'Multi-strategy hedge funds', e: 'Citadel, Millennium, Balyasny and others', x: 55, y: 88, c: PLUM, s: 'Pure risk-taking, hiring bank traders; power and gas focus.' },
    { n: 'Producer marketing arms', e: 'Shell, BP, TotalEnergies trading', x: 88, y: 66, c: RED, s: 'Optimise own barrels, LNG and power; trade third-party.' }
  ];
  R.landscape = p => {
    const th = [{ l: 'Vitol', l2: '2022', v: 15, c: GOLD }, { l: 'Vitol', l2: '2023', v: 13, c: GOLD }, { l: 'Vitol', l2: '2024', v: 8, c: GOLD }, { l: 'Vitol', l2: '2025', v: 4.5, c: GOLD }, { l: 'Trafigura', l2: 'FY2025', v: 2.7, c: TEAL }, { l: 'Mercuria', l2: '2025', v: 1.43, c: PLUM }, { l: 'Gunvor', l2: '2024', v: 0.729, c: RED }, { l: 'All banks', l2: '2022 fcst', v: 20.1, c: NAVY }];
    p.innerHTML = `
      <div class="sec-h"><div><p class="eyebrow">Who else wants the trade</p><h2>Banks, trading houses and hedge funds</h2><p class="muted">Banks lost share in the 2010s to trading houses that own physical assets and to hedge funds that take pure risk. Banks still win where their balance sheet, credit book and client reach matter: long-dated hedges, financing and structured solutions.</p></div></div>
      <div class="grid2">
        <div class="card"><h3>Positioning map</h3><p class="small muted">Horizontal: how physical the business is. Vertical: appetite for outright market risk. Illustrative placement.</p>
          <svg class="chart map-svg" viewBox="0 0 520 380" role="img" aria-label="Positioning map of commodity players">
            <rect x="50" y="20" width="450" height="320" fill="none" stroke="currentColor" stroke-opacity=".2"/>
            <line x1="275" y1="20" x2="275" y2="340" stroke="currentColor" stroke-opacity=".12" stroke-dasharray="4 4"/><line x1="50" y1="180" x2="500" y2="180" stroke="currentColor" stroke-opacity=".12" stroke-dasharray="4 4"/>
            <text x="275" y="368" text-anchor="middle" font-size="12" fill="currentColor" fill-opacity=".7">Paper only  →  owns ships, tanks, mines and plants</text>
            <text x="18" y="180" text-anchor="middle" font-size="12" fill="currentColor" fill-opacity=".7" transform="rotate(-90 18 180)">Client flow  →  outright risk</text>
            ${PL.map((q, i) => { const cx = 50 + q.x / 100 * 450, cy = 340 - q.y / 100 * 320; return `<g data-i="${i}" style="cursor:pointer"><circle cx="${cx}" cy="${cy}" r="16" fill="${q.c}" fill-opacity=".85"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">${i + 1}</text></g>`; }).join('')}
          </svg>
          <div class="legend">${PL.map((q, i) => `<span><span class="dot" style="background:${q.c}"></span>${i + 1}. ${esc(q.n)}</span>`).join('')}</div>
          <div class="detail small" id="pld" style="margin-top:.6rem">Tap a numbered circle.</div></div>
        <div class="card"><h3>Profits: trading houses against the whole bank pool</h3><p class="small muted">Net profit, US$ billion. Bank figure is industry revenue.</p>${bars(th, { label: 'Trading house profits against bank revenue', fmt: v => '$' + (v < 1 ? v.toFixed(2) : v.toFixed(1)) + 'bn', lm: 58 })}
          <p class="src">Vitol 2022–2025, Trafigura FY2025, Mercuria 2025: ${src('vit25')}. Gunvor 2024: ${src('gun')}. Banks: ${src('r22')}. One trading house, Vitol, out-earned most of the bank industry in 2022–23.</p></div>
      </div>
      <div class="card"><h3>Where each player wins</h3><div class="tblwrap"><table class="grid"><thead><tr><th>Business</th><th>Banks</th><th>Trading houses</th><th>Hedge funds</th></tr></thead><tbody>
        ${[['Long-dated corporate hedges (5–10 years)', 'g', 'Strong: credit book, rating, CSA network', 'a', 'Some, for own supply chains', 'r', 'Rarely: no client credit franchise'], ['Prepays and structured finance', 'g', 'Strong: syndication, cost of funds', 'g', 'Strong: pay with offtake, then sell down to banks', 'r', 'Selective, via private credit'], ['Physical arbitrage (location, time, quality)', 'r', 'Constrained by capital and Volcker-era limits', 'g', 'Core: ships, tanks, blending', 'a', 'Growing through physical partnerships'], ['Short-term power and gas trading', 'a', 'Selective; FRTB electricity weight 60%', 'g', 'Strong with asset optimisation', 'g', 'Strong: hired desks, systematic models'], ['Investor products (index, QIS)', 'g', 'Core: index licences, structuring, notes', 'r', 'No', 'a', 'Buy them as clients'], ['Precious metals clearing and vaulting', 'g', 'Core: LBMA clearing members', 'r', 'No', 'r', 'No']].map(r => `<tr><td>${r[0]}</td><td><span class="pill ${r[1]}">${r[1] === 'g' ? 'wins' : r[1] === 'a' ? 'competes' : 'weak'}</span> <span class="small">${r[2]}</span></td><td><span class="pill ${r[3]}">${r[3] === 'g' ? 'wins' : r[3] === 'a' ? 'competes' : 'weak'}</span> <span class="small">${r[4]}</span></td><td><span class="pill ${r[5]}">${r[5] === 'g' ? 'wins' : r[5] === 'a' ? 'competes' : 'weak'}</span> <span class="small">${r[6]}</span></td></tr>`).join('')}
      </tbody></table></div><p class="src">Assessment based on ${src('gs')} and the regulation tab. Placement is a judgement, not a ranking.</p></div>
      <div class="card"><h3>Three facts to quote</h3><div class="grid3">
        <div><b>$104bn</b><p class="small">Record commodity trading profits in 2023 across banks, hedge funds and non-bank traders. ${src('gs')}</p></div>
        <div><b>More than $50bn</b><p class="small">Combined net profit of Vitol, Trafigura, Mercuria and Gunvor in 2022–23, against $6.8bn in 2018–19. ${src('bbg23')}</p></div>
        <div><b>About $16bn</b><p class="small">Citadel's 2022 revenue, roughly half from commodities. ${src('gs')}</p></div>
      </div></div>`;
    p.querySelector('svg').onclick = e => { const g = e.target.closest('[data-i]'); if (!g) return; const q = PL[+g.dataset.i]; $('#pld', p).innerHTML = `<b style="color:${q.c}">${esc(q.n)}</b>: ${esc(q.e)}. ${esc(q.s)}`; };
  };

  /* ================= 8. REMEMBER ================= */
  const MEM = [
    ['bank', 'Five Fs', 'Flow, Fabrication (structuring), Financing, Freight-and-physical, Funds (investor products): the five revenue engines.', 'Say "five Fs" and count them on one hand.'],
    ['chart', 'Volatility fills the till', 'Bank commodity revenue tracks volatility: $4.6bn in 2017, about $20bn in 2022.', 'Calm market, thin margin; wild market, fat margin.'],
    ['barrel', 'Two-thirds energy', 'Oil, gas and power are about two-thirds of bank commodity revenue; metals most of the rest.', 'Follow the barrel and the electron first.'],
    ['scale', 'Margin minus three Vs', 'Net profit = client margin − CVA − FVA − KVA. A trade that does not clear the hurdle gets repriced.', 'C for credit, F for funding, K for kapital.'],
    ['shield', 'Paper the collateral', 'A credit support annex removes most CVA and all FVA and cuts the SA-CCR maturity factor to about 0.3.', 'No CSA, no cheap price.'],
    ['house', 'Own use, own house', 'A physical contract held for your own needs stays off balance sheet until delivery (IFRS 9 para 2.4; ASC 815 NPNS).', 'Net settle once, lose the house.'],
    ['clock', 'Level three waits', 'Day-one profit on unobservable inputs is deferred (IFRS 9 B5.1.2A).', 'If you cannot see it, you cannot book it.'],
    ['key', 'Basis to the asset', 'Cash-flow hedge gains on a non-financial purchase adjust the asset\'s cost (IFRS 9 para 6.5.11).', 'The hedge lands in the tank.'],
    ['target', 'Forty for the electron', 'SA-CCR factor: 40% electricity, 18% everything else; option vol 150% against 70%.', 'Power is twice the price of oil in capital.'],
    ['stack', 'Twenty to eighty', 'FRTB SA commodity risk weights run from 20% (precious) to 80% (freight); electricity and carbon 60%.', 'Gold is light, ships are heavy.'],
    ['funnel', 'Eighty-five to hold', 'Physical traded commodities, including gold, need 85% stable funding under NSFR.', 'Metal in the vault eats funding.'],
    ['eye', 'Three rulebooks', 'What you may do (Volcker), how you must behave (REMIT, EMIR, limits), what it costs (FRTB, SA-CCR, NSFR).', 'May, must, money.'],
    ['ship', 'Merchants own the pipes', 'Trading houses win physical arbitrage because they own ships, tanks and terminals; banks win long-dated credit-heavy hedges.', 'Pipes to the merchant, paper to the bank.']
  ];
  R.remember = p => {
    p.innerHTML = `<div class="sec-h"><div><p class="eyebrow">Memory wall</p><h2>Thirteen ideas to carry into any meeting</h2><p class="muted">Each aid pairs a picture, a plain idea and a cue phrase. Read the picture, say the cue, then check the idea.</p></div></div>
      <div class="mem">${MEM.map(m => `<div class="m"><svg viewBox="0 0 48 48" style="color:${TEAL}">${IC[m[0]]}</svg><div><b>${esc(m[1])}</b><p>${esc(m[2])}</p><div class="cue">Cue: ${esc(m[3])}</div></div></div>`).join('')}</div>`;
  };

  show((function () { var h = (location.hash || '').replace(/^#/, ''); return R[h] ? h : 'map'; })());
})();
