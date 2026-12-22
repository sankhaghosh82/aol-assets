/* Carbon desk widgets. Loads after ../widgets.js. Market inputs default to readings dated 9-15 December 2026 (sources on the desk); everything else is illustrative. */
(function () {
  'use strict';
  const W = window.W, plot0 = window.DeskPlot;
  const plot = o => { const bx = (o.bars || []).map(b => b[0]).concat((o.dots || []).map(d => d[0])), by = (o.bars || []).map(b => b[1]).concat((o.dots || []).map(d => d[1])).filter(isFinite);
    const q = Object.assign({}, o); if (!q.ys) q.ys = by.concat((o.bars || []).length ? [0] : []);
    if (!q.xr && !(o.series || []).some(s => s.pts.length) && bx.length) q.xr = [Math.min(...bx) - .6, Math.max(...bx) + .6];
    return plot0(q); };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const f = (x, d = 0) => (x == null || !isFinite(x)) ? '–' : Number(x).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
  const usd = (x, d = 0) => (!isFinite(x) ? '–' : (x < 0 ? '−$' : '$') + f(Math.abs(x), d));
  const eur = (x, d = 0) => (!isFinite(x) ? '–' : (x < 0 ? '−€' : '€') + f(Math.abs(x), d));
  const sgn = (x, d = 0) => (x > 0 ? '+' : x < 0 ? '−' : '') + f(Math.abs(x), d);
  const mn = x => Math.abs(x) >= 1e9 ? usd(x / 1e9, 2) + 'bn' : Math.abs(x) >= 1e6 ? usd(x / 1e6, 1) + 'm' : usd(x);
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const C = () => ({ gold: css('--gold'), navy: css('--navy'), teal: css('--teal'), bad: css('--bad'), good: css('--good'), mid: css('--mid'), blue: css('--blue'), muted: css('--muted'), rule: css('--rule'), text: css('--text') });
  const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 1e9 + 1) / (1e9 + 2); }; }
  function gauss(r) { return Math.sqrt(-2 * Math.log(r())) * Math.cos(2 * Math.PI * r()); }
  const Ncdf = x => { const t = 1 / (1 + .2316419 * Math.abs(x)), d = .3989423 * Math.exp(-x * x / 2); const p = d * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; };
  const npdf = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  const SRC = {
    cpuk: '<a href="https://carbonprice.co.uk/eu-carbon-price" target="_blank" rel="noopener">CarbonPrice.co.uk, EEX auction results to 14 Dec 2026</a>',
    bcz27: '<a href="https://www.barchart.com/futures/quotes/CK*0/options" target="_blank" rel="noopener">Barchart, ICE EUA Dec-27 options, 15 Dec 2026</a>',
    bcz26: '<a href="https://www.barchart.com/futures/quotes/CKZ26/options/dec-26" target="_blank" rel="noopener">Barchart, ICE EUA Dec-26 options, 9 Dec 2026</a>',
    dbn: '<a href="https://databento.com/catalog/ndex/NDEX.IMPACT/futures/ECF" target="_blank" rel="noopener">Databento, ICE Endex EUA futures, 10 Dec 2026</a>',
    estr: '<a href="https://www.ecb.europa.eu/stats/financial_markets_and_interest_rates/euro_short-term_rate/html/index.en.html" target="_blank" rel="noopener">ECB, euro short-term rate, 14 Dec 2026</a>',
    ecb: '<a href="https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.eu.html" target="_blank" rel="noopener">ECB euro reference rates, 15 Dec 2026</a>',
    uka: '<a href="https://www.purelyenergy.co.uk/tools/carbon/uk-ets" target="_blank" rel="noopener">Purely Energy, UKA settlement 11 Dec 2026</a>',
    gi11: '<a href="https://www.general-index.com/analytics-posts/november-pricing-analysis-global-voluntary-carbon-markets" target="_blank" rel="noopener">General Index, November 2026 voluntary carbon pricing</a>',
    geo: '<a href="https://www.barchart.com/futures/quotes/GLZ26" target="_blank" rel="noopener">Barchart, CBL GEO Dec-26, 14 Dec 2026</a>',
    ngeo: '<a href="https://www.barchart.com/futures/quotes/GI*0/futures-prices" target="_blank" rel="noopener">Barchart, CBL N-GEO futures, 27 Nov 2026</a>',
    cbam: '<a href="https://taxation-customs.ec.europa.eu/carbon-border-adjustment-mechanism/price-cbam-certificates_en" target="_blank" rel="noopener">European Commission, price of CBAM certificates</a>',
    swgit: '<a href="https://github.com/DataWithSyed/clean-spreads-fuel-switching-de/blob/main/README.md" target="_blank" rel="noopener">Open data study of German clean spreads and switching prices, 2019 to Oct 2026</a>',
    cdsdj: '<a href="https://www.dowjones.com/business-intelligence/blog/european-coal-burn-strengthens-as-supply-tightens/" target="_blank" rel="noopener">Dow Jones, European coal burn strengthens, 26 Nov 2026</a>',
    esma26: '<a href="https://www.esma.europa.eu/sites/default/files/2026-07/ESMA50-481369926-34622_Carbon_markets_report_2026.pdf" target="_blank" rel="noopener">ESMA, EU carbon markets 2026 report</a>',
    cmr25: '<a href="https://eur-lex.europa.eu/legal-content/EL/ALL/?uri=CELEX:52026DC0596" target="_blank" rel="noopener">European Commission, carbon market report for 2025 (COM(2026) 596)</a>',
    cmr25b: '<a href="https://publications.europa.eu/resource/cellar/4086425f-dc24-11f1-8501-01aa75ed71a1.0001.03/DOC_1" target="_blank" rel="noopener">European Commission, carbon market report 2025, staff working document</a>',
    tnac: '<a href="https://eur-lex.europa.eu/eli/C/2026/2957/oj/eng" target="_blank" rel="noopener">European Commission, TNAC for 2025 (C/2026/2957), 1 Jun 2026</a>',
    nzu: '<a href="https://nz.pfolsen.com/carbon-data.html" target="_blank" rel="noopener">PF Olsen carbon data, NZU spot 15 Dec 2026</a>',
    cdrp: '<a href="https://www.cawa.tech/blog/carbon-removal-price-per-tonne-2026" target="_blank" rel="noopener">CAWA, carbon removal price per tonne 2026 (CDR.fyi data)</a>',
    goprice: '<a href="https://www.greeninsider.org/guarantees-of-origin-price-small-buyers/" target="_blank" rel="noopener">Green Insider, Guarantee of Origin prices for small buyers, 2026</a>',
    rec: '<a href="https://amxcms.azurewebsites.net/renewable-energy-marketplace/rec-pricing/" target="_blank" rel="noopener">Amerex, REC pricing, Dec 2026</a>',
    rggi74: '<a href="https://www.rggi.org/sites/default/files/Uploads/Auction-Materials/74/PR120426_Auction74.pdf" target="_blank" rel="noopener">RGGI, auction 74 results, 4 Dec 2026</a>',
    carb49: '<a href="https://ww2.arb.ca.gov/news/california-and-quebec-release-summary-results-49th-joint-cap-and-invest-allowance-auction" target="_blank" rel="noopener">California Air Resources Board, 49th joint auction, 25 Nov 2026</a>',
    wa16: '<a href="https://apps.ecology.wa.gov/publications/documents/2614094.pdf" target="_blank" rel="noopener">Washington Department of Ecology, auction #16, 9 Dec 2026</a>',
    cea: '<a href="https://news.supwil.com/en/news/energy-climate/2026-12-11" target="_blank" rel="noopener">Swil-News energy and climate digest, 11 Dec 2026</a>',
    kau: '<a href="https://carbon-pulse.com/579684/" target="_blank" rel="noopener">Carbon Pulse, final 2026 KAU auction, 9 Dec 2026</a>',
    mar: '<a href="https://climate.ec.europa.eu/areas-action/transport-decarbonisation/reducing-emissions-shipping-sector/faq-maritime-transport-eu-emissions-trading-system-ets_en" target="_blank" rel="noopener">European Commission, FAQ on maritime transport in the EU ETS</a>',
    lcfs: '<a href="https://ecolasso.com/credit-prices" target="_blank" rel="noopener">Ecolasso, LCFS credit prices (CARB data), 4 Dec 2026</a>',
    krbn: '<a href="https://kraneshares.com/etf/krbn/" target="_blank" rel="noopener">KraneShares, KRBN fund details, 14 Dec 2026</a>',
    icef: '<a href="https://www.ice.com/products/197/EUA-Futures" target="_blank" rel="noopener">ICE Endex, EUA futures contract specification</a>',
    eexfaq: '<a href="https://www.eex.com/en/faq" target="_blank" rel="noopener">EEX, frequently asked questions on EU ETS auctions</a>',
    mrv: '<a href="https://climate.ec.europa.eu/areas-action/carbon-markets/eu-emissions-trading-system-eu-ets/monitoring-reporting-and-verification_en" target="_blank" rel="noopener">European Commission, monitoring, reporting and verification</a>',
    offmap: '<a href="https://offsetmap.com/blog/carbon-credit-statistics/" target="_blank" rel="noopener">OffsetMap, carbon credit statistics to 30 Nov 2026</a>',
    aib: '<a href="https://www.aib-net.org/sites/default/files/assets/aib/AIB%20Annual%20Report%20full%20version%202025%20-%2003.06.2026.pdf" target="_blank" rel="noopener">Association of Issuing Bodies, annual report 2025</a>',
    verra5: '<a href="https://verra.org/verra-announces-ccp-eligible-status-of-vcs-version-5/" target="_blank" rel="noopener">Verra, CCP-eligible status of VCS version 5</a>',
    sylv: '<a href="https://www.sylvera.com/blog/corsia-supply-demand-corporate-buyers-guide-2026" target="_blank" rel="noopener">Sylvera, CORSIA supply and demand guide 2026</a>',
    icap: '<a href="https://icapcarbonaction.com/en/ets/usa-california-cap-and-invest-program" target="_blank" rel="noopener">ICAP, California cap-and-invest factsheet</a>',
    epfree: '<a href="https://www.europarl.europa.eu/news/en/press-room/20261214IPR49405/ets-parliament-backs-more-free-allowances-to-shield-industry-from-carbon-leakage" target="_blank" rel="noopener">European Parliament, extra free allowances, 15 Dec 2026</a>',
    link: '<a href="https://climate.ec.europa.eu/news-other-reads/news/negotiations-finalised-link-eu-and-uk-emissions-trading-systems-2026-11-20_en" target="_blank" rel="noopener">European Commission, EU-UK ETS linking negotiations finalised, 20 Nov 2026</a>',
    wiki: '<a href="https://en.wikipedia.org/wiki/EU_Allowance" target="_blank" rel="noopener">Wikipedia, EU Allowance price history</a>',
    msr: '<a href="https://climate.ec.europa.eu/areas-action/carbon-markets/eu-emissions-trading-system-eu-ets/market-stability-reserve_en" target="_blank" rel="noopener">European Commission, Market Stability Reserve and backloading</a>',
    seb: '<a href="https://research.sebgroup.com/macro-ficc/reports/72991" target="_blank" rel="noopener">SEB Research, EUA outlook, Nov 2026</a>',
    oen: '<a href="https://oenergetice.cz/en/energostat/commodity/clean-dark-spread/germany" target="_blank" rel="noopener">oEnergetice Energostat, German clean dark spread method</a>',
    nl: '<a href="https://www.equinor.com/news/20250825-first-co2-volumes-stored-at-northern-lights" target="_blank" rel="noopener">Equinor, first CO₂ stored at Northern Lights, 25 Aug 2025</a>',
    stegra: '<a href="https://news.metal.com/newscontent/XJZNZXYVD4IS5MPJIR2KYVQHWLV2NZ3SQT4V6QY-swedish-stegras-boden-green-steel-project-under-construction-37-electrolysis-modules-installed" target="_blank" rel="noopener">Shanghai Metals Market on Stegra Boden, 20 Nov 2026</a>',
    reg: '<a href="https://climate.ec.europa.eu/areas-action/carbon-markets/eu-emissions-trading-system-eu-ets/union-registry_en" target="_blank" rel="noopener">European Commission, Union Registry</a>',
    cook: '<a href="https://www.tandfonline.com/doi/full/10.1080/17583004.2026.2618350" target="_blank" rel="noopener">Carbon Management journal, cookstove crediting study, 2026</a>',
    bcz32: '<a href="https://www.barchart.com/futures/quotes/CKZ32/options/dec-32" target="_blank" rel="noopener">Barchart, ICE EUA Dec-32, 10 Dec 2026</a>',
    ver25: '<a href="https://climate.ec.europa.eu/news-other-reads/news/eu-emissions-trading-system-sustains-downward-trend-covered-emissions-2026-04-10_en" target="_blank" rel="noopener">European Commission, verified 2025 emissions, 10 Apr 2026</a>',
    bm26: '<a href="https://climate.ec.europa.eu/document/download/71960662-6d81-40d6-933b-ad18d66d604c_en?filename=policy_ets_allowances_bm_curve_2026-2030_en.pdf" target="_blank" rel="noopener">European Commission, benchmark curves 2026-2030</a>',
    rev26: '<a href="https://ec.europa.eu/commission/presscorner/api/files/document/print/en/ip_26_1596/IP_26_1596_EN.pdf" target="_blank" rel="noopener">European Commission, ETS review press release, 17 Jul 2026</a>',
    ets2: '<a href="https://www.europarl.europa.eu/RegData/etudes/BRIE/2026/782604/EPRS_BRI(2026)782604_EN.pdf" target="_blank" rel="noopener">European Parliament Research Service, ETS2 briefing, 2026</a>',
    iata: '<a href="https://www.icao.int/sites/default/files/WACAF/MeetingDocs/2026/ENV/ESAF-WACAF%20and%20IATA%20Joint%20Virtual%20Workshop%20on%20CORSIA%20CEEUs,%20Letters%20of%20Authorisation/English/IATA-presentation_CORSIA-EEUs-Supply-Project.pdf" target="_blank" rel="noopener">IATA, CORSIA eligible emissions units supply, 2026</a>',
    a64: '<a href="https://unfccc.int/news/un-carbon-market-approves-first-ever-issuance-of-credits-under-the-paris-agreement" target="_blank" rel="noopener">UNFCCC, first issuance under the Paris Agreement crediting mechanism</a>',
    icvcm: '<a href="https://belian.earth/policy/icvcm" target="_blank" rel="noopener">Belian, ICVCM Core Carbon Principles tracker, 2026</a>',
    lao20: '<a href="https://lao.ca.gov/LAOEconTax/Article/Detail/472" target="_blank" rel="noopener">California Legislative Analyst’s Office, May 2020 auction update</a>',
    europol: '<a href="https://www.europol.europa.eu/media-press/newsroom/news/carbon-credit-fraud-causes-more-5-billion-euros-damage-for-european-taxpayer" target="_blank" rel="noopener">Europol, carbon credit fraud causes more than 5 billion euros damage, 9 Dec 2009</a>',
    free: '<a href="https://climate.ec.europa.eu/areas-action/carbon-markets/eu-emissions-trading-system-eu-ets/free-allocation/about-free-allocation_en" target="_blank" rel="noopener">European Commission, about free allocation</a>'
  };
  const EUA = 80.86, Z27 = 84.00, IV = 27.6, ESTR = 2.443, EURUSD = 1.0733, EURGBP = 0.83685;
  const avg = a => a.reduce((s, x) => s + x, 0) / (a.length || 1);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const b76 = (F, K, T, s, r, call) => { if (T <= 0 || s <= 0) return Math.max(call ? F - K : K - F, 0) ; const v = s * Math.sqrt(T), d1 = (Math.log(F / K) + v * v / 2) / v, d2 = d1 - v, df = Math.exp(-r * T);
    return call ? df * (F * Ncdf(d1) - K * Ncdf(d2)) : df * (K * Ncdf(-d2) - F * Ncdf(-d1)); };
  function build(host, title, ctrls, note) {
    host.innerHTML = `<h3><span>${esc(title)}</span><span class="tag ${note && note.ev ? 'ev' : 'il'}">${note && note.ev ? 'Sourced' : 'Illustrative'}</span></h3>${note && note.d ? `<p class="small muted">${note.d}</p>` : ''}
      <div class="ctrls">${ctrls.map(c => c.type === 'sel' ? `<div><label>${esc(c.l)}<select data-k="${c.k}">${c.o.map(o => `<option value="${esc(o[0])}" ${o[0] == c.v ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select></label></div>`
      : c.type === 'num' ? `<div><label>${esc(c.l)}<input type="number" data-k="${c.k}" value="${c.v}" step="${c.s || 'any'}"></label></div>`
      : `<div><label>${esc(c.l)}: <output data-o="${c.k}"></output><input type="range" data-k="${c.k}" min="${c.min}" max="${c.max}" step="${c.s}" value="${c.v}"></label></div>`).join('')}</div>
      <div class="out" data-out></div><div data-chart></div><div class="verdict" data-v hidden></div>`;
    const get = () => { const o = {}; host.querySelectorAll('[data-k]').forEach(i => o[i.dataset.k] = i.tagName === 'SELECT' ? i.value : (isFinite(+i.value) ? +i.value : 0)); return o; };
    const fmtO = {}; ctrls.forEach(c => fmtO[c.k] = c.f || (v => f(v, (String(c.s).split('.')[1] || '').length)));
    return {
      get, on(fn) { const run = () => { const v = get(); host.querySelectorAll('[data-o]').forEach(o => o.textContent = fmtO[o.dataset.o](v[o.dataset.o])); fn(v); }; host.addEventListener('input', run); run(); },
      out(items) { host.querySelector('[data-out]').innerHTML = items.map(i => `<div><b class="${i[2] || ''}">${i[0]}</b><span>${esc(i[1])}</span></div>`).join(''); },
      chart(svg) { host.querySelector('[data-chart]').innerHTML = svg; },
      verdict(t) { const e = host.querySelector('[data-v]'); e.hidden = !t; e.innerHTML = t || ''; }
    };
  }


  /* ============ PHYSICAL DEEP DIVE ============ */
  W.stack_calc = (h) => {
    const F = { lig: ['Lignite', 101], hc: ['Hard coal', 94.6], gas: ['Natural gas', 56.1], oil: ['Fuel oil', 77.4] };
    const u = build(h, 'Stack calculator: fuel, efficiency, tonnes per MWh', [
      { k: 'fu', l: 'Fuel', type: 'sel', v: 'hc', o: Object.keys(F).map(k => [k, F[k][0] + ' · ' + F[k][1] + ' t CO₂ per TJ']) },
      { k: 'eff', l: 'Plant efficiency, %', min: 25, max: 62, s: 1, v: 38 },
      { k: 'c', l: 'EUA price, €', min: 20, max: 150, s: .01, v: Z27 },
      { k: 'mw', l: 'Capacity, MW', min: 50, max: 2000, s: 10, v: 500 },
      { k: 'lf', l: 'Load factor, %', min: 5, max: 95, s: 1, v: 60 }],
      { ev: true, d: `Emission factors are IPCC default values per terajoule of fuel. 1 MWh = 3.6 GJ. EUA default: December 2027 at €84.00 (${SRC.bcz27}).` });
    u.on(v => { const e = F[v.fu][1] * 3.6 / 1000 / (v.eff / 100), mwh = v.mw * 8760 * v.lf / 100;
      u.out([[f(e, 3) + ' t', 'CO₂ per MWh of power'], [eur(e * v.c, 2), 'carbon cost per MWh'], [f(mwh / 1e6, 2) + ' TWh', 'output a year'], [f(mwh * e / 1e6, 2) + ' Mt', 'CO₂ a year'], [eur(mwh * e * v.c / 1e6, 1) + 'm', 'allowances needed a year']]);
      u.chart(plot({ h: 180, series: [], bars: Object.keys(F).map((k, i) => [i + 1, F[k][1] * 3.6 / 1000 / (v.eff / 100), k === v.fu ? C().gold : C().navy, 24]), xr: [.4, 4.6], xt: 4, xf: x => ['', 'Lignite', 'Coal', 'Gas', 'Oil'][Math.round(x)] || '', yl: 't per MWh', alt: 'Tonnes of CO₂ per MWh by fuel at the chosen efficiency' }));
      u.verdict(`At ${v.eff}% efficiency, ${F[v.fu][0].toLowerCase()} emits ${f(e, 2)} t per MWh, so every €1 on the EUA price moves its cost by ${eur(e, 2)} per MWh. A modern gas plant near 58% emits about 0.35 t: that gap is why carbon reorders the merit order.`); });
  };

  W.industry_cost = (h) => {
    const P = { steel: ['Blast-furnace steel', 1.9, 1.29], cem: ['Cement clinker', .8, .693], alu: ['Primary aluminium (direct)', 1.6, 1.464], amm: ['Ammonia', 1.9, 1.57] };
    const u = build(h, 'Industrial carbon cost: product, intensity, free allocation', [
      { k: 'p', l: 'Product', type: 'sel', v: 'steel', o: Object.keys(P).map(k => [k, P[k][0]]) },
      { k: 'int', l: 'Actual intensity, t CO₂ per t product', min: .2, max: 3, s: .01, v: 1.9 },
      { k: 'bm', l: 'Benchmark, t per t (illustrative)', min: .1, max: 3, s: .01, v: 1.29 },
      { k: 'cb', l: 'CBAM factor: share of free allocation kept, %', min: 0, max: 100, s: .5, v: 97.5 },
      { k: 'c', l: 'EUA price, €', min: 20, max: 150, s: .01, v: EUA },
      { k: 'q', l: 'Output, million tonnes a year', min: .1, max: 10, s: .1, v: 3 }],
      { d: `Benchmarks and intensities are illustrative round numbers in the range of EU values; see the Commission benchmark curves for 2026–2030. The CBAM factor of 97.5% applies in 2026. EUA default €80.86 (${SRC.cpuk}).` });
    u.on(v => { const free = v.bm * v.cb / 100, short = Math.max(v.int - free, 0);
      u.out([[f(free, 3) + ' t', 'free allowances per tonne'], [f(short, 3) + ' t', 'shortfall per tonne'], [eur(short * v.c, 2), 'carbon cost per tonne of product'], [eur(v.int * v.c, 2), 'full carbon cost if nothing were free'], [eur(short * v.c * v.q, 1) + 'm', 'annual cash cost']]);
      u.verdict(`Free allocation covers ${f(free / v.int * 100, 0)}% of emissions. As the CBAM factor falls to zero in 2034, the cash cost rises towards ${eur(v.int * v.c, 0)} a tonne: that is the hedging need behind trade C2.`); });
  };

  W.mrv_calc = (h) => {
    const u = build(h, 'Emissions calculation: activity, factor, oxidation', [
      { k: 'a', l: 'Fuel burned, thousand tonnes', min: 10, max: 5000, s: 10, v: 1200 },
      { k: 'ncv', l: 'Net calorific value, GJ per tonne', min: 8, max: 50, s: .1, v: 25.8 },
      { k: 'ef', l: 'Emission factor, t CO₂ per TJ', min: 50, max: 110, s: .1, v: 94.6 },
      { k: 'of', l: 'Oxidation factor, %', min: 95, max: 100, s: .1, v: 100 },
      { k: 'unc', l: 'Measurement uncertainty, ± %', min: .5, max: 7.5, s: .5, v: 2.5 }],
      { ev: true, d: `Calculation method of the Monitoring and Reporting Regulation: emissions = activity × NCV × emission factor × oxidation factor. Tier rules set the maximum uncertainty (${SRC.mrv}). Inputs illustrative for a hard-coal unit.` });
    u.on(v => { const e = v.a * 1e3 * v.ncv / 1e3 * v.ef * v.of / 100 / 1e3;
      u.out([[f(e, 0) + ' kt', 'CO₂ emitted'], [f(e * v.unc / 100, 0) + ' kt', 'uncertainty band (±)'], [eur(e * 1e3 * EUA / 1e6, 1) + 'm', 'allowances at €80.86'], [eur(e * 1e3 * v.unc / 100 * EUA / 1e6, 2) + 'm', 'value of the uncertainty']]);
      u.verdict(`An uncertainty of ±${v.unc}% is worth ${eur(e * 1e3 * v.unc / 100 * EUA / 1e6, 1)}m at today’s price. Higher tiers (better meters, lab analysis of fuel) cost money but shrink this band.`); });
  };

  W.verify_sample = (h) => {
    const u = build(h, 'Materiality check: misstatement against threshold', [
      { k: 'e', l: 'Reported emissions, kt', min: 10, max: 10000, s: 10, v: 1200 },
      { k: 'mis', l: 'Misstatements found, kt', min: 0, max: 200, s: .5, v: 18 },
      { k: 'thr', l: 'Materiality threshold, %', min: 2, max: 5, s: .5, v: 2 }],
      { ev: true, d: `Under the Accreditation and Verification Regulation the materiality level is 5% for smaller installations and 2% for installations above 500 kt a year (${SRC.mrv}).` });
    u.on(v => { const p = v.mis / v.e * 100, ok = p < v.thr;
      u.out([[f(p, 2) + '%', 'misstatement as share of emissions', ok ? 'up' : 'down'], [f(v.e * v.thr / 100, 1) + ' kt', 'materiality limit'], [ok ? 'Verified' : 'Not verified', 'opinion', ok ? 'up' : 'down'], [eur(v.mis * 1e3 * EUA / 1e6, 2) + 'm', 'value of the misstatement']]);
      u.verdict(ok ? 'The verifier can issue a positive opinion, with a list of non-material misstatements to correct.' : 'Material misstatement: the operator must correct the report or the authority makes a conservative estimate, often higher than the true figure.'); });
  };

  W.registry_flow = (h) => {
    const u = build(h, 'Registry transfer simulator', [
      { k: 'q', l: 'Allowances to transfer', min: 1000, max: 5000000, s: 1000, v: 500000 },
      { k: 'trust', l: 'Destination on trusted account list', type: 'sel', v: 'y', o: [['y', 'Yes'], ['n', 'No']] },
      { k: 'hr', l: 'Hour initiated (CET)', min: 0, max: 23, s: 1, v: 15 }],
      { ev: true, d: `Union Registry rules: a second authorised representative must approve, and transfers to accounts outside the trusted list are delayed by 26 hours; transfers start only between 10:00 and 16:00 on working days (${SRC.reg}).` });
    u.on(v => { const delay = v.trust === 'y' ? 0 : 26, win = v.hr >= 10 && v.hr < 16, done = v.hr + (win ? 0 : (v.hr < 10 ? 10 - v.hr : 34 - v.hr)) + delay;
      u.out([[f(v.q) + ' EUAs', 'transfer size'], [eur(v.q * EUA / 1e6, 2) + 'm', 'value at €80.86'], [win ? 'Inside window' : 'Outside window', 'initiation', win ? 'up' : 'down'], [f(done - v.hr, 0) + ' h', 'hours until completion (approx.)']]);
      u.verdict(v.trust === 'y' ? 'Trusted-list transfers complete almost at once after the second approval: compliance teams add their bank and broker accounts in advance.' : 'The 26-hour delay is a security feature introduced after the 2011 thefts (X.4): it gives time to stop a fraudulent transfer.'); });
  };

  W.auction_room = (h) => {
    const u = build(h, 'Bid ladder: build the clearing price', [
      { k: 'vol', l: 'Volume offered, thousand allowances', min: 500, max: 5000, s: 50, v: 2845.5 },
      { k: 'cov', l: 'Cover ratio target', min: .8, max: 3, s: .01, v: 1.24 },
      { k: 'mid', l: 'Secondary market price, €', min: 40, max: 120, s: .01, v: 81.0 },
      { k: 'sp', l: 'Bid spread across bidders, €', min: .1, max: 5, s: .05, v: 1.0 }],
      { ev: true, d: `Uniform-price sealed-bid auction on EEX: bids are ranked from the highest; the clearing price is the bid at which demand meets supply; all winners pay it. The 14 December auction offered 2,845,500 allowances, cover 1.24, clearing €80.86 (${SRC.cpuk}). An auction is cancelled if cover is below 1 or the price is significantly below the secondary market.` });
    u.on(v => { const tot = v.vol * v.cov, n = 20, bids = []; for (let i = 0; i < n; i++) bids.push([v.mid + v.sp * (0.5 - i / (n - 1)) * 2, tot / n]);
      let cum = 0, cp = null; const pts = []; bids.forEach(b => { pts.push([cum, b[0]]); cum += b[1]; pts.push([cum, b[0]]); if (cp == null && cum >= v.vol) cp = b[0]; });
      const can = v.cov < 1;
      u.out([[f(tot, 0) + 'k', 'allowances bid'], [can ? 'Cancelled' : eur(cp, 2), 'clearing price', can ? 'down' : 'up'], [can ? '–' : eur(cp - v.mid, 2), 'against secondary market'], [can ? '–' : eur(cp * v.vol / 1e3, 1) + 'm', 'auction revenue']]);
      u.chart(plot({ h: 180, series: [{ pts, c: C().navy }, { pts: [[v.vol, v.mid - v.sp * 1.2], [v.vol, v.mid + v.sp * 1.2]], c: C().gold }], xl: 'thousand allowances, cumulative', yl: '€', alt: 'Demand curve of bids and the volume offered' }));
      u.verdict(can ? 'Cover below 1: the auction is cancelled and the volume is spread over later auctions.' : `The clearing price sits where the gold supply line crosses the bid curve. Thin cover (${f(v.cov, 2)}) means a lower price relative to the screen: on 24 November an auction was cancelled with cover 1.27.`); });
  };

  W.mac_curve = (h) => {
    const u = build(h, 'Marginal abatement cost curve builder', [
      { k: 'c', l: 'EUA price, €', min: 20, max: 250, s: 1, v: 84 },
      { k: 'h2', l: 'Hydrogen DRI steel cost, € per t CO₂ (illustrative)', min: 50, max: 300, s: 5, v: 140 },
      { k: 'ccs', l: 'CCS on cement, € per t (illustrative)', min: 50, max: 250, s: 5, v: 120 }],
      { d: 'Illustrative abatement options with costs and volumes in Mt a year. The curve shows which options are worth doing at a given carbon price. Real costs depend on energy prices and subsidies.' });
    u.on(v => { const O = [['Efficiency', 10, 30], ['Coal to gas', 60, 80], ['Renewables in place of coal', 45, 150], ['Heat pumps in industry', 70, 25], ['CCS on cement', v.ccs, 40], ['Hydrogen steel', v.h2, 60], ['DAC', 500, 10]].sort((a, b) => a[1] - b[1]);
      let x = 0; const bars = [], pts = []; O.forEach(o => { pts.push([x, o[1]]); x += o[2]; pts.push([x, o[1]]); });
      const done = O.filter(o => o[1] <= v.c), vol = done.reduce((s, o) => s + o[2], 0);
      u.out([[f(vol, 0) + ' Mt', 'abatement worth doing'], [done.map(o => o[0]).join(', ') || 'none', 'options in the money'], [O.find(o => o[1] > v.c) ? O.find(o => o[1] > v.c)[0] : 'all', 'next option']]);
      u.chart(plot({ h: 200, series: [{ pts, c: C().teal }, { pts: [[0, v.c], [x, v.c]], c: C().gold }], yr: [0, 520], xl: 'Mt a year, cumulative', yl: '€ per t', alt: 'Abatement cost curve and the carbon price' }));
      u.verdict(`At ${eur(v.c)} the market buys ${f(vol, 0)} Mt of abatement. The carbon price settles where the curve meets the cap: when gas is dear, coal-to-gas switching moves right on the curve and the price must rise to compensate.`); });
  };

  W.ship_calc = (h) => {
    const u = build(h, 'Voyage emissions and ETS cost', [
      { k: 'fuel', l: 'Fuel burned, tonnes', min: 100, max: 20000, s: 50, v: 3000 },
      { k: 'cf', l: 'CO₂ per tonne of fuel (VLSFO about 3.15)', min: 2.7, max: 3.3, s: .01, v: 3.15 },
      { k: 'leg', l: 'Voyage type', type: 'sel', v: 'ext', o: [['intra', 'Between two EU ports (100%)'], ['ext', 'EU and non-EU port (50%)'], ['port', 'At berth in an EU port (100%)']] },
      { k: 'ph', l: 'Surrender phase-in, %', min: 40, max: 100, s: 30, v: 100 },
      { k: 'c', l: 'EUA price, €', min: 20, max: 150, s: .01, v: Z27 }],
      { ev: true, d: `Shipping pays for 100% of intra-EU voyages and berths and 50% of voyages to or from non-EU ports; the surrender share rose from 40% (2024) to 70% (2025) and 100% from 2026 emissions (${SRC.mar}).` });
    u.on(v => { const t = v.fuel * v.cf, sc = v.leg === 'ext' ? .5 : 1, owe = t * sc * v.ph / 100;
      u.out([[f(t, 0) + ' t', 'CO₂ emitted'], [f(owe, 0), 'allowances owed'], [eur(owe * v.c, 0), 'ETS cost of the voyage'], [eur(owe * v.c / v.fuel, 0), 'per tonne of fuel']]);
      u.verdict(`Carbon adds ${eur(owe * v.c / v.fuel, 0)} per tonne of fuel. Container lines pass it on as an ETS surcharge; trade C4 caps the cost for a year ahead.`); });
  };

  W.cbam_calc = (h) => {
    const u = build(h, 'CBAM bill calculator', [
      { k: 'q', l: 'Imported tonnes', min: 100, max: 100000, s: 100, v: 20000 },
      { k: 'see', l: 'Embedded emissions, t CO₂ per t (illustrative)', min: .1, max: 4, s: .01, v: 2.0 },
      { k: 'yr', l: 'Year', type: 'sel', v: '2026', o: [['2026', '2026 · 2.5%'], ['2027', '2027 · 5%'], ['2028', '2028 · 10%'], ['2029', '2029 · 22.5%'], ['2030', '2030 · 48.5%'], ['2031', '2031 · 61%'], ['2032', '2032 · 73.5%'], ['2033', '2033 · 86%'], ['2034', '2034 · 100%']] },
      { k: 'p', l: 'CBAM certificate price, €', min: 30, max: 150, s: .01, v: 82.32 },
      { k: 'cp', l: 'Carbon price paid abroad, € per t', min: 0, max: 100, s: 1, v: 0 }],
      { ev: true, d: `Share of embedded emissions charged rises as free allocation for CBAM goods phases out (2.5% in 2026 to 100% in 2034). Certificate price for the third quarter of 2026: €82.32 (${SRC.cbam}).` });
    u.on(v => { const sh = { 2026: 2.5, 2027: 5, 2028: 10, 2029: 22.5, 2030: 48.5, 2031: 61, 2032: 73.5, 2033: 86, 2034: 100 }[v.yr] / 100;
      const cert = v.q * v.see * sh, net = Math.max(v.p - v.cp, 0) * cert;
      u.out([[f(cert, 0), 'certificates'], [eur(net, 0), 'CBAM cost'], [eur(net / v.q, 2), 'per tonne imported'], [eur(v.q * v.see * v.p, 0), 'cost at full phase-in']]);
      u.verdict(`In ${v.yr} the importer pays for ${f(sh * 100, 1)}% of embedded emissions. A carbon price paid in the origin country is deducted, which is why exporters such as the UK, Türkiye and India are building their own schemes.`); });
  };

  W.redd_calc = (h) => {
    const u = build(h, 'REDD+ crediting calculator', [
      { k: 'ha', l: 'Forest area, thousand hectares', min: 10, max: 1000, s: 10, v: 200 },
      { k: 'bl', l: 'Baseline deforestation, % a year', min: .1, max: 3, s: .05, v: 1.0 },
      { k: 'act', l: 'Actual deforestation, % a year', min: 0, max: 3, s: .05, v: .4 },
      { k: 'cs', l: 'Carbon stock, t CO₂ per hectare', min: 100, max: 1200, s: 10, v: 500 },
      { k: 'buf', l: 'Buffer pool contribution, %', min: 10, max: 40, s: 1, v: 20 },
      { k: 'p', l: 'Credit price, $', min: .2, max: 30, s: .01, v: 5.7 }],
      { d: `All inputs illustrative. Price default: CCP-labelled current-vintage credits at $5.70 in November (${SRC.gi11}). The 2023 Verra investigation found baselines overstated (X.8).` });
    u.on(v => { const red = Math.max(v.bl - v.act, 0) / 100 * v.ha * 1e3 * v.cs, iss = red * (1 - v.buf / 100);
      u.out([[f(red / 1e6, 2) + ' Mt', 'avoided emissions a year'], [f(iss / 1e6, 2) + ' Mt', 'credits issued after buffer'], [mn(iss * v.p), 'revenue a year'], [f(v.bl / Math.max(v.act, .01), 1) + '×', 'baseline over actual']]);
      u.verdict(`Credits depend on the baseline: if true deforestation without the project was ${f(v.act + (v.bl - v.act) / 2, 2)}% rather than ${f(v.bl, 2)}%, half the credits are not real. That is the over-crediting problem.`); });
  };

  W.cookstove = (h) => {
    const u = build(h, 'Cookstove credit sensitivity', [
      { k: 'n', l: 'Stoves in use, thousands', min: 10, max: 1000, s: 10, v: 300 },
      { k: 'fs', l: 'Wood saved per stove, tonnes a year', min: .2, max: 3, s: .05, v: 1.5 },
      { k: 'fnrb', l: 'Non-renewable share of wood (fNRB), %', min: 5, max: 90, s: 1, v: 30 },
      { k: 'ef', l: 't CO₂ per tonne of wood', min: 1.2, max: 1.9, s: .01, v: 1.6 },
      { k: 'use', l: 'Stoves still used, %', min: 30, max: 100, s: 1, v: 80 }],
      { d: `Illustrative inputs. Academic studies found cookstove projects over-credited, mainly through high fNRB and fuel-saving assumptions (${SRC.cook}). Updated methods use measured fuel and lower fNRB.` });
    u.on(v => { const t = v.n * 1e3 * v.fs * v.fnrb / 100 * v.ef * v.use / 100;
      u.out([[f(t / 1e6, 3) + ' Mt', 'credits a year'], [f(t / v.n / 1e3, 2), 'credits per stove'], [mn(t * 12.94), 'revenue at $12.94 (CORSIA-eligible)'], [mn(t * 5.70), 'revenue at $5.70']]);
      u.verdict('Halving fNRB halves the credits. That is the risk behind trade C7: methodology updates can cut issuance far more than price moves.'); });
  };

  W.cdr_compare = (h) => {
    const u = build(h, 'Removal portfolio builder', [
      { k: 'b', l: 'Biochar share, %', min: 0, max: 100, s: 5, v: 50 },
      { k: 'd', l: 'DACCS share, %', min: 0, max: 100, s: 5, v: 10 },
      { k: 'n', l: 'Tonnes needed a year', min: 1000, max: 1000000, s: 1000, v: 50000 }],
      { ev: true, d: `Average prices: biochar $136 and DACCS $516 per tonne (${SRC.cdrp}). Rock weathering and reforestation prices are illustrative at $250 and $30.` });
    u.on(v => { const d = Math.min(v.d, 100 - v.b), r = Math.max(100 - v.b - d, 0), pr = (v.b * 136 + d * 516 + r / 2 * 250 + r / 2 * 30) / 100;
      u.out([[usd(pr, 0), 'average price per tonne'], [mn(pr * v.n), 'annual budget'], [f(d + v.b + r / 2, 0) + '%', 'share with durability above 100 years (approx.)'], [f(r, 0) + '%', 'weathering and reforestation share']]);
      u.verdict('Buyers trade cost against durability: biochar is the workhorse; DACCS is the most durable and the most expensive.'); });
  };

  W.vcm_life = (h) => {
    const u = build(h, 'Credit lifecycle tracker', [
      { k: 'st', l: 'Stage', type: 'sel', v: '3', o: [['0', 'Project design'], ['1', 'Validation'], ['2', 'Monitoring'], ['3', 'Verification'], ['4', 'Issuance'], ['5', 'Transfer'], ['6', 'Retirement']] }],
      { ev: true, d: `Cumulative to 30 November 2026: 2.64 billion credits issued and 1.35 billion retired (${SRC.offmap}).` });
    const T = [['Developer writes the project design document', 'Months 0–12', 'Design risk'], ['Validation body checks the design', 'Months 6–18', 'Methodology risk'], ['Project monitors outcomes', 'Each year', 'Performance risk'], ['Verifier audits monitored reductions', 'Each year', 'Audit risk'], ['Registry issues serialised credits', 'After verification', 'Delivery risk'], ['Credits move between accounts', 'Any time', 'Counterparty risk'], ['Buyer retires credits for a claim', 'Final', 'Claim risk']];
    u.on(v => { const t = T[+v.st]; u.out([[t[0], 'what happens'], [t[1], 'timing'], [t[2], 'main risk']]);
      u.verdict(`About ${f(1.35 / 2.64 * 100, 0)}% of credits ever issued have been retired: the rest sit in inventory, much of it old and unlabelled.`); });
  };

  W.go_calc = (h) => {
    const u = build(h, 'Certificate cost for a corporate claim', [
      { k: 'mwh', l: 'Electricity use, GWh a year', min: 1, max: 5000, s: 1, v: 200 },
      { k: 'go', l: 'GO price, € per MWh', min: .1, max: 10, s: .05, v: 1.35 },
      { k: 'rec', l: 'US REC price, $ per MWh', min: .2, max: 10, s: .05, v: 1.35 },
      { k: 'eu', l: 'Share of use in Europe, %', min: 0, max: 100, s: 1, v: 60 }],
      { ev: true, d: `GO prices about €0.80 to €1.90 per MWh in 2026 (${SRC.goprice}); US national Green-e REC 2026 vintage about $1.35 (${SRC.rec}).` });
    u.on(v => { const eu_ = v.mwh * 1e3 * v.eu / 100 * v.go, us = v.mwh * 1e3 * (1 - v.eu / 100) * v.rec / EURUSD;
      u.out([[eur(eu_, 0), 'GO cost'], [eur(us, 0), 'REC cost (in euros)'], [eur(eu_ + us, 0), 'total'], [eur((eu_ + us) / (v.mwh * 1e3), 2), 'per MWh']]);
      u.verdict('Certificates are cheap because supply is large; they prove where power came from but do not prove that new capacity was built. Many buyers now pay more for 24/7 matching or long-term power purchase agreements.'); });
  };

  /* ============ ENERGY FAMILY ============ */
  W.carbon_cost = (h) => {
    const u = build(h, 'Carbon cost converter: per MWh, per tonne of product', [
      { k: 'c', l: 'Carbon price, €', min: 5, max: 200, s: .01, v: EUA },
      { k: 'i', l: 'Intensity, t CO₂ per unit', min: .01, max: 3, s: .01, v: .9 },
      { k: 'un', l: 'Unit', type: 'sel', v: 'MWh', o: [['MWh', 'MWh of power'], ['t', 'tonne of product'], ['l', '1,000 litres of fuel']] },
      { k: 'p', l: 'Product price per unit, € (illustrative)', min: 10, max: 2000, s: 1, v: 100 }],
      { ev: true, d: `Default carbon price: EUA auction of 14 December, €80.86 (${SRC.cpuk}). Intensity 0.90 t per MWh is a 38% coal plant (${SRC.oen}).` });
    u.on(v => { const c = v.c * v.i;
      u.out([[eur(c, 2), 'carbon cost per ' + v.un], [f(c / v.p * 100, 1) + '%', 'share of the product price'], [eur(v.i, 2), 'change per €1 on the carbon price'], [usd(c * EURUSD, 2), 'in dollars at 1.0733']]);
      u.verdict(`Carbon is ${f(c / v.p * 100, 0)}% of the price of this product. When that share is large and the product is traded internationally, leakage risk is high: that is the case for free allocation and CBAM.`); });
  };

  W.scheme_compare = (h) => {
    const u = build(h, 'Compare schemes in one currency', [
      { k: 'fx', l: 'Dollars per euro', min: .95, max: 1.25, s: .0001, v: EURUSD },
      { k: 'gb', l: 'Pounds per euro', min: .75, max: .95, s: .00001, v: EURGBP },
      { k: 'nz', l: 'NZ dollars per euro (assumed)', min: 1.5, max: 2.1, s: .01, v: 1.85 }],
      { ev: true, d: `Prices: EUA €80.86 (${SRC.cpuk}); UKA £60.77 (${SRC.uka}); California $32.88 (${SRC.carb49}); Washington $34.87 (${SRC.wa16}); RGGI $38.52 per short ton (${SRC.rggi74}); China RMB 89.98, about $13.5 (${SRC.cea}); Korea about $22.7 (${SRC.kau}); NZU NZ$49.75 (${SRC.nzu}). ECB rates 15 December (${SRC.ecb}); the NZ dollar rate is an assumption.` });
    u.on(v => { const L = [['EU', EUA], ['UK', 60.77 / v.gb], ['Washington', 34.87 / v.fx], ['RGGI', 38.52 / .907185 / v.fx], ['California', 32.88 / v.fx], ['Korea', 22.7 / v.fx], ['NZ', 49.75 / v.nz], ['China', 13.5 / v.fx]];
      u.out(L.map(x => [eur(x[1], 2), x[0]]));
      u.chart(plot({ h: 200, series: [], bars: L.map((x, i) => [i + 1, x[1], i === 0 ? C().gold : C().navy, 20]), xr: [.4, L.length + .6], xt: L.length, xf: x => (L[Math.round(x) - 1] || [''])[0], yl: '€ per tonne', alt: 'Carbon prices in euros by scheme' }));
      u.verdict(`The EU price is ${f(EUA / (13.5 / v.fx), 1)} times China’s. RGGI is quoted per short ton: per metric tonne it is ${usd(38.52 / .907185, 2)}.`); });
  };

  W.shock_lab = (h) => {
    const u = build(h, 'Energy shock lab: gas price against EUA demand', [
      { k: 'g', l: 'Gas price, € per MWh', min: 15, max: 150, s: 1, v: 45 },
      { k: 'coal', l: 'Coal cost, € per MWh of fuel (illustrative)', min: 5, max: 40, s: .5, v: 12 },
      { k: 'c', l: 'EUA price, €', min: 20, max: 150, s: .01, v: Z27 },
      { k: 'flex', l: 'Switchable generation, TWh a year (illustrative)', min: 10, max: 200, s: 5, v: 100 }],
      { d: 'Illustrative two-plant model: a 38% coal plant (0.90 t per MWh) against a 55% gas plant (0.37 t per MWh). Shows how much extra CO₂ the market must cover when expensive gas pushes coal up the order.' });
    u.on(v => { const cc = v.coal / .38 + .9 * v.c, gc = v.g / .55 + .367 * v.c, sw = (v.g / .55 - v.coal / .38) / (.9 - .367), coalRuns = cc < gc, extra = coalRuns ? v.flex * (.9 - .367) : 0;
      u.out([[eur(cc, 2), 'coal cost per MWh with carbon'], [eur(gc, 2), 'gas cost per MWh with carbon'], [eur(sw, 2), 'switching price'], [coalRuns ? 'Coal' : 'Gas', 'runs first', coalRuns ? 'down' : 'up'], [f(extra, 1) + ' Mt', 'extra CO₂ if coal runs']]);
      u.verdict(coalRuns ? `Gas is expensive enough that coal runs first, adding about ${f(extra, 0)} Mt of demand for allowances. This is what happened in 2026 when the Hormuz war lifted gas prices: the switching price averaged €143.2 (${SRC.swgit}).` : 'Carbon is above the switching price, so gas runs first and emissions fall.'); });
  };

  W.product_sort = (h) => {
    const P = { eua: ['EU allowance', 'Compliance allowance', 'Permit created by law; surrendered for emissions', 'EU ETS registry'], cca: ['California allowance', 'Compliance allowance', 'Permit in a linked US–Canada market', 'CITSS'], vcs: ['Verra VCS credit', 'Voluntary credit', 'Avoided or removed tonne from a project', 'Verra registry'], gs: ['Gold Standard credit', 'Voluntary credit', 'Project credit with sustainable development rules', 'Gold Standard registry'], itmo: ['ITMO', 'Article 6 unit', 'Authorised transfer between countries with a corresponding adjustment', 'National registries'], pacm: ['A6.4ER', 'Article 6.4 unit', 'UN-supervised credit', 'Article 6.4 mechanism registry'], go: ['Guarantee of Origin', 'Renewable certificate', 'Proof of one MWh of renewable power', 'National issuing body (AIB hub)'], rec: ['REC', 'Renewable certificate', 'Proof of one MWh of renewable power in North America', 'Tracking systems such as M-RETS'] };
    const u = build(h, 'Product sorter: allowance, credit or certificate', [{ k: 'p', l: 'Product', type: 'sel', v: 'eua', o: Object.keys(P).map(k => [k, P[k][0]]) }], { ev: true, d: 'The three families of environmental products set out in M10 and M8: allowances, credits and certificates.' });
    u.on(v => { const p = P[v.p]; u.out([[p[1], 'family'], [p[2], 'what it is'], [p[3], 'where it lives']]);
      u.verdict(p[1].includes('allowance') ? 'Allowances count for compliance; their supply is set by law.' : p[1].includes('certificate') ? 'Certificates measure megawatt-hours, not tonnes: they support a renewable power claim, not an offset claim.' : 'Credits are created by projects; their value depends on integrity, labels and authorisation.'); });
  };

  /* ============ LEVEL 1: THE EU ETS MACHINE ============ */
  W.cap_path = (h) => {
    const u = build(h, 'Cap path builder: LRF, rebasing and the end date', [
      { k: 'c27', l: '2027 cap, million', min: 900, max: 1300, s: .1, v: 1099.3 },
      { k: 'r1', l: 'Annual reduction from 2028, million', min: 20, max: 120, s: .1, v: 88.1 },
      { k: 'pol', l: 'Policy', type: 'sel', v: 'law', o: [['law', 'Current law: LRF 4.4% from 2028'], ['rev', '2026 review proposal: 3.7% (2031–35), 1.7% (2036–40)']] }],
      { ev: true, d: `2027 cap 1,099,279,241 (${SRC.cmr25}); LRF 4.4% from 2028 (Directive 2023/959); review proposal of 17 July 2026 (${SRC.rev26}). The annual reduction from 2028 is scaled from the 2027 step by 4.4 ÷ 4.3 (illustrative).` });
    u.on(v => { const pts = [[2027, v.c27]]; let c = v.c27, zero = null;
      for (let y = 2028; y <= 2045; y++) { const r = v.pol === 'law' || y <= 2030 ? v.r1 : y <= 2035 ? v.r1 * 3.7 / 4.4 : v.r1 * 1.7 / 4.4; c = Math.max(c - r, 0); pts.push([y, c]); if (c === 0 && zero == null) zero = y; }
      u.out([[f(pts.find(p => p[0] === 2030)[1], 0) + 'm', '2030 cap'], [f(pts.find(p => p[0] === 2035)[1], 0) + 'm', '2035 cap'], [f(pts.find(p => p[0] === 2040)[1], 0) + 'm', '2040 cap'], [zero ? String(zero) : 'after 2045', 'year the cap reaches zero']]);
      u.chart(plot({ h: 200, series: [{ pts, c: C().navy }], xr: [2027, 2045], yr: [0, v.c27 * 1.05], xl: 'year', yl: 'million allowances', alt: 'Cap path' }));
      u.verdict(v.pol === 'law' ? `Under current law the cap reaches zero in about ${zero}: no new allowances, only the bank. That is why the long end (December 2032 at €104.44) prices scarcity.` : 'The review slows the reduction after 2030, leaving more supply in the 2030s: bearish for the long end of the curve.'); });
  };

  W.benchmark = (h) => {
    const u = build(h, 'Free allocation calculator: benchmark, activity, CBAM factor', [
      { k: 'bm', l: 'Benchmark, allowances per tonne (illustrative)', min: .1, max: 3, s: .001, v: 1.288 },
      { k: 'al', l: 'Historical activity level, kt', min: 10, max: 10000, s: 10, v: 3000 },
      { k: 'cbam', l: 'CBAM factor, %', min: 0, max: 100, s: .5, v: 97.5 },
      { k: 'cl', l: 'Carbon leakage exposure factor, %', min: 30, max: 100, s: 1, v: 100 },
      { k: 'e', l: 'Actual emissions, kt', min: 10, max: 10000, s: 10, v: 5400 }],
      { d: `Free allocation = benchmark × historical activity × leakage factor × CBAM factor (× cross-sectoral correction when needed). Benchmarks for 2026–2030 cut many values sharply (${SRC.bm26}). Inputs illustrative; CBAM factor 97.5% in 2026.` });
    u.on(v => { const fa = v.bm * v.al * v.cl / 100 * v.cbam / 100;
      u.out([[f(fa, 0) + ' kt', 'free allowances'], [f(Math.max(v.e - fa, 0), 0) + ' kt', 'shortfall to buy'], [eur(Math.max(v.e - fa, 0) * 1e3 * EUA / 1e6, 1) + 'm', 'cost at €80.86'], [f(fa / v.e * 100, 0) + '%', 'coverage of emissions']]);
      u.verdict('A plant at the benchmark gets almost all it needs; a less efficient plant buys the rest. Benchmarks reward efficiency without paying the inefficient.'); });
  };

  W.compliance_cal = (h) => {
    const u = build(h, 'Compliance calendar and penalty calculator', [
      { k: 'e', l: 'Verified emissions, kt', min: 10, max: 20000, s: 10, v: 1200 },
      { k: 'held', l: 'Allowances held on 30 September, kt', min: 0, max: 20000, s: 10, v: 1100 },
      { k: 'pen', l: 'Penalty, € per tonne (indexed)', min: 100, max: 130, s: .5, v: 100 },
      { k: 'c', l: 'EUA price, €', min: 20, max: 150, s: .01, v: EUA }],
      { ev: true, d: `Cycle: monitor all year; verified report by 31 March; surrender by 30 September. The excess emissions penalty is €100 per tonne, indexed to inflation, and the missing allowances must still be surrendered (${SRC.mrv}).` });
    u.on(v => { const s = Math.max(v.e - v.held, 0) * 1e3;
      u.out([[f(s / 1e3, 0) + ' kt', 'shortfall'], [eur(s * v.pen / 1e6, 2) + 'm', 'penalty'], [eur(s * v.c / 1e6, 2) + 'm', 'allowances still owed'], [eur(s * (v.pen + v.c) / 1e6, 2) + 'm', 'total cost of missing the deadline', s > 0 ? 'down' : 'up']]);
      u.verdict(s > 0 ? `Missing the deadline costs ${eur(v.pen + v.c, 2)} per tonne instead of ${eur(v.c, 2)}. The penalty is a fine on top, not a price cap, and the operator is named publicly.` : 'Fully covered: the operator surrenders and banks any surplus for later years.'); });
  };

  W.msr_calc = (h) => {
    const u = build(h, 'MSR intake calculator', [
      { k: 't', l: 'TNAC, million', min: 200, max: 2500, s: .1, v: 1023.5 },
      { k: 'res', l: 'Reserve holdings before intake, million (illustrative)', min: 0, max: 3000, s: 10, v: 800 }],
      { ev: true, d: `TNAC for 2025: 1,023,494,202, published 1 June 2026 (${SRC.tnac}). Rules: above 1,096 million, 24% of TNAC; between 833 and 1,096 million, the excess over 833 million; below 400 million, release 100 million. Holdings above 400 million are invalidated under current law; the Commission proposed in April 2026 to stop that.` });
    u.on(v => { const i = v.t > 1096 ? .24 * v.t : v.t > 833 ? v.t - 833 : 0, rel = v.t < 400 ? 100 : 0, after = v.res + i - rel;
      u.out([[f(i, 1) + 'm', 'intake over the next 12 months', i > 0 ? 'up' : ''], [f(rel, 0) + 'm', 'release'], [f(i / 12, 1) + 'm', 'withheld from auctions a month'], [f(Math.max(after - 400, 0), 0) + 'm', 'invalidated under current law']]);
      u.chart(plot({ h: 170, series: [{ pts: Array.from({ length: 41 }, (_, k) => { const t = 300 + k * 50; return [t, t > 1096 ? .24 * t : t > 833 ? t - 833 : t < 400 ? -100 : 0]; }), c: C().teal }, { pts: [[v.t, -110], [v.t, 600]], c: C().gold }], xr: [300, 2300], xl: 'TNAC, million', yl: 'intake (+) or release (−)', alt: 'MSR intake rule' }));
      u.verdict(`At a TNAC of ${f(v.t, 0)} million, auctions shrink by about ${f(i / 12, 0)} million a month. The two rules meet at 1,096 million (about 263 million either way); below 833 million intake stops entirely, which is the threshold traders watch each June.`); });
  };

  W.auction_clear = (h) => {
    const u = build(h, 'Auction clearing simulator', [
      { k: 'yr', l: 'Annual auction volume, million', min: 200, max: 900, s: 1, v: 589 },
      { k: 'msr', l: 'MSR withholding, million a year', min: 0, max: 400, s: .5, v: 190.5 },
      { k: 'days', l: 'Auction days a year', min: 150, max: 250, s: 1, v: 214 },
      { k: 'dem', l: 'Demand at auction, million a day (illustrative)', min: 1, max: 6, s: .05, v: 3.2 }],
      { ev: true, d: `589 million auctioned in 2025 (${SRC.esma26}); 214 auctions in 2026 to date (${SRC.cpuk}); MSR intake on the 2025 TNAC (${SRC.tnac}). Auction volumes halve in August.` });
    u.on(v => { const d = Math.max(v.yr - v.msr, 0) / v.days, cov = v.dem / d;
      u.out([[f(d, 2) + 'm', 'average volume per auction'], [f(d / 2, 2) + 'm', 'August volume (halved)'], [f(cov, 2), 'expected cover ratio', cov > 1.3 ? 'up' : 'down'], [cov < 1 ? 'Cancellation risk' : 'Clears', 'outcome', cov < 1 ? 'down' : 'up']]);
      u.verdict(`The 14 December auction offered 2.85 million with cover 1.24. When cover falls toward 1, auctions clear at a discount or are cancelled, which puts pressure on the secondary price.`); });
  };

  W.surplus_split = (h) => {
    const u = build(h, 'Surplus split: TNAC against hedging need', [
      { k: 't', l: 'TNAC, million', min: 200, max: 2500, s: 1, v: 1023 },
      { k: 'ut', l: 'Utility hedge need, million (illustrative)', min: 0, max: 1500, s: 10, v: 600 },
      { k: 'ind', l: 'Industrial banking for future shortfall, million (illustrative)', min: 0, max: 1000, s: 10, v: 300 },
      { k: 'fn', l: 'Fund net long, million (illustrative)', min: -200, max: 400, s: 10, v: 100 }],
      { d: `TNAC for 2025 (${SRC.tnac}). The split between holders is illustrative. Funds held 9% of positions in 2025 (${SRC.esma26}).` });
    u.on(v => { const need = v.ut + v.ind + v.fn, free = v.t - need;
      u.out([[f(need, 0) + 'm', 'held for hedging and positioning'], [f(free, 0) + 'm', 'truly spare allowances', free > 0 ? 'down' : 'up'], [f(need / v.t * 100, 0) + '%', 'share of the surplus spoken for']]);
      u.verdict(free > 0 ? 'Some of the surplus is genuinely spare: prices must stay low enough to keep holders willing to hold it.' : 'The whole surplus is held for hedging: the market is tight even with a large TNAC, which is why the curve pays more than money-market rates.'); });
  };

  W.eua_contract = (h) => {
    const u = build(h, 'EUA contract calculator: notional, P&L, margin', [
      { k: 'n', l: 'Lots', min: 1, max: 5000, s: 1, v: 10 },
      { k: 'p', l: 'Entry price, €', min: 20, max: 150, s: .01, v: Z27 },
      { k: 'x', l: 'Exit price, €', min: 20, max: 150, s: .01, v: 85.5 },
      { k: 'im', l: 'Initial margin, % of notional (illustrative)', min: 5, max: 40, s: .5, v: 15 }],
      { ev: true, d: `ICE EUA futures: 1,000 allowances per lot, tick €0.01 (€10), expiry on the last Monday of the contract month (${SRC.icef}). Initial margin is set by ICE Clear Europe; the percentage here is illustrative.` });
    u.on(v => { const nl = v.n * 1000 * v.p, pl = v.n * 1000 * (v.x - v.p);
      u.out([[eur(nl, 0), 'notional'], [eur(pl, 0), 'profit or loss', pl >= 0 ? 'up' : 'down'], [eur(v.n * 10, 0), 'value of one tick'], [eur(nl * v.im / 100, 0), 'initial margin']]);
      u.verdict(`Each euro on ${f(v.n)} lots is ${eur(v.n * 1000)}. Variation margin is paid daily in cash: in March 2022 prices fell €37 in two weeks, costing a 1,000-lot long €37m in cash.`); });
  };

  W.eua_option = (h) => {
    const u = build(h, 'EUA option and collar pricer', [
      { k: 'F', l: 'Futures price, €', min: 30, max: 150, s: .01, v: Z27 },
      { k: 'kc', l: 'Call strike, €', min: 40, max: 200, s: .5, v: 100 },
      { k: 'kp', l: 'Put strike, €', min: 20, max: 120, s: .5, v: 72.5 },
      { k: 'iv', l: 'Implied volatility, %', min: 10, max: 90, s: .1, v: IV },
      { k: 't', l: 'Time to expiry, years', min: .05, max: 3, s: .01, v: .99 },
      { k: 'r', l: 'Rate, %', min: 0, max: 6, s: .001, v: ESTR }],
      { ev: true, d: `Black-76 on the December 2027 future: €84.00, implied volatility 27.6% on 15 December (${SRC.bcz27}); rate €STR 2.443% (${SRC.estr}). Defaults give the C4 zero-cost collar.` });
    u.on(v => { const c = b76(v.F, v.kc, v.t, v.iv / 100, v.r / 100, true), p = b76(v.F, v.kp, v.t, v.iv / 100, v.r / 100, false), sd = v.iv / 100 * Math.sqrt(v.t);
      const pts = []; for (let x = v.F * .4; x <= v.F * 1.8; x += v.F * .02) pts.push([x, Math.min(Math.max(x, v.kp), v.kc)]);
      u.out([[eur(c, 2), 'call value'], [eur(p, 2), 'put value'], [eur(c - p, 2), 'collar cost (buy call, sell put)', Math.abs(c - p) < .1 ? 'up' : ''], [f(Ncdf((Math.log(v.F / v.kc) - sd * sd / 2) / sd) * 100, 0) + '%', 'chance the call ends in the money'], [f(Ncdf((Math.log(v.kp / v.F) + sd * sd / 2) / sd) * 100, 0) + '%', 'chance the put ends in the money']]);
      u.chart(plot({ h: 180, series: [{ pts, c: C().navy }, { pts: [[v.F * .4, v.F * .4], [v.F * 1.8, v.F * 1.8]], c: C().muted }], xl: 'EUA at expiry, €', yl: 'effective purchase price, €', alt: 'Collar payoff' }));
      u.verdict(Math.abs(c - p) < .1 ? 'Zero-cost: the buyer pays nothing up front, gets a ceiling and gives up gains below the put strike.' : c > p ? `The collar costs ${eur(c - p, 2)} per allowance: raise the put strike or the call strike to reach zero.` : `The collar earns ${eur(p - c, 2)}: the buyer could lower the call strike.`); });
  };

  W.carry_eua = (h) => {
    const u = build(h, 'Cost of carry and implied repo rate', [
      { k: 's', l: 'Near December, €', min: 30, max: 150, s: .01, v: 82.67 },
      { k: 'f', l: 'Far December, €', min: 30, max: 160, s: .01, v: 85.74 },
      { k: 't', l: 'Years between them', min: .25, max: 6, s: .25, v: 1 },
      { k: 'r', l: '€STR, %', min: 0, max: 6, s: .001, v: ESTR }],
      { ev: true, d: `December 2026 €82.67 and December 2027 €85.74 on about 9 December (${SRC.dbn}); €STR 2.443% (${SRC.estr}).` });
    u.on(v => { const ir = (v.f / v.s - 1) / v.t, y = v.r / 100 - Math.log(v.f / v.s) / v.t;
      u.out([[f(ir * 100, 2) + '%', 'implied rate a year'], [f((ir * 100 - v.r), 2) + ' pts', 'premium over €STR'], [f(y * 100, 2) + '%', 'convenience yield'], [eur(v.f - v.s, 2), 'spread']]);
      u.verdict(ir * 100 > v.r ? `The curve pays ${f(ir * 100 - v.r, 2)} points over €STR to anyone with balance sheet: that is the trade in C1 (repo) and the cost passive funds pay (Q.1).` : 'The curve pays less than €STR: holders value having allowances now (positive convenience yield), as before compliance deadlines.'); });
  };

  /* ============ LEVEL 2: DEMAND, POLICY, OTHER SCHEMES ============ */
  W.spread_calc = (h) => {
    const u = build(h, 'Clean spread and switching price calculator', [
      { k: 'pw', l: 'Power price, € per MWh (illustrative)', min: 30, max: 300, s: .5, v: 110 },
      { k: 'g', l: 'Gas price, € per MWh (illustrative)', min: 10, max: 150, s: .5, v: 45 },
      { k: 'coal', l: 'Coal price, $ per tonne (illustrative)', min: 50, max: 300, s: 1, v: 105 },
      { k: 'c', l: 'EUA price, €', min: 20, max: 200, s: .01, v: Z27 },
      { k: 'ec', l: 'Coal efficiency, %', min: 30, max: 46, s: .5, v: 38 },
      { k: 'eg', l: 'Gas efficiency, %', min: 40, max: 62, s: .5, v: 55 }],
      { d: `Coal at 6.978 MWh per tonne (API2 standard, 25.12 GJ) converted at €1 = $1.0733. Emission factors 0.341 t per MWh of coal and 0.202 t per MWh of gas fuel. In late November the German clean dark spread was €76.44 (${SRC.cdsdj}). Power, coal and gas prices here are illustrative.` });
    u.on(v => { const cf = v.coal / EURUSD / 6.978, ecw = .341 / (v.ec / 100), egw = .202 / (v.eg / 100);
      const cds = v.pw - cf / (v.ec / 100) - v.c * ecw, css = v.pw - v.g / (v.eg / 100) - v.c * egw, sw = (v.g / (v.eg / 100) - cf / (v.ec / 100)) / (ecw - egw);
      u.out([[eur(cds, 2), 'clean dark spread', cds > 0 ? 'up' : 'down'], [eur(css, 2), 'clean spark spread', css > 0 ? 'up' : 'down'], [eur(sw, 2), 'switching price'], [f(ecw, 3) + ' / ' + f(egw, 3), 't CO₂ per MWh: coal / gas']]);
      u.verdict(v.c < sw ? `Carbon at ${eur(v.c, 2)} is below the switching price of ${eur(sw, 2)}: coal is cheaper than gas and burns first, so power demand for allowances rises.` : 'Carbon is above the switching price: gas burns before coal and power emissions fall.'); });
  };

  W.shortfall = (h) => {
    const u = build(h, 'Industrial shortfall projector', [
      { k: 'e', l: 'Emissions today, Mt', min: .1, max: 20, s: .1, v: 5.4 },
      { k: 'fr', l: 'Free allocation today, Mt', min: 0, max: 20, s: .1, v: 3.8 },
      { k: 'cut', l: 'Emissions cut a year, %', min: 0, max: 15, s: .5, v: 2 },
      { k: 'p', l: 'EUA price assumption, €', min: 20, max: 200, s: 1, v: 84 }],
      { ev: true, d: 'CBAM factor schedule for free allocation: 97.5% (2026), 95%, 90%, 77.5%, 51.5%, 39%, 26.5%, 14%, 0% (2034). Plant inputs illustrative.' });
    u.on(v => { const CF = [97.5, 95, 90, 77.5, 51.5, 39, 26.5, 14, 0], base = v.fr / .975, pts = [], bars = [];
      let tot = 0; CF.forEach((cf, i) => { const y = 2026 + i, e = v.e * Math.pow(1 - v.cut / 100, i), fa = base * cf / 100 * Math.pow(1 - .044, i), s = Math.max(e - fa, 0); tot += s; bars.push([y, s, C().navy, 16]); });
      u.out([[f(bars[0][1], 2) + ' Mt', '2026 shortfall'], [f(bars[4][1], 2) + ' Mt', '2030 shortfall'], [f(bars[8][1], 2) + ' Mt', '2034 shortfall'], [eur(tot * v.p, 0) + 'm', 'cost 2026–2034 at the assumed price']]);
      u.chart(plot({ h: 180, series: [], bars, xr: [2025.4, 2034.6], xl: 'year', yl: 'Mt to buy', alt: 'Shortfall by year' }));
      u.verdict('The shortfall grows fast after 2029 as the CBAM factor drops: that is why steelmakers buy forward now (trade C2).'); });
  };

  W.weather_demand = (h) => {
    const u = build(h, 'Weather and demand estimator', [
      { k: 'w', l: 'Wind output against normal, TWh a month', min: -15, max: 15, s: .5, v: -5 },
      { k: 'hy', l: 'Hydro against normal, TWh a month', min: -10, max: 10, s: .5, v: 0 },
      { k: 'nu', l: 'Nuclear against normal, TWh a month', min: -15, max: 5, s: .5, v: 0 },
      { k: 'mix', l: 'Share of the gap filled by coal, %', min: 0, max: 100, s: 5, v: 40 }],
      { d: 'Illustrative: a shortfall of zero-carbon output is replaced by fossil plants; coal at 0.90 t per MWh and gas at 0.37 t per MWh.' });
    u.on(v => { const gap = -(v.w + v.hy + v.nu), e = gap * (v.mix / 100 * .9 + (1 - v.mix / 100) * .367);
      u.out([[f(gap, 1) + ' TWh', 'fossil output needed', gap > 0 ? 'down' : 'up'], [f(e, 2) + ' Mt', 'extra CO₂ this month'], [eur(e * EUA, 0) + 'm', 'allowance value']]);
      u.verdict(`A still month that cuts wind by 5 TWh adds about ${f(5 * (.4 * .9 + .6 * .367), 1)} Mt: small against 1,013 Mt a year but large against weekly auction volumes of about 11 million (589 million a year).`); });
  };

  W.policy_tree = (h) => {
    const u = build(h, 'Policy probability tree: review outcomes and fair value', [
      { k: 'p1', l: 'Probability the review passes as proposed, %', min: 0, max: 100, s: 1, v: 50 },
      { k: 'v1', l: 'EUA fair value if proposed, € (assumed)', min: 30, max: 200, s: 1, v: 80 },
      { k: 'p2', l: 'Probability of a weaker outcome, %', min: 0, max: 100, s: 1, v: 30 },
      { k: 'v2', l: 'Fair value if weaker, € (assumed)', min: 20, max: 200, s: 1, v: 60 },
      { k: 'v3', l: 'Fair value if stronger, € (assumed)', min: 30, max: 250, s: 1, v: 105 }],
      { d: `Fair values per outcome are assumptions to show the method. SEB expects an average of about €75 within a €50–100 range (${SRC.seb}).` });
    u.on(v => { const p3 = Math.max(100 - v.p1 - v.p2, 0), ev = (v.p1 * v.v1 + v.p2 * v.v2 + p3 * v.v3) / Math.max(v.p1 + v.p2 + p3, 1);
      u.out([[f(p3, 0) + '%', 'probability of a stronger outcome'], [eur(ev, 2), 'probability-weighted value'], [eur(ev - Z27, 2), 'against December 2027 at €84.00', ev > Z27 ? 'up' : 'down']]);
      u.verdict(v.p1 + v.p2 > 100 ? 'Probabilities sum above 100%: lower one of them.' : `The market at €84.00 implies ${ev > Z27 ? 'less' : 'more'} optimism than your tree. Policy desks update these weights after each Council and Parliament step.`); });
  };

  W.cbam_path = (h) => {
    const u = build(h, 'CBAM against free allocation: the 2026–2038 swap', [
      { k: 'pol', l: 'Policy', type: 'sel', v: 'law', o: [['law', 'Current law: ends 2034'], ['rev', 'Review proposal: ends 2038']] }],
      { ev: true, d: `Current law phases out free allocation for CBAM goods from 2.5% in 2026 to 100% in 2034; the 17 July 2026 review proposes a slower path ending in 2038 (${SRC.rev26}). The review path drawn here is a straight line (illustrative).` });
    u.on(v => { const L = [2.5, 5, 10, 22.5, 48.5, 61, 73.5, 86, 100, 100, 100, 100, 100], R = Array.from({ length: 13 }, (_, i) => Math.min(2.5 + i * 97.5 / 12, 100));
      const A = v.pol === 'law' ? L : R, pts = A.map((x, i) => [2026 + i, x]), pts2 = A.map((x, i) => [2026 + i, 100 - x]);
      u.out([[f(A[4], 1) + '%', 'CBAM share in 2030'], [f(A[8], 1) + '%', 'CBAM share in 2034'], [f(100 - A[4], 1) + '%', 'free allocation kept in 2030']]);
      u.chart(plot({ h: 180, series: [{ pts, c: C().gold }, { pts: pts2, c: C().navy }], xr: [2026, 2038], yr: [0, 100], xl: 'year', yl: '%', alt: 'CBAM share rising and free allocation falling' }));
      u.verdict('Gold is the share of embedded emissions charged at the border; navy is free allocation still given. They are mirror images: the border price replaces the free allowance.'); });
  };

  W.ets2_pump = (h) => {
    const u = build(h, 'ETS2 cost at the pump and the boiler', [
      { k: 'p', l: 'ETS2 price, € per tonne', min: 10, max: 200, s: 1, v: 45 },
      { k: 'l', l: 'Car fuel, litres a year', min: 0, max: 3000, s: 50, v: 1000 },
      { k: 'fu', l: 'Fuel', type: 'sel', v: 'pet', o: [['pet', 'Petrol (2.31 kg CO₂ a litre)'], ['die', 'Diesel (2.65 kg CO₂ a litre)']] },
      { k: 'kwh', l: 'Gas heating, kWh a year', min: 0, max: 40000, s: 500, v: 12000 }],
      { ev: true, d: `ETS2 covers fuels for buildings and road transport from 2028; extra supply is released if the price exceeds €45 in 2020 prices (${SRC.ets2}). Combustion factors are standard values; natural gas about 0.202 kg CO₂ per kWh.` });
    u.on(v => { const ef = v.fu === 'pet' ? 2.31 : 2.65, car = v.l * ef / 1000 * v.p, heat = v.kwh * .202 / 1000 * v.p;
      u.out([[f(ef / 1000 * v.p * 100, 1) + ' cents', 'per litre of fuel'], [eur(car, 0), 'per year for the car'], [eur(heat, 0), 'per year for heating'], [eur(car + heat, 0), 'household total']]);
      u.verdict(`At ${eur(v.p)} a tonne, ETS2 adds about ${f(ef / 1000 * v.p * 100, 0)} cents a litre. This visibility is why governments delayed ETS2 to 2028 and built in the Social Climate Fund.`); });
  };

  W.link_spread = (h) => {
    const u = build(h, 'UKA–EUA convergence trade', [
      { k: 'uka', l: 'UKA, £', min: 20, max: 120, s: .01, v: 60.77 },
      { k: 'eua', l: 'EUA December 2027, €', min: 30, max: 150, s: .01, v: Z27 },
      { k: 'gb', l: 'Pounds per euro', min: .75, max: .95, s: .00001, v: EURGBP },
      { k: 'pr', l: 'Probability the link starts on 1 January 2028, %', min: 0, max: 100, s: 1, v: 70 },
      { k: 'n', l: 'Position, thousand allowances', min: 10, max: 5000, s: 10, v: 500 }],
      { ev: true, d: `UKA £60.77 on 11 December (${SRC.uka}); EUA December 2027 €84.00 (${SRC.bcz27}); ECB rate 0.83685 (${SRC.ecb}); link concluded on 20 November for 1 January 2028 (${SRC.link}). The probability is an assumption.` });
    u.on(v => { const ue = v.uka / v.gb, gap = v.eua - ue, exp = gap * v.pr / 100;
      u.out([[eur(ue, 2), 'UKA in euros'], [eur(gap, 2), 'discount to EUA'], [eur(exp, 2), 'expected convergence gain per allowance'], [eur(exp * v.n * 1e3, 0), 'expected gain on the position']]);
      u.verdict(`Long UKA, short EUA. If the link happens, the gap should close to near zero; if it slips, the UK keeps its own supply and the gap can widen. The trade is a bet on politics and timetable.`); });
  };

  W.floor_corridor = (h) => {
    const u = build(h, 'WCI floor and ceiling corridor', [
      { k: 'p', l: 'Secondary price, $', min: 15, max: 100, s: .01, v: 32.88 },
      { k: 'fl', l: 'Auction reserve price, $', min: 15, max: 40, s: .01, v: 27.94 },
      { k: 'g', l: 'Annual floor escalator, % above inflation', min: 0, max: 8, s: .5, v: 5 },
      { k: 'inf', l: 'Inflation, % (assumed)', min: 0, max: 6, s: .1, v: 2.5 },
      { k: 'yrs', l: 'Holding period, years', min: 1, max: 5, s: 1, v: 3 }],
      { ev: true, d: `California 2026 reserve price $27.94 (${SRC.icap}); auction 49 current vintage $32.88 (${SRC.carb49}). The reserve price rises each year by 5% plus inflation; inflation here is assumed.` });
    u.on(v => { const ff = v.fl * Math.pow(1 + (v.g + v.inf) / 100, v.yrs), down = v.p - v.fl;
      u.out([[usd(ff, 2), 'floor in ' + (2026 + v.yrs)], [usd(down, 2), 'downside to today’s floor'], [f((Math.pow(ff / v.p, 1 / v.yrs) - 1) * 100, 1) + '%', 'annual return if price ends at the future floor']]);
      u.verdict(`Because the floor rises about ${f(v.g + v.inf, 1)}% a year, a holder near the floor is almost guaranteed a minimum return: CCA longs are a carry trade, and the May 2020 auction (X.9) showed the floor holds.`); });
  };

  W.rggi_conv = (h) => {
    const u = build(h, 'Short tons, metric tonnes and price comparison', [
      { k: 'p', l: 'RGGI price, $ per short ton', min: 2, max: 60, s: .01, v: 38.52 },
      { k: 'q', l: 'Allowances sold, million', min: 1, max: 60, s: .01, v: 26.13 },
      { k: 'fx', l: 'Dollars per euro', min: .95, max: 1.25, s: .0001, v: EURUSD }],
      { ev: true, d: `RGGI auction 74 on 2 December 2026: $38.52, 26,132,163 allowances sold, bids 2.7 times supply (${SRC.rggi74}). 1 short ton = 0.907185 metric tonnes.` });
    u.on(v => { const pm = v.p / .907185;
      u.out([[usd(pm, 2), 'per metric tonne'], [eur(pm / v.fx, 2), 'in euros per tonne'], [mn(v.p * v.q * 1e6), 'auction proceeds'], [f(v.q * .907185, 2) + ' Mt', 'metric tonnes covered']]);
      u.verdict(`RGGI per metric tonne is ${eur(pm / v.fx, 2)}, about ${f(pm / v.fx / EUA * 100, 0)}% of the EU price.`); });
  };

  W.intensity = (h) => {
    const u = build(h, 'Intensity allocation: output against emissions', [
      { k: 'out', l: 'Power output, TWh', min: 1, max: 100, s: .5, v: 20 },
      { k: 'bm', l: 'Benchmark, t CO₂ per MWh (illustrative)', min: .6, max: 1.1, s: .001, v: .8 },
      { k: 'act', l: 'Actual intensity, t per MWh', min: .6, max: 1.2, s: .001, v: .85 },
      { k: 'p', l: 'CEA price, RMB', min: 20, max: 150, s: .01, v: 89.98 }],
      { ev: true, d: `China allocates free allowances per unit of output: allocation = output × benchmark. CEA close RMB 89.98 on 11 December (${SRC.cea}). Benchmarks illustrative.` });
    u.on(v => { const alloc = v.out * 1e6 * v.bm, em = v.out * 1e6 * v.act, gap = em - alloc;
      u.out([[f(alloc / 1e6, 2) + ' Mt', 'allocation'], [f(em / 1e6, 2) + ' Mt', 'emissions'], [f(gap / 1e6, 2) + ' Mt', gap > 0 ? 'to buy' : 'surplus to sell', gap > 0 ? 'down' : 'up'], ['RMB ' + f(Math.abs(gap) * v.p / 1e6, 1) + 'm', 'value']]);
      u.verdict('Producing more raises both emissions and allocation, so total emissions can grow under an intensity scheme. Only efficiency against the benchmark is rewarded.'); });
  };

  W.fx_compare = (h) => {
    const u = build(h, 'Convert Asian carbon prices to euros', [
      { k: 'fx', l: 'Dollars per euro', min: .95, max: 1.25, s: .0001, v: EURUSD },
      { k: 'nz', l: 'NZ dollars per euro (assumed)', min: 1.5, max: 2.1, s: .01, v: 1.85 },
      { k: 'au', l: 'Australian dollars per euro (assumed)', min: 1.4, max: 1.9, s: .01, v: 1.65 }],
      { ev: true, d: `China about $13.5 (${SRC.cea}); Korea about $22.7 (${SRC.kau}); NZU NZ$49.75 (${SRC.nzu}); ACCU A$37.98 (Green Calculus). NZ and Australian dollar rates are assumptions.` });
    u.on(v => { const L = [['China CEA', 13.5 / v.fx], ['Korea KAU', 22.7 / v.fx], ['NZ NZU', 49.75 / v.nz], ['Australia ACCU', 37.98 / v.au], ['EU EUA', EUA]];
      u.out(L.map(x => [eur(x[1], 2), x[0]]));
      u.verdict('Asian prices are a fraction of the EU price; the CBAM deduction for carbon paid abroad gives exporters an incentive to raise them.'); });
  };

  W.floor_fail = (h) => {
    const u = build(h, 'Auction floor test: does the auction clear?', [
      { k: 's', l: 'Spot price, NZ$', min: 20, max: 100, s: .01, v: 49.75 },
      { k: 'fl', l: 'Auction floor, NZ$', min: 20, max: 100, s: .5, v: 71 },
      { k: 'vol', l: 'Volume offered, million', min: 1, max: 10, s: .1, v: 2.5 }],
      { ev: true, d: `NZU spot NZ$49.75 on 15 December; 2026 auction floor NZ$71; the September and December auctions cleared no volume (${SRC.nzu}). Volume offered is illustrative.` });
    u.on(v => { const ok = v.s >= v.fl;
      u.out([[ok ? 'Clears' : 'Fails', 'auction outcome', ok ? 'up' : 'down'], ['NZ$' + f(v.fl - v.s, 2), 'gap between floor and spot'], [ok ? 'NZ$' + f(v.vol * v.fl, 0) + 'm' : 'NZ$0', 'government revenue']]);
      u.verdict(ok ? 'Spot above the floor: bidders participate.' : 'No rational buyer pays the floor when spot is cheaper. Unsold volume is held back, so failed auctions tighten future supply.'); });
  };

  /* ============ LEVEL 3: VOLUNTARY CREDITS AND CERTIFICATES ============ */
  W.credit_tag = (h) => {
    const u = build(h, 'Credit attribute pricer', [
      { k: 'base', l: 'Generic base price, $', min: .1, max: 5, s: .01, v: .26 },
      { k: 'vin', l: 'Vintage', type: 'sel', v: 'new', o: [['old', 'Before 2016'], ['mid', '2016–2020'], ['new', '2021 or later']] },
      { k: 'ccp', l: 'CCP label', type: 'sel', v: 'y', o: [['y', 'Yes'], ['n', 'No']] },
      { k: 'ca', l: 'Authorised with corresponding adjustment', type: 'sel', v: 'y', o: [['y', 'Yes'], ['n', 'No']] },
      { k: 'rem', l: 'Removal rather than avoidance', type: 'sel', v: 'n', o: [['y', 'Yes'], ['n', 'No']] }],
      { d: `Anchors: CBL GEO $0.26 (${SRC.geo}); CCP current vintage $5.70 and CORSIA-eligible $12.94 (${SRC.gi11}); biochar about $136 (${SRC.cdrp}). The additive premiums are an illustrative decomposition.` });
    u.on(v => { let p = v.base; const parts = [['Base', v.base]];
      if (v.vin === 'mid') { p += .5; parts.push(['Vintage 2016–20', .5]); } if (v.vin === 'new') { p += 1.5; parts.push(['Vintage 2021+', 1.5]); }
      if (v.ccp === 'y') { p += 3.94; parts.push(['CCP label', 3.94]); } if (v.ca === 'y') { p += 7.24; parts.push(['Authorisation', 7.24]); } if (v.rem === 'y') { p = Math.max(p, 136); parts.push(['Durable removal', 136 - p]); }
      u.out([[usd(p, 2), 'indicative price'], [parts.map(x => x[0]).join(' + '), 'components']]);
      u.verdict('Each attribute adds value: the jump from a generic basket to a CORSIA-eligible unit is about $12.7, most of it from authorisation.'); });
  };

  W.integrity_score = (h) => {
    const K = [['add', 'Additionality'], ['perm', 'Permanence'], ['leak', 'Leakage control'], ['base', 'Baseline quality'], ['dc', 'No double counting'], ['soc', 'Social safeguards']];
    const u = build(h, 'Integrity scorecard', K.map(k => ({ k: k[0], l: k[1] + ', 0–5', min: 0, max: 5, s: 1, v: 3 })), { ev: true, d: 'The six integrity tests of M8.2. Weights equal; a score below 2 on any test is a red flag regardless of the total.' });
    u.on(v => { const sc = K.reduce((s, k) => s + v[k[0]], 0), red = K.filter(k => v[k[0]] < 2).map(k => k[1]);
      u.out([[f(sc, 0) + ' / 30', 'total score'], [red.length ? red.join(', ') : 'none', 'red flags', red.length ? 'down' : 'up'], [sc >= 24 && !red.length ? 'High' : sc >= 18 && !red.length ? 'Medium' : 'Low', 'quality band']]);
      u.verdict(red.length ? 'A single failed test can make the credit worthless: Kariba (X.8) failed on baseline.' : 'No failed tests. Buyers still check ratings and the label before paying the premium.'); });
  };

  W.ccp_premium = (h) => {
    const u = build(h, 'CCP label premium estimator', [
      { k: 'n', l: 'Unlabelled price, $', min: .1, max: 10, s: .01, v: 1.5 },
      { k: 'l', l: 'CCP-labelled price, $', min: .5, max: 20, s: .01, v: 5.7 },
      { k: 'q', l: 'Credits held, thousand', min: 10, max: 10000, s: 10, v: 1000 }],
      { d: `CCP current vintage $5.70 in November (${SRC.gi11}); the unlabelled comparison price is illustrative. About 115 million CCP-labelled credits by late 2026 (from the primer, M8.3).` });
    u.on(v => { const pr = v.l - v.n;
      u.out([[usd(pr, 2), 'label premium per credit'], [f(pr / v.n * 100, 0) + '%', 'premium in per cent'], [mn(pr * v.q * 1e3), 'value of labelling the holding']]);
      u.verdict('Developers apply for labels on older methods when the premium exceeds the cost of re-verification.'); });
  };

  W.ca_ledger = (h) => {
    const u = build(h, 'Corresponding adjustment ledger', [
      { k: 'em', l: 'Host country emissions, Mt', min: 5, max: 500, s: 1, v: 40 },
      { k: 'red', l: 'Mitigation from the programme, Mt', min: 0, max: 20, s: .1, v: 2 },
      { k: 'sold', l: 'ITMOs authorised and sold, Mt', min: 0, max: 20, s: .1, v: 1.5 },
      { k: 'ndc', l: 'Host NDC target, Mt', min: 5, max: 500, s: 1, v: 39 }],
      { ev: true, d: 'Rule from M9.1: the host subtracts mitigation it achieved but adds back what it sold, so the buyer and host never count the same tonne. Ghana transferred the first 11,733 ITMOs to Switzerland.' });
    u.on(v => { const net = v.em - v.red, adj = net + v.sold, ok = adj <= v.ndc;
      u.out([[f(net, 1) + ' Mt', 'emissions after mitigation'], [f(adj, 1) + ' Mt', 'adjusted balance after sales'], [ok ? 'Meets' : 'Misses', 'host NDC', ok ? 'up' : 'down']]);
      u.verdict(ok ? 'The host sells only what it does not need for its own target.' : 'Selling too much makes the host miss its own target: this is why governments ration authorisations.'); });
  };

  W.pacm_net = (h) => {
    const u = build(h, 'From issued to usable: share of proceeds and cancellation', [
      { k: 'iss', l: 'A6.4ERs issued, thousand', min: 10, max: 10000, s: 10, v: 1000 },
      { k: 'sop', l: 'Share of proceeds to the Adaptation Fund, %', min: 0, max: 10, s: .5, v: 5 },
      { k: 'om', l: 'Overall mitigation cancellation, %', min: 0, max: 10, s: .5, v: 2 },
      { k: 'p', l: 'Price, $', min: 1, max: 40, s: .01, v: 12.94 }],
      { ev: true, d: `Article 6.4 rules: 5% share of proceeds to adaptation and at least 2% cancelled for overall mitigation (from the primer, M9.2; ${SRC.a64}). Price default: CORSIA-eligible average (${SRC.gi11}).` });
    u.on(v => { const use = v.iss * (1 - v.sop / 100 - v.om / 100);
      u.out([[f(use, 0) + 'k', 'usable units'], [f(v.iss * v.sop / 100, 0) + 'k', 'to the Adaptation Fund'], [f(v.iss * v.om / 100, 0) + 'k', 'cancelled'], [mn(use * 1e3 * v.p), 'value of usable units']]);
      u.verdict('Every tonne credited under Article 6.4 delivers part of its value to adaptation and to the atmosphere: an integrity feature the old CDM lacked.'); });
  };

  W.corsia_gap = (h) => {
    const u = build(h, 'CORSIA demand and supply gap', [
      { k: 'd', l: 'Phase 1 demand, Mt', min: 50, max: 300, s: 1, v: 213 },
      { k: 's', l: 'Eligible supply, Mt', min: 0, max: 300, s: 1, v: 38 },
      { k: 'p', l: 'Eligible unit price, $', min: 1, max: 50, s: .01, v: 12.94 }],
      { ev: true, d: `About 213 Mt of phase 1 demand against about 38 Mt of eligible supply (${SRC.iata}); CORSIA-eligible units $12.94 in November (${SRC.gi11}). Cancellation deadline 31 January 2028.` });
    u.on(v => { const gap = v.d - v.s;
      u.out([[f(gap, 0) + ' Mt', 'gap to fill', gap > 0 ? 'down' : 'up'], [f(v.s / v.d * 100, 0) + '%', 'share covered'], [mn(v.d * 1e6 * v.p), 'value of full demand at this price']]);
      u.verdict(gap > 0 ? 'Supply is the bottleneck: host-country letters of authorisation take time. Prices should rise until more units are authorised, or until airlines face penalties set by their states.' : 'Supply covers demand: the premium should shrink.'); });
  };

  W.tier_price = (h) => {
    const T = [['GEO basket', .26], ['N-GEO basket', .5], ['CCP current vintage', 5.7], ['CORSIA eligible', 12.94], ['Reforestation (illustrative)', 25], ['Biochar', 136], ['DACCS', 516]];
    const u = build(h, 'Credit tier comparison', [{ k: 'b', l: 'Budget, $ thousand', min: 10, max: 10000, s: 10, v: 1000 }],
      { ev: true, d: `Prices: GEO (${SRC.geo}); N-GEO (${SRC.ngeo}); CCP and CORSIA (${SRC.gi11}); biochar and DACCS (${SRC.cdrp}). Reforestation illustrative.` });
    u.on(v => { u.out(T.map(t => [f(v.b * 1e3 / t[1], 0), 'tonnes of ' + t[0] + ' at ' + usd(t[1], 2)]));
      u.chart(plot({ h: 200, series: [], bars: T.map((t, i) => [i + 1, Math.log10(t[1] * 100), i > 4 ? C().teal : C().navy, 18]), xr: [.4, 7.6], xt: 7, xf: x => ['', 'GEO', 'N-GEO', 'CCP', 'CORSIA', 'Refor.', 'Biochar', 'DAC'][Math.round(x)] || '', yl: 'log₁₀ (cents)', alt: 'Price tiers on a log scale' }));
      u.verdict('Prices span more than three orders of magnitude: a tonne is not a tonne in the voluntary market.'); });
  };

  W.ctd = (h) => {
    const u = build(h, 'Cheapest-to-deliver simulator', [
      { k: 'a', l: 'Credit A cost, $ (old renewables)', min: .05, max: 3, s: .01, v: .2 },
      { k: 'b', l: 'Credit B cost, $ (older REDD+)', min: .05, max: 3, s: .01, v: .35 },
      { k: 'c', l: 'Credit C cost, $ (newer cookstove)', min: .05, max: 10, s: .01, v: 1.8 }],
      { ev: true, d: `A basket future like CBL GEO lets the seller deliver any eligible credit, so it prices the cheapest one: GEO December 2026 at $0.26 on 14 December (${SRC.geo}).` });
    u.on(v => { const L = [['A', v.a], ['B', v.b], ['C', v.c]].sort((x, y) => x[1] - y[1]);
      u.out([[L[0][0], 'cheapest to deliver'], [usd(L[0][1], 2), 'expected futures price'], [usd(L[2][1] - L[0][1], 2), 'value lost by a buyer wanting the best credit']]);
      u.verdict('Sellers always deliver the worst eligible credit. That is why basket prices collapsed: they track the floor of quality, not the market.'); });
  };

  W.go_claim = (h) => {
    const u = build(h, 'GO and REC claim calculator', [
      { k: 'use', l: 'Electricity use, GWh', min: 1, max: 5000, s: 1, v: 200 },
      { k: 'ef', l: 'Grid emission factor, t CO₂ per MWh (illustrative)', min: 0, max: 1, s: .01, v: .3 },
      { k: 'cov', l: 'Share covered by certificates, %', min: 0, max: 100, s: 5, v: 100 },
      { k: 'go', l: 'Certificate price, € per MWh', min: .1, max: 10, s: .05, v: 1.35 }],
      { ev: true, d: `GOs cost about €0.80 to €1.90 per MWh in 2026 (${SRC.goprice}). Under market-based Scope 2 accounting, certified MWh count at zero emissions; location-based accounting ignores certificates.` });
    u.on(v => { const loc = v.use * 1e3 * v.ef, mkt = loc * (1 - v.cov / 100), cost = v.use * 1e3 * v.cov / 100 * v.go;
      u.out([[f(loc / 1e3, 1) + ' kt', 'location-based Scope 2'], [f(mkt / 1e3, 1) + ' kt', 'market-based Scope 2'], [eur(cost, 0), 'certificate cost'], [eur(cost / Math.max(loc - mkt, 1), 2), 'implied cost per tonne "avoided"']]);
      u.verdict(`The implied cost of ${eur(cost / Math.max(loc - mkt, 1), 2)} a tonne is far below EUA prices: certificates are cheap because they rarely change what is built.`); });
  };

  /* ============ LEVEL 4: FLOW, QUANT, OPERATIONS ============ */
  W.cot_reader = (h) => {
    const u = build(h, 'Positioning reader: fund net long and risk of reversal', [
      { k: 'nl', l: 'Fund net long, million allowances (illustrative)', min: -100, max: 200, s: 1, v: 60 },
      { k: 'mx', l: 'Past maximum net long, million (illustrative)', min: 50, max: 300, s: 1, v: 150 },
      { k: 'mo', l: 'Price change over 12 weeks, %', min: -40, max: 40, s: 1, v: -9.6 }],
      { d: `ICE Endex and EEX publish weekly commitments of traders when at least 20 holders are present. Funds held 9% of positions in 2025 (${SRC.esma26}). Position levels here are illustrative.` });
    u.on(v => { const st = v.nl / v.mx, risk = st > .7 && v.mo < 0 ? 'High' : st > .7 ? 'Medium' : st < 0 && v.mo > 0 ? 'Short squeeze' : 'Low';
      u.out([[f(st * 100, 0) + '%', 'net long against past maximum'], [risk, 'reversal risk', risk === 'Low' ? 'up' : 'down']]);
      u.verdict('Stretched fund longs plus falling momentum preceded the January–March 2026 sell-off of 29%: funds sell together.'); });
  };

  W.vol_event = (h) => {
    const u = build(h, 'Event volatility: before and after a vote', [
      { k: 'base', l: 'Normal implied volatility, %', min: 10, max: 60, s: .1, v: 27.6 },
      { k: 'move', l: 'Expected move on the event day, %', min: 0, max: 15, s: .1, v: 5 },
      { k: 'd', l: 'Days to expiry', min: 2, max: 252, s: 1, v: 30 }],
      { ev: true, d: `December 2027 implied volatility 27.6% on 15 December (${SRC.bcz27}); the December 2026 option was 36.0% on its expiry day (${SRC.bcz26}). Event move is an assumption.` });
    u.on(v => { const vb = v.base / 100, tot = Math.sqrt((vb * vb * (v.d - 1) / 252 + Math.pow(v.move / 100, 2)) / (v.d / 252));
      u.out([[f(tot * 100, 1) + '%', 'implied volatility including the event'], [f((tot - vb) * 100, 1) + ' pts', 'event premium'], [eur(Z27 * v.move / 100, 2), 'event-day move in euros']]);
      u.verdict('Implied volatility rises before Parliament votes and review publications and falls the day after: option sellers earn this premium when the event disappoints.'); });
  };

  W.nowcast = (h) => {
    const u = build(h, 'Power-sector emissions nowcast', [
      { k: 'coal', l: 'Coal and lignite generation, TWh a month', min: 0, max: 40, s: .5, v: 14 },
      { k: 'gas', l: 'Gas generation, TWh a month', min: 0, max: 50, s: .5, v: 20 },
      { k: 'ec', l: 't per MWh, coal and lignite', min: .8, max: 1.2, s: .01, v: .95 },
      { k: 'eg', l: 't per MWh, gas', min: .33, max: .45, s: .01, v: .37 }],
      { d: 'Analysts multiply generation by fuel (from ENTSO-E data) by emission factors to estimate monthly power emissions long before verified data arrive in April. Inputs illustrative.' });
    u.on(v => { const e = v.coal * v.ec + v.gas * v.eg;
      u.out([[f(e, 2) + ' Mt', 'power emissions this month'], [f(e * 12, 0) + ' Mt', 'annualised'], [eur(e * EUA, 0) + 'm', 'allowance demand at €80.86']]);
      u.verdict('Each TWh moved from coal to gas cuts about 0.58 Mt. Desks run this daily and compare it with the auction supply.'); });
  };

  W.carry_qis = (h) => {
    const u = build(h, 'Carry harvest backtester (illustrative)', [
      { k: 'c', l: 'Annual carry, %', min: 0, max: 8, s: .1, v: 3.7 },
      { k: 'r', l: 'Cash rate, %', min: 0, max: 6, s: .001, v: ESTR },
      { k: 'y', l: 'Years', min: 1, max: 10, s: 1, v: 5 },
      { k: 'n', l: 'Notional, € million', min: 1, max: 500, s: 1, v: 100 }],
      { ev: true, d: `Carry harvest: hold spot (or sell the far December) and earn the curve premium over cash. Defaults: carry about 3.7% from the December 2026–2027 spread (${SRC.dbn}) and €STR (${SRC.estr}). Assumes a flat curve shape over time.` });
    u.on(v => { const ex = v.c - v.r, pts = Array.from({ length: v.y + 1 }, (_, i) => [i, v.n * (Math.pow(1 + ex / 100, i) - 1)]);
      u.out([[f(ex, 2) + '%', 'excess carry a year'], [eur(v.n * ex / 100, 2) + 'm', 'first-year gain'], [eur(pts[v.y][1], 2) + 'm', 'cumulative gain']]);
      u.chart(plot({ h: 170, series: [{ pts, c: C().teal }], xr: [0, v.y], xl: 'years', yl: '€ million', alt: 'Cumulative carry gain' }));
      u.verdict('The carry trade earns the funding premium; it loses if the curve flattens, as before compliance deadlines, or if a counterparty fails.'); });
  };

  W.season_tilt = (h) => {
    const u = build(h, 'Seasonal supply and demand flow', [
      { k: 'mo', l: 'Month', type: 'sel', v: '7', o: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((m, i) => [String(i), m]) },
      { k: 'yr', l: 'Annual auction volume, million', min: 200, max: 900, s: 1, v: 589 }],
      { ev: true, d: `Rule from M12.2: auction volumes halve in August and pause around the year end; surrender by 30 September. Annual volume 589 million in 2025 (${SRC.esma26}). The monthly profile is illustrative.` });
    u.on(v => { const w = [1, 1, 1, 1, 1, 1, 1, .5, 1, 1, 1, .6], tot = w.reduce((a, b) => a + b), m = +v.mo, vol = v.yr * w[m] / tot;
      u.out([[f(vol, 1) + 'm', 'auction supply this month'], [f(v.yr / 12, 1) + 'm', 'average month'], [m === 7 ? 'Supply gap' : m === 8 ? 'Compliance month' : m === 11 ? 'Roll and pause' : 'Normal', 'pattern']]);
      u.chart(plot({ h: 170, series: [], bars: w.map((x, i) => [i + 1, v.yr * x / tot, i === m ? C().gold : C().navy, 14]), xr: [.4, 12.6], xt: 12, xf: x => 'JFMAMJJASOND'[Math.round(x) - 1] || '', yl: 'million', alt: 'Monthly auction supply' }));
      u.verdict('A seasonal tilt adds exposure before August and reduces it after the compliance deadline. The effect is small against policy news.'); });
  };

  W.trend_bt = (h) => {
    const Y = [2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026], P = [6.95, 4.38, 5.90, 7.62, 5.26, 5.78, 15.32, 24.64, 24.52, 52.92, 79.75, 83.25, 64.75, 73.43, 79.56];
    const u = build(h, 'Trend rule on annual EUA averages', [{ k: 'lb', l: 'Look-back, years', min: 1, max: 3, s: 1, v: 1 }],
      { ev: true, d: `Annual average EU auction prices 2012–2026 (2026 to date) from EEX via ${SRC.cpuk}. Rule: hold a long in year t if the average rose over the look-back, otherwise stay flat. Annual data only, so this is a teaching sketch, not a backtest of tradable returns.` });
    u.on(v => { let eq = 1, bh = 1; const pts = [[Y[v.lb], 1]], pb = [[Y[v.lb], 1]];
      for (let i = v.lb + 1; i < Y.length; i++) { const sig = P[i - 1] > P[i - 1 - v.lb] ? 1 : 0, r = P[i] / P[i - 1] - 1; eq *= 1 + sig * r; bh *= 1 + r; pts.push([Y[i], eq]); pb.push([Y[i], bh]); }
      u.out([[f(eq, 2) + '×', 'trend rule growth'], [f(bh, 2) + '×', 'buy and hold growth'], [f((Math.pow(eq, 1 / (pts.length - 1)) - 1) * 100, 1) + '%', 'trend rule a year']]);
      u.chart(plot({ h: 190, series: [{ pts, c: C().gold }, { pts: pb, c: C().navy }], xl: 'year', yl: 'growth of 1', alt: 'Trend rule against buy and hold' }));
      u.verdict('Gold: trend rule; navy: buy and hold. The rule missed the 2018 jump (it was flat after 2017’s small rise) but avoided the 2024 fall. Trend works in carbon because policy changes are slow to be priced.'); });
  };

  W.var_calc = (h) => {
    const u = build(h, 'VaR and stress calculator', [
      { k: 'n', l: 'Lots', min: 1, max: 10000, s: 1, v: 1000 },
      { k: 'p', l: 'Price, €', min: 20, max: 150, s: .01, v: Z27 },
      { k: 'v', l: 'Volatility, %', min: 10, max: 90, s: .1, v: IV },
      { k: 'st', l: 'Stress move, %', min: -60, max: 60, s: 1, v: -39 }],
      { ev: true, d: `Parametric 1-day 99% VaR = 2.326 × position × σ ÷ √252. Default stress −39%: the fall from €95.07 to €58.30 between 23 February and 7 March 2022 (${SRC.wiki}).` });
    u.on(v => { const pos = v.n * 1000 * v.p, var1 = 2.326 * pos * v.v / 100 / Math.sqrt(252);
      u.out([[eur(pos / 1e6, 1) + 'm', 'position'], [eur(var1 / 1e6, 2) + 'm', '1-day 99% VaR'], [eur(var1 * Math.sqrt(10) / 1e6, 2) + 'm', '10-day VaR'], [eur(pos * v.st / 100 / 1e6, 1) + 'm', 'stress loss', 'down']]);
      u.verdict(`The 2022 stress loses ${f(Math.abs(v.st) / (2.326 * v.v / Math.sqrt(252)), 0)} times the 1-day VaR: VaR is not a worst case. Banks hold capital and limits for stresses as well.`); });
  };

  W.settle_chain = (h) => {
    const S2 = [['Trade agreed', 'Day 0', 'Price and volume confirmed'], ['Confirmation', 'Day 0–1', 'ISDA or EFET confirmation'], ['Registry instruction', 'Delivery day', 'Seller initiates; second representative approves'], ['Trusted-list check', 'Delivery day', 'Untrusted accounts: 26-hour delay'], ['Payment', 'Delivery day', 'Delivery versus payment where available'], ['Reconciliation', 'Day after', 'Registry holdings matched to books']];
    const u = build(h, 'Settlement chain checker', [{ k: 's', l: 'Step', type: 'sel', v: '3', o: S2.map((x, i) => [String(i), x[0]]) }, { k: 'q', l: 'Allowances', min: 1000, max: 5000000, s: 1000, v: 1500000 }],
      { ev: true, d: 'Rule from M13.2: auction allowances are delivered T+1; December 2026 futures delivered from 15 to 17 December 2026.' });
    u.on(v => { const x = S2[+v.s]; u.out([[x[1], 'timing'], [x[2], 'what happens'], [eur(v.q * EUA / 1e6, 1) + 'm', 'value at risk if this step fails']]);
      u.verdict('Most losses in carbon operations came from fraud and failed deliveries, not prices (X.3, X.4). Controls are cheap compared with the value moved.'); });
  };

  W.switch_model = (h) => {
    const u = build(h, 'Switching price model', [
      { k: 'g', l: 'Gas price, € per MWh', min: 10, max: 150, s: .5, v: 45 },
      { k: 'coal', l: 'Coal price, $ per tonne (illustrative)', min: 50, max: 300, s: 1, v: 105 },
      { k: 'ec', l: 'Coal efficiency, %', min: 30, max: 46, s: .5, v: 38 },
      { k: 'eg', l: 'Gas efficiency, %', min: 40, max: 62, s: .5, v: 55 }],
      { ev: true, d: `Switching price C* = (gas fuel cost − coal fuel cost) ÷ (coal intensity − gas intensity). Average German switching price January–October 2026: €143.2, against about €72 in 2025 (${SRC.swgit}).` });
    u.on(v => { const cf = v.coal / EURUSD / 6.978, ec = .341 / (v.ec / 100), eg = .202 / (v.eg / 100), sw = g => (g / (v.eg / 100) - cf / (v.ec / 100)) / (ec - eg);
      const pts = []; for (let g = 10; g <= 150; g += 5) pts.push([g, sw(g)]);
      u.out([[eur(sw(v.g), 2), 'switching price'], [eur(sw(v.g) - Z27, 2), 'against December 2027 at €84.00', sw(v.g) > Z27 ? 'down' : 'up'], [eur((1 / (v.eg / 100)) / (ec - eg), 2), 'switching price change per €1 on gas']]);
      u.chart(plot({ h: 180, series: [{ pts, c: C().navy }, { pts: [[10, Z27], [150, Z27]], c: C().gold }], xr: [10, 150], xl: 'gas, € per MWh', yl: '€ per t', alt: 'Switching price against the gas price' }));
      u.verdict('Gold is the EUA price. Where the navy line is above it, coal runs first. Each €1 on gas moves the switching price by several euros, so gas shocks dominate carbon demand from power.'); });
  };

  W.qis_carbon = (h) => {
    const u = build(h, 'Carry, trend and roll decomposition', [
      { k: 'end', l: 'Spot when December 2027 expires, €', min: 30, max: 150, s: .01, v: EUA },
      { k: 'r', l: 'Collateral yield, %', min: 0, max: 6, s: .001, v: ESTR },
      { k: 'tr', l: 'Trend exposure, % of notional', min: 0, max: 100, s: 5, v: 100 }],
      { ev: true, d: `Passive long holds December 2027 at €84.00 (${SRC.bcz27}); collateral at €STR (${SRC.estr}). The trend overlay scales exposure.` });
    u.on(v => { const ex = v.end / Z27 - 1, sp = v.end / EUA - 1, roll = ex - sp, tot = v.tr / 100 * ex + v.r / 100;
      u.out([[f(sp * 100, 1) + '%', 'spot return'], [f(roll * 100, 1) + '%', 'roll (carry) cost'], [f(v.r, 2) + '%', 'collateral yield'], [f(tot * 100, 1) + '%', 'total index return', tot >= 0 ? 'up' : 'down']]);
      u.verdict('If spot is unchanged, the passive holder loses the carry and earns back most of it on collateral. Trend changes the exposure, not the carry.'); });
  };

  /* ============ BUSINESS, TRADING MODELS AND CRISES ============ */
  W.acct_model = (h) => {
    const u = build(h, 'Allowance accounting: three models, three profits', [
      { k: 'em', l: 'Emissions this year, million t', min: .1, max: 20, s: .1, v: 5 },
      { k: 'fr', l: 'Free allowances received, million', min: 0, max: 20, s: .1, v: 3 },
      { k: 'bt', l: 'Allowances bought, million', min: 0, max: 20, s: .1, v: 1 },
      { k: 'pc', l: 'Purchase price, €', min: 20, max: 120, s: .01, v: 75 },
      { k: 'py', l: 'Market price at year end, €', min: 20, max: 150, s: .01, v: EUA }],
      { ev: true, d: 'Rule from B.9: no IFRS standard exists after IFRIC 3 was withdrawn in June 2005, so the policy choice moves profit. US GAAP practice uses the inventory or intangible model. Inputs illustrative; year-end price defaults to the 14 Dec auction €80.86.' });
    u.on(v => { const held = v.fr + v.bt, short = Math.max(v.em - held, 0), use = Math.min(v.em, held);
      const usedBought = Math.min(Math.max(v.em - v.fr, 0), v.bt);
      const net = usedBought * v.pc + short * v.py;
      const gross = Math.min(v.em, v.fr) * v.py + usedBought * v.pc + short * v.py, grant = Math.min(v.em, v.fr) * v.py;
      const avg = held > 0 ? v.bt * v.pc / held : 0, gaap = use * avg + short * v.py;
      u.out([[eur(net, 1) + 'm', 'net liability model: carbon cost in profit'], [eur(gross, 1) + 'm', 'IAS 38 and IAS 20: gross expense (grant at year-end value)'], [eur(grant, 1) + 'm', 'IAS 20 grant income released against it'], [eur(gaap, 1) + 'm', 'US GAAP inventory, weighted average cost'], [f(short, 1) + 'm', 'shortfall valued at the year-end price', short > 0 ? 'down' : 'up']]);
      u.verdict('Net profit under the gross model equals the net liability model once the grant is released; the gross figures inflate revenue and cost lines. The weighted-average model spreads purchased cost across every allowance held, so whenever allowances carry into next year its cost this year differs from the net liability model.'); });
  };

  W.mar_check = (h) => {
    const u = build(h, 'MAR disclosure and reporting checker', [
      { k: 'em', l: 'Group emissions, million t a year', min: 0, max: 30, s: .1, v: 4 },
      { k: 'mw', l: 'Group rated thermal input, MW', min: 0, max: 10000, s: 10, v: 1800 },
      { k: 'deal', l: 'Deals in allowances for clients', type: 'sel', v: 'n', o: [['n', 'No, own hedging only'], ['y', 'Yes']] }],
      { ev: true, d: 'MAR Article 17(2) requires emission allowance market participants to publish inside information about their installations, unless group emissions are at most 6 million t a year and thermal input at most 2,430 MW (Delegated Regulation (EU) 2016/522). Licensing follows MiFID II since 3 January 2018 (B.10).' });
    u.on(v => { const disc = v.em > 6 || v.mw > 2430;
      u.out([[disc ? 'Required' : 'Exempt', 'public disclosure of inside information', disc ? 'down' : 'up'], [v.deal === 'y' ? 'Investment firm licence likely' : 'Ancillary exemption likely', 'MiFID II status'], ['Applies', 'insider dealing and manipulation bans']]);
      u.verdict('Insider dealing and manipulation bans apply to everyone, exempt or not. A plant outage known inside the firm is inside information until published.'); });
  };

  W.hedge_ladder = (h) => {
    const u = build(h, 'Compliance hedge ladder', [
      { k: 'need', l: 'Expected shortfall a year, million t', min: .1, max: 20, s: .1, v: 2 },
      { k: 'h1', l: 'Current year hedged, %', min: 0, max: 100, s: 5, v: 95 },
      { k: 'h2', l: 'Next year hedged, %', min: 0, max: 100, s: 5, v: 70 },
      { k: 'h3', l: 'Year after hedged, %', min: 0, max: 100, s: 5, v: 40 },
      { k: 'sh', l: 'Price shock, %', min: -50, max: 80, s: 1, v: 30 }],
      { ev: true, d: `Policy ranges from the primer (T.2): current year 90–100%, next 60–80%, year after 30–50%. Curve: spot €80.86 (EEX 14 Dec) and December 2027 €84.00 (${SRC.bcz27}); later years extrapolated at about 3.7% carry.` });
    u.on(v => { const px = [EUA, Z27, Z27 * 1.037], hs = [v.h1, v.h2, v.h3];
      const un = hs.map((x, i) => v.need * (1 - x / 100) * px[i] * v.sh / 100), tot = un.reduce((a, b) => a + b);
      u.out([[eur(tot, 1) + 'm', 'extra cost of the shock on the unhedged share', tot > 0 ? 'down' : 'up'], [eur(v.need * 3 * px[1] * v.sh / 100, 1) + 'm', 'if nothing were hedged'], [f(hs.reduce((a, b) => a + b) / 3, 0) + '%', 'average hedge ratio']]);
      u.chart(plot({ h: 170, series: [], bars: hs.map((x, i) => [i + 1, x, [C().navy, C().teal, C().gold][i], 30]), xr: [0, 4], yr: [0, 100], xt: 4, xf: x => ['', 'Current', 'Next', 'After'][Math.round(x)] || '', yl: '% hedged', alt: 'Hedge ratios by year' }));
      u.verdict('Layered hedging does not beat the market; it makes the cost predictable, which is what the board and the regulator ask for.'); });
  };

  W.margin_2022 = (h) => {
    const u = build(h, 'Margin call in a sell-off', [
      { k: 'lots', l: 'Long futures, lots', min: 10, max: 20000, s: 10, v: 2000 },
      { k: 'p0', l: 'Entry price, €', min: 20, max: 120, s: .01, v: 95.07 },
      { k: 'p1', l: 'Price after the fall, €', min: 20, max: 120, s: .01, v: 58.30 },
      { k: 'im', l: 'Initial margin per lot, € (illustrative)', min: 1000, max: 40000, s: 500, v: 15000 },
      { k: 'liq', l: 'Cash available for margin, € million', min: 1, max: 500, s: 1, v: 60 }],
      { ev: true, d: `Default path: €95.07 on 23 February to €58.30 on 7 March 2022 (${SRC.wiki}). Variation margin is paid daily; exchanges often raise initial margin as volatility rises.` });
    u.on(v => { const vm = v.lots * 1000 * (v.p0 - v.p1) / 1e6, imt = v.lots * v.im / 1e6, need = vm + imt * .5;
      u.out([[eur(vm, 1) + 'm', 'variation margin paid'], [eur(imt, 1) + 'm', 'initial margin posted'], [eur(need, 1) + 'm', 'cash needed if initial margin also rises 50%'], [need > v.liq ? 'Forced to sell' : 'Survives', 'outcome', need > v.liq ? 'down' : 'up']]);
      u.verdict(need > v.liq ? 'The fund cannot meet the calls and must sell into the fall: this is how forced selling deepened the 2022 drop.' : 'Enough liquidity to hold on. The market recovered to an auction high of €97.51 later in 2022.'); });
  };

  /* ============ Generic renderers ============ */
  W.dossier = (h, p) => {
    const row = (k, x) => `<p class="small"><b>${esc(k)}.</b> ${md(x)}</p>`;
    h.innerHTML = `<h3><span>Trade file ${esc(p.code)}: ${esc(p.title)}</span><span class="tag il">Illustrative</span></h3>
      ${row('Rationale', p.rationale)}${row('Client', p.client)}
      <div class="tblwrap"><table class="t"><thead><tr><th>Term</th><th>Detail</th></tr></thead><tbody>${(p.terms || []).map(r => `<tr><td>${esc(r[0])}</td><td>${md(r[1])}</td></tr>`).join('')}</tbody></table></div>
      ${row('Cash flows and hedging', p.flows)}${row('Client accounting', p.acct_client)}${row('Bank accounting', p.acct_bank)}${row('Regulation and capital', p.reg)}${row('Risk', p.risk)}${row('What can go wrong', p.wrong)}
      <p class="small muted">Running-book trade: fictional client, realistic size, December 2026 prices where sourced; other terms are assumptions.</p>`;
  };
  W.worked = (h, p) => {
    h.innerHTML = `<h3><span>${esc(p.t || 'Formula and worked example')}</span><span class="tag ${p.ev ? 'ev' : 'il'}">${p.ev ? 'Sourced' : 'Illustrative'}</span></h3>
      ${(p.f || []).map(x => `<p class="small"><b>${esc(x[0])}:</b> <span class="fm">${esc(x[1])}</span><br><span class="muted">${esc(x[2])}</span></p>`).join('')}
      ${(p.w || []).map(x => `<p class="small"><b>${esc(x[0])}</b></p><ol class="pts small">${x[1].map(l => `<li>${md(l)}</li>`).join('')}</ol>`).join('')}`;
  };
  /* ============ PHYSICAL DEEP DIVE ============ */
  /* ============ PART H: THE BANK ENVIRONMENTAL DESK ============ */
  const A7 = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
  const S7 = {
    icap: A7('https://icapcarbonaction.com/en/ets/eu-emissions-trading-system-eu-ets', 'ICAP EU ETS factsheet'),
    arp26: A7('https://ww2.arb.ca.gov/sites/default/files/2025-12/nc-2026_annual_reserve_price_notice_joint_auction.pdf', 'CARB 2026 reserve price notice'),
    arp27: A7('https://ww2.arb.ca.gov/sites/default/files/2026-12/nc-2027_annual_reserve_price_notice_joint_auction.pdf', 'CARB 2027 reserve price notice'),
    rfs: A7('https://www.epa.gov/renewable-fuel-standard/final-renewable-fuel-standards-2026-and-2027', 'EPA RFS standards for 2026 and 2027'),
    rfssre: A7('https://www.federalregister.gov/documents/full_text/html/2026/10/16/2026-21155.html', 'Federal Register, 16 Oct 2026'),
    dehst: A7('https://www.dehst.de/EN/Topics/CBAM/CBAM-definitive-regime-2026/CBAM-certificates/cbam-certificates_node.html', 'DEHSt CBAM certificates'),
    fppa: A7('https://www.epa.gov/green-power-markets/financial-ppa', 'EPA, financial PPA'),
    iceenv: A7('https://www.ice.com/energy/environmental', 'ICE environmental markets')
  };
  W.desk_map = (h) => {
    const N = { util: ['Utility, steel or shipping client', 'EUA repo or forward purchase; surrender service; CBAM swap for imports', 'Union Registry; ICE Endex and EEX', 'H.3, H.6'],
      ref: ['Refiner or fuel importer', 'RVO basket swap inside the crack hedge; D4–D6 spread; LCFS forwards', 'EPA Moderated Transaction System; state credit systems', 'H.5'],
      dc: ['Data-centre or technology buyer', 'Virtual PPA with REC or GO strip; hourly matched product', 'PJM GATS, ERCOT, AIB hub, Ofgem register', 'H.7'],
      nz: ['Net-zero buyer or airline', 'CORSIA swap; prepay or forward offtake with floor and cap', 'Verra, Gold Standard and other registries', 'H.8'],
      ca: ['Californian emitter or fund', 'CCA floor-backed carry; vintage spreads', 'CITSS; ICE Futures US and Nodal', 'H.4'] };
    const u = build(h, 'Desk map: route a client need to a product and a registry', [{ k: 'c', l: 'Client', type: 'sel', v: 'util', o: Object.keys(N).map(k => [k, N[k][0]]) }],
      { ev: true, d: `Product families from ${S7.iceenv}; mapping as set out in H.1.` });
    u.on(v => { const n = N[v.c]; u.out([[n[3], 'module to study'], ['', n[1]], ['', 'settles in ' + n[2]]]); u.verdict(`<b>${esc(n[0])}:</b> ${esc(n[1])}. Delivery runs through ${esc(n[2])}.`); });
  };
  W.mm_quote = (h) => {
    const u = build(h, 'Market-making a 1,000-tonne lot', [
      { k: 'm', l: 'Mid price, €', min: 50, max: 120, s: .01, v: EUA },
      { k: 'sp', l: 'Bid–offer spread, cents', min: 1, max: 20, s: 1, v: 2 },
      { k: 'n', l: 'Lots traded each side', min: 1, max: 500, s: 1, v: 50 },
      { k: 'mv', l: 'Price move on unhedged inventory, €', min: -10, max: 10, s: .1, v: 1 }],
      { ev: true, d: `One lot is 1,000 allowances, so one cent is €10. Default mid €80.86 (${SRC.cpuk}); 2025 average €74.35 (${S7.icap}).` });
    u.on(v => { const earn = v.sp / 100 * v.n * 1000, inv = v.n * 1000 * v.mv;
      u.out([[eur(v.m - v.sp / 200, 2) + ' / ' + eur(v.m + v.sp / 200, 2), 'bid / offer'], [eur(earn), 'spread earned if both sides trade'], [eur(v.n * 1000 * v.m), 'notional each side'], [eur(inv), 'P&L on one side left open', inv >= 0 ? 'up' : 'down']]);
      u.verdict(Math.abs(inv) > earn ? `An open side moved by €${f(Math.abs(v.mv), 1)} is worth ${eur(Math.abs(inv))}, ${f(Math.abs(inv) / earn, 0)} times the spread: hedge inventory in the December future at once.` : 'The spread covers the inventory move: the quote is safe at this size.'); });
  };
  W.repo_parity = (h) => {
    const u = build(h, 'Repo parity: implied rate from spot and December', [
      { k: 's', l: 'Spot EUA, €', min: 40, max: 140, s: .01, v: EUA },
      { k: 'f', l: 'December forward, €', min: 40, max: 160, s: .01, v: Z27 },
      { k: 't', l: 'Years to delivery', min: .1, max: 3, s: .05, v: 1 },
      { k: 'r', l: '€STR, %', min: 0, max: 6, s: .001, v: ESTR },
      { k: 'q', l: 'Allowances in the repo, million', min: .1, max: 10, s: .1, v: 1 }],
      { ev: true, d: `Spot €80.86 (${SRC.cpuk}); December 2027 €84.00 (${SRC.bcz27}); €STR 2.443% (${SRC.estr}).` });
    u.on(v => { const ri = Math.log(v.f / v.s) / v.t, rs = (v.f / v.s - 1) / v.t, sp = ri * 100 - v.r, carry = (v.f - v.s) * v.q * 1e6;
      u.out([[f(ri * 100, 2) + '%', 'implied rate, continuous: ln(F/S)/T'], [f(rs * 100, 2) + '%', 'implied rate, simple'], [sgn(sp, 2) + ' pts', 'spread over €STR'], [eur(carry / 1e6, 2) + 'm', 'carry earned by the bank']]);
      const ts = Array.from({ length: 13 }, (_, i) => i / 4);
      u.chart(plot({ h: 180, series: [{ pts: ts.map(t => [t, v.s * Math.exp(ri * t)]), c: C().teal }, { pts: ts.map(t => [t, v.s * Math.exp(v.r / 100 * t)]), c: C().muted }], dots: [[v.t, v.f, C().gold]], xl: 'years', yl: '€', alt: 'Forward curve at the implied rate and at €STR' }));
      u.verdict(sp > 0 ? `The curve pays ${f(sp, 2)} points over €STR: a client lending allowances to the bank borrows at about ${f(ri * 100, 2)}%, the bank earns the spread for its balance sheet.` : 'The forward is below spot grown at €STR: allowances are scarce now (convenience yield), so the repo is expensive for the bank.'); });
  };
  W.cca_carry = (h) => {
    const u = build(h, 'CCA floor-backed carry curve with toggles', [
      { k: 's', l: 'CCA spot, $', min: 20, max: 60, s: .01, v: 34 },
      { k: 'r', l: 'Funding carry, %', min: 0, max: 10, s: .1, v: 5.2 },
      { k: 'pi', l: 'Inflation from 2027, %', min: 0, max: 8, s: .1, v: 2.5 },
      { k: 'nt', l: 'Use the verified 2027 notice ($30.38)', type: 'sel', v: 'no', o: [['no', 'No: apply the inflation slider from 2027'], ['yes', 'Yes: 2027 at $30.38, slider from 2028']] }],
      { ev: true, d: `Reserve price $27.94 in 2026 (${S7.arp26}) and $30.38 in 2027 (${S7.arp27}); rule: previous year × (1 + 5% + inflation). Spot and funding are illustrative.` });
    u.on(v => { const yrs = [2026, 2027, 2028, 2029, 2030, 2031, 2032], fl = [27.94];
      for (let i = 1; i < 7; i++) fl.push(i === 1 && v.nt === 'yes' ? 30.38 : fl[i - 1] * (1.05 + v.pi / 100));
      const cy = yrs.map((y, i) => v.s * Math.exp(v.r / 100 * i)), bf = cy.map((c, i) => c - fl[i]);
      const cross = bf.findIndex(b => b < 0);
      u.out([[usd(fl[6], 2), 'floor in 2032'], [usd(cy[6], 2), 'carry curve in 2032'], [usd(bf[0], 2), 'buffer in 2026', bf[0] >= 0 ? 'up' : 'down'], [usd(bf[6], 2), 'buffer in 2032', bf[6] >= 0 ? 'up' : 'down']]);
      u.chart(plot({ h: 200, series: [{ pts: yrs.map((y, i) => [y, cy[i]]), c: C().teal }, { pts: yrs.map((y, i) => [y, fl[i]]), c: C().bad }], xl: 'year', yl: '$ per allowance', alt: 'Carry curve against the compounding reserve price' }));
      u.verdict(cross >= 0 ? `The floor overtakes the carry curve in ${yrs[cross]}: below-floor forwards cannot clear at auction, so the curve must steepen or supply tightens.` : `The buffer narrows from ${usd(bf[0], 2)} to ${usd(bf[6], 2)}: the downside to the legal floor shrinks each year while the position still earns the funding carry.`); });
  };
  W.rvo_cost = (h) => {
    const u = build(h, 'RVO cost per gallon and the D4–D6 spread', [
      { k: 'd4', l: 'D4 RIN price, $', min: 0.1, max: 2.5, s: .01, v: 1.00 },
      { k: 'd6', l: 'D6 RIN price, $', min: 0.05, max: 2.5, s: .01, v: .95 },
      { k: 'bbd', l: 'Biomass-based diesel standard, %', min: 1, max: 10, s: .01, v: 5.24 },
      { k: 'adv', l: 'Advanced standard, %', min: 1, max: 12, s: .01, v: 6.42 },
      { k: 'tot', l: 'Total standard, %', min: 5, max: 25, s: .01, v: 15.50 },
      { k: 'g', l: 'Refiner sales, million gallons a year', min: 10, max: 5000, s: 10, v: 1000 }],
      { ev: true, d: `2026 standards: 5.24%, 6.42% and 15.50% (${S7.rfs}). EPA estimates the total RIN cost at 27.5¢ a gallon in 2026 (${S7.rfssre}). RIN prices are illustrative.` });
    u.on(v => { const d6eff = Math.min(v.d6, v.d4), c = v.bbd / 100 * v.d4 + Math.max(v.adv - v.bbd, 0) / 100 * v.d4 + Math.max(v.tot - v.adv, 0) / 100 * d6eff;
      u.out([[f(c * 100, 2) + '¢', 'compliance cost per gallon'], [mn(c * v.g * 1e6), 'annual RIN bill'], [usd(v.d4 - v.d6, 2), 'D4–D6 spread', v.d4 >= v.d6 ? 'up' : 'down'], [f(c * 100 * 42 / 100, 2) + ' $/bbl', 'cost per barrel of product']]);
      u.verdict(v.d6 > v.d4 ? 'D6 above D4 cannot last: a refiner retires D4 for the total obligation instead, so the spread closes. The calculator uses the cheaper RIN.' : `An RVO swap fixing ${f(c * 100, 2)}¢ a gallon turns this ${mn(c * v.g * 1e6)} bill into a fixed cost inside the crack hedge.`); });
  };
  W.cbam_swap = (h) => {
    const Q = [['q1', 'Q1 2026', 75.36], ['q2', 'Q2 2026', 75.28], ['q3', 'Q3 2026', 82.32]];
    const u = build(h, 'Quarterly-average EUA swap for a CBAM importer', [
      { k: 'q', l: 'Quarter', type: 'sel', v: 'q3', o: Q.map(x => [x[0], x[1] + ' · €' + x[2]]) },
      { k: 'n', l: 'Certificates owed', min: 100, max: 100000, s: 100, v: 2500 },
      { k: 'k', l: 'Swap fixed price, €', min: 50, max: 110, s: .01, v: 78 }],
      { ev: true, d: `Quarterly certificate prices from ${S7.dehst}; weekly from 2027. Volume and swap price are illustrative.` });
    u.on(v => { const p = Q.find(x => x[0] === v.q)[2], bill = v.n * p, pay = v.n * (p - v.k);
      u.out([[eur(p, 2), 'published certificate price'], [eur(bill), 'CBAM bill'], [eur(pay), 'swap pays the importer', pay >= 0 ? 'up' : 'down'], [eur(bill - pay), 'net cost: fixed at the swap price']]);
      u.verdict(`Whatever the auction average, the importer pays ${eur(v.k, 2)} per certificate: the swap turns ${eur(bill)} into ${eur(v.n * v.k)}.`); });
  };
  W.vppa_calc = (h) => {
    const u = build(h, 'Virtual PPA settlement and certificates', [
      { k: 'mw', l: 'Project size, MW', min: 10, max: 500, s: 5, v: 100 },
      { k: 'cf', l: 'Capacity factor, %', min: 10, max: 60, s: 1, v: 35 },
      { k: 'k', l: 'Strike, $ per MWh', min: 10, max: 100, s: .5, v: 45 },
      { k: 'p', l: 'Average capture price, $ per MWh', min: 0, max: 150, s: .5, v: 38 }],
      { d: `Illustrative project. Settlement rule from ${S7.fppa}: the buyer pays strike minus market when the market is below the strike, and receives the certificates.` });
    u.on(v => { const q = v.mw * 8760 * v.cf / 100, st = (v.p - v.k) * q;
      u.out([[f(q, 0), 'MWh a year'], [mn(Math.abs(st)), st < 0 ? 'buyer pays the project' : 'project pays the buyer', st < 0 ? 'down' : 'up'], [f(q, 0), 'RECs or GOs to the buyer'], [usd(v.k - v.p, 2), 'gap to strike per MWh']]);
      const ps = Array.from({ length: 21 }, (_, i) => i * 7.5);
      u.chart(plot({ h: 180, series: [{ pts: ps.map(P => [P, (P - v.k) * q / 1e6]), c: C().navy }], dots: [[v.p, st / 1e6, C().gold]], xl: 'average capture price, $/MWh', yl: 'settlement to buyer, $m', alt: 'Settlement against market price' }));
      u.verdict(`The buyer's all-in cost is fixed at ${usd(v.k, 2)} per MWh against its retail bill, plus ${f(q, 0)} certificates for its claims.`); });
  };
  W.prepay_irr = (h) => {
    const u = build(h, 'Prepay: credits, delivery risk and return', [
      { k: 'adv', l: 'Advance today, $m', min: 1, max: 100, s: .5, v: 20 },
      { k: 'yrs', l: 'Delivery years', min: 5, max: 12, s: 1, v: 8 },
      { k: 'cr', l: 'Credits expected each year, thousand', min: 50, max: 2000, s: 10, v: 400 },
      { k: 'px', l: 'Resale price, $ per credit', min: 2, max: 150, s: .5, v: 12.94 },
      { k: 'dl', l: 'Delivery rate, % of expected', min: 30, max: 100, s: 1, v: 85 }],
      { d: `Illustrative structure. Default resale price is the November 2026 CORSIA-eligible average of $12.94 (${SRC.gi11 || 'General Index'}).` });
    u.on(v => { const cf = v.cr * 1e3 * v.px * v.dl / 100 / 1e6; let lo = -0.99, hi = 2;
      const npv = r => -v.adv + Array.from({ length: v.yrs }, (_, i) => cf / Math.pow(1 + r, i + 1)).reduce((a, b) => a + b, 0);
      for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; npv(m) > 0 ? lo = m : hi = m; }
      const irr = (lo + hi) / 2, ok = npv(-0.99) > 0;
      u.out([[usd(cf, 2) + 'm', 'resale value each year'], [ok ? f(irr * 100, 1) + '%' : 'below −99%', 'internal rate of return', irr > 0.08 ? 'up' : 'down'], [f(v.cr * v.yrs * v.dl / 100, 0) + 'k', 'credits delivered in total']]);
      u.verdict(irr < 0.08 ? 'Below a typical 8% hurdle: cut the advance, shorten the tenor or insure the delivery shortfall.' : `At ${f(v.dl, 0)}% delivery the stream clears an 8% hurdle; each 10 points of delivery shortfall cuts the annual value by ${usd(cf / v.dl * 10, 2)}m.`); });
  };
  W.jump_stress = (h) => {
    const u = build(h, 'Jump and fuel-switch stress test', [
      { k: 'n', l: 'Position, million allowances', min: -5, max: 5, s: .1, v: 1 },
      { k: 's', l: 'EUA price, €', min: 40, max: 140, s: .01, v: EUA },
      { k: 'j', l: 'Policy jump, %', min: -30, max: 30, s: 1, v: -10 },
      { k: 'tw', l: 'Power switched from gas to coal, TWh', min: -30, max: 30, s: 1, v: 10 }],
      { ev: true, d: `Coal about 0.90 and gas about 0.37 t per MWh (M4.1). Price €80.86 (${SRC.cpuk}); jump and switch sizes are scenarios.` });
    u.on(v => { const jl = v.n * 1e6 * v.s * v.j / 100, dem = v.tw * 1e6 * (0.90 - 0.37);
      u.out([[eur(jl / 1e6, 2) + 'm', 'P&L from the policy jump', jl >= 0 ? 'up' : 'down'], [sgn(dem / 1e6, 1) + 'm', 'extra allowances demanded by the switch'], [eur(Math.abs(dem) * v.s / 1e6, 0) + 'm', 'value of that demand at today\'s price']]);
      u.verdict(`A ${f(Math.abs(v.j), 0)}% gap moves this book by ${eur(Math.abs(jl) / 1e6, 2)}m in one step, outside normal VaR. ${v.tw > 0 ? 'Gas-to-coal switching adds demand and pushes carbon up towards the switching price.' : v.tw < 0 ? 'Coal-to-gas switching removes demand and lowers carbon.' : ''}`); });
  };
  W.redflags = (h, p) => {
    const rows = (p && p.rows) || [];
    h.innerHTML = `<h3><span>Red-flag self-check for your desk</span><span class="tag il">Illustrative</span></h3><p class="small muted">Tick each warning sign you can see on your own book. The checklist names the control that catches it and the case where it was missed.</p>
      <div>${rows.map((r, i) => `<label style="display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px solid rgba(18,48,90,.15)"><input type="checkbox" data-rf="${i}" style="margin-top:4px;flex:none"><span style="min-width:0;overflow-wrap:anywhere"><b>${esc(r[0])}</b><br><span class="small muted">Control: ${esc(r[2])}. Seen in ${esc(r[1])}.</span></span></label>`).join('')}</div><div class="verdict" data-v></div>`;
    const run = () => { const on = [...h.querySelectorAll('[data-rf]')].filter(x => x.checked).map(x => rows[+x.dataset.rf]); const v = h.querySelector('[data-v]');
      v.innerHTML = on.length ? `<b>${on.length} of ${rows.length}</b> flags raised. Controls to put in place first: ${on.map(r => esc(r[2].toLowerCase())).join('; ')}.` : 'No flags ticked. Revisit the list after every new client, venue or registry change.'; };
    h.addEventListener('change', run); run();
  };
  W.cbmatch = (h, p) => {
    const cs = (p && p.cases) || [], ord = (p && p.order) || cs.map((_, i) => i);
    h.innerHTML = `<h3><span>Which control would have stopped it</span><span class="tag il">Quiz</span></h3><p class="small muted">Choose the control that would have stopped each failure, then check.</p>
      <div>${cs.map((c, i) => `<div style="padding:8px 0;border-bottom:1px solid rgba(18,48,90,.15)"><b>${esc(c[0])}</b> ${esc(c[1])} <span class="small" data-r="${i}"></span><select data-q="${i}" aria-label="Control for ${esc(c[1])}" style="display:block;width:100%;max-width:100%;margin-top:6px"><option value="">Choose a control</option>${ord.map(j => `<option value="${j}">${esc(cs[j][2])}</option>`).join('')}</select></div>`).join('')}</div>
      <div class="filmrow"><button class="btn pri" data-chk>Check</button><button class="btn" data-show>Show answers</button></div><div class="verdict" data-v></div>`;
    const v = h.querySelector('[data-v]');
    h.querySelector('[data-chk]').onclick = () => { let ok = 0; cs.forEach((c, i) => { const s = h.querySelector(`[data-q="${i}"]`), r = h.querySelector(`[data-r="${i}"]`), good = s.value === String(i); ok += good; r.textContent = s.value === '' ? '' : good ? 'Right' : 'Not this one'; });
      v.innerHTML = `<b>${ok} of ${cs.length}</b> matched.` + (ok === cs.length ? ' Each failure maps to one missing control.' : ' Try again, or show the answers.'); };
    h.querySelector('[data-show]').onclick = () => { cs.forEach((c, i) => { h.querySelector(`[data-q="${i}"]`).value = String(i); h.querySelector(`[data-r="${i}"]`).textContent = 'Answer'; });
      v.innerHTML = cs.map(c => `<b>${esc(c[0])}</b> ${esc(c[2])}.`).join(' '); };
  };

})();
