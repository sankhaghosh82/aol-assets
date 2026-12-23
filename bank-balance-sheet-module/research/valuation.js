(function(){
const V=window.RDV; if(!V) return;
const $=s=>document.querySelector(s);
const NS='http://www.w3.org/2000/svg';
function el(t,a,p){const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p&&p.appendChild(e);return e}
const f=(v,d=1)=>v==null||isNaN(v)?'–':(+v).toFixed(d);
const fx_=v=>v==null||isNaN(v)?'–':(Math.abs(v)>=1000?Math.round(v).toLocaleString('en-GB'):Math.abs(v)>=10?(+v).toFixed(1):(+v).toFixed(2));
const XL='xl/';
const CN=(window.RD&&window.RD.countries)?Object.fromEntries(window.RD.countries.map(c=>[c.cc,c.name])):{};

/* ---------- engine: mirrors the Python model and the Excel workbook ---------- */
function ri(o){const {rcn,rcz,coe,g,gr1,pers,x,N,hg}=o,dn=o.dn||0,dl=o.dl||0;
 const core=1-x;let tbv=core,pv1=0,pv2=0;const RT=coe+pers*(rcz-coe),path=[];
 for(let t=1;t<=10;t++){let r=t<=N?rcn+(rcz-rcn)*t/N:rcz+(RT-rcz)*(t-N)/(10-N);r+=t<=3?dn:dl;
  const gr=t<=hg?gr1:(hg<10?gr1+(g-gr1)*(t-hg)/(10-hg):gr1);
  const inc=(r-coe)/100*tbv,pv=inc/Math.pow(1+coe/100,t);if(t<=5)pv1+=pv;else pv2+=pv;
  path.push({t,r,gr,tbv,inc,pv});tbv*=1+gr/100}
 const tv=(RT+dl-coe)/100*tbv/((coe-g)/100)/Math.pow(1+coe/100,10);
 return {v:core+pv1+pv2+tv+x,parts:[['Core tangible book',core],['Excess returns, yrs 1–5',pv1],['Excess returns, yrs 6–10',pv2],['Terminal value',tv],['Excess capital at 1.0x',x]],path,RT}}
function setup(b,s){const t=b.tax/100,x=b.x,core=r=>(r-x*b.rf*(1-t))/(1-x);
 return {rcn:core(b.rr),rcz:core(s.rn),coe:s.coe,g:Math.min(s.g,s.coe-2.5),gr1:s.gr1,pers:s.pers,x,N:b.N,hg:b.hg}}
function sens(b,s){const o=setup(b,s),base=ri(o).v,d=b.dR,L=[];
 const R=(n,dr)=>L.push([n,dr,ri({...o,dn:dr,dl:dr}).v]);
 R('NIM +10bp',d.nim10);R('NIM −10bp',-d.nim10);R('Policy rates −100bp (after hedges)',d.rates_down100);R('Cost of risk +50bp',d.cor50);R('Fees −10%',d.fee10);R('Costs +5%',d.cost5);R('Trading income −20%',d.trd20);R('Normalised RoTE +1pp',1);R('Normalised RoTE −1pp',-1);
 const C=(n,dc)=>{const c=o.coe+dc;L.push([n,0,ri({...o,coe:c,g:Math.min(o.g,c-2.5)}).v])};C('Cost of equity +1pp',1);C('Cost of equity −1pp',-1);
 L.push(['Long-run growth +1pp',0,ri({...o,g:Math.min(o.g+1,o.coe-2.5)}).v]);
 const sh=b.sh,dr=(sh.nim/10)*d.nim10+(sh.cor/50)*d.cor50-(sh.fee/10)*d.fee10-(sh.trd/20)*d.trd20;
 const c2=o.coe+sh.coe,st=ri({...o,coe:c2,g:Math.min(o.g,c2-2.5),dn:dr,dl:dr*0.5}).v;
 return {base,L:L.map(z=>[z[0],z[1],z[2],z[2]/base-1]),stress:[dr,st,st/base-1]}}
function grid(b,s){const o=setup(b,s);const rs=[-4,-2,0,2,4],cs=[-1.5,-0.75,0,0.75,1.5];
 return {r:rs.map(d=>o.rcz+d),c:cs.map(d=>o.coe+d),v:rs.map(dr=>cs.map(dc=>{const c=o.coe+dc;return ri({...o,coe:c,g:Math.min(o.g,c-2.5),dn:dr,dl:dr}).v}))}}

/* ---------- UI ---------- */
const keys=Object.keys(V).sort((a,b)=>(CN[V[a].cc]||'').localeCompare(CN[V[b].cc]||'')||V[a].n.localeCompare(V[b].n));
let cur='us_JPM',S=null;
function initPicker(){const p=$('#vpick');if(!p||p.dataset.done)return;p.dataset.done=1;
 let last='',h='';keys.forEach(k=>{const c=CN[V[k].cc]||V[k].cc;if(c!==last){if(last)h+='</optgroup>';h+=`<optgroup label="${c}">`;last=c}h+=`<option value="${k}">${V[k].n}</option>`});p.innerHTML=h+'</optgroup>';
 p.value=cur;p.onchange=()=>{cur=p.value;reset()};$('#vreset').onclick=reset;
 $$('#vsl input').forEach(i=>i.oninput=()=>{S[i.dataset.k]=+i.value;draw()});
 $$('#vccy button').forEach(bt=>bt.onclick=()=>{$$('#vccy button').forEach(z=>z.classList.toggle('on',z===bt));fin()})}
const $$=s=>[...document.querySelectorAll(s)];
const SL=[['rn','Normalised RoTE (%)',-5,45,0.1],['coe','Cost of equity (%)',5,22,0.05],['g','Terminal growth (%)',0,9,0.1],['pers','Persistence of excess returns',0,1,0.05],['gr1','Stage-1 book growth (%)',0,25,0.5]];
function reset(){const b=V[cur];S={rn:b.rn,coe:b.coe,g:b.g,pers:b.pers,gr1:b.gr1};
 $('#vsl').innerHTML=SL.map(z=>`<label class="sl"><span>${z[1]}</span><input type="range" min="${z[2]}" max="${z[3]}" step="${z[4]}" value="${S[z[0]]}" data-k="${z[0]}"><b id="vs_${z[0]}"></b></label>`).join('');
 $$('#vsl input').forEach(i=>i.oninput=()=>{S[i.dataset.k]=+i.value;draw()});
 draw();fin();info()}
function draw(){const b=V[cur];SL.forEach(z=>{const e=$('#vs_'+z[0]);if(e)e.textContent=z[0]=='pers'?f(S[z[0]],2):f(S[z[0]],z[0]=='coe'?2:1)});
 const o=setup(b,S),r=ri(o),sn=sens(b,S),P=b.p;
 const impl=P?o.g+(P-b.x)/(1-b.x)*(o.coe-o.g):null;
 $('#vkpi').innerHTML=[['Model value',f(r.v,2)+'x','price / tangible book'],['Market',P?f(P,2)+'x':'unlisted','price / tangible book'],['Model vs market',P?((r.v/P-1)*100).toFixed(0)+'%':'–','positive = model above price'],['RoTE the price implies',impl!=null?f(impl,1)+'%':'–','vs normalised '+f(S.rn,1)+'%'],['Downturn stress',f(sn.stress[1],2)+'x',(sn.stress[2]*100).toFixed(0)+'% vs model'],['Terminal RoTE',f(r.RT,1)+'%','CoE '+f(o.coe,2)+'%']].map(k=>`<div class="kpi"><div class="note">${k[0]}</div><div class="kv">${k[1]}</div><div class="note">${k[2]}</div></div>`).join('');
 bridge(r);path(r,o);tornado(sn);heat(b);
 $('#vxl').href=XL+cur+'.xlsx';$('#vxl').textContent='Download '+b.n+' valuation model (Excel)';$('#vdoc').href='index.html#read/b_'+cur}
function bridge(r){const box=$('#vbridge');box.innerHTML='';const W=520,H=230,s=el('svg',{viewBox:`0 0 ${W} ${H}`,width:'100%'},box);
 const mx=Math.max(r.v,0.5)*1.1,bw=(W-40)/6,y=v=>H-30-(v/mx)*(H-60);let acc=0;
 r.parts.forEach((p,i)=>{const y0=y(acc),y1=y(acc+p[1]);const top=Math.min(y0,y1),h=Math.abs(y1-y0);el('rect',{x:20+i*bw+6,y:top,width:bw-12,height:Math.max(h,1),fill:p[1]<0?'#b4432f':['#6b7f99','#2f6db3','#0f7c78','#b7791f','#8a6bb3'][i],rx:2},s);
  el('text',{x:20+i*bw+bw/2,y:top-4,'text-anchor':'middle','font-size':11},s).textContent=p[1].toFixed(2);
  const t=el('text',{x:20+i*bw+bw/2,y:H-16,'text-anchor':'middle','font-size':9.5},s);t.textContent=p[0].replace('Excess returns, ','yrs ').replace('Core tangible book','Book').replace('Terminal value','Terminal').replace('Excess capital at 1.0x','Surplus');acc+=p[1]});
 el('rect',{x:20+5*bw+6,y:y(r.v),width:bw-12,height:y(0)-y(r.v),fill:'#1f3864',rx:2},s);
 el('text',{x:20+5*bw+bw/2,y:y(r.v)-4,'text-anchor':'middle','font-size':11,'font-weight':700},s).textContent=r.v.toFixed(2)+'x';
 el('text',{x:20+5*bw+bw/2,y:H-16,'text-anchor':'middle','font-size':9.5},s).textContent='Fair value'}
function path(r,o){const box=$('#vpath');box.innerHTML='';const W=520,H=210,s=el('svg',{viewBox:`0 0 ${W} ${H}`,width:'100%'},box);
 const vals=r.path.map(p=>p.r).concat([o.coe]),mn=Math.min(...vals)-2,mx=Math.max(...vals)+2,X=t=>40+(t-1)*(W-60)/9,Y=v=>H-25-(v-mn)/(mx-mn)*(H-45);
 for(let t=1;t<=10;t++)el('text',{x:X(t),y:H-8,'text-anchor':'middle','font-size':10},s).textContent='Y'+t;
 [mn,(mn+mx)/2,mx].forEach(v=>{el('text',{x:34,y:Y(v)+3,'text-anchor':'end','font-size':10},s).textContent=v.toFixed(0)+'%';el('line',{x1:40,x2:W-20,y1:Y(v),y2:Y(v),stroke:'#ddd'},s)});
 el('polygon',{points:r.path.map(p=>X(p.t)+','+Y(p.r)).join(' ')+' '+X(10)+','+Y(o.coe)+' '+X(1)+','+Y(o.coe),fill:'#2f6db3','fill-opacity':.12},s);
 el('polyline',{points:r.path.map(p=>X(p.t)+','+Y(p.r)).join(' '),fill:'none',stroke:'#2f6db3','stroke-width':2.5},s);
 el('line',{x1:X(1),x2:X(10),y1:Y(o.coe),y2:Y(o.coe),stroke:'#b4432f','stroke-dasharray':'5 4','stroke-width':2},s);
 el('text',{x:X(10),y:Y(o.coe)-6,'text-anchor':'end','font-size':10.5,fill:'#b4432f'},s).textContent='Cost of equity '+o.coe.toFixed(1)+'%';
 el('text',{x:X(1),y:Y(r.path[0].r)-8,'font-size':10.5,fill:'#2f6db3'},s).textContent='Core RoTE path (shaded = excess return)'}
function tornado(sn){const box=$('#vtor');box.innerHTML='';const L=[...sn.L,['Downturn stress (combined)',sn.stress[0],sn.stress[1],sn.stress[2]]].sort((a,b)=>Math.abs(b[3])-Math.abs(a[3]));
 const W=560,rh=22,H=L.length*rh+20,s=el('svg',{viewBox:`0 0 ${W} ${H}`,width:'100%'},box),mid=330,sc=200/Math.max(...L.map(z=>Math.abs(z[3])),0.05);
 el('line',{x1:mid,x2:mid,y1:0,y2:H,stroke:'#888'},s);
 L.forEach((z,i)=>{const y=6+i*rh,w=z[3]*sc*0.55;el('text',{x:4,y:y+14,'font-size':11},s).textContent=z[0];
  el('rect',{x:w<0?mid+w:mid,y:y+3,width:Math.abs(w),height:rh-8,fill:z[0].startsWith('Downturn')?'#7a1f12':z[3]<0?'#b4432f':'#0f7c78',rx:2},s);
  el('text',{x:w<0?mid+w-4:mid+w+4,y:y+14,'font-size':10.5,'text-anchor':w<0?'end':'start'},s).textContent=(z[3]*100).toFixed(0)+'%'})}
function heat(b){const g=grid(b,S),t=$('#vgrid');let h='<tr><th>Core RoTE \\ CoE</th>'+g.c.map(c=>`<th>${c.toFixed(2)}%</th>`).join('')+'</tr>';
 const all=g.v.flat(),mn=Math.min(...all),mx=Math.max(...all);
 g.v.forEach((row,i)=>{h+=`<tr><th>${g.r[i].toFixed(1)}%</th>`+row.map((v,j)=>{const q=(v-mn)/(mx-mn||1),c=`hsl(${10+q*150},55%,${88-q*20}%)`;return `<td style="background:${c};text-align:center;${i==2&&j==2?'font-weight:700;outline:2px solid #1f3864':''}">${v.toFixed(2)}x</td>`}).join('')+'</tr>'});t.innerHTML=h}
const BS=[['total_assets','Total assets'],['loans_net','Loans, net'],['securities','Investment securities'],['trading_derivatives','Trading assets and derivatives'],['deposits','Customer deposits'],['debt_issued','Debt issued'],['total_equity','Total equity'],['tangible_equity','Tangible equity'],['aoci','Accumulated OCI'],['rwa','Risk-weighted assets'],['cet1_pct','CET1 ratio (%)',1],['lcr_pct','LCR (%)',1]];
const IS=[['nii','Net interest income'],['fees','Net fees and commissions'],['trading_other','Trading and other income'],['total_income','Total operating income'],['opex','Operating expenses'],['ppop','Pre-provision profit'],['provisions','Loan-loss provisions'],['net_income','Net income'],['nim_pct','NIM (%)',1],['cost_income_pct','Cost-to-income (%)',1],['cost_of_risk_bp','Cost of risk (bp)',1],['rote_pct','RoTE / RoE (%)',1]];
function fin(){const b=V[cur],usd=$('#vccy button.on')&&$('#vccy button.on').dataset.c==='usd';const P=['FY2023','FY2024','FY2025','Latest'];
 const tb=(d,L)=>{if(!d)return '<p class="note">Not published in comparable form.</p>';const per=P.filter(p=>d[p]&&L.some(z=>d[p][z[0]]!=null));if(!per.length)return '<p class="note">Not published in comparable form.</p>';
  let h=`<table class="t"><tr><th>${usd?'US$':b.ccy} bn</th>${per.map(p=>`<th>${p}</th>`).join('')}</tr>`;
  L.forEach(z=>{const vs=per.map(p=>d[p][z[0]]);if(vs.every(v=>v==null))return;h+=`<tr><td>${z[1]}</td>`+vs.map(v=>`<td style="text-align:right">${v==null?'–':z[2]?f(v,z[0].includes('bp')?0:1):fx_(usd?v/b.fx:v)}</td>`).join('')+'</tr>'});return h+'</table>'};
 $('#vbs').innerHTML=tb(b.bs,BS);$('#vis_').innerHTML=tb(b.is_,IS);
 $('#vfxn').textContent=(b.ccy==='USD'?'Reported in US$.':`Local currency ${b.ccy}; US$ translates every period at ${b.fx.toLocaleString('en-GB')} ${b.ccy} per US$ (December 2026 spot), so trends show local performance.`)+' '+(b.lb||'')}
function info(){const b=V[cur];
 $('#vseg').innerHTML=b.seg.length?'<table class="t"><tr><th>Segment</th><th>Income share %</th><th>Profit share %</th></tr>'+b.seg.map(s=>`<tr><td>${s[0]}</td><td style="text-align:right">${f(s[1])}</td><td style="text-align:right">${f(s[2])}</td></tr>`).join('')+'</table>':'<p class="note">Segment split not disclosed.</p>';
 $('#vhedge').innerHTML=`<p class="note">Hedging model: ${b.hm||'–'}</p>`+(b.hr.length?'<table class="t"><tr><th>Programme</th><th>Notional</th><th>Avg fixed rate</th><th>Tenor (yrs)</th><th>Basis</th></tr>'+b.hr.map(r=>`<tr><td>${r[0]}</td><td style="text-align:right">${r[1]==null?'–':fx_(r[1])+' '+(r[2]||'')}</td><td style="text-align:right">${r[3]==null?'–':f(r[3],2)+'%'}</td><td style="text-align:right">${r[4]==null?'–':f(r[4],1)}</td><td>${r[5]=='est'?'our estimate':'disclosed'}</td></tr>`).join('')+'</table>':'')+
  [['NII impact',b.hn],['AOCI and book value',b.ha],['Liquidity',b.hl],['Capital',b.hk]].filter(z=>z[1]).map(z=>`<p><b>${z[0]}.</b> ${z[1]}</p>`).join('')+(b.hc.length?'<p><b>Key conclusions</b></p><ol>'+b.hc.map(c=>`<li>${c}</li>`).join('')+'</ol>':'');
 $('#vwhy').innerHTML=`<p><b>Template:</b> ${b.an}. <b>Key value driver:</b> ${b.kd||'–'}.</p><p><b>Why this normalised RoTE:</b> ${b.why||''}</p>`}
function allsc(){const box=$('#vall');if(!box||box.dataset.done)return;box.dataset.done=1;const W=620,H=330,s=el('svg',{viewBox:`0 0 ${W} ${H}`,width:'100%'},box);
 const pts=keys.filter(k=>V[k].p).map(k=>[k,Math.min(V[k].p,5),Math.min(V[k].fair,5)]);const X=v=>50+v/5*(W-70),Y=v=>H-35-v/5*(H-55);
 [0,1,2,3,4,5].forEach(v=>{el('line',{x1:X(v),x2:X(v),y1:Y(0),y2:Y(5),stroke:'#eee'},s);el('line',{x1:X(0),x2:X(5),y1:Y(v),y2:Y(v),stroke:'#eee'},s);el('text',{x:X(v),y:H-20,'text-anchor':'middle','font-size':10},s).textContent=v+'x';el('text',{x:44,y:Y(v)+3,'text-anchor':'end','font-size':10},s).textContent=v+'x'});
 el('line',{x1:X(0),y1:Y(0),x2:X(5),y2:Y(5),stroke:'#888','stroke-dasharray':'4 4'},s);
 el('text',{x:W/2,y:H-4,'text-anchor':'middle','font-size':11},s).textContent='Market price / tangible book';
 const yl=el('text',{x:14,y:H/2,'text-anchor':'middle','font-size':11,transform:`rotate(-90 14 ${H/2})`},s);yl.textContent='Model value / tangible book';
 const RC={'UNI':'#2f6db3','REG':'#0f7c78','CON':'#b4432f','BD':'#8a6bb3','CUS':'#b7791f','EMG':'#c0703a','SIM':'#6b7f99'};
 pts.forEach(p=>{const c=el('circle',{cx:X(p[1]),cy:Y(p[2]),r:5,fill:RC[V[p[0]].a],'fill-opacity':.8,style:'cursor:pointer'},s);const t=el('title',{},c);t.textContent=`${V[p[0]].n}: market ${V[p[0]].p}x, model ${V[p[0]].fair}x`;c.onclick=()=>{cur=p[0];$('#vpick').value=cur;reset();$('#vtop').scrollIntoView({behavior:'smooth'})}});
 $('#vleg').innerHTML=Object.entries({'UNI':'Universal','REG':'Regional / commercial','CON':'Pure consumer','BD':'Broker-dealer style','CUS':'Custody, trust, wealth','EMG':'EM growth','SIM':'State-influenced / mutual'}).map(([k,v])=>`<span style="margin-right:12px"><i style="display:inline-block;width:10px;height:10px;border-radius:5px;background:${RC[k]};margin-right:4px"></i>${v}</span>`).join('')}
function go(){const sec=$('#valuation');if(!sec||sec.classList.contains('hide'))return;initPicker();if(!S)reset();allsc()}
addEventListener('hashchange',()=>setTimeout(go,0));setTimeout(go,0);
})();
