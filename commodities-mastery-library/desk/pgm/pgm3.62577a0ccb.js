/* PGM desk V2 labs (pgl_*). Loaded after ../widgets.js and pgm2.js, before ../engine.js.
   Every lab computes in the browser, shows its formulas above the controls and the working line by line. No storage APIs are used.
   Defaults are the mid-December 2026 readings used in the PGM primer V2; each source is linked under the lab. */
(function () {
  'use strict';
  const W = window.W = window.W || {};
  const plot = o => window.DeskPlot(o);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const f = (x, d = 0) => (x == null || !isFinite(x)) ? '–' : Number(x).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d }).replace(/^-/, '−');
  const usd = (x, d = 0) => !isFinite(x) ? '–' : (x < 0 ? '−$' : '$') + f(Math.abs(x), d);
  const big = x => !isFinite(x) ? '–' : Math.abs(x) >= 1e9 ? usd(x / 1e9, 2) + 'bn' : Math.abs(x) >= 1e6 ? usd(x / 1e6, 2) + 'm' : Math.abs(x) >= 1e4 ? usd(x / 1e3, 1) + 'k' : usd(x, 0);
  const pct = (x, d = 2) => !isFinite(x) ? '–' : (x < 0 ? '−' : '') + f(Math.abs(100 * x), d) + '%';
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const C = () => ({ gold: css('--gold'), navy: css('--navy'), teal: css('--teal'), bad: css('--bad'), good: css('--good'), mid: css('--mid'), muted: css('--muted') });
  const fmS = s => (window.fmS ? window.fmS(s) : s);
  const Nc = x => 0.5 * (1 + erf(x / Math.SQRT2));
  function erf(x) { const s = x < 0 ? -1 : 1; x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return s * y; }
  const phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  function b76(F, K, s, t, r, cp) {
    const v = s * Math.sqrt(t), d1 = (Math.log(F / K) + v * v / 2) / v, d2 = d1 - v, df = Math.exp(-r * t);
    const p = cp === 'c' ? df * (F * Nc(d1) - K * Nc(d2)) : df * (K * Nc(-d2) - F * Nc(-d1));
    return { p, d: cp === 'c' ? df * Nc(d1) : -df * Nc(-d1), g: df * phi(d1) / (F * v), vega: df * F * phi(d1) * Math.sqrt(t) / 100,
      th: (-df * F * phi(d1) * s / (2 * Math.sqrt(t)) + r * p) / 365, d1, d2 };
  }
  function levy(Fs, ts, K, s, tp, r, cp) {
    const n = Fs.length, M1 = Fs.reduce((a, b) => a + b, 0) / n; let M2 = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) M2 += Fs[i] * Fs[j] * Math.exp(s * s * Math.min(ts[i], ts[j]));
    M2 /= n * n; const T = Math.max(...ts), sa = Math.sqrt(Math.log(M2 / (M1 * M1)) / T);
    return { p: b76(M1, K, sa, T, 0, cp).p * Math.exp(-r * tp), sa, M1, M2 };
  }
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) + 0.5) / 4294967296; }; }
  function gauss(r) { return Math.sqrt(-2 * Math.log(r())) * Math.cos(2 * Math.PI * r()); }

  /* market inputs, mid-December 2026 (sources listed under each lab) */
  const PT = 1320.00, PD = 891.25, RH = 7950.00, PL_FUT = 1258.30, PA_FUT = 886.60, SOFR = 4.20, LEASE1M = 7.0, LEASE2W = 4.16;
  const F27 = 1287.7, F28 = 1335.7;
  const STK26 = 2092, DEM27 = 7696, DEF27 = 279;
  const VOL_PL = 50.3, VOL_PA = 50.6, CORR = 0.84, IV_ATM = 41.1, SIG_Q4_PA = 41.7;
  const RH_B = 1.37, RH_RHO = 0.73, RH_SIG = 60.2, PD_SIG_A = 32.2;
  const DATES = ["2026-01-01", "2026-01-02", "2026-01-05", "2026-01-06", "2026-01-07", "2026-01-08", "2026-01-09", "2026-01-12", "2026-01-13", "2026-01-14", "2026-01-15", "2026-01-16", "2026-01-19", "2026-01-20", "2026-01-21", "2026-01-22", "2026-01-23", "2026-01-26", "2026-01-27", "2026-01-28", "2026-01-29", "2026-01-30", "2026-02-02", "2026-02-03", "2026-02-04", "2026-02-05", "2026-02-06", "2026-02-09", "2026-02-10", "2026-02-11", "2026-02-12", "2026-02-13", "2026-02-16", "2026-02-17", "2026-02-18", "2026-02-19", "2026-02-20", "2026-02-23", "2026-02-24", "2026-02-25", "2026-02-26", "2026-02-27", "2026-03-02", "2026-03-03", "2026-03-04", "2026-03-05", "2026-03-06", "2026-03-09", "2026-03-10", "2026-03-11", "2026-03-12", "2026-03-13", "2026-03-16", "2026-03-17", "2026-03-18", "2026-03-19", "2026-03-20", "2026-03-23", "2026-03-24", "2026-03-25", "2026-03-26", "2026-03-27", "2026-03-30", "2026-03-31", "2026-04-01", "2026-04-02", "2026-04-06", "2026-04-07", "2026-04-08", "2026-04-09", "2026-04-10", "2026-04-13", "2026-04-14", "2026-04-15", "2026-04-16", "2026-04-17", "2026-04-20", "2026-04-21", "2026-04-22", "2026-04-23", "2026-04-24", "2026-04-27", "2026-04-28", "2026-04-29", "2026-04-30", "2026-05-01", "2026-05-04", "2026-05-05", "2026-05-06", "2026-05-07", "2026-05-08", "2026-05-11", "2026-05-12", "2026-05-13", "2026-05-14", "2026-05-15", "2026-05-18", "2026-05-19", "2026-05-20", "2026-05-21", "2026-05-22", "2026-05-25", "2026-05-26", "2026-05-27", "2026-05-28", "2026-05-29", "2026-06-01", "2026-06-02", "2026-06-03", "2026-06-04", "2026-06-05", "2026-06-08", "2026-06-09", "2026-06-10", "2026-06-11", "2026-06-12", "2026-06-15", "2026-06-16", "2026-06-17", "2026-06-18", "2026-06-19", "2026-06-22", "2026-06-23", "2026-06-24", "2026-06-25", "2026-06-26", "2026-06-29", "2026-06-30", "2026-07-01", "2026-07-02", "2026-07-03", "2026-07-06", "2026-07-07", "2026-07-08", "2026-07-09", "2026-07-10", "2026-07-13", "2026-07-14", "2026-07-15", "2026-07-16", "2026-07-17", "2026-07-20", "2026-07-21", "2026-07-22", "2026-07-23", "2026-07-24", "2026-07-27", "2026-07-28", "2026-07-29", "2026-07-30", "2026-07-31", "2026-08-03", "2026-08-04", "2026-08-05", "2026-08-06", "2026-08-07", "2026-08-10", "2026-08-11", "2026-08-12", "2026-08-13", "2026-08-14", "2026-08-17", "2026-08-18", "2026-08-19", "2026-08-20", "2026-08-21", "2026-08-24", "2026-08-25", "2026-08-26", "2026-08-27", "2026-08-28", "2026-08-31", "2026-09-01", "2026-09-02", "2026-09-03", "2026-09-04", "2026-09-07", "2026-09-08", "2026-09-09", "2026-09-10", "2026-09-11", "2026-09-14", "2026-09-15", "2026-09-16", "2026-09-17", "2026-09-18", "2026-09-21", "2026-09-22", "2026-09-23", "2026-09-24", "2026-09-25", "2026-09-28", "2026-09-29", "2026-09-30", "2026-10-01", "2026-10-02", "2026-10-05", "2026-10-06", "2026-10-07", "2026-10-08", "2026-10-09", "2026-10-12", "2026-10-13", "2026-10-14", "2026-10-15", "2026-10-16", "2026-10-19", "2026-10-20", "2026-10-21", "2026-10-22", "2026-10-23", "2026-10-26", "2026-10-27", "2026-10-28", "2026-10-29", "2026-10-30", "2026-11-02", "2026-11-03", "2026-11-04", "2026-11-05", "2026-11-06", "2026-11-09", "2026-11-10", "2026-11-11", "2026-11-12", "2026-11-13", "2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20", "2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26", "2026-11-27", "2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11", "2026-12-14", "2026-12-15", "2026-12-16"], PLC = [2136.6, 2137.0, 2285.2, 2452.4, 2268.6, 2267.5, 2296.7, 2380.6, 2353.3, 2385.8, 2409.9, 2322.7, 2450.5, 2431.5, 2495.3, 2576.9, 2741.3, 2878.1, 2537.3, 2629.5, 2618.3, 2121.6, 2104.1, 2208.8, 2176.7, 2070.6, 2099.4, 2116.5, 2100.5, 2145.7, 2021.7, 2077.1, 2018.3, 2012.5, 2112.9, 2068.7, 2176.0, 2152.6, 2187.3, 2331.7, 2239.6, 2373.5, 2314.9, 2075.5, 2154.0, 2129.3, 2141.7, 2168.9, 2234.3, 2204.3, 2165.5, 2042.1, 2094.9, 2136.5, 2056.6, 1943.7, 1970.5, 1863.7, 1892.6, 1925.8, 1838.9, 1887.1, 1905.6, 1970.2, 1989.7, 1983.2, 1977.5, 1947.9, 2067.5, 2112.1, 2065.2, 2078.0, 2100.7, 2130.5, 2112.2, 2141.7, 2087.2, 2040.8, 2088.1, 2038.4, 2030.4, 1997.6, 1958.8, 1900.6, 1994.6, 2011.9, 1961.5, 1975.3, 2062.6, 2062.3, 2059.3, 2126.3, 2119.1, 2197.3, 2091.4, 1991.8, 1977.4, 1945.0, 1959.6, 1964.8, 1939.7, 1951.6, 1942.2, 1928.0, 1927.3, 1929.5, 1928.4, 1943.3, 1874.6, 1899.9, 1797.9, 1755.3, 1711.6, 1690.9, 1665.7, 1712.2, 1772.8, 1814.7, 1792.9, 1707.3, 1672.2, 1670.3, 1662.0, 1581.9, 1603.0, 1647.3, 1592.3, 1565.8, 1599.9, 1628.1, 1643.1, 1631.7, 1663.0, 1587.8, 1630.1, 1629.0, 1613.6, 1642.7, 1641.7, 1642.5, 1612.5, 1604.0, 1637.9, 1653.3, 1608.8, 1604.1, 1632.2, 1623.3, 1602.3, 1660.2, 1658.7, 1626.3, 1756.0, 1746.9, 1737.9, 1759.6, 1753.6, 1754.9, 1769.3, 1732.2, 1756.9, 1788.9, 1733.8, 1810.5, 1839.1, 1895.7, 1889.2, 1861.5, 1844.5, 1853.8, 1854.3, 1794.2, 1766.4, 1764.6, 1834.0, 1826.0, 1853.2, 1848.2, 1919.0, 1801.1, 1797.6, 1779.8, 1777.0, 1785.9, 1794.3, 1806.4, 1801.4, 1825.5, 1748.6, 1752.0, 1777.6, 1744.7, 1701.0, 1718.9, 1722.8, 1700.0, 1723.7, 1709.3, 1649.8, 1642.0, 1693.3, 1693.5, 1671.2, 1614.6, 1621.5, 1633.1, 1647.6, 1656.5, 1635.9, 1576.9, 1562.4, 1545.4, 1537.2, 1539.8, 1493.3, 1436.0, 1454.4, 1430.0, 1498.2, 1522.4, 1536.9, 1561.7, 1538.4, 1538.5, 1520.4, 1489.7, 1448.5, 1426.5, 1361.0, 1347.5, 1289.6, 1324.2, 1257.8, 1242.4, 1278.5, 1316.2, 1298.6, 1293.3, 1318.75, 1353.3, 1349.6, 1343.5, 1328.9, 1355.1, 1302.7, 1287.7, 1264.2, 1305.1, 1258.3], PAC = [1688.0, 1691.5, 1765.6, 1884.7, 1785.1, 1798.3, 1870.2, 1939.3, 1914.9, 1902.2, 1875.8, 1821.3, 1908.5, 1890.9, 1882.6, 1927.7, 2027.6, 2189.3, 1880.6, 2045.3, 2018.6, 1703.1, 1705.0, 1758.6, 1738.2, 1699.2, 1741.2, 1744.8, 1729.8, 1742.0, 1656.7, 1703.4, 1681.1, 1675.2, 1757.1, 1696.0, 1780.0, 1777.1, 1817.7, 1834.8, 1748.6, 1792.2, 1794.9, 1663.7, 1695.4, 1650.0, 1662.4, 1691.1, 1697.4, 1652.4, 1647.9, 1579.7, 1607.9, 1633.0, 1536.6, 1455.3, 1445.2, 1431.9, 1428.2, 1433.1, 1357.8, 1406.1, 1432.6, 1487.5, 1494.2, 1507.4, 1491.2, 1456.6, 1601.4, 1567.0, 1540.2, 1582.1, 1591.4, 1588.4, 1581.3, 1600.8, 1568.8, 1540.7, 1556.2, 1493.6, 1509.9, 1486.4, 1469.7, 1468.7, 1533.3, 1546.1, 1481.5, 1513.7, 1552.2, 1523.5, 1487.8, 1518.5, 1490.3, 1535.6, 1460.8, 1426.3, 1421.0, 1363.2, 1376.6, 1385.9, 1360.3, 1387.7, 1385.8, 1397.2, 1377.6, 1361.0, 1382.6, 1392.4, 1337.7, 1335.0, 1263.6, 1216.3, 1229.6, 1245.9, 1249.6, 1291.5, 1362.0, 1370.7, 1363.6, 1289.1, 1270.9, 1257.1, 1243.9, 1174.9, 1193.2, 1220.4, 1221.9, 1210.9, 1223.4, 1272.5, 1271.1, 1260.4, 1281.3, 1224.0, 1254.0, 1276.3, 1252.7, 1307.7, 1292.4, 1272.3, 1252.8, 1268.2, 1286.6, 1309.8, 1262.3, 1253.6, 1296.8, 1273.2, 1252.2, 1308.2, 1281.4, 1256.6, 1360.8, 1370.1, 1377.4, 1378.3, 1381.4, 1369.9, 1373.9, 1325.9, 1325.5, 1336.9, 1293.6, 1334.2, 1338.4, 1350.2, 1363.3, 1333.2, 1326.2, 1338.7, 1428.6, 1362.9, 1330.6, 1360.5, 1439.9, 1403.9, 1369.1, 1355.6, 1381.0, 1294.7, 1323.9, 1307.7, 1302.6, 1313.4, 1303.1, 1319.5, 1316.4, 1305.9, 1269.5, 1282.1, 1276.0, 1223.0, 1213.7, 1212.4, 1179.9, 1172.2, 1178.0, 1174.4, 1127.0, 1125.4, 1150.4, 1145.8, 1127.4, 1096.5, 1128.5, 1118.6, 1119.0, 1104.8, 1089.9, 1056.6, 1051.5, 1052.6, 1028.5, 1013.8, 1004.5, 987.7, 968.5, 933.6, 1003.0, 1044.2, 1017.1, 1021.5, 1020.8, 1046.1, 991.5, 1007.6, 973.9, 976.3, 951.9, 918.4, 893.1, 896.4, 860.7, 832.8, 861.5, 879.0, 875.8, 893.6, 966.5, 953.2, 967.0, 951.0, 933.8, 933.4, 911.0, 909.4, 880.6, 897.3, 866.1];

  if (!document.getElementById('pgm3css')) {
    const st = document.createElement('style'); st.id = 'pgm3css';
    st.textContent = `.lab3>h3{display:flex;justify-content:space-between;gap:.5rem;flex-wrap:wrap}
.lab3 .fmtop{border:1px solid var(--rule);border-left:4px solid var(--gold);border-radius:.4rem;background:var(--surface2);padding:.5rem .8rem;margin:.4rem 0 .7rem}
.lab3 .fmtop h4{margin:.1rem 0 .3rem;font-size:.9rem}
.lab3 .fmrow{display:flex;flex-wrap:wrap;gap:.4rem 1.4rem;align-items:flex-start}
.lab3 .fmrow figure{margin:.2rem 0;min-width:0;max-width:100%;overflow-x:auto}
.lab3 .fmrow img{max-width:100%;height:auto;display:block}
.lab3 .fmrow .nm{font-size:.78rem;font-weight:600;margin:0 0 .1rem}
.lab3 .fmrow .say{font-size:.76rem;color:var(--muted);margin:.1rem 0 0;max-width:34rem}
.lab3 svg.ch{width:100%;height:auto;display:block}
.lab3 .tg{display:flex;flex-wrap:wrap;gap:.3rem .9rem;margin:.3rem 0 .5rem;font-size:.86rem}
.lab3 .tg label{display:flex;gap:.3rem;align-items:center;cursor:pointer}
.lab3 .work{font-size:.88rem;background:var(--surface2);border-radius:.4rem;padding:.5rem .75rem;margin:.5rem 0;overflow-x:auto}
.lab3 .work ol{margin:.2rem 0 .2rem 1.1rem;padding:0}
.lab3 .srcs{font-size:.74rem;color:var(--muted);margin:.4rem 0 0}
.lab3 .srcs a{color:inherit}
.lab3 table.t{font-size:.82rem}`;
    document.head.appendChild(st);
  }

  function fmTop(m) {
    if (!m || !m.length) return '';
    return `<div class="fmtop" aria-label="The maths"><h4>The maths this lab uses</h4><div class="fmrow">${m.map(x => `<div>${x.n ? `<p class="nm">${esc(x.n)}</p>` : ''}<figure><img src="${esc(fmS(x.img))}" alt="${esc(x.say || x.n || 'Formula')}" loading="lazy"></figure>${x.say ? `<p class="say">Say it: ${esc(x.say)}</p>` : ''}</div>`).join('')}</div></div>`;
  }
  /* controls: slider (default), num, sel; toggles: chk (checkbox) */
  function build(host, title, ctrls, note, p) {
    const tg = ctrls.filter(c => c.type === 'chk'), cs = ctrls.filter(c => c.type !== 'chk');
    host.innerHTML = `<div class="lab3"><h3><span>${esc(title)}</span><span class="tag ${note && note.ev ? 'ev' : 'il'}">${note && note.ev ? 'From the primer' : 'Illustrative'}</span></h3>${fmTop(p && p.m)}${note && note.d ? `<p class="small muted">${note.d}</p>` : ''}
      <div class="ctrls">${cs.map(c => c.type === 'sel' ? `<div><label>${esc(c.l)}<select data-k="${c.k}">${c.o.map(o => `<option value="${esc(o[0])}" ${o[0] == c.v ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select></label></div>`
      : c.type === 'num' ? `<div><label>${esc(c.l)}<input type="number" data-k="${c.k}" value="${c.v}" min="${c.min != null ? c.min : 0}" step="${c.s || 'any'}"></label></div>`
      : `<div><label>${esc(c.l)}: <output data-o="${c.k}"></output><input type="range" data-k="${c.k}" min="${c.min}" max="${c.max}" step="${c.s}" value="${c.v}"></label></div>`).join('')}</div>
      ${tg.length ? `<div class="tg" role="group" aria-label="Toggles">${tg.map(c => `<label><input type="checkbox" data-k="${c.k}" ${c.v ? 'checked' : ''}> ${esc(c.l)}</label>`).join('')}</div>` : ''}
      <div class="out" data-out></div><div data-chart></div><div data-tbl></div><div class="work" data-work></div><div class="verdict" data-v hidden></div>
      ${p && p.src && p.src.length ? `<p class="srcs">Sources: ${p.src.map(s => `<a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.n)}</a>`).join('; ')}.</p>` : ''}</div>`;
    const box = host.querySelector('.lab3');
    const get = () => { const o = {}; box.querySelectorAll('[data-k]').forEach(i => o[i.dataset.k] = i.type === 'checkbox' ? i.checked : i.tagName === 'SELECT' ? i.value : (isFinite(+i.value) && i.value !== '' ? (i.min !== '' ? Math.max(+i.min, +i.value) : +i.value) : (i.min !== '' ? +i.min : 0))); return o; };
    const fmtO = {}; cs.forEach(c => fmtO[c.k] = c.f || (v => f(v, (String(c.s).split('.')[1] || '').length)));
    return {
      get, on(fn) { const run = () => { const v = get(); box.querySelectorAll('[data-o]').forEach(o => o.textContent = fmtO[o.dataset.o](v[o.dataset.o])); fn(v); }; box.addEventListener('input', run); box.addEventListener('change', run); run(); },
      out(items) { box.querySelector('[data-out]').innerHTML = items.map(i => `<div><b class="${i[2] || ''}">${i[0]}</b><span>${esc(i[1])}</span></div>`).join(''); },
      chart(svg) { box.querySelector('[data-chart]').innerHTML = svg; },
      table(h, rows, cap) { box.querySelector('[data-tbl]').innerHTML = h ? `<div class="tblwrap"><table class="t"><thead><tr>${h.map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${cap ? `<p class="tiny muted">${esc(cap)}</p>` : ''}` : ''; },
      work(lines) { box.querySelector('[data-work]').innerHTML = `<b>The working, line by line</b><ol>${lines.map(l => `<li>${l}</li>`).join('')}</ol>`; },
      verdict(t) { const e = box.querySelector('[data-v]'); e.hidden = !t; e.innerHTML = t || ''; }
    };
  }

  /* ---------------- LAB 1: lease rate, forward, EFP and squeeze ---------------- */
  W.pgl_lease = (h, p) => {
    const u = build(h, 'Platinum lease rate, forward, EFP and squeeze', [
      { k: 's', l: 'London platinum spot, $/oz', type: 'num', v: PT, min: 1 },
      { k: 'r', l: 'Dollar rate (SOFR), % a year', min: 0, max: 10, s: 0.01, v: SOFR },
      { k: 'l', l: 'Platinum lease rate, % a year', min: -1, max: 40, s: 0.05, v: LEASE1M },
      { k: 'd', l: 'Days to delivery', min: 1, max: 365, s: 1, v: 30 },
      { k: 'fq', l: 'Quoted forward to back out a lease rate, $/oz (0 = skip)', type: 'num', v: 0 },
      { k: 'efp', l: 'Quoted EFP (NYMEX minus London), $/oz', min: -80, max: 120, s: 0.5, v: 0 },
      { k: 'k', l: 'Ship, assay and insure a plate to New York, $/oz', min: 0, max: 30, s: 0.5, v: 5 },
      { k: 'n', l: 'NYMEX contracts (50 oz each)', min: 1, max: 500, s: 1, v: 50 },
      { k: 'sq', l: 'Squeeze: show the July 2025 lease spike (above 35%)', type: 'chk', v: true },
      { k: 'tar', l: 'Add a US import-duty risk premium to the EFP', type: 'chk', v: false },
      { k: 'tp', l: 'Probability of a US duty on platinum, %', min: 0, max: 100, s: 1, v: 0 },
      { k: 'th', l: 'Duty rate if imposed, %', min: 0, max: 50, s: 1, v: 10 }],
      { ev: true, d: `Defaults are the primer’s mid-December 2026 readings: platinum ${usd(PT, 2)} (Catalytic Price, 15 Dec), SOFR ${f(SOFR, 2)}% (FRED), one-month London lease above ${f(LEASE1M, 0)}% (Mining Weekly/Bloomberg, 4 Dec; the two-week rate was ${f(LEASE2W, 2)}%, Limpid Markets). The EFP quote, logistics cost and duty settings are illustrative. Money-market convention: simple interest, actual/360.` }, p);
    u.on(v => {
      const S = v.s, r = v.r / 100, l = v.l / 100, t = v.d / 360;
      const F = S * (1 + (r - l) * t), pts = F - S, implied = v.fq > 0 ? r - (v.fq / S - 1) / t : null;
      const carry = S * (r - l) * t, duty = v.tar ? v.tp / 100 * v.th / 100 * S : 0, fair = carry + v.k + duty, edge = v.efp - fair, oz = v.n * 50;
      const lsq = 0.35, Fsq = S * (1 + (r - lsq) * t);
      u.out([[usd(F, 2), 'forward, $/oz'], [usd(pts, 2), 'forward points, F − S'], [pct(r - l), 'forward rate, r − l'], [F < S ? 'Backwardation' : 'Contango', 'curve shape'],
        [implied == null ? '–' : pct(implied), 'lease rate implied by the quoted forward'], [usd(fair, 2), 'fair EFP, $/oz'], [usd(edge, 2), 'quoted EFP minus fair', edge >= 0 ? 'up' : 'down'], [big(edge * oz), `edge on ${f(oz)} oz`, edge >= 0 ? 'up' : 'down']]);
      const c = C(), A = [], B = [], Z = [];
      for (let d = 1; d <= 365; d += 7) { const tt = d / 360; A.push([d, S * (1 + (r - l) * tt)]); B.push([d, S * (1 + (r - lsq) * tt)]); Z.push([d, S * (1 + r * tt)]); }
      const ser = [{ pts: Z, c: c.muted, dash: '5 4', l: 'Lease 0%' }, { pts: A, c: c.navy, l: `Lease ${f(v.l, 2)}%` }];
      if (v.sq) ser.push({ pts: B, c: c.bad, dash: '6 3', l: 'Lease 35% (Jul 2025)' });
      u.chart(plot({ series: ser, legend: true, dots: [[v.d, F, c.gold, 5]], xl: 'Days to delivery', yl: '$/oz', alt: 'Platinum forward curve against days for three lease rates', h: 250 }));
      u.work([`τ = ${f(v.d)} ÷ 360 = ${f(t, 4)} years.`, `F = S × (1 + (r − l) × τ) = ${f(S, 2)} × (1 + (${f(v.r, 2)}% − ${f(v.l, 2)}%) × ${f(t, 4)}) = <b>${usd(F, 2)}</b>.`,
        implied == null ? 'Enter a quoted forward to back out the lease rate: l = r − (F ÷ S − 1) ÷ τ.' : `l = r − (F ÷ S − 1) ÷ τ = ${f(v.r, 2)}% − (${f(v.fq, 2)} ÷ ${f(S, 2)} − 1) ÷ ${f(t, 4)} = <b>${pct(implied)}</b>.`,
        `Fair EFP = S(r − l)τ + logistics${v.tar ? ' + p × duty × S' : ''} = ${usd(carry, 2)} + ${usd(v.k, 2)}${v.tar ? ' + ' + usd(duty, 2) : ''} = <b>${usd(fair, 2)}</b>.`,
        v.sq ? `At a 35% lease the same forward is ${usd(Fsq, 2)}, ${usd(Fsq - S, 2)} from spot: borrowed metal costs far more than borrowed dollars.` : 'Tick the squeeze box to compare with the July 2025 lease spike.']);
      u.verdict(l > r ? `The lease rate is above SOFR, so the forward sits below spot. That is a squeeze signal: metal is scarce in London, so holders lend it dearly. ${edge < 0 ? 'The EFP is below fair, so New York is cheap against London: buy NYMEX, sell London, if you can move metal back.' : ''}` : (edge > 0 ? 'The EFP is above fair: buy London, ship to a NYMEX warehouse and sell futures, if logistics allow it before expiry.' : 'Forward above spot and the EFP near fair: a normal, well-supplied market.'));
    });
  };

  /* ---------------- LAB 2: balance to price with elasticity ---------------- */
  W.pgl_balance = (h, p) => {
    const u = build(h, 'Platinum balance to price: stocks cover and elasticity', [
      { k: 'p0', l: 'Platinum price today, $/oz', type: 'num', v: PT, min: 1 },
      { k: 'stk', l: 'Above-ground stocks at end-2026, koz', type: 'num', v: STK26, min: 1 },
      { k: 'dem', l: '2027 demand, koz', type: 'num', v: DEM27, min: 1 },
      { k: 'def', l: '2027 deficit, koz (positive = shortage)', min: -1500, max: 1500, s: 1, v: DEF27 },
      { k: 'shk', l: 'Extra supply loss (South African outage etc.), koz', min: 0, max: 1000, s: 10, v: 0 },
      { k: 'b', l: 'Elasticity of price to cover, β', min: 0.25, max: 4, s: 0.05, v: 1.5 },
      { k: 'band', l: 'Show β = 1, 1.5 and 2.5 alongside', type: 'chk', v: true }],
      { ev: true, d: `Stocks, demand and the deficit are WPIC’s 2026 and 2027 numbers used in Part M (M2). β = 1.5 is the primer’s working assumption: β cannot be measured precisely, so the lab lets you vary it. The model is a sketch of direction and scale, not a forecast.` }, p);
    u.on(v => {
      const def = v.def + v.shk, c0 = v.stk / (v.dem / 12), s1 = Math.max(1, v.stk - def), c1 = s1 / (v.dem / 12);
      const P = (b, d) => v.p0 * Math.pow(Math.max(1, v.stk - d) / (v.dem / 12) / c0, -b), P1 = P(v.b, def);
      u.out([[f(c0, 2) + ' months', 'cover today'], [f(c1, 2) + ' months', 'cover after the balance'], [usd(P1, 0), 'model price', P1 >= v.p0 ? 'up' : 'down'], [pct(P1 / v.p0 - 1, 1), 'change from today'], [pct(-v.b * (c1 / c0 - 1), 1), 'first-order estimate, −β Δc/c']]);
      const c = C(), mk = b => { const a = []; for (let d = -1500; d <= 1500; d += 25) a.push([d, P(b, d)]); return a; };
      const ser = [{ pts: mk(v.b), c: c.navy, l: `β = ${f(v.b, 2)}` }];
      if (v.band) [[1, c.teal], [2.5, c.bad]].forEach(([b, col]) => ser.push({ pts: mk(b), c: col, dash: '5 4', l: `β = ${f(b, 1)}` }));
      u.chart(plot({ series: ser, legend: true, dots: [[def, P1, c.gold, 5, 'your case']], vlines: [[DEF27, 'WPIC 2027']], xl: 'Deficit, koz (negative = surplus)', yl: '$/oz', alt: 'Model platinum price against the deficit for several elasticities', h: 250, yr: [0, Math.min(P(4, 1500), Math.max(P(v.b, 1500), P(2.5, 1500)) * 1.05)] }));
      u.work([`Cover today c₀ = stocks ÷ (demand ÷ 12) = ${f(v.stk)} ÷ (${f(v.dem)} ÷ 12) = ${f(c0, 2)} months.`,
        `Stocks after the balance = ${f(v.stk)} − ${f(def)} = ${f(s1)} koz, so c₁ = ${f(c1, 2)} months.`,
        `P₁ = P₀ × (c₁ ÷ c₀)^(−β) = ${f(v.p0, 2)} × (${f(c1 / c0, 4)})^(−${f(v.b, 2)}) = <b>${usd(P1, 0)}</b>.`,
        `Logs: ln(P₁ ÷ P₀) = −β ln(c₁ ÷ c₀) = ${f(Math.log(P1 / v.p0), 4)}; for small changes ΔP ÷ P ≈ −β Δc ÷ c.`]);
      u.verdict(c1 < 2 ? 'Cover below two months: the model price climbs fast, and lease rates usually spike before the price does. Watch the London lease rate, not just the balance.' : def < 0 ? 'A surplus rebuilds cover and the model price falls. The size of the fall depends almost entirely on β, which is why desks run several values.' : 'A modest deficit trims cover. The price response depends on β: test it with the toggle before trusting a single number.');
    });
  };

  /* ---------------- LAB 3: Pt/Pd switch trade ---------------- */
  W.pgl_switch = (h, p) => {
    const u = build(h, 'Platinum–palladium switch trade: P&L and hedge ratio', [
      { k: 'dir', l: 'Trade', type: 'sel', v: 'lp', o: [['lp', 'Long platinum, short palladium'], ['sp', 'Short platinum, long palladium']] },
      { k: 'fp', l: 'Platinum futures, $/oz', type: 'num', v: PL_FUT, min: 1 },
      { k: 'fd', l: 'Palladium futures, $/oz', type: 'num', v: PA_FUT, min: 1 },
      { k: 'n', l: 'Platinum contracts (50 oz)', min: 1, max: 200, s: 1, v: 20 },
      { k: 'mode', l: 'Hedge ratio', type: 'sel', v: 'beta', o: [['beta', 'Minimum variance, h = ρ σPt ÷ σPd'], ['usd', 'Dollar neutral, h = 1'], ['lot', 'Lot for lot (one PA per PL)']] },
      { k: 'rho', l: 'Correlation of daily returns, ρ', min: 0, max: 1, s: 0.01, v: CORR },
      { k: 'sp', l: 'Platinum volatility σPt, %', min: 10, max: 90, s: 0.1, v: VOL_PL },
      { k: 'sd', l: 'Palladium volatility σPd, %', min: 10, max: 90, s: 0.1, v: VOL_PA },
      { k: 'mp', l: 'Platinum move to exit, %', min: -40, max: 40, s: 0.5, v: 5 },
      { k: 'md', l: 'Palladium move to exit, %', min: -40, max: 40, s: 0.5, v: 2 },
      { k: 'round', l: 'Round palladium contracts to whole lots', type: 'chk', v: true }],
      { ev: true, d: `Futures are the NYMEX prices in the primer (platinum ${usd(PL_FUT, 2)}, 16 Dec 2026; palladium ${usd(PA_FUT, 2)}, 15 Dec). ρ and the two volatilities are computed in Part K from 2026 daily closes. The trade size and exit moves are illustrative.` }, p);
    u.on(v => {
      const VP = 50 * v.fp, VD = 100 * v.fd, hr = v.mode === 'beta' ? v.rho * v.sp / v.sd : 1;
      let nd = v.mode === 'lot' ? v.n : hr * v.n * VP / VD; if (v.round) nd = Math.max(0, Math.round(nd));
      const sg = v.dir === 'lp' ? 1 : -1, pnl = m => sg * (v.n * VP * m[0] - nd * VD * m[1]);
      const P = pnl([v.mp / 100, v.md / 100]), r0 = v.fp / v.fd, r1 = v.fp * (1 + v.mp / 100) / (v.fd * (1 + v.md / 100));
      const sP = v.sp / 100, sD = v.sd / 100, a = v.n * VP, b = nd * VD;
      const vol = Math.sqrt(a * a * sP * sP + b * b * sD * sD - 2 * v.rho * a * b * sP * sD), volU = a * sP;
      u.out([[f(nd, v.round ? 0 : 2), 'palladium contracts (100 oz)'], [f(hr, 3), 'hedge ratio h'], [big(P), 'P&L at the exit moves', P >= 0 ? 'up' : 'down'], [f(r0, 3) + ' → ' + f(r1, 3), 'Pt ÷ Pd ratio, entry → exit'], [big(vol), 'one-year P&L volatility, hedged'], [big(volU), 'unhedged platinum leg'], [pct(1 - vol / volU, 0), 'risk removed by the hedge']]);
      const c = C();
      const line = (nn, col, l, dash) => { const pts = []; for (let m = -30; m <= 30; m += 1) pts.push([m, sg * (v.n * VP * m / 100 - nn * VD * (v.rho * m / 100 * v.sd / v.sp)) / 1e6]); return { pts, c: col, l, dash }; };
      u.chart(plot({ series: [line(nd, c.navy, 'Your hedge'), line(v.n * VP / VD, c.teal, 'Dollar neutral', '5 4'), line(0, c.bad, 'Unhedged', '3 3')], legend: true, xl: 'Platinum move, % (palladium moves by its expected share, ρ σPd ÷ σPt)', yl: 'P&L, $m', alt: 'Switch-trade P&L against the platinum move', h: 250, yf: x => f(x, 1) }));
      u.work([`Contract values: PL 50 × ${f(v.fp, 2)} = ${usd(VP)}; PA 100 × ${f(v.fd, 2)} = ${usd(VD)}.`,
        v.mode === 'beta' ? `h = ρ σPt ÷ σPd = ${f(v.rho, 2)} × ${f(v.sp, 1)} ÷ ${f(v.sd, 1)} = <b>${f(hr, 3)}</b>.` : v.mode === 'usd' ? 'h = 1: equal dollar value on each leg.' : 'Lot for lot: one PA (100 oz) per PL (50 oz), which is not dollar neutral.',
        `Palladium contracts = h × N × V_PL ÷ V_PA = ${f(hr, 3)} × ${f(v.n)} × ${f(VP)} ÷ ${f(VD)} = ${f(hr * v.n * VP / VD, 2)}${v.round ? ` → ${f(nd)}` : ''}.`,
        `P&L = ${sg > 0 ? '' : '−'}(N_PL × V_PL × ${f(v.mp, 1)}% − N_PA × V_PA × ${f(v.md, 1)}%) = <b>${big(P)}</b>.`,
        `Hedged volatility = √(a²σPt² + b²σPd² − 2ρab σPt σPd) with a = ${big(a)}, b = ${big(b)}: ${big(vol)} a year.`]);
      u.verdict(`The trade is a view on the ratio, now ${f(r0, 3)}. ${r1 > r0 === (sg > 0) ? 'At your exit the ratio moved your way.' : 'At your exit the ratio moved against you.'} A minimum-variance hedge leaves the risk that the correlation breaks, as between 2017 and 2021, when palladium’s annual average nearly tripled while platinum’s rose about 15% (USGS; Part M, M5).`);
    });
  };

  /* ---------------- LAB 4: Asian option, Levy vs Monte Carlo, Black-76 Greeks ---------------- */
  W.pgl_asian = (h, p) => {
    const u = build(h, 'Average-price option: Levy against Monte Carlo, with Black-76 Greeks', [
      { k: 'cp', l: 'Option', type: 'sel', v: 'c', o: [['c', 'Call (cap)'], ['p', 'Put (floor)']] },
      { k: 'F', l: 'Forward, $/oz', type: 'num', v: PA_FUT, min: 1 },
      { k: 'K', l: 'Strike, $/oz', type: 'num', v: 1000, min: 1 },
      { k: 's', l: 'Volatility, %', min: 5, max: 120, s: 0.5, v: 40 },
      { k: 'n', l: 'Monthly fixings', min: 1, max: 24, s: 1, v: 12 },
      { k: 'r', l: 'Dollar rate, %', min: 0, max: 10, s: 0.01, v: SOFR },
      { k: 'paths', l: 'Monte Carlo paths', type: 'sel', v: '20000', o: [['2000', '2,000'], ['20000', '20,000'], ['100000', '100,000']] },
      { k: 'seed', l: 'Random seed', min: 1, max: 99, s: 1, v: 7 },
      { k: 'anti', l: 'Antithetic paths (halve the noise)', type: 'chk', v: true },
      { k: 'van', l: 'Compare with a vanilla Black-76 option at the last fixing', type: 'chk', v: true }],
      { ev: true, d: `The default is the Part M example (M7): palladium forward ${usd(PA_FUT, 2)} (NYMEX, 15 Dec 2026), strike $1,000, 40% volatility, twelve monthly fixings over one year, paid at the last fixing. The primer reports Levy $44.75 and a Monte Carlo of $44.89. The curve is flat at the forward, an assumption.` }, p);
    u.on(v => {
      const n = v.n, ts = Array.from({ length: n }, (_, i) => (i + 1) / 12), T = ts[n - 1], r = v.r / 100, s = v.s / 100, Fs = ts.map(() => v.F);
      const L = levy(Fs, ts, v.K, s, T, r, v.cp);
      const N = +v.paths, R = rng(v.seed * 7919), conv = []; let sum = 0, sum2 = 0, cnt = 0;
      const pay = path => { const a = path.reduce((x, y) => x + y, 0) / n; return v.cp === 'c' ? Math.max(a - v.K, 0) : Math.max(v.K - a, 0); };
      const step = Math.max(1, Math.floor(N / 40));
      for (let i = 0; i < (v.anti ? N / 2 : N); i++) {
        const z = ts.map(() => gauss(R)); const run = sg => { let w = 0, tp = 0; return ts.map(t => { w += sg * z[ts.indexOf(t)] * Math.sqrt(t - tp); tp = t; return v.F * Math.exp(s * w - s * s * t / 2); }); };
        let x = pay(run(1)); if (v.anti) x = (x + pay(run(-1))) / 2;
        sum += x; sum2 += x * x; cnt++;
        if (cnt % step === 0) conv.push([cnt * (v.anti ? 2 : 1), Math.exp(-r * T) * sum / cnt]);
      }
      const mc = Math.exp(-r * T) * sum / cnt, se = Math.exp(-r * T) * Math.sqrt(Math.max(0, sum2 / cnt - (sum / cnt) ** 2) / cnt);
      const V = b76(v.F, v.K, s, T, r, v.cp), bump = v.F * 0.01, dA = (levy(Fs.map(x => x + bump), ts, v.K, s, T, r, v.cp).p - levy(Fs.map(x => x - bump), ts, v.K, s, T, r, v.cp).p) / (2 * bump);
      u.out([[usd(L.p, 2), 'Levy price, $/oz'], [usd(mc, 2) + ' ± ' + f(1.96 * se, 2), 'Monte Carlo, 95% band'], [pct(L.sa, 1), 'effective average vol σA'], [f(dA, 3), 'average-price delta (bump)'],
        ...(v.van ? [[usd(V.p, 2), 'vanilla Black-76, $/oz'], [f(V.d, 3), 'vanilla delta'], [f(V.g * 1000, 3), 'vanilla gamma per $1,000'], [usd(V.vega, 2), 'vanilla vega per vol point'], [usd(V.th, 3), 'vanilla theta per day']] : [])]);
      const c = C();
      u.chart(plot({ series: [{ pts: conv, c: c.navy, l: 'Monte Carlo running price' }], hlines: [[L.p, 'Levy ' + usd(L.p, 2), c.gold]].concat(v.van ? [[V.p, 'Vanilla ' + usd(V.p, 2), c.muted]] : []), legend: true, xl: 'Paths simulated', xf: x => f(x / 1000, x < 10000 ? 1 : 0) + 'k', xt: 5, yl: '$/oz', alt: 'Monte Carlo price converging towards the Levy price', h: 240, yf: x => f(x, 1), ys: [L.p, v.van ? V.p : L.p] }));
      u.work([`Fixings at t = 1/12, …, ${f(n)}/12; M₁ = mean of forwards = ${f(L.M1, 2)}.`,
        `M₂ = (1/n²) ΣΣ FᵢFⱼ e^(σ² min(tᵢ, tⱼ)) = ${f(L.M2, 1)}.`,
        `σA² T = ln(M₂ ÷ M₁²) = ${f(Math.log(L.M2 / L.M1 ** 2), 5)}, so σA = ${pct(L.sa, 2)} against σ = ${pct(s, 1)}: averaging cuts the volatility.`,
        `Levy = e^(−rT) × Black-76(M₁, K, σA, T) = <b>${usd(L.p, 2)}</b>; Monte Carlo on ${f(N)} paths = ${usd(mc, 2)} with standard error ${usd(se, 2)}.`,
        v.van ? `Vanilla: d₁ = ${f(V.d1, 4)}, Δ = e^(−rT)N(d₁) = ${f(V.d, 4)}, Γ = e^(−rT)φ(d₁) ÷ (Fσ√T) = ${f(V.g, 6)}, vega = e^(−rT)Fφ(d₁)√T ÷ 100 = ${usd(V.vega, 3)}.` : 'Tick the vanilla box to see the Black-76 Greeks.']);
      u.verdict(Math.abs(mc - L.p) <= 2 * se + 0.05 ? 'Levy sits inside the Monte Carlo band: moment matching is good enough for a quote at these settings. It drifts at very high volatility and long tenors, where a desk checks it against simulation.' : 'Levy is outside the Monte Carlo band at these settings. Raise the path count; if the gap stays, the lognormal match is breaking down at this volatility.');
    });
  };

  /* ---------------- LAB 5: producer prepay or stream, with accounting toggles ---------------- */
  W.pgl_prepay = (h, p) => {
    const u = build(h, 'Producer prepay or stream: cash flows and accounting', [
      { k: 'kind', l: 'Structure', type: 'sel', v: 'prepay', o: [['prepay', 'Prepay repaid in metal (T6)'], ['stream', 'Stream: deposit for a share of output']] },
      { k: 'P', l: 'Advance or deposit, $m', min: 10, max: 500, s: 5, v: 150 },
      { k: 'sp', l: 'Credit spread over SOFR, %', min: 0, max: 15, s: 0.25, v: 5 },
      { k: 'r', l: 'SOFR, %', min: 0, max: 10, s: 0.01, v: SOFR },
      { k: 'N', l: 'Months of delivery', min: 6, max: 120, s: 1, v: 36 },
      { k: 'w', l: 'Share of value repaid in platinum, % (rest palladium)', min: 0, max: 100, s: 5, v: 60 },
      { k: 'cpay', l: 'Stream: ongoing payment, % of spot per ounce', min: 0, max: 50, s: 1, v: 20 },
      { k: 'shock', l: 'Price shock to the whole curve, %', min: -50, max: 50, s: 1, v: 0 },
      { k: 'delay', l: 'Deliveries delayed, months', min: 0, max: 24, s: 1, v: 0 },
      { k: 'acc', l: 'Accounting view', type: 'sel', v: 'ifrs', o: [['ifrs', 'Bank, IFRS 9: one asset at fair value through P&L'], ['gaap', 'Bank, US GAAP: loan at amortised cost plus a bifurcated derivative'], ['prod', 'Producer, IFRS 15: contract liability with a financing component']] },
      { k: 'hedge', l: 'Bank hedges the metal with forward sales', type: 'chk', v: true }],
      { ev: true, d: `The prepay default is trade T6 in the bank book: $150 million, three years, SOFR ${f(SOFR, 2)}% + 5%, 60% of value repaid in platinum along the NYMEX curve (Jan 2027 $${f(F27, 1)}, Jan 2028 $${f(F28, 1)}, Barchart, 11 Dec 2026) and 40% in palladium on a flat curve at ${usd(PA_FUT, 2)} (an assumption). The stream settings and shocks are illustrative.` }, p);
    u.on(v => {
      const N = v.N, ts = Array.from({ length: N }, (_, i) => (i + 1) / 12), curve = t => F27 + (F28 - F27) * (t - 1 / 24), R = (v.r + v.sp) / 100, r = v.r / 100, w = v.w / 100;
      const FP = ts.map(curve), FD = ts.map(() => PA_FUT), D = ts.map(t => Math.exp(-R * t)), P = v.P * 1e6, k = 1 + v.shock / 100, dl = v.delay / 12;
      let qP, qD, flows = [], pvBank, pvShock, irr = null, mtm;
      if (v.kind === 'prepay') {
        qP = P * w / ts.reduce((a, t, i) => a + D[i] * FP[i], 0); qD = P * (1 - w) / ts.reduce((a, t, i) => a + D[i] * FD[i], 0);
        flows = ts.map((t, i) => [t + dl, qP * FP[i] * k + qD * FD[i] * k]);
      } else {
        qP = P * w / ts.reduce((a, t, i) => a + D[i] * FP[i] * (1 - v.cpay / 100), 0); qD = P * (1 - w) / ts.reduce((a, t, i) => a + D[i] * FD[i] * (1 - v.cpay / 100), 0);
        flows = ts.map((t, i) => [t + dl, (qP * FP[i] + qD * FD[i]) * k * (1 - v.cpay / 100)]);
      }
      pvBank = ts.reduce((a, t, i) => a + (v.kind === 'prepay' ? 1 : 1 - v.cpay / 100) * (qP * FP[i] + qD * FD[i]) * Math.exp(-r * t), 0);
      pvShock = flows.reduce((a, x) => a + x[1] * Math.exp(-r * x[0]), 0);
      { let lo = -0.5, hi = 1.5; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2, npv = -P + flows.reduce((a, x) => a + x[1] * Math.exp(-m * x[0]), 0); if (npv > 0) lo = m; else hi = m; } irr = (lo + hi) / 2; }
      const metalMove = pvShock - pvBank, delayCost = flows.reduce((a, x, i) => a + x[1] * (Math.exp(-r * ts[i]) - Math.exp(-r * x[0])), 0);
      const pnlBank = v.acc === 'ifrs' ? (v.hedge ? -delayCost : metalMove) : v.acc === 'gaap' ? (v.hedge ? -delayCost : metalMove) : 0;
      const totP = qP * N, totD = qD * N;
      u.out([[f(qP, 0) + ' oz', 'platinum per month'], [f(qD, 0) + ' oz', 'palladium per month'], [f(totP + totD, 0) + ' oz', 'total ounces'], [big(pvBank - P), 'credit margin: PV at SOFR minus advance', pvBank >= P ? 'up' : 'down'], [pct(irr, 2), 'bank IRR after shock and delay'], [big(metalMove), 'value change from the price shock', metalMove >= 0 ? 'up' : 'down'], [big(pnlBank), v.acc === 'prod' ? 'producer P&L from the price shock' : 'bank P&L reported now', pnlBank >= 0 ? 'up' : 'down']]);
      const acct = {
        ifrs: ['The advance is linked to metal prices, so it fails the solely-payments-of-principal-and-interest test.', 'Measured at fair value through profit or loss: the whole price shock hits P&L at once.', v.hedge ? 'Forward sales of the ounces offset it, so reported P&L is close to flat except for delay and credit.' : 'Unhedged, the price shock goes straight to P&L.'],
        gaap: ['The host is a loan at amortised cost; the metal link is an embedded derivative.', 'ASC 815 requires bifurcation: the derivative is marked to market through earnings, the loan is not.', v.hedge ? 'With forward sales designated or economically matched, the derivative mark is offset.' : 'Unhedged, the derivative mark carries the price shock into earnings.'],
        prod: ['The producer books a contract liability (deferred revenue) of the advance.', 'IFRS 15 adds a significant financing component: interest accretes on the liability.', 'Revenue is recognised as ounces are delivered, at the original value; the price shock does not move the liability, so producer P&L from the shock is nil, but the producer gives up the upside.']
      }[v.acc];
      const c = C(), cum = []; let cc = -P;
      flows.forEach(x => { cc += x[1]; cum.push([x[0] * 12, cc / 1e6]); }); cum.unshift([0, -P / 1e6]);
      u.chart(plot({ series: [{ pts: cum, c: c.navy, l: 'Cumulative cash to the bank' }], legend: true, xl: 'Months', yl: '$m', alt: 'Cumulative cash flow to the bank over the deal', h: 230, yf: x => f(x, 0) }));
      u.table(['Accounting view', 'Treatment'], acct.map((x, i) => [i === 0 ? 'Recognition' : i === 1 ? 'Measurement' : 'Effect of the shock', esc(x)]), 'Summary of the T6 accounting dossier; the full treatment, with capital and funding, is in the bank book.');
      u.work([`Discount rate = SOFR + spread = ${f(v.r, 2)}% + ${f(v.sp, 2)}% = ${f(v.r + v.sp, 2)}%.`,
        v.kind === 'prepay' ? `q_Pt = w × P ÷ Σ Dᵢ F_Pt,i = ${f(w, 2)} × ${big(P)} ÷ Σ… = <b>${f(qP, 0)} oz</b> a month; q_Pd = <b>${f(qD, 0)} oz</b>.` : `Stream ounces are set so the deposit equals the PV of delivered value net of the ${f(v.cpay)}% ongoing payment: ${f(qP, 0)} oz Pt and ${f(qD, 0)} oz Pd a month.`,
        `PV to the bank at SOFR = ${big(pvBank)}; minus the advance gives the credit margin of ${big(pvBank - P)}.`,
        `With a ${f(v.shock)}% shock and a ${f(v.delay)}-month delay the IRR is ${pct(irr, 2)}; the delay alone costs ${big(delayCost)} of time value.`]);
      u.verdict(v.kind === 'prepay' ? 'In a prepay the bank is owed ounces, not dollars. It sells the ounces forward on day one, so its real risks are delivery and credit: a strike or a default, not the price.' : 'A stream pays a deposit for a share of output for years, with an ongoing payment per ounce. The streamer keeps the price exposure, which is why streams trade like equity in the metal.');
    });
  };

  /* ---------------- LAB 6: carmaker hedge and collar payoff ---------------- */
  W.pgl_collar = (h, p) => {
    const u = build(h, 'Carmaker palladium hedge: cap, collar and seagull on the average', [
      { k: 'st', l: 'Structure', type: 'sel', v: 'collar', o: [['none', 'Unhedged'], ['cap', 'Buy a cap only'], ['collar', 'Collar: buy a cap, sell a floor'], ['seagull', 'Seagull: collar plus a sold call above the cap'], ['fwd', 'Forward purchase at the average forward']] },
      { k: 'F', l: 'Palladium forward, $/oz', type: 'num', v: PA_FUT, min: 1 },
      { k: 'kc', l: 'Cap strike, $/oz', type: 'num', v: 1000, min: 1 },
      { k: 'kp', l: 'Floor strike, $/oz', type: 'num', v: 811, min: 1 },
      { k: 'kx', l: 'Seagull: sold call strike, $/oz', type: 'num', v: 1400, min: 1 },
      { k: 's', l: 'Volatility, %', min: 5, max: 100, s: 0.1, v: SIG_Q4_PA },
      { k: 'q', l: 'Ounces a year', type: 'num', v: 200000, min: 1 },
      { k: 'zc', l: 'Solve the floor for zero cost', type: 'chk', v: false },
      { k: 'band', l: 'Show the 2022-style $2,000 average', type: 'chk', v: true }],
      { ev: true, d: `Default is trade T3: a carmaker caps its 2027 palladium cost on 200,000 oz with a $1,000 cap and a floor at $811 (the zero-cost floor rounded up by $10, the bank’s edge), priced as average-price options on twelve monthly fixings, paid about 13 months out. Forward ${usd(PA_FUT, 2)} (NYMEX, 15 Dec 2026); volatility ${f(SIG_Q4_PA, 1)}% is palladium’s realised fourth-quarter 2026 volatility, computed in the primer.` }, p);
    u.on(v => {
      const ts = Array.from({ length: 12 }, (_, i) => (i + 0.5) / 12 + 0.04), Fs = ts.map(() => v.F), s = v.s / 100, tp = 1.08, r = SOFR / 100;
      const Lc = K => levy(Fs, ts, K, s, tp, r, 'c').p, Lp = K => levy(Fs, ts, K, s, tp, r, 'p').p;
      let kp = v.kp; if (v.zc) { let lo = 1, hi = v.F; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (Lp(m) < Lc(v.kc)) lo = m; else hi = m; } kp = (lo + hi) / 2; }
      const cap = Lc(v.kc), flo = Lp(kp), sx = Lc(v.kx);
      const prem = { none: 0, cap, collar: cap - flo, seagull: cap - flo - sx, fwd: 0 }[v.st];
      const pay = a => ({ none: 0, cap: Math.max(a - v.kc, 0), collar: Math.max(a - v.kc, 0) - Math.max(kp - a, 0), seagull: Math.max(a - v.kc, 0) - Math.max(kp - a, 0) - Math.max(a - v.kx, 0), fwd: a - v.F }[v.st]);
      const cost = a => a - pay(a) + prem * Math.exp(r * tp);
      u.out([[usd(cap, 2), 'cap premium, $/oz'], [usd(flo, 2), `floor premium at ${usd(kp, 2)}`], [usd(prem, 2), 'net premium paid, $/oz', prem > 0.005 ? 'down' : 'up'], [big(prem * v.q), 'net premium on the volume'],
        [usd(cost(600), 0), 'cost per oz if Pd averages $600'], [usd(cost(v.F), 0), `cost per oz at ${usd(v.F, 0)}`], [usd(cost(2000), 0), 'cost per oz if Pd averages $2,000']]);
      const c = C(), A = [], B = [];
      for (let a = 300; a <= 2400; a += 25) { A.push([a, cost(a)]); B.push([a, a]); }
      u.chart(plot({ series: [{ pts: B, c: c.muted, dash: '5 4', l: 'Unhedged' }, { pts: A, c: c.navy, l: 'Your structure' }], legend: true, vlines: v.band ? [[2000, '2022-style'], [v.F, 'forward', null, 14]] : [[v.F, 'forward']], xl: 'Palladium 2027 average, $/oz', yl: 'Effective cost, $/oz', alt: 'Effective palladium cost against the average price', h: 250 }));
      u.work([`Each leg is an average-price option priced by Levy: σA from M₂, then Black-76 on M₁ = ${usd(v.F, 2)}.`,
        `Cap at ${usd(v.kc, 0)} = ${usd(cap, 2)}; floor at ${usd(kp, 2)} = ${usd(flo, 2)}${v.st === 'seagull' ? `; sold call at ${usd(v.kx, 0)} = ${usd(sx, 2)}` : ''}.`,
        `Payoff to the carmaker = max(A − K_c, 0) − max(K_p − A, 0)${v.st === 'seagull' ? ' − max(A − K_x, 0)' : ''}.`,
        `Effective cost = A − payoff + premium carried to payment = between ${usd(cost(300), 0)} and ${usd(cost(2400), 0)} over the chart range.`, v.zc ? `Zero-cost floor solved by bisection: <b>${usd(kp, 2)}</b>.` : 'Tick “solve the floor” to find the zero-cost floor.']);
      u.verdict({ none: 'Unhedged, the carmaker’s cost follows the average one for one; in 2022 the palladium average was above $2,000.', cap: 'A cap protects the budget and keeps the downside, at a premium paid today.', collar: 'A collar fixes the cost inside a band. Below the floor the carmaker pays more than the market: that is the price of a zero-cost hedge.', seagull: 'The seagull cuts the premium again but gives back protection above the sold call: in a 2022-style spike the carmaker is exposed again.', fwd: 'A forward fixes the cost at the forward: no premium, no upside or downside.' }[v.st]);
    });
  };

  /* ---------------- LAB 7: rhodium proxy hedge ---------------- */
  W.pgl_rhproxy = (h, p) => {
    const u = build(h, 'Rhodium proxy hedge with palladium beta', [
      { k: 'q', l: 'Rhodium exposure, oz (positive = long)', type: 'num', v: 10000 },
      { k: 'srh', l: 'Rhodium price, $/oz', type: 'num', v: RH, min: 1 },
      { k: 'spd', l: 'Palladium price, $/oz', type: 'num', v: PD, min: 1 },
      { k: 'b', l: 'Beta of rhodium on palladium, β', min: 0, max: 3, s: 0.01, v: RH_B },
      { k: 'rho', l: 'Correlation, ρ', min: 0, max: 1, s: 0.01, v: RH_RHO },
      { k: 'sr', l: 'Rhodium volatility, %', min: 10, max: 150, s: 0.5, v: RH_SIG },
      { k: 'mp', l: 'Palladium move, %', min: -50, max: 50, s: 1, v: -20 },
      { k: 'id', l: 'Rhodium move not explained by palladium, %', min: -60, max: 60, s: 1, v: 0 },
      { k: 'full', l: 'Use the minimum-variance size (otherwise dollar-for-dollar)', type: 'chk', v: true }],
      { ev: true, d: `Defaults from Part M (M5): on USGS annual average prices 2001–2025, rhodium’s yearly change regressed on palladium’s gives β = ${f(RH_B, 2)} and ρ = ${f(RH_RHO, 2)}; rhodium’s volatility of annual-average changes is ${f(RH_SIG, 1)}% against ${f(PD_SIG_A, 1)}% for palladium. Prices: rhodium ${usd(RH, 0)} and palladium ${usd(PD, 2)} (Catalytic Price, 15 Dec 2026). Annual-average statistics understate daily risk; the exposure and moves are illustrative.` }, p);
    u.on(v => {
      const val = v.q * v.srh, hedgeUsd = v.full ? v.b * val : val, npd = -hedgeUsd / v.spd, lots = npd / 100;
      const rRh = v.b * v.mp / 100 + v.id / 100, unh = val * rRh, hed = unh + npd * v.spd * v.mp / 100;
      const he = v.rho * v.rho, sres = v.sr * Math.sqrt(1 - he);
      u.out([[f(npd, 0) + ' oz', 'palladium to trade (negative = sell)'], [f(lots, 1), 'NYMEX PA contracts'], [big(unh), 'unhedged P&L', unh >= 0 ? 'up' : 'down'], [big(hed), 'hedged P&L', hed >= 0 ? 'up' : 'down'], [pct(he, 0), 'hedge effectiveness, ρ²'], [pct(sres / 100, 1), 'residual volatility'], [big(val * sres / 100), 'residual one-year risk, 1σ']]);
      const c = C(), U = [], H = [], H2 = [];
      for (let m = -50; m <= 50; m += 2) { const rr = v.b * m / 100; U.push([m, val * (rr + v.id / 100) / 1e6]); H.push([m, (val * (rr + v.id / 100) + npd * v.spd * m / 100) / 1e6]); H2.push([m, (val * (rr + v.id / 100) - Math.abs(val) * sres / 100 + npd * v.spd * m / 100) / 1e6]); }
      u.chart(plot({ series: [{ pts: U, c: c.bad, dash: '4 3', l: 'Unhedged' }, { pts: H, c: c.navy, l: 'Hedged' }, { pts: H2, c: c.muted, dash: '6 3', l: 'Hedged, −1σ residual' }], legend: true, xl: 'Palladium move, %', yl: 'P&L, $m', alt: 'Rhodium book P&L against the palladium move, hedged and unhedged', h: 250, yf: x => f(x, 1) }));
      u.work([`Rhodium value = ${f(v.q)} × ${usd(v.srh, 0)} = ${big(val)}.`,
        v.full ? `Minimum-variance hedge: sell β × value = ${f(v.b, 2)} × ${big(val)} = ${big(hedgeUsd)} of palladium, ${f(-npd, 0)} oz.` : `Dollar-for-dollar: sell ${big(val)} of palladium, ${f(-npd, 0)} oz.`,
        `β = ρ σRh ÷ σPd, so the implied palladium volatility is ${f(v.rho * v.sr / Math.max(v.b, 1e-6), 1)}%.`,
        `Rhodium move = β × ${f(v.mp)}% + ${f(v.id)}% = ${pct(rRh, 1)}; hedged P&L = ${big(unh)} + ${big(npd * v.spd * v.mp / 100)} = <b>${big(hed)}</b>.`,
        `Hedge effectiveness ρ² = ${pct(he, 0)}; residual volatility σRh √(1 − ρ²) = ${pct(sres / 100, 1)}.`]);
      u.verdict(`Rhodium has no liquid futures, so desks proxy it with palladium. A ρ of ${f(v.rho, 2)} removes only ${pct(he, 0)} of the variance: the rest is rhodium’s own risk, which in 2020 rose 186% on annual averages against 43% for palladium (USGS; Part M, M5). Size the residual, not just the hedge.`);
    });
  };

  /* ---------------- LAB 8: trend and carry QIS backtest on 2026 NYMEX data ---------------- */
  W.pgl_qis = (h, p) => {
    const u = build(h, 'Trend and carry QIS backtest on 2026 NYMEX platinum and palladium', [
      { k: 'm', l: 'Market', type: 'sel', v: 'pl', o: [['pl', 'NYMEX platinum'], ['pa', 'NYMEX palladium'], ['bk', 'Equal-risk basket of both'], ['rt', 'Ratio: long platinum, short palladium']] },
      { k: 'fa', l: 'Fast moving average, days', min: 2, max: 60, s: 1, v: 20 },
      { k: 'sl', l: 'Slow moving average, days', min: 10, max: 150, s: 1, v: 60 },
      { k: 'tgt', l: 'Volatility target, % a year', min: 5, max: 60, s: 1, v: 20 },
      { k: 'lb', l: 'Volatility look-back, days', min: 10, max: 120, s: 1, v: 20 },
      { k: 'cost', l: 'Trading cost, basis points per unit turned over', min: 0, max: 50, s: 0.5, v: 5 },
      { k: 'cy', l: 'Carry: roll yield assumed, % a year (positive = backwardation)', min: -20, max: 20, s: 0.5, v: 0 },
      { k: 'tr', l: 'Trend signal on', type: 'chk', v: true },
      { k: 'ca', l: 'Carry signal on', type: 'chk', v: false },
      { k: 'vt', l: 'Volatility targeting on', type: 'chk', v: false },
      { k: 'lo', l: 'Long only (no shorts)', type: 'chk', v: false },
      { k: 'bh', l: 'Show buy and hold', type: 'chk', v: true }],
      { ev: true, d: `Daily closes of NYMEX front-month platinum and palladium futures, 1 January to 16 December 2026 (Perplexity Finance). With 20/60 averages on platinum and no costs, the primer’s Part K reports about +31% (annualised log return) from March. Continuous front-month closes include roll gaps. The carry roll yield is your input, not a measured series, so carry results are illustrative. Past results on one year of data do not predict future returns.` }, p);
    u.on(v => {
      const n = DATES.length, lr = a => a.map((x, i) => i ? Math.log(x / a[i - 1]) : 0), rp = lr(PLC), ra = lr(PAC);
      const ma = (a, k, i) => { if (i + 1 < k) return null; let s = 0; for (let j = i - k + 1; j <= i; j++) s += a[j]; return s / k; };
      const sd = (a, k, i) => { if (i < k) return null; let m = 0; for (let j = i - k + 1; j <= i; j++) m += a[j]; m /= k; let s = 0; for (let j = i - k + 1; j <= i; j++) s += (a[j] - m) ** 2; return Math.sqrt(s / (k - 1) * 252); };
      const px = v.m === 'pa' ? PAC : v.m === 'rt' ? PLC.map((x, i) => x / PAC[i]) : PLC;
      const ret = i => v.m === 'pl' ? rp[i] : v.m === 'pa' ? ra[i] : v.m === 'rt' ? rp[i] - ra[i] : (() => { const a = 1 / (sd(rp, v.lb, i - 1) || 0.5), b = 1 / (sd(ra, v.lb, i - 1) || 0.5); return (a * rp[i] + b * ra[i]) / (a + b); })();
      const rets = Array.from({ length: n }, (_, i) => i ? ret(i) : 0);
      const start = Math.max(v.sl, v.vt || v.m === 'bk' ? v.lb + 1 : 1); let pos = 0, eq = 0, bh = 0, peak = 0, mdd = 0, trades = 0, wins = 0, days = 0, R = [], E = [[start - 1, 0]], BH = [[start - 1, 0]];
      for (let i = start; i < n; i++) {
        let sig = 0;
        if (v.tr) { const a = ma(px, v.fa, i - 1), b = ma(px, v.sl, i - 1); sig += a == null || b == null ? 0 : (a > b ? 1 : -1); }
        if (v.ca) sig += Math.sign(v.cy) || 0;
        sig = v.tr && v.ca ? sig / 2 : sig; if (v.lo) sig = Math.max(0, sig);
        let lev = 1; if (v.vt) { const s = sd(rets, v.lb, i - 1); lev = s ? Math.min(3, v.tgt / 100 / s) : 1; }
        const np = sig * lev, tc = Math.abs(np - pos) * v.cost / 1e4; if (Math.sign(np) !== Math.sign(pos) && np !== 0) trades++;
        const carry = v.ca ? sig * v.cy / 100 / 252 : 0, d = np * rets[i] + carry - tc; pos = np;
        eq += d; bh += rets[i]; R.push(d); if (d > 0) wins++; if (np !== 0) days++;
        peak = Math.max(peak, eq); mdd = Math.min(mdd, eq - peak); E.push([i, eq * 100]); BH.push([i, bh * 100]);
      }
      const m = R.reduce((a, b) => a + b, 0) / (R.length || 1), s = Math.sqrt(R.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, R.length - 1)), ann = m * 252, vol = s * Math.sqrt(252);
      u.out([[pct(ann, 1), 'annualised log return'], [pct(vol, 1), 'annualised volatility'], [f(vol ? ann / vol : 0, 2), 'Sharpe ratio (no risk-free deduction)'], [pct(mdd, 1), 'maximum drawdown (log)', 'down'], [f(trades), 'position changes'], [pct(days ? wins / days : 0, 0), 'winning days when invested'], [pct(bh * 252 / Math.max(1, R.length), 1), 'buy and hold, annualised, same days']]);
      const c = C(), xf = x => { const d = DATES[Math.round(x)]; return d ? d.slice(5, 7) + '/' + d.slice(2, 4) : ''; };
      u.chart(plot({ series: [{ pts: E, c: c.navy, l: 'Strategy' }].concat(v.bh ? [{ pts: BH, c: c.muted, dash: '5 4', l: 'Buy and hold' }] : []), legend: true, xl: `Trading day (${DATES[start]} to ${DATES[n - 1]})`, xf, yl: 'Cumulative log return, %', alt: 'Cumulative return of the QIS rule against buy and hold', h: 250, yf: x => f(x, 0) }));
      u.work([`Daily log returns rₜ = ln(Pₜ ÷ Pₜ₋₁) on ${f(n)} closes; the test starts on day ${f(start)} once the ${f(v.sl)}-day average${v.vt || v.m === 'bk' ? ` and the ${f(v.lb)}-day volatility window are` : ' is'} full.`,
        v.tr ? `Trend signal sₜ = sign(MA${f(v.fa)} − MA${f(v.sl)}) using closes up to the day before, so there is no look-ahead.` : 'Trend signal off.',
        v.ca ? `Carry signal = sign(roll yield) = ${v.cy > 0 ? '+1' : v.cy < 0 ? '−1' : '0'}; carry accrues at ${f(v.cy, 1)}% a year while positioned.` : 'Carry signal off.',
        v.vt ? `Position wₜ = sₜ × σ* ÷ σ̂ₜ, with σ* = ${f(v.tgt)}% and σ̂ from ${f(v.lb)} days, capped at 3×.` : 'No volatility targeting: one unit of risk when the signal is on.',
        `Strategy return = wₜ₋₁ rₜ − cost × |Δw|; Sharpe = mean ÷ s.d. × √252 = ${f(vol ? ann / vol : 0, 2)}.`]);
      u.verdict(ann > 0 && ann > bh * 252 / Math.max(1, R.length) ? 'The rule beat buy and hold over this window. One year with a large regime change (platinum fell from above $2,100 in January) flatters trend; test other windows and costs before trusting it.' : 'The rule lagged buy and hold here. Trend rules lose in ranges and win in long moves; check the look-back and costs rather than fitting them to one year.');
    });
  };
})();
