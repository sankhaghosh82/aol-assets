(function(){
const R=window.RD, $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const C=Object.fromEntries(R.countries.map(c=>[c.cc,c]));
const banks=R.lib.filter(x=>x.type=='bank'), REGS=[...new Set(R.countries.map(c=>c.region))];
const RC={'Americas':'#2f6db3','Europe':'#0f7c78','Asia-Pacific':'#b7791f','Middle East & Africa':'#b4432f'};
const f=(v,d=1)=>v==null||v===''||isNaN(v)?'':(+v).toFixed(d);
const tip=$('#tip');
function showTip(e,h){tip.innerHTML=h;tip.style.display='block';const x=Math.min(e.clientX+14,innerWidth-290);tip.style.left=x+'px';tip.style.top=(e.clientY+14)+'px'}
function hideTip(){tip.style.display='none'}
const isVisual=!!$('#vis');
const readerURL=k=>isVisual?'index.html#read/'+k:'#read/'+k;

/* KPIs */
const kp=$('#kpis');
if(kp){const w=R.lib.reduce((a,x)=>a+x.w,0);
kp.innerHTML=[[R.lib.filter(x=>x.type=='global').length,'global topic chapters'],[R.countries.length,'banking systems'],[banks.length,'bank deep dives'],[(w/1e6).toFixed(2)+'m','words of analysis'],[R.pdfs.length,'PDF volumes']].map(a=>`<div class="kpi"><b>${a[0]}</b><span>${a[1]}</span></div>`).join('')}

/* six dials */
function dials(el){if(!el)return;el.innerHTML='<div class="grid3">'+R.dials.map((d,i)=>`<div class="dial"><div class="h"><span>${i+1}. ${d[0]}</span><span class="note">${d[3]<.34?'supportive':d[3]<.5?'neutral':d[3]<.6?'watch':'stress'}</span></div><div class="g"><i style="left:calc(${d[3]*100}% - 2px)"></i></div><div><b>${d[1]}</b></div><div class="note">${d[2]}</div><div class="note" style="margin-top:4px">${d[4]}</div></div>`).join('')+'</div><p class="note">Gauge position is the author\'s judgement of pressure on bank earnings and valuations: left is supportive, right is stress.</p>'}
dials($('#dials6'));dials($('#vdials'));

/* tabs */
function route(){let h=location.hash.slice(1)||( isVisual?'scatter':'start');let [t,k]=h.split('/');
 if(!$('#'+t)){t=isVisual?'scatter':'start'}
 $$('main>section').forEach(s=>s.classList.toggle('hide',s.id!==t));
 $$('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));
 if(t==='read')openDoc(k||'g_00_making_sense_of_fluidity');
 window.scrollTo(0,0)}
$$('#tabs button').forEach(b=>b.onclick=()=>{location.hash=b.dataset.t});
addEventListener('hashchange',route);

/* library */
const lib=$('#libl');
function buildLib(q=''){if(!lib)return;q=q.toLowerCase();const m=x=>!q||(x.t+' '+(x.cc?C[x.cc].name:'')+' '+(x.id||'')).toLowerCase().includes(q);
 let h='<h4>Global topics</h4>'+R.lib.filter(x=>x.type=='global'&&m(x)).map(x=>`<a href="#read/${x.k}" data-k="${x.k}">${x.t.replace(/^Chapter\s*/,'')}</a>`).join('');
 for(const r of REGS){const cs=R.countries.filter(c=>c.region===r);const rows=cs.map(c=>{const cx=R.lib.find(x=>x.k==='c_'+c.cc);const bs=banks.filter(b=>b.cc===c.cc&&m(b));const show=m(cx)||bs.length;if(!show)return '';
  return `<details ${q?'open':''}><summary>${c.name}</summary><a href="#read/c_${c.cc}" data-k="c_${c.cc}"><b>Country chapter</b></a>${bs.map(b=>`<a href="#read/${b.k}" data-k="${b.k}">· ${b.t}</a>`).join('')}</details>`}).join('');
  if(rows)h+=`<h4>${r}</h4>`+rows}
 lib.innerHTML=h;markLib()}
function markLib(){const k=(location.hash.split('/')[1]||'');$$('#libl a').forEach(a=>a.classList.toggle('on',a.dataset.k===k))}
if($('#libq'))$('#libq').oninput=e=>buildLib(e.target.value);
buildLib();
const cache={};
async function openDoc(k){const doc=$('#doc');markLib();const x=R.lib.find(y=>y.k===k);if(!x){doc.innerHTML='<p>Not found.</p>';return}
 doc.innerHTML='<p class="note">Loading…</p>';
 try{const h=cache[k]||(cache[k]=await (await fetch('ch/'+k+'.html')).text());
 let pre='';
 if(x.type==='bank'){const m=x.m,c=C[x.cc];pre=`<p><span class="pill">${c.name}</span><span class="pill">${c.region}</span> <a href="#read/c_${x.cc}">Open the ${c.name} country chapter</a></p><div class="kpis">${[['RoE %',m.roe_pct],['CET1 %',m.cet1_pct],['NIM %',m.nim_pct,2],['Cost/income %',m.cost_income_pct],['P/TBV',m.ptbv,2],['P/E',m.pe],['LDR %',m.ldr_pct],['LCR %',m.lcr_pct,0]].filter(a=>a[1]!=null).map(a=>`<div class="kpi"><b>${f(a[1],a[2]??1)}</b><span>${a[0]}</span></div>`).join('')}</div>`}
 if(x.type==='country'){const bs=banks.filter(b=>b.cc===x.cc);pre=`<p><span class="pill">${C[x.cc].region}</span> Bank deep dives: ${bs.map(b=>`<a href="#read/${b.k}">${b.t}</a>`).join(' · ')}</p>`}
 doc.innerHTML=pre+h;
 const hs=[...doc.querySelectorAll('h2')];hs.forEach((e,i)=>e.id='s'+i);
 const toc=document.createElement('div');toc.className='toc';toc.innerHTML=hs.map((e,i)=>`<a href="javascript:void 0" data-s="s${i}">${e.textContent}</a>`).join('');
 const h1=doc.querySelector('h1');(h1?h1:doc.firstChild).after(toc);
 toc.onclick=e=>{const s=e.target.dataset.s;if(s)document.getElementById(s).scrollIntoView({behavior:'smooth'})};
 }catch(e){doc.innerHTML='<p>Could not load this chapter. Check your connection and reload.</p>'}}

/* screen */
const COLS=[['t','Bank',0],['cc','Country',0],['total_assets_usd_bn','Assets $bn',0],['roe_pct','RoE %',1],['ptbv','P/TBV',2],['pe','P/E',1],['dy','Div yld %',1],['cet1_pct','CET1 %',1],['nim_pct','NIM %',2],['nii_growth_pct','NII yoy %',1],['cost_income_pct','C/I %',1],['ldr_pct','LDR %',0],['lcr_pct','LCR %',0],['npl_pct','NPL %',2],['cost_of_risk_bp','CoR bp',0]];
let sk='total_assets_usd_bn',sd=-1;
function val(b,k){return k==='t'?b.t:k==='cc'?C[b.cc].name:b.m[k]}
function screen(){const t=$('#stab');if(!t)return;const q=($('#sq').value||'').toLowerCase(),rg=$('#sreg').value;
 let rows=banks.filter(b=>(!q||(b.t+' '+C[b.cc].name).toLowerCase().includes(q))&&(!rg||C[b.cc].region===rg));
 rows.sort((a,b)=>{let x=val(a,sk),y=val(b,sk);if(x==null)return 1;if(y==null)return -1;return (x>y?1:x<y?-1:0)*sd});
 $('#scount').textContent=rows.length+' banks';
 t.innerHTML='<thead><tr>'+COLS.map(c=>`<th class="${c[2]||c[0]==='total_assets_usd_bn'?'n':''}" data-k="${c[0]}">${c[1]}${sk===c[0]?(sd>0?' ▲':' ▼'):''}</th>`).join('')+'</tr></thead><tbody>'+rows.map(b=>'<tr>'+COLS.map(c=>c[0]==='t'?`<td><a href="#read/${b.k}">${b.t}</a></td>`:c[0]==='cc'?`<td>${C[b.cc].name}</td>`:`<td class="n">${f(b.m[c[0]],c[2])}</td>`).join('')+'</tr>').join('')+'</tbody>';
 t.querySelectorAll('th').forEach(th=>th.onclick=()=>{const k=th.dataset.k;sd=sk===k?-sd:(k==='t'||k==='cc'?1:-1);sk=k;screen()})}
if($('#sreg')){$('#sreg').innerHTML+=REGS.map(r=>`<option>${r}</option>`).join('');$('#sq').oninput=screen;$('#sreg').onchange=screen;screen()}

/* country table */
const CC=[['name','System',0],['region','Region',0],['nb','Banks',0],['policy','Policy %',2],['y10','10y %',2],['cpi','CPI %',1],['gdp','GDP yoy %',1],['unemp','Unemp %',1],['roe','RoE %',1],['ptbv','P/TBV',2],['coe','Implied CoE %',1],['pe','P/E',1],['dy','Div yld %',1],['cet1','CET1 %',1],['nim','NIM %',2],['ci','C/I %',1],['ldr','LDR %',0],['npl','NPL %',2]];
let ck='ptbv',cd=-1;
function ctab(){const t=$('#ctab');if(!t)return;const rows=[...R.countries].sort((a,b)=>{let x=a[ck],y=b[ck];if(x==null)return 1;if(y==null)return -1;return (x>y?1:x<y?-1:0)*cd});
 t.innerHTML='<thead><tr>'+CC.map(c=>`<th class="${c[2]||c[0]==='nb'?'n':''}" data-k="${c[0]}">${c[1]}${ck===c[0]?(cd>0?' ▲':' ▼'):''}</th>`).join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+CC.map(c=>c[0]==='name'?`<td><a href="#read/c_${r.cc}">${r.name}</a></td>`:c[0]==='region'?`<td>${r.region}</td>`:`<td class="n">${f(r[c[0]],c[2])}</td>`).join('')+'</tr>').join('')+'</tbody>';
 t.querySelectorAll('th').forEach(th=>th.onclick=()=>{const k=th.dataset.k;cd=ck===k?-cd:-1;ck=k;ctab()})}
ctab();

/* downloads */
if($('#pdfs')){$('#pdfs').innerHTML='<table class="t"><tbody>'+R.pdfs.map(p=>`<tr><td><b>${p[0]}</b><div class="note">${p[2]}</div></td><td><a class="btn" href="pdf/${p[1]}" target="_blank" rel="noopener">Open PDF</a></td></tr>`).join('')+'</tbody></table>';
 $('#decks').innerHTML=R.decks.map(d=>`<p><b>${d[0]}</b> <a class="btn" href="pdf/${d[1]}" target="_blank" rel="noopener">Open deck (PDF)</a> <a class="btn" href="pdf/${d[2]}">Download PowerPoint</a></p>`).join('')}

/* ---------- visual ---------- */
const NS='http://www.w3.org/2000/svg';
function el(t,a,p){const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p&&p.appendChild(e);return e}
function scatter(){const box=$('#sc');if(!box)return;const xk=$('#sx').value,yk=$('#sy').value,rg=$('#sr').value;
 const pts=banks.filter(b=>b.m[xk]!=null&&b.m[yk]!=null&&(!rg||C[b.cc].region===rg)&&b.m[xk]<60&&b.m[yk]<8);
 box.innerHTML='';const W=box.clientWidth||800,H=440,m={l:52,r:16,t:14,b:44};
 const s=el('svg',{viewBox:`0 0 ${W} ${H}`,width:'100%',height:H},box);
 const xs=pts.map(p=>p.m[xk]),ys=pts.map(p=>p.m[yk]);
 const x0=Math.min(0,...xs),x1=Math.max(...xs)*1.05,y0=0,y1=Math.max(...ys)*1.08;
 const X=v=>m.l+(v-x0)/(x1-x0)*(W-m.l-m.r),Y=v=>H-m.b-(v-y0)/(y1-y0)*(H-m.t-m.b);
 for(let i=0;i<=5;i++){const v=y0+(y1-y0)*i/5;el('line',{x1:m.l,x2:W-m.r,y1:Y(v),y2:Y(v),stroke:'currentColor','stroke-opacity':.12},s);el('text',{x:m.l-6,y:Y(v)+4,'text-anchor':'end','font-size':11},s).textContent=v.toFixed(1);
  const u=x0+(x1-x0)*i/5;el('text',{x:X(u),y:H-m.b+16,'text-anchor':'middle','font-size':11},s).textContent=u.toFixed(0)}
 el('text',{x:(W+m.l)/2,y:H-8,'text-anchor':'middle','font-size':12,'font-weight':600},s).textContent=$('#sx').selectedOptions[0].text;
 const yl=el('text',{x:14,y:H/2,'text-anchor':'middle','font-size':12,'font-weight':600,transform:`rotate(-90 14 ${H/2})`},s);yl.textContent=$('#sy').selectedOptions[0].text;
 // regression
 const n=pts.length,mx=xs.reduce((a,b)=>a+b,0)/n,my=ys.reduce((a,b)=>a+b,0)/n;let sxy=0,sxx=0,syy=0;pts.forEach(p=>{sxy+=(p.m[xk]-mx)*(p.m[yk]-my);sxx+=(p.m[xk]-mx)**2;syy+=(p.m[yk]-my)**2});
 const b1=sxy/sxx,b0=my-b1*mx,r2=sxy*sxy/(sxx*syy);
 el('line',{x1:X(x0),y1:Y(b0+b1*x0),x2:X(x1),y2:Y(b0+b1*x1),stroke:'currentColor','stroke-dasharray':'5 4','stroke-opacity':.5},s);
 $('#sreg2').innerHTML=`Fitted line across ${n} banks: ${$('#sy').selectedOptions[0].text} ≈ ${b0.toFixed(2)} + ${b1.toFixed(3)} × ${$('#sx').selectedOptions[0].text}; R² = ${r2.toFixed(2)}. Banks above the line trade richer than this one variable explains, and banks below trade cheaper. The gap is the market's view of growth, risk, payout and the sovereign.`;
 pts.forEach(p=>{const a=p.m.total_assets_usd_bn||50;const c=el('circle',{cx:X(p.m[xk]),cy:Y(p.m[yk]),r:Math.max(3.5,Math.min(14,Math.sqrt(a)/4)),fill:RC[C[p.cc].region],'fill-opacity':.7,stroke:'#fff','stroke-width':.8,class:'dot'},s);
  const res=p.m[yk]-(b0+b1*p.m[xk]);
  c.onmousemove=e=>showTip(e,`<b>${p.t}</b> (${C[p.cc].name})<br>${$('#sx').selectedOptions[0].text}: ${f(p.m[xk],2)}<br>${$('#sy').selectedOptions[0].text}: ${f(p.m[yk],2)}<br>Gap to line: ${res>0?'+':''}${res.toFixed(2)}<br>Click to open the deep dive`);c.onmouseleave=hideTip;c.onclick=()=>location.href=readerURL(p.k)});
 $('#sleg').innerHTML=REGS.map(r=>`<span class="pill" style="background:${RC[r]};color:#fff">${r}</span>`).join('')+' <span class="note">Bubble size reflects total assets.</span>'}
if($('#sc')){['#sx','#sy','#sr'].forEach(i=>$(i).onchange=scatter);$('#sr').innerHTML+=REGS.map(r=>`<option>${r}</option>`).join('');addEventListener('resize',scatter)}

/* heatmap */
function heat(){const t=$('#heat');if(!t)return;const K=[['roe','RoE %',1,1],['ptbv','P/TBV',2,1],['coe','Implied CoE %',1,-1],['cet1','CET1 %',1,1],['nim','NIM %',2,1],['ci','C/I %',1,-1],['ldr','LDR %',0,-1],['npl','NPL %',2,-1],['policy','Policy %',2,0],['y10','10y %',2,0],['cpi','CPI %',1,-1]];
 const rk={};K.forEach(k=>{const v=R.countries.map(c=>c[k[0]]).filter(v=>v!=null).sort((a,b)=>a-b);rk[k[0]]=v});
 const col=(k,v)=>{if(v==null||k[3]===0)return 'transparent';const a=rk[k[0]],p=a.indexOf(v)/(a.length-1);const q=k[3]>0?p:1-p;const h=q*120;return `hsl(${h},55%,${78}%)`};
 t.innerHTML='<thead><tr><th>System</th>'+K.map(k=>`<th class="n">${k[1]}</th>`).join('')+'</tr></thead><tbody>'+REGS.map(r=>`<tr><td colspan="${K.length+1}" style="font-weight:600;background:var(--chip)">${r}</td></tr>`+R.countries.filter(c=>c.region===r).map(c=>`<tr><td><a href="${readerURL('c_'+c.cc)}">${c.name}</a></td>`+K.map(k=>`<td class="n" style="background:${col(k,c[k[0]])};${k[3]!==0&&c[k[0]]!=null?'color:#111':''}">${f(c[k[0]],k[2])}</td>`).join('')+'</tr>').join('')).join('')+'</tbody>'}
heat();

/* scenario lab */
const SL=[['nim','Net interest margin (% of assets)',0.5,9,0.05,2.2],['fee','Fees and other income (% of assets)',0,3,0.05,0.9],['ci','Cost/income ratio (%)',25,80,1,55],['cor','Cost of risk (% of loans)',0,3,0.05,0.35],['la','Loans / assets (%)',30,95,1,60],['lev','Assets / tangible equity (x)',6,25,0.5,14],['tax','Tax rate (%)',0,40,1,25],['coe','Cost of equity (%)',6,18,0.1,10],['g','Long-run growth (%)',0,6,0.1,2]];
let st={};SL.forEach(s=>st[s[0]]=s[5]);let scn=-1;
function calc(o){const rev=o.nim+o.fee,ppop=rev*(1-o.ci/100),ll=o.cor*o.la/100,pbt=ppop-ll,roa=pbt*(1-o.tax/100),rote=roa*o.lev,ptbv=(rote-o.g)/(o.coe-o.g);return{rev,ppop,ll,pbt,roa,rote,ptbv}}
function lab(){const box=$('#lab');if(!box)return;
 const o={...st};if(scn>=0){const s=R.scen[scn];o.nim+=s.dnim;o.cor+=s.dcor;o.fee+=s.dfee;o.coe+=s.dcoe}
 const r=calc(o);
 $('#labsteps').textContent=`Step 1  Revenue/assets  = NIM ${o.nim.toFixed(2)} + fees ${o.fee.toFixed(2)} = ${r.rev.toFixed(2)}%
Step 2  Pre-provision   = ${r.rev.toFixed(2)} × (1 − ${o.ci}/100) = ${r.ppop.toFixed(2)}%
Step 3  Loan losses     = CoR ${o.cor.toFixed(2)} × loans/assets ${o.la}% = ${r.ll.toFixed(2)}% of assets
Step 4  RoA after tax   = (${r.ppop.toFixed(2)} − ${r.ll.toFixed(2)}) × (1 − ${o.tax}%) = ${r.roa.toFixed(2)}%
Step 5  RoTE            = RoA ${r.roa.toFixed(2)} × leverage ${o.lev}x = ${r.rote.toFixed(1)}%
Step 6  Fair P/TBV      = (RoTE − g)/(CoE − g) = (${r.rote.toFixed(1)} − ${o.g})/(${o.coe.toFixed(1)} − ${o.g}) = ${r.ptbv.toFixed(2)}x`;
 $('#labout').innerHTML=`<div class="kpis"><div class="kpi"><b>${r.rote.toFixed(1)}%</b><span>RoTE${scn>=0?' in '+R.scen[scn].n:''}</span></div><div class="kpi"><b>${r.ptbv.toFixed(2)}x</b><span>justified P/TBV</span></div><div class="kpi"><b>${r.roa.toFixed(2)}%</b><span>RoA</span></div></div>`;
 // weighted
 let wr=0,wp=0,rows='';R.scen.forEach((s,i)=>{const q={...st,nim:st.nim+s.dnim,cor:st.cor+s.dcor,fee:st.fee+s.dfee,coe:st.coe+s.dcoe};const z=calc(q);wr+=z.rote*s.p/100;wp+=z.ptbv*s.p/100;rows+=`<tr><td>${s.n}</td><td class="n">${s.p}%</td><td class="n">${z.rote.toFixed(1)}%</td><td class="n">${z.ptbv.toFixed(2)}x</td></tr>`});
 $('#labw').innerHTML=`<table class="t"><thead><tr><th>Scenario</th><th class="n">Probability</th><th class="n">RoTE</th><th class="n">P/TBV</th></tr></thead><tbody>${rows}<tr><td><b>Probability-weighted</b></td><td class="n">100%</td><td class="n"><b>${wr.toFixed(1)}%</b></td><td class="n"><b>${wp.toFixed(2)}x</b></td></tr></tbody></table>`;
 $('#labtxt').textContent=scn>=0?R.scen[scn].txt:'Base case: the sliders as set. Choose a scenario to apply its shocks to NIM, fees, cost of risk and cost of equity.';
 $$('#scnb button').forEach((b,i)=>b.classList.toggle('on',i-1===scn))}
if($('#lab')){$('#sliders').innerHTML=SL.map(s=>`<label class="slider"><span>${s[1]}</span><input type="range" min="${s[2]}" max="${s[3]}" step="${s[4]}" value="${s[5]}" data-k="${s[0]}"><output id="o_${s[0]}">${s[5]}</output></label>`).join('');
 $$('#sliders input').forEach(i=>i.oninput=()=>{st[i.dataset.k]=+i.value;$('#o_'+i.dataset.k).textContent=i.value;lab()});
 $('#scnb').innerHTML='<button class="btn on">Base</button>'+R.scen.map(s=>`<button class="btn">${s.n} (${s.p}%)</button>`).join('');
 $$('#scnb button').forEach((b,i)=>b.onclick=()=>{scn=i-1;lab()});
 const pre=$('#labpre');pre.innerHTML='<option value="">Load a country model bank…</option>'+R.countries.filter(c=>c.nim&&c.ci).map(c=>`<option value="${c.cc}">${c.name}</option>`).join('');
 pre.onchange=()=>{const c=C[pre.value];if(!c)return;const set={nim:Math.min(9,c.nim),ci:Math.round(c.ci),coe:c.coe||10};for(const k in set){st[k]=set[k];const i=$(`#sliders input[data-k=${k}]`);i.value=set[k];$('#o_'+k).textContent=set[k]}lab()};
 lab()}

/* signposts */
if($('#signs'))$('#signs').innerHTML='<table class="t"><thead><tr><th>Signpost</th><th>Where to find it</th><th>If it rises</th><th>If it falls</th></tr></thead><tbody>'+R.sign.map(s=>`<tr><td><b>${s[0]}</b></td><td>${s[1]}</td><td style="white-space:normal">${s[2]}</td><td style="white-space:normal">${s[3]}</td></tr>`).join('')+'</tbody></table>';

/* country explorer bars */
function bars(){const box=$('#bars');if(!box)return;const cc=$('#bc').value,k=$('#bk').value,lbl=$('#bk').selectedOptions[0].text;
 const bs=banks.filter(b=>b.cc===cc&&b.m[k]!=null).sort((a,b)=>b.m[k]-a.m[k]);box.innerHTML='';
 const W=box.clientWidth||700,rh=26,H=bs.length*rh+20,L=Math.min(220,W*.38);const s=el('svg',{viewBox:`0 0 ${W} ${H}`,width:'100%',height:H},box);
 const mx=Math.max(...bs.map(b=>b.m[k]),0.01);const med=C[cc][{roe_pct:'roe',cet1_pct:'cet1',nim_pct:'nim',cost_income_pct:'ci',ptbv:'ptbv',ldr_pct:'ldr'}[k]];
 bs.forEach((b,i)=>{const y=10+i*rh;el('text',{x:L-8,y:y+15,'text-anchor':'end','font-size':12.5},s).textContent=(()=>{const n=Math.floor((L-12)/7);return b.t.length>n?b.t.slice(0,n-1)+'…':b.t})();
  const r=el('rect',{x:L,y:y+3,width:Math.max(2,(b.m[k]/mx)*(W-L-60)),height:rh-8,rx:3,fill:RC[C[cc].region],'fill-opacity':.8,class:'dot'},s);r.onclick=()=>location.href=readerURL(b.k);
  r.onmousemove=e=>showTip(e,`<b>${b.t}</b><br>${lbl}: ${f(b.m[k],2)}<br>Click to open the deep dive`);r.onmouseleave=hideTip;
  el('text',{x:L+Math.max(2,(b.m[k]/mx)*(W-L-60))+6,y:y+15,'font-size':12,'font-family':'IBM Plex Mono'},s).textContent=f(b.m[k],2)});
 $('#bnote').innerHTML=bs.length?`Median for ${C[cc].name}: ${f(med,2)}. <a href="${readerURL('c_'+cc)}">Open the country chapter</a>.`:'No banks in this system disclose this metric on a comparable basis.'}
if($('#bars')){$('#bc').innerHTML=R.countries.map(c=>`<option value="${c.cc}">${c.name}</option>`).join('');$('#bc').onchange=bars;$('#bk').onchange=bars}

/* ALM tab */
function abars(){const box=$('#abars');if(!box)return;const k=$('#ak').value,n=+$('#an').value,lbl=$('#ak').selectedOptions[0].text;
 const bs=banks.filter(b=>b.m[k]!=null).sort((a,b)=>Math.abs(b.m[k])-Math.abs(a.m[k])).slice(0,n);box.innerHTML='';
 const W=box.clientWidth||700,rh=24,H=bs.length*rh+20,L=Math.min(240,W*.4);const s=el('svg',{viewBox:`0 0 ${W} ${H}`,width:'100%',height:H},box);
 const mx=Math.max(...bs.map(b=>Math.abs(b.m[k])),0.01),neg=bs.some(b=>b.m[k]<0),z=neg?L+(W-L-60)/2:L,sc=(neg?(W-L-60)/2:(W-L-60))/mx;
 if(neg)el('line',{x1:z,x2:z,y1:4,y2:H-6,stroke:'currentColor','stroke-opacity':.3},s);
 bs.forEach((b,i)=>{const y=10+i*rh,v=b.m[k],w=Math.max(2,Math.abs(v)*sc),x=v<0?z-w:z;
  el('text',{x:L-8,y:y+14,'text-anchor':'end','font-size':12},s).textContent=(()=>{const t=b.t+' ('+b.cc.toUpperCase()+')',m=Math.floor((L-12)/6.6);return t.length>m?t.slice(0,m-1)+'…':t})();
  const r=el('rect',{x,y:y+3,width:w,height:rh-8,rx:3,fill:RC[C[b.cc].region],'fill-opacity':.8,class:'dot'},s);r.onclick=()=>location.href=readerURL(b.k);
  r.onmousemove=e=>showTip(e,`<b>${b.t}</b><br>${C[b.cc].name}<br>${lbl}: ${f(v,2)}<br>Click to open the deep dive`);r.onmouseleave=hideTip;
  el('text',{x:v<0?x-6:x+w+6,y:y+14,'text-anchor':v<0?'end':'start','font-size':11.5,'font-family':'IBM Plex Mono'},s).textContent=f(v,2)});
 $('#anote').textContent=`${banks.filter(b=>b.m[k]!=null).length} of ${banks.length} banks disclose this on a comparable basis (company Q3 2026 disclosures). Ranked by absolute size.`}
function aoci22(){const box=$('#aoci22');if(!box||box.dataset.done)return;box.dataset.done=1;
 const D=[["ZION", -24.0, 1.28, 0.97, 16.0], ["RF", -22.9, 1.91, 1.47, 21.3], ["KEY", -22.8, 1.45, 1.12, 15.1], ["ALLY", -20.9, 0.85, 0.68, 12.5], ["C", -19.8, 1.09, 0.87, 11.5], ["FITB", -19.8, 2.11, 1.7, 15.8], ["CFG", -19.6, 1.53, 1.23, 15.1], ["TFC", -17.8, 1.32, 1.08, 6.6], ["USB", -17.1, 1.79, 1.48, 17.8], ["BNY", -16.9, 4.36, 3.63, 28.9], ["HBAN", -13.5, 1.4, 1.21, 14.4], ["PNC", -13.1, 1.85, 1.61, 18.5], ["WFC", -11.0, 1.76, 1.57, 16.3], ["STT", -9.1, 2.59, 2.36, 25.9], ["MS", -8.2, 3.12, 2.86, 22.4], ["BAC", -7.0, 1.6, 1.49, 9.4], ["JPM", -6.2, 2.7, 2.53, 19.8], ["NTRS", -5.8, 2.4, 2.26, 20.9], ["JEF", -4.3, 1.15, 1.1, 12.6], ["FCNCA", -4.1, 1.16, 1.12, 12.0], ["MTB", -3.9, 1.63, 1.57, 17.4], ["GS", -3.2, 2.41, 2.33, 20.3]];const W=box.clientWidth||700,rh=22,H=D.length*rh+34,L=70,R=W-20,mid=L+(R-L)*0.38;const s=el('svg',{viewBox:`0 0 ${W} ${H}`,width:'100%',height:H},box);
 const sa=(mid-L-40)/25,px=v=>mid+40+(v/4.6)*(R-mid-40);
 el('text',{x:mid-sa*12,y:14,'text-anchor':'middle','font-size':11.5},s).textContent='AOCI, % of TBV ex-AOCI';
 el('text',{x:(mid+40+R)/2,y:14,'text-anchor':'middle','font-size':11.5},s).textContent='P/TBV: reported (blue), ex-AOCI (orange)';
 [1,2,3,4].forEach(v=>{el('line',{x1:px(v),x2:px(v),y1:20,y2:H-12,stroke:'currentColor','stroke-opacity':.12},s);el('text',{x:px(v),y:H-1,'text-anchor':'middle','font-size':10},s).textContent=v+'x'});
 D.forEach((x,i)=>{const y=22+i*rh;el('text',{x:L-6,y:y+13,'text-anchor':'end','font-size':12,'font-family':'IBM Plex Mono'},s).textContent=x[0];
  const w=Math.abs(x[1])*sa;el('rect',{x:mid-w,y:y+3,width:w,height:rh-8,rx:3,fill:'#c0703a','fill-opacity':.85},s);
  el('text',{x:mid-w-4,y:y+13,'text-anchor':'end','font-size':11,'font-family':'IBM Plex Mono'},s).textContent=x[1];
  el('line',{x1:px(x[3]),x2:px(x[2]),y1:y+9,y2:y+9,stroke:'currentColor','stroke-opacity':.35},s);
  el('circle',{cx:px(x[2]),cy:y+9,r:5,fill:'#2e6f9e'},s);el('circle',{cx:px(x[3]),cy:y+9,r:5,fill:'#c0703a'},s);
  const t=el('rect',{x:0,y:y,width:W,height:rh,fill:'transparent'},s);t.onmousemove=e=>showTip(e,`<b>${x[0]}</b><br>AOCI: ${x[1]}% of TBV ex-AOCI<br>P/TBV ${x[2]}x reported, ${x[3]}x ex-AOCI<br>RoTCE 3Q26: ${x[4]}%`);t.onmouseleave=hideTip})}
function hcap(){const box=$('#hcap');if(!box||box.dataset.done)return;box.dataset.done=1;
 const P=[['US banks: unrealised securities losses, US$bn',[['Q3 2023 peak',684],['Q3 2026',486],['of which HTM',295.5],['of which AFS',190.5]],'Only AFS losses reach CET1 for the largest banks today; Category III/IV banks phase in AOCI from 2028.'],
 ['Bank of America HTM book, US$bn (Q3 2026)',[['Amortised cost',496.4],['Fair value',392.5],['Unrealised loss',103.9]],'Yield 1.91%; US$374.6bn matures after 10 years, so pull-to-par is slow.'],
 ['Greek banks: DTCs as % of CET1',[['Dec 2025',43.4],['Jun 2026',36.0]],'Legal amortisation runs to 2041; voluntary acceleration targets 2031–33.'],
 ['Italian banks: convertible DTAs as % of CET1',[['2016',23],['2025',6]],'From 2026 new DTAs from Stage 1/2 provisions are not convertible and so are deducted.']];
 box.innerHTML='';P.forEach(p=>{const d=document.createElement('div');d.innerHTML=`<h3 style="margin:6px 0">${p[0]}</h3>`;box.appendChild(d);
  const W=330,rh=30,H=p[1].length*rh+10,L=110,mx=Math.max(...p[1].map(x=>x[1]));const s=el('svg',{viewBox:`0 0 ${W} ${H}`,width:'100%',height:H},d);
  p[1].forEach((x,i)=>{const y=6+i*rh,w=(x[1]/mx)*(W-L-50);el('text',{x:L-6,y:y+17,'text-anchor':'end','font-size':12},s).textContent=x[0];
   el('rect',{x:L,y:y+4,width:w,height:rh-10,rx:3,fill:i==0?'#2e6f9e':'#c0703a','fill-opacity':.85},s);
   el('text',{x:L+w+5,y:y+17,'font-size':11.5,'font-family':'IBM Plex Mono'},s).textContent=x[1]});
  const n=document.createElement('p');n.className='note';n.textContent=p[2];d.appendChild(n)})}
if($('#abars')){$('#ak').onchange=abars;$('#an').onchange=abars}

function visRoute(){const t=$$('main>section').find(s=>!s.classList.contains('hide'));if(!t)return;if(t.id==='scatter')scatter();if(t.id==='explore')bars();if(t.id==='alm'){abars();hcap();aoci22()}}
addEventListener('hashchange',()=>setTimeout(visRoute,0));
route();if(isVisual)setTimeout(visRoute,0);
})();
