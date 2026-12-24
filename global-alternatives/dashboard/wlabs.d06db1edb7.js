/* Global Alternatives desk: interactive labs. Defaults reproduce the primer's formula-sheet checks (Chapter 212) unless stated. */
(function(){
const f=(v,d)=>V.fmt(v,d==null?1:d),pc=(v,d)=>V.fmt(v*100,d==null?1:d)+'%',x=(v,d)=>V.fmt(v,d==null?2:d)+'×';
const pct=v=>v+'%',num=v=>String(v),yr=v=>v+(v==1?' year':' years');
const rng=(a,b,n)=>{const o=[];for(let i=0;i<=n;i++)o.push(a+(b-a)*i/n);return o;};
const irr=(cfs)=>LK.irr(cfs);
const W=window.W={};

W.jcurve={t:'J-curve builder (Takahashi–Alexander)',cat:'Fund cash flows',ch:[5,6,206],
 d:'Commit US$6.0bn, set the pace of calls and exits, and watch the J form.',
 how:'Calls are a share RC of the commitment not yet paid in; distributions are a rising share (t/L)^B of NAV grown at G; fees run on commitments in the investment period. Faster calls and slower exits deepen the trough; higher growth lifts the right arm.',
 run(el){LK.make(el,{intro:'Takahashi–Alexander model of a US$6.0bn fund like Harbourstone VI. Illustrative, not the primer’s exhibit: the shape, not the exact path, is the lesson.',
  c:[['rc','Rate of contribution RC',10,60,5,30,pct],['g','NAV growth G a year',0,20,1,10,pct],['b','Bow B (exit timing)',1,5,0.5,2.5,num],['L','Fund life L',8,15,1,12,yr],['fee','Management fee on commitment',0,2.5,0.25,1.5,pct]],
  calc:s=>{const CC=6000,yrs=s.L;let pic=0,nav=0,cum=0;const calls=[],dists=[],cumv=[],cf=[];let trough=0,ty=0,be=null;
   for(let t=1;t<=yrs;t++){const inv=t<=5;const c=inv?s.rc/100*(CC-pic):0;const fee=inv?s.fee/100*CC:s.fee/200*nav;const d=Math.min(nav*(1+s.g/100),Math.pow(t/yrs,s.b)*nav*(1+s.g/100));
    nav=nav*(1+s.g/100)+c-d;if(t===yrs){dists.push(d+nav);nav=0;}else dists.push(d);pic+=c;calls.push(c+fee);cum+=dists[t-1]-calls[t-1];cumv.push(cum/1000);cf.push(dists[t-1]-calls[t-1]);if(cum<trough){trough=cum;ty=t;}if(be==null&&cum>=0&&t>1)be=t;}
   const tc=calls.reduce((a,b)=>a+b,0),td=dists.reduce((a,b)=>a+b,0);const r=irr([0,...cf]);
   const lab=calls.map((_,i)=>'Y'+(i+1));
   return {out:[[LK.m(trough/1000,2)+'bn','deepest point (year '+ty+')','bad'],[be?'Year '+be:'never','cash breakeven'],[x(td/tc),'net multiple (TVPI)'],[pc(r),'net IRR','good']],
    chart:V.bars({l:lab,s:[{n:'Calls + fees',d:calls.map(v=>-v/1000),c:'r'},{n:'Distributions',d:dists.map(v=>v/1000),c:'v'}],u:'US$bn a year',vals:false,h:220})+V.line({x:lab,s:[{n:'Cumulative net cash',d:cumv,c:'n',fill:1}],u:'cumulative, US$bn',dp:1,h:190}),
    verdict:'The trough of **'+LK.m(trough/1000,1)+'bn** is the cash an investor must fund before getting anything back. Raise RC or lower B and it deepens; raise G and the right arm steepens.',
    steps:[['Call in year t','C = RC × (6,000 − paid-in)'],['Distribution','D = (t/L)^B × NAV × (1+G)'],['NAV roll','NAV × (1+G) + C − D'],['Total paid in incl. fees',f(tc,0)],['Total returned',f(td,0)],['Check from sheet D','RC 40% on 100 with 25 paid: call 30; t=6, L=12, B=2.5: RD 17.7%']]};}});}};

W.irr={t:'Subscription line: IRR up, multiple down',cat:'Fund cash flows',ch:[59,210],
 d:'Delay a US$100 call with a credit line and see the IRR rise while the money multiple falls.',
 how:'The fund borrows instead of calling capital, so investors’ money is out for less time (IRR up) but the interest is paid out of their returns (multiple down).',
 run(el){LK.make(el,{c:[['d','Delay in calling capital',0,2,0.25,1,yr],['i','Interest on the line',2,10,0.25,6,pct],['D','Proceeds in year 4',110,250,5,160,num]],
  calc:s=>{const T=4,C=100;const base=Math.pow(s.D/C,1/T)-1;const m=s.D/(C*Math.pow(1+s.i/100,s.d));const r=Math.pow(m,1/(T-s.d))-1;
   const ds=rng(0,2,8);return {out:[[pc(base),'IRR without the line'],[pc(r),'IRR with the line','good'],[x(m),'multiple with the line','bad'],['+'+f((r-base)*100,1)+' pts','IRR uplift']],
    chart:V.line({x:ds.map(v=>f(v,2)+'y'),s:[{n:'IRR %',d:ds.map(d=>Math.pow(s.D/(C*Math.pow(1+s.i/100,d)),1/(T-d))*100-100),c:'n'},{n:'Multiple × 10',d:ds.map(d=>s.D/(C*Math.pow(1+s.i/100,d))*10),c:'r',dash:1}],u:'by length of delay',dp:1,h:220}),
    verdict:'A '+f(s.d,2)+'-year delay lifts the IRR by **'+f((r-base)*100,1)+' points** but cuts the multiple to **'+x(m)+'**: ask for both IRRs (with and without the line), as ILPA recommends.',
    steps:[['Without line','(D/C)^(1/T) − 1 = ('+s.D+'/100)^(1/4) − 1 = '+pc(base)],['Cost of carrying the call','C × (1+i)^d = '+f(C*Math.pow(1+s.i/100,s.d),2)],['With line','(D/(C(1+i)^d))^(1/(T−d)) − 1 = '+pc(r)],['Sheet A check','d = 1, i = 6%: 14.7%, 1.51×']]};}});}};

W.pme={t:'Fund A: TVPI, IRR, KS-PME and Direct Alpha',cat:'Fund cash flows',ch:[7,212],
 d:'The primer’s worked fund. Stretch the exits or change the index and see which measure moves.',
 how:'KS-PME compounds every flow to the end at the index return: above 1.0 the fund beat the market. Direct Alpha is the same comparison as an annual rate.',
 run(el){LK.make(el,{c:[['k','Scale distributions',0.6,1.4,0.05,1,v=>x(v)],['ix',"Index path",[['p','Primer path (100 → 135)'],['f','Flat index'],['s','Strong (+12% a year)']],'p'],['nv','Final NAV',0,80,5,30,num]],
  calc:s=>{const C=[40,35,25,0,0,0],D=[0,0,0,30,45,50].map(v=>v*s.k),I=s.ix==='p'?[100,106,115,118,127,135]:s.ix==='f'?[100,100,100,100,100,100]:[0,1,2,3,4,5].map(t=>100*Math.pow(1.12,t));
   const T=5,pic=100,td=D.reduce((a,b)=>a+b,0),tv=(td+s.nv)/pic;const cf=C.map((c,t)=>D[t]-c);cf[T]+=s.nv;const r=irr(cf);
   const fvD=D.reduce((a,d,t)=>a+d*I[T]/I[t],0)+s.nv,fvC=C.reduce((a,c,t)=>a+c*I[T]/I[t],0),ks=fvD/fvC;
   let lo=-0.9,hi=1;const g=a=>cf.reduce((s2,v,t)=>s2+v*(I[T]/I[t])*Math.pow(1+a,T-t),0);for(let k=0;k<100;k++){const m=(lo+hi)/2;g(m)>0?lo=m:hi=m;}const da=(lo+hi)/2;
   return {out:[[x(tv),'TVPI'],[pc(r),'IRR'],[f(ks,2),'KS-PME',ks>=1?'good':'bad'],[pc(da),'Direct Alpha a year',da>=0?'good':'bad']],
    chart:V.bars({l:['Y0','Y1','Y2','Y3','Y4','Y5'],s:[{n:'Calls',d:C.map(v=>-v),c:'r'},{n:'Distributions + NAV',d:D.map((v,t)=>t===T?v+s.nv:v),c:'v'}],u:'Fund A cash flows',h:210}),
    verdict:ks>=1?'The fund beat the index: each dollar, had it gone into the index on the same dates, would have ended at **1/'+f(ks,2)+'** of the fund’s value.':'The index won: same dates, same dollars, more money in the index. A healthy IRR is not proof of skill.',
    steps:[['Paid in','40 + 35 + 25 = 100'],['TVPI','('+f(td,1)+' + '+s.nv+') ÷ 100 = '+x(tv)],['Calls compounded to Y5 at the index',f(fvC,1)],['Distributions + NAV compounded',f(fvD,1)],['KS-PME',f(fvD,1)+' ÷ '+f(fvC,1)+' = '+f(ks,2)],['Primer check (defaults)','TVPI 1.55, IRR 13.5%, KS-PME 1.27, DA 7.1%']]};}});}};

W.fees={t:'Gross to net: where the return goes',cat:'Fees and carry',ch:[8,9,12],
 d:'Start with a gross multiple and take out management fees and carry.',
 how:'Fees are charged from day one on committed capital; carry is a share of profit once the hurdle is met. Together they usually take 4–6 IRR points off a buyout fund.',
 run(el){LK.make(el,{c:[['m','Gross multiple on 100 invested',1.0,3.0,0.05,2.0,v=>x(v)],['T','Holding period',3,10,1,5,yr],['fee','Management fee a year',0,2.5,0.25,1.5,pct],['c','Carried interest',0,30,2.5,20,pct],['h','Preferred return (hurdle)',0,10,1,8,pct]],
  calc:s=>{const C=100,feeT=C*s.fee/100*s.T,G=C*s.m;const paid=C+feeT;const profit=G-paid;const pref=paid*(Math.pow(1+s.h/100,s.T)-1);const carry=profit>pref?s.c/100*profit:0;const net=G-carry;
   const gi=Math.pow(s.m,1/s.T)-1,ni=Math.pow(net/paid,1/s.T)-1;
   return {out:[[pc(gi),'gross IRR'],[pc(ni),'net IRR','good'],[x(net/paid),'net multiple'],[f((gi-ni)*100,1)+' pts','gross-to-net gap','bad']],
    chart:V.wf({r:[['Gross value',G,'t'],['Management fees',-feeT],['Carry',-carry],['Capital back',-C],['Net profit to LPs',net-paid,'t']],u:'per 100 invested',h:230}),
    verdict:'Of a gross profit of **'+f(G-C,1)+'**, fees take **'+f(feeT,1)+'** and carry **'+f(carry,1)+'**, so investors keep **'+f(net-paid,1)+'**. '+(carry===0?'Below the hurdle there is no carry.':'With a full catch-up the manager gets its full share of all profit.'),
    steps:[['Fees','fee × 100 × T = '+f(feeT,1)],['Paid in incl. fees',f(paid,1)],['Profit over paid-in',f(profit,1)],['Hurdle on paid-in','('+(1+s.h/100)+')^'+s.T+' − 1 → '+f(pref,1)],['Carry (full catch-up)',profit>pref?s.c+'% × '+f(profit,1)+' = '+f(carry,1):'0, hurdle not met'],['Rule of thumb (sheet A)','Gross 20% less 2.5 + 0.5 + 3.0 points ≈ 14% net']]};}});}};

W.waterfall={t:'European waterfall: four tiers',cat:'Fees and carry',ch:[9,12,39,45],
 d:'Return of capital, preferred return, catch-up, then the 80/20 split.',
 how:'Investors get their money back, then 8% a year, then the manager catches up until it holds its carry share of all profit, then profits split. A slower catch-up (80%) gives the manager less until profits are large.',
 run(el){LK.make(el,{c:[['D','Distributions before carry (on 100 paid in)',100,250,5,180,num],['h','Preferred return a year',0,10,0.5,8,pct],['T','Years',1,10,1,5,yr],['c','Carry',10,30,2.5,20,pct],['s','Catch-up share to the manager',[[1,'100% (full)'],[0.8,'80%'],[0.5,'50%']],1]],
  calc:s=>{const P=100,c=s.c/100;let left=s.D;const roc=Math.min(left,P);left-=roc;const pref=Math.min(left,P*(Math.pow(1+s.h/100,s.T)-1));left-=pref;const xNeed=c*pref/(s.s-c);const cu=Math.min(left/(1),xNeed);const cuGP=cu*s.s,cuLP=cu*(1-s.s);left-=cu;const spGP=left*c,spLP=left*(1-c);
   const gp=cuGP+spGP,lp=roc+pref+cuLP+spLP;
   return {out:[[f(lp,1),'to investors (LPs)'],[f(gp,1),'carry to the manager','good'],[pc(gp/Math.max(1e-9,s.D-P)),'manager share of profit'],[f(xNeed,1),'catch-up needed']],
    chart:V.hbar({r:[['Return of capital → LP',+roc.toFixed(1),'','n'],['Preferred return → LP',+pref.toFixed(1),'','t'],['Catch-up → manager',+cuGP.toFixed(1),'','g'],['Split → LP',+(spLP+cuLP).toFixed(1),'','v'],['Split → manager',+spGP.toFixed(1),'','g']],u:'per 100 paid in, by tier',lw:170}),
    verdict:'On '+s.D+' distributed the manager earns **'+f(gp,1)+'**'+(s.D-P>0?', or '+pc(gp/(s.D-P))+' of the profit':'')+'. Full catch-up reached: '+(cu>=xNeed-1e-9?'yes':'no, so the manager is below its '+s.c+'% share')+'.',
    steps:[['Return of capital',f(roc,1)],['Pref P = 100 × ((1+h)^T − 1)',f(pref,1)],['Catch-up x = cP/(s − c)',f(xNeed,1)+' (paid '+f(cu,1)+')'],['Remainder split',f(left,1)+' → GP '+f(spGP,1)],['Sheet C check','P 46.9, c 20%: x 11.7 at s 100%; 180 → carry 16']]};}});}};

W.hwm={t:'High-water mark and performance fee',cat:'Fees and carry',ch:[9,46],
 d:'Three years of returns: the manager is paid only above the previous peak.',
 how:'After a loss the fund must regain the old peak before any new performance fee; that is why managers sometimes close a fund that is deep under water.',
 run(el){LK.make(el,{c:[['r1','Year 1 gross return',-30,40,1,10,pct],['r2','Year 2 gross return',-30,40,1,-15,pct],['r3','Year 3 gross return',-30,40,1,20,pct],['p','Performance fee',0,30,2.5,20,pct],['mf','Management fee',0,2,0.25,1.5,pct]],
  calc:s=>{let nav=100,hwm=100;const navs=[100],hw=[100],fees=[];const steps=[];[s.r1,s.r2,s.r3].forEach((r,i)=>{const pre=nav*(1+r/100)*(1-s.mf/100);const fee=s.p/100*Math.max(0,pre-hwm);nav=pre-fee;hwm=Math.max(hwm,nav);navs.push(nav);hw.push(hwm);fees.push(fee);steps.push(['Year '+(i+1),'NAV before fee '+f(pre,1)+', fee '+f(s.p,1)+'% × max(0, '+f(pre,1)+' − '+f(hw[i],1)+') = '+f(fee,2)]);});
   return {out:[[f(nav,1),'NAV after 3 years'],[f(fees.reduce((a,b)=>a+b,0),2),'performance fees paid'],[f(hwm,1),'high-water mark now']],
    chart:V.line({x:['Start','Y1','Y2','Y3'],s:[{n:'NAV',d:navs,c:'n'},{n:'High-water mark',d:hw,c:'g',dash:1}],u:'per 100 invested',dp:1,h:220,dots:1}),
    verdict:fees[1]===0&&s.r2<0?'Year 2’s loss means no fee in year 2'+(fees[2]===0?' and none in year 3: the fund has not regained the mark.':'; year 3 pays only on the gain above the old peak.'):'Fees are paid only on gains above the previous peak.',
    steps:[...steps,['Sheet C check','HWM 110, NAV 121, p 20%: fee 2.2']]};}});}};

W.unsmooth={t:'Unsmoothing appraisal returns',cat:'Risk and portfolio',ch:[4,136,171,207],
 d:'Smoothed NAVs hide risk. Undo the smoothing to see true volatility, beta and correlation.',
 how:'Reported returns lean on last quarter’s value (φ). True volatility is σR√((1+φ)/(1−φ)), beta βR/(1−φ), correlation ρR/√(1−φ²).',
 run(el){LK.make(el,{c:[['phi','Smoothing φ',0,0.9,0.05,0.5,v=>f(v,2)],['sr','Reported volatility',2,20,0.5,8,pct],['br','Reported beta',0,1.2,0.05,0.4,v=>f(v,2)],['rr','Reported correlation',0,0.9,0.05,0.5,v=>f(v,2)]],
  calc:s=>{const p=s.phi,sig=s.sr*Math.sqrt((1+p)/(1-p)),b=s.br/(1-p),rho=Math.min(1,s.rr/Math.sqrt(1-p*p));
   const tr=[2,3,-1,-8,-12,-6,4,6,5,3,2,3];let pr=tr[0];const rep=tr.map((r,i)=>i?(pr=p*pr+(1-p)*r):pr);
   return {out:[[f(sig,1)+'%','true volatility','bad'],[f(b,2),'true beta'],[f(rho,2),'true correlation'],[f(sig/s.sr,2)+'×','understatement']],
    chart:V.line({x:tr.map((_,i)=>'Q'+(i+1)),s:[{n:'True quarterly return',d:tr,c:'r'},{n:'Reported (smoothed)',d:rep.map(v=>+v.toFixed(2)),c:'n',dash:1}],u:'%, illustrative crisis path',dp:1,h:220}),
    verdict:'At φ = '+f(p,2)+', reported risk understates true volatility by **'+f(sig/s.sr,2)+'×**. Optimisers fed smoothed numbers over-allocate to private assets.',
    steps:[['σ = σR √((1+φ)/(1−φ))',f(s.sr,1)+' × √('+f(1+p,2)+'/'+f(1-p,2)+') = '+f(sig,1)+'%'],['β = βR/(1−φ)',f(b,2)],['ρ = ρR/√(1−φ²)',f(rho,2)],['Smoothed return','r* = φ r*(t−1) + (1−φ) r'],['Sheet B check','σR 8%, βR 0.4, φ 0.5: σ 13.9%, β 0.8; ρR 0.5: 0.58']]};}});}};

W.denom={t:'Denominator effect',cat:'Risk and portfolio',ch:[10,206],
 d:'Public markets fall, private marks lag: the private weight jumps over target.',
 how:'w = P/(P + L). When the listed book L falls and private values P are marked later, the private share rises without any new commitments, which can force selling in the secondary market.',
 run(el){LK.make(el,{c:[['w','Private weight before',5,40,1,25,pct],['l','Fall in other assets',0,40,0.1,16.3,pct],['pv','Fall in private marks',0,30,0.5,0,pct],['cap','Policy ceiling',10,45,1,27,pct]],
  calc:s=>{const P=s.w*(1-s.pv/100),L=(100-s.w)*(1-s.l/100),nw=P/(P+L);const sell=Math.max(0,P-s.cap/100*(P+L));
   return {out:[[pc(nw),'private weight after',nw*100>s.cap?'bad':'good'],[f(nw*100-s.w,1)+' pts','drift'],[f(sell,1),'to sell to reach ceiling (per 100)']],
    chart:V.hbar({r:[['Target before',s.w,'','n'],['After the shock',+(nw*100).toFixed(1),'',nw*100>s.cap?'r':'t'],['Policy ceiling',s.cap,'','g']],u:'% of the portfolio',lw:140}),
    verdict:nw*100>s.cap?'Above the ceiling: the investor must slow commitments or sell **'+f(sell,1)+'** per 100 of the old portfolio, often at a secondary discount.':'Still inside the ceiling: no forced action.',
    steps:[['Private P',s.w+' × (1 − '+s.pv+'%) = '+f(P,2)],['Others L',(100-s.w)+' × (1 − '+s.l+'%) = '+f(L,2)],['w = P/(P+L)',pc(nw)],['Sheet D check','25%, others −16.3%: 28.5%']]};}});}};

W.pacing={t:'Commitment pacing and liquidity coverage',cat:'Risk and portfolio',ch:[5,206],
 d:'How much to commit each year to hold a target weight, and can you pay the calls?',
 how:'In steady state NAV settles at m times the yearly commitment and unfunded at u times. So commit k = wA/m. Overcommitment = (NAV + unfunded)/target NAV.',
 run(el){LK.make(el,{c:[['w','Target private weight',5,40,1,15,pct],['A','Total assets',1000,50000,1000,10000,num],['m','NAV multiple of a year’s commitment m',2,5,0.25,3,num],['u','Unfunded multiple u',0.5,3,0.25,1.5,num],['liq','Cash + high-grade bonds',0,3000,50,1000,num],['net','Calls − distributions + benefits',0,2000,50,500,num]],
  calc:s=>{const k=s.w/100*s.A/s.m,nav=s.m*k,un=s.u*k,oc=(nav+un)/nav,cov=s.liq/Math.max(1,s.net);
   const yrs=[...Array(12).keys()];let pic=[],n=0,nav2=[];const RC=0.3,G=0.08,L=10,B=2.5;let vint=[];yrs.forEach(t=>{vint.push({c:k,p:0,n:0,a:0});let tot=0;vint.forEach(v=>{v.a++;const call=v.a<=5?RC*(v.c-v.p):0;const d=Math.pow(Math.min(1,v.a/L),B)*v.n*(1+G);v.n=v.n*(1+G)+call-d;v.p+=call;tot+=v.n;});nav2.push(tot);});
   return {out:[[f(k,0),'commit a year'],[f(nav,0),'steady-state NAV'],[f(un,0),'unfunded'],[f(oc,2)+'×','overcommitment'],[f(cov,2)+'×','liquidity coverage',cov>=1.5?'good':'bad']],
    chart:V.line({x:yrs.map(t=>'Y'+(t+1)),s:[{n:'Programme NAV',d:nav2.map(v=>+v.toFixed(0)),c:'n',fill:1},{n:'Target NAV',d:yrs.map(()=>nav),c:'g',dash:1}],u:'building to target with equal vintages (TA model, illustrative)',dp:0,h:220}),
    verdict:'Commit **'+f(k,0)+'** a year and the programme grows into the target in about six to eight years. Coverage of **'+f(cov,2)+'×** '+(cov>=1.5?'is comfortable.':'is thin: a down year could force sales.'),
    steps:[['k = wA/m',s.w+'% × '+s.A+' ÷ '+s.m+' = '+f(k,0)],['NAV* = mk',f(nav,0)],['Unfunded* = uk',f(un,0)],['Overcommitment','('+f(nav,0)+' + '+f(un,0)+') ÷ '+f(nav,0)+' = '+f(oc,2)],['Coverage',s.liq+' ÷ '+s.net+' = '+f(cov,2)],['Sheet D check','15% of 10,000, m 3: 500, 1,500, 750, 1.5×; coverage 2.0']]};}});}};

W.prorate={t:'Gates and proration in semi-liquid funds',cat:'Wealth and evergreen',ch:[46,49,50,56],
 d:'Requests exceed the quarterly limit: how much is paid, and how long to clear the queue?',
 how:'Fill rate = min(1, cap × NAV ÷ requests). A one-off request s, paid at c a quarter, clears in ln(1−s)/ln(1−c) quarters.',
 run(el){LK.make(el,{c:[['cap','Quarterly limit (% of NAV)',2,10,0.5,5,pct],['req','Requests this quarter (% of NAV)',1,30,0.1,15,pct],['s','One-off redemption wave',5,50,1,20,pct]],
  calc:s=>{const fill=Math.min(1,s.cap/s.req),n=Math.log(1-s.s/100)/Math.log(1-s.cap/100);const q=[];let left=s.s/100,nv=1;for(let i=0;i<=Math.min(20,Math.ceil(n)+1);i++){q.push(+(left*100).toFixed(2));const pay=Math.min(left,s.cap/100*nv);left-=pay;nv-=pay;}
   return {out:[[pc(fill,0),'of each request paid',fill<1?'bad':'good'],[f(n,2),'quarters to clear'],[String(Math.ceil(n)),'quarters, rounded up']],
    chart:V.line({x:q.map((_,i)=>'Q'+i),s:[{n:'Queue still waiting, % of original NAV',d:q,c:'r',fill:1}],u:'% of NAV',dp:1,h:200}),
    verdict:'Investors receive **'+pc(fill,0)+'** of what they asked for. A '+s.s+'% wave takes **'+Math.ceil(n)+' quarters** to pay out at a '+s.cap+'% limit. Market check: Q3 2026 requests of 11.5% of NAV were about 40% paid.',
    steps:[['Fill rate','min(1, '+s.cap+' ÷ '+s.req+') = '+pc(fill,0)],['Quarters','ln(1 − '+s.s/100+') ÷ ln(1 − '+s.cap/100+') = '+f(n,2)],['Sheet D check','5% cap, 15% requests: 33%; 9.8%: 51%; s 20%, c 5%: 4.35 → 5']]};}});}};

W.bdc={t:'BDC and credit-fund return on equity',cat:'Private credit',ch:[47,48,62,115],
 d:'Loan yield, leverage, fees and losses: what does the shareholder earn?',
 how:'ROE = y + L(y − c) − f − ℓ(1+L). Leverage magnifies the spread, but losses are taken on the whole levered book. The 1940 Act caps BDC debt-to-equity at 2×.',
 run(el){LK.make(el,{c:[['y','Asset yield',6,14,0.25,10,pct],['L','Leverage (debt/equity)',0,2,0.05,1,v=>x(v)],['c','Cost of debt',3,10,0.25,6.5,pct],['fee','Fees and expenses (% of equity)',0,5,0.25,2.5,pct],['l','Loss rate',0,6,0.25,1,pct],['pn','Share price / NAV',0.5,1.3,0.01,1,v=>x(v)]],
  calc:s=>{const roe=s.y+s.L*(s.y-s.c)-s.fee-s.l*(1+s.L),ac=s.L>0?(1+s.L)/s.L:Infinity;const ls=rng(0,6,12);
   return {out:[[f(roe,1)+'%','return on NAV',roe>0?'good':'bad'],[f(roe/s.pn,1)+'%','yield on price'],[isFinite(ac)?f(ac*100,0)+'%':'n/a','asset coverage',ac>=1.5?'':'bad']],
    chart:V.line({x:ls.map(v=>f(v,1)+'%'),s:[{n:'ROE at this leverage',d:ls.map(l=>s.y+s.L*(s.y-s.c)-s.fee-l*(1+s.L)),c:'n'},{n:'Unlevered',d:ls.map(l=>s.y-s.fee-l),c:'g',dash:1}],u:'ROE % by loss rate',dp:1,h:220}),
    verdict:'Each point of loss costs **'+f(1+s.L,2)+' points** of ROE at '+x(s.L)+' leverage. '+(s.pn<1?'Trading at '+x(s.pn)+' NAV, the market is pricing losses above the '+s.l+'% you set.':''),
    steps:[['Spread on borrowed money','L(y − c) = '+f(s.L*(s.y-s.c),2)],['Losses on levered book','ℓ(1+L) = '+f(s.l*(1+s.L),2)],['ROE',f(roe,2)+'%'],['Asset coverage','(1+L)/L ≥ 150% ⇒ L ≤ 2'],['Sheet F check','y 10%, L 1.0, c 6.5%, f 2.5%, ℓ 1%: 9.0%']]};}});}};

W.navloan={t:'NAV loan: LTV and the covenant trigger',cat:'Fund finance',ch:[58,60,207],
 d:'Borrow against the portfolio, then mark it down.',
 how:'LTV = loan ÷ eligible NAV. A fall in NAV raises LTV; the covenant trips at a fall of 1 − LTV0/LTVmax. Look-through leverage adds every layer on the same enterprise value.',
 run(el){LK.make(el,{c:[['nav','Eligible NAV',200,3000,50,1000,num],['ln','Loan',0,600,10,150,num],['fall','Fall in NAV',0,60,1,25,pct],['cov','LTV covenant',10,50,1,25,pct]],
  calc:s=>{const l0=s.ln/s.nav,l1=s.ln/(s.nav*(1-s.fall/100)),trip=1-l0/(s.cov/100);const fs=rng(0,60,12);
   return {out:[[pc(l0),'LTV today'],[pc(l1),'LTV after the fall',l1*100>s.cov?'bad':'good'],[pc(Math.max(0,trip),0),'NAV fall that trips the covenant']],
    chart:V.line({x:fs.map(v=>v+'%'),s:[{n:'LTV',d:fs.map(v=>s.ln/(s.nav*(1-v/100))*100),c:'r'},{n:'Covenant',d:fs.map(()=>s.cov),c:'g',dash:1}],u:'LTV % by fall in NAV',dp:1,h:210}),
    verdict:'Headroom is a **'+pc(Math.max(0,trip),0)+'** fall in NAV. Low LTVs look safe, but NAVs are marked quarterly and the lender’s cash sweep starts before a breach.',
    steps:[['LTV0',s.ln+' ÷ '+s.nav+' = '+pc(l0)],['LTV after fall',s.ln+' ÷ '+f(s.nav*(1-s.fall/100),0)+' = '+pc(l1)],['Trigger','1 − LTV0/cov = '+pc(trip)],['Sheet F check','150 on 1,000: 15%; after 25% fall: 20%; look-through 50 + 5 + 3 = 58%']]};}});}};

W.insurer={t:'Spread insurer economics',cat:'Insurance and capital',ch:[63,65,67,68],
 d:'Why private-credit managers buy annuity writers: a thin spread on a big balance sheet.',
 how:'ROE = (1 − t)(net spread × A + r × K)/K. With 8 of capital per 100 of assets, a 1% spread is a 13% return on equity; more private credit lifts the spread but also the capital charge.',
 run(el){LK.make(el,{c:[['sp','Net investment spread',0.25,2.5,0.05,1,pct],['K','Capital per 100 of assets',4,15,0.5,8,num],['rk','Return on capital assets',2,8,0.25,5,pct],['t','Tax',0,30,1,21,pct]],
  calc:s=>{const roe=(1-s.t/100)*(s.sp/100*100+s.rk/100*s.K)/s.K;const sps=rng(0.25,2.5,9);
   return {out:[[pc(roe),'return on equity','good'],[f(100/s.K,1)+'×','assets per unit of capital']],
    chart:V.line({x:sps.map(v=>f(v,2)+'%'),s:[{n:'ROE %, this capital',d:sps.map(sp=>(1-s.t/100)*(sp+s.rk/100*s.K)/s.K*100),c:'n'},{n:'ROE %, capital 12',d:sps.map(sp=>(1-s.t/100)*(sp+s.rk/100*12)/12*100),c:'r',dash:1}],u:'by net spread',dp:1,h:210}),
    verdict:'A '+s.sp+'% spread on '+f(100/s.K,1)+'× assets gives **'+pc(roe)+'**. Each extra 10bp of spread adds **'+f((1-s.t/100)*0.1/s.K*100,2)+' points** of ROE: the prize that drives the push into private credit.',
    steps:[['Spread income','1.0% × 100 → '+f(s.sp,2)],['Return on capital assets',f(s.rk/100*s.K,2)],['After tax ÷ K',pc(roe)],['Sheet H check','1.0% on 100, capital 8 at 5%, tax 21%: 13.8%']]};}});}};

W.srt={t:'Significant risk transfer: does the deal pay?',cat:'Insurance and capital',ch:[78,79,192,209],
 d:'A bank buys protection on a first-loss tranche to release capital. Compare the capital saving with the coupon net of expected loss.',
 how:'Net value = K × c + S − (P − EL) − R. The bank breaks even when the coupon P* = Kc + S + EL − R.',
 run(el){LK.make(el,{c:[['K','Capital released (€m)',20,300,0.1,120.1,v=>f(v,1)],['c','Bank cost of equity',6,16,0.5,11,pct],['N','Protected tranche (€m)',50,400,10,160,num],['cp','Coupon paid to investor',3,15,0.25,8.5,pct],['el','Expected loss (€m a year)',0,20,0.5,6,num]],
  calc:s=>{const ks=s.K*s.c/100,P=s.N*s.cp/100,net=ks-(P-s.el),be=(ks+s.el)/s.N;
   return {out:[[f(ks,1),'capital saving a year (€m)'],[f(P,1),'coupon (€m)'],[f(net,1),'net gain (€m)',net>=0?'good':'bad'],[pc(be),'break-even coupon']],
    chart:V.wf({r:[['Capital saving',ks,'t'],['Coupon',-P],['Expected loss avoided',s.el],['Net',net,'t']],u:'€m a year',h:220}),
    verdict:net>=0?'Worth doing: the capital saving beats the net cost by **€'+f(net,1)+'m**. Investors earn '+s.cp+'% for bearing an expected loss of '+pc(s.el/s.N)+' a year.':'Too expensive: the coupon exceeds the capital saving plus expected loss.',
    steps:[['Kc',f(s.K,1)+' × '+s.c+'% = '+f(ks,1)],['P − EL',f(P,1)+' − '+s.el+' = '+f(P-s.el,1)],['Break-even P*','(Kc + EL)/N = '+pc(be)],['Sheet H check','€120.1m at 11% = 13.2; coupon 13.6 less EL 6.0: gain 5.6; break-even 12.0%']]};}});}};

W.lbo={t:'LBO value bridge',cat:'Private equity',ch:[87,88,96,165],
 d:'Where does the equity gain come from: growth, multiple or debt paydown?',
 how:'Δ Equity = m0 (E1 − E0) + (m1 − m0) E1 + (D0 − D1). Growth and paydown are the durable sources; multiple expansion is the market’s gift and can be taken back.',
 run(el){LK.make(el,{c:[['m0','Entry multiple',6,16,0.5,10,v=>x(v,1)],['m1','Exit multiple',6,16,0.5,10,v=>x(v,1)],['e0','Entry EBITDA (US$m)',20,200,5,50,num],['g','EBITDA growth a year',-5,15,0.5,7,pct],['d0','Entry debt (US$m)',0,600,10,250,num],['pay','Debt repaid (US$m)',0,300,10,100,num],['T','Years',3,8,1,5,yr]],
  calc:s=>{const e1=s.e0*Math.pow(1+s.g/100,s.T),d1=Math.max(0,s.d0-s.pay),eq0=s.m0*s.e0-s.d0,eq1=s.m1*e1-d1;const gr=s.m0*(e1-s.e0),mu=(s.m1-s.m0)*e1,pd=s.d0-d1;const moic=eq1/eq0,r=Math.pow(Math.max(moic,0.0001),1/s.T)-1;
   return {out:[[x(moic),'equity multiple',moic>=2?'good':''],[pc(r),'IRR'],[f(s.d0/s.e0,1)+'×','entry leverage']],
    chart:V.wf({r:[['Entry equity',eq0,'t'],['EBITDA growth',gr],['Multiple change',mu],['Debt paydown',pd],['Exit equity',eq1,'t']],u:'US$m',h:230}),
    verdict:'Growth supplies **'+f(gr,0)+'**, multiple **'+f(mu,0)+'** and paydown **'+f(pd,0)+'**. '+(mu>gr?'Most of the gain is multiple expansion: luck, not operations.':'The gain rests on operations and cash, the sturdier sources.'),
    steps:[['Exit EBITDA',s.e0+' × (1+g)^'+s.T+' = '+f(e1,1)],['Entry equity',s.m0+' × '+s.e0+' − '+s.d0+' = '+f(eq0,0)],['Exit equity',s.m1+' × '+f(e1,1)+' − '+d1+' = '+f(eq1,0)],['MOIC and IRR',x(moic)+', '+pc(r)],['Sheet E check','10× US$50m, US$250m debt; exit US$70m at 10×, debt US$150m: 200 + 0 + 100; 2.2×, 17.1%']]};}});}};

W.loanyield={t:'Direct loan yield: base, floor, spread, OID and PIK',cat:'Private credit',ch:[104,107],
 d:'What a floating-rate private loan earns, and how PIK interest grows the balance.',
 how:'Three-year yield ≈ max(base, floor) + spread + OID/3. PIK adds interest to principal: B = B0(1 + p/4)^n each quarter, so the lender earns more on paper but takes more risk.',
 run(el){LK.make(el,{c:[['b','Base rate (SOFR)',0,7,0.05,4,pct],['fl','Floor',0,3,0.25,0.75,pct],['sp','Spread',3,9,0.25,5.25,pct],['oid','OID (points)',0,5,0.25,2,num],['pik','PIK interest (points a year)',0,6,0.25,3,num],['yrs','PIK years',1,7,1,4,yr]],
  calc:s=>{const y=Math.max(s.b,s.fl)+s.sp+s.oid/3,B=100*Math.pow(1+s.pik/400,s.yrs*4);const bs=rng(0,7,14);
   return {out:[[f(y,2)+'%','yield to a three-year life','good'],[f(B,1),'PIK balance on 100'],[f(Math.max(s.b,s.fl)+s.sp,2)+'%','cash coupon']],
    chart:V.line({x:bs.map(v=>f(v,1)+'%'),s:[{n:'Loan yield %',d:bs.map(b=>Math.max(b,s.fl)+s.sp+s.oid/3),c:'n'},{n:'Base rate',d:bs,c:'g',dash:1}],u:'by base rate: the floor sets the minimum',dp:2,h:210}),
    verdict:'Base '+s.b+'% plus '+s.sp+'% spread plus '+f(s.oid/3,2)+'% of OID gives **'+f(y,2)+'%**. PIK of '+s.pik+' points for '+s.yrs+' years lifts 100 to **'+f(B,1)+'**, a claim the borrower has not paid in cash.',
    steps:[['max(base, floor)',f(Math.max(s.b,s.fl),2)],['+ spread + OID/3',f(s.sp,2)+' + '+f(s.oid/3,2)],['PIK','100 × (1 + p/4)^(4n) = '+f(B,1)],['Sheet F check','Base 4.0%, spread 5.25%, OID 2: 9.92%; 3 points PIK for 4 years: 112.7']]};}});}};

W.clo={t:'CLO overcollateralisation tests',cat:'Private credit',ch:[113],
 d:'Defaults erode collateral par; when an OC test fails, cash is diverted from equity to pay down AAA.',
 how:'OC = collateral par ÷ par of the class and all seniors. Failing a test turns off the equity’s cash until the test is cured. Triggers here are illustrative.',
 run(el){LK.make(el,{c:[['col','Collateral par',400,520,1,500,num],['ccc','CCC haircut above limit',0,40,1,0,num],['ic','Interest received',20,60,1,40,num]],
  calc:s=>{const adj=s.col-s.ccc;const tr=[['AAA',310,1.28],['AA',55,1.20],['A',30,1.15],['BBB',30,1.08],['BB',25,1.04]];let cum=0;const rows=tr.map(t=>{cum+=t[1];return [t[0],adj/cum,t[2]];});const fail=rows.find(r=>r[1]<r[2]);const icv=(s.ic-2)/(16+4);
   return {out:[[f(rows[1][1]*100,0)+'%','AA OC test'],[f(rows[4][1]*100,1)+'%','BB OC test',rows[4][1]<1.04?'bad':'good'],[f(icv,2)+'×','AA IC test'],[fail?fail[0]+' fails':'all pass','status',fail?'bad':'good']],
    chart:V.hbar({r:rows.map(r=>[r[0]+' OC',+(r[1]*100).toFixed(1),'trigger '+f(r[2]*100,0)+'%',r[1]<r[2]?'r':'t']),u:'OC ratio, %',lw:90}),
    verdict:fail?'The '+fail[0]+' test fails: equity cash is diverted to repay senior notes until par is rebuilt.':'All tests pass: equity keeps receiving its residual cash.',
    steps:[['Adjusted par',s.col+' − '+s.ccc+' = '+adj],...rows.map(r=>[r[0]+' OC',f(r[1]*100,1)+'% vs '+f(r[2]*100,0)+'%']),['IC','(interest − fees 2) ÷ (16 + 4) = '+f(icv,2)],['Sheet F check','Collateral 500, AAA 310, AA 55: AA test 137%']]};}});}};

W.secondary={t:'Secondary sale: buyer’s return, seller’s cost',cat:'Private equity',ch:[10,126,132],
 d:'Price an LP interest at a discount to NAV.',
 how:'Buyer TVPI = m/p; the discount supplies (1 − p)/(m − p) of the profit. The seller’s cost of selling early is (1/p)^(1/T) − 1 a year.',
 run(el){LK.make(el,{c:[['p','Price (% of NAV)',50,105,1,85,pct],['m','Interest returns (× NAV)',0.8,2.2,0.05,1.6,v=>x(v)],['T','Years seller would wait',1,8,1,4,yr],['nav','Reference NAV',50,200,5,100,num],['d','Distributions since reference',0,20,1,5,num],['c','Calls since reference',0,20,1,2,num]],
  calc:s=>{const p=s.p/100,tv=s.m/p,ds=s.m>p?(1-p)/(s.m-p):NaN,cost=Math.pow(1/p,1/s.T)-1,cash=p*s.nav-s.d+s.c;const ps=rng(0.5,1.05,11);
   return {out:[[x(tv),'buyer TVPI','good'],[isNaN(ds)?'n/a':pc(ds,0),'profit from the discount'],[pc(cost),'seller cost a year','bad'],[f(cash,1),'cash at closing']],
    chart:V.line({x:ps.map(v=>f(v*100,0)+'%'),s:[{n:'Buyer TVPI',d:ps.map(q=>s.m/q),c:'n'}],u:'by price, % of NAV',dp:2,h:200}),
    verdict:'At '+s.p+'% of NAV the buyer makes **'+x(tv)+'**, '+(isNaN(ds)?'':pc(ds,0)+' of it from the discount alone')+'; the seller gives up **'+pc(cost)+'** a year for liquidity.',
    steps:[['TVPI = m/p',f(s.m,2)+' ÷ '+f(p,2)],['Discount share','(1 − p)/(m − p)'],['Seller cost','(1/p)^(1/T) − 1'],['Cash at closing','p × NAV − D + C = '+f(cash,1)],['Sheet A checks','p 0.85, m 1.60: 1.88×, 20%; seller at p 0.87, T 4: 3.5% a year; 90% of NAV 100, less 5 distributed, plus 2 called: 87.0']]};}});}};

W.caprate={t:'Cap rate, value and the property loan',cat:'Real assets',ch:[133,135,137],
 d:'Value a building from its income, then size the loan.',
 how:'Value = NOI ÷ cap rate, and cap rate ≈ required return − growth. A one-point rise in cap rates from 5% cuts value by a sixth. Lenders test DSCR and debt yield.',
 run(el){LK.make(el,{c:[['noi','Net operating income',2,12,0.1,5.5,num],['r','Required return',5,12,0.25,8,pct],['g','Income growth',0,5,0.25,2.5,pct],['ltv','Loan-to-value',0,80,1,60,pct],['i','Loan rate',3,10,0.25,6.5,pct],['am','Amortisation a year',0,3,0.25,1,num]],
  calc:s=>{const c=(s.r-s.g)/100,V0=s.noi/c,L=V0*s.ltv/100,ds=L*s.i/100+s.am,dscr=s.noi/ds,dy=s.noi/L;const cs=rng(3.5,9,11);
   return {out:[[f(V0,1),'value'],[pc(c,2),'cap rate'],[f(dscr,2)+'×','DSCR',dscr<1.2?'bad':'good'],[pc(dy),'debt yield']],
    chart:V.line({x:cs.map(v=>f(v,1)+'%'),s:[{n:'Value',d:cs.map(k=>s.noi/(k/100)),c:'n',fill:1}],u:'value by cap rate',dp:0,h:200}),
    verdict:'At a **'+pc(c,2)+'** cap rate the asset is worth **'+f(V0,1)+'**. A 1-point rise would cut that to **'+f(s.noi/(c+0.01),1)+'** ('+pc(s.noi/(c+0.01)/V0-1)+').',
    steps:[['c = r − g',pc(c,2)],['V = NOI/c',f(s.noi,1)+' ÷ '+pc(c,2)+' = '+f(V0,1)],['DSCR','NOI ÷ (interest + amortisation) = '+f(dscr,2)],['Debt yield','NOI ÷ loan = '+pc(dy)],['Sheet G check','NOI 5.5 at 5.5%: 100; NOI 6.0, loan 60 at 6.5% + 1.0: 1.22×, 10%']]};}});}};

W.catbond={t:'Catastrophe bond: expected return',cat:'Insurance and capital',ch:[157],
 d:'Collateral yield plus risk spread less modelled expected loss.',
 how:'E[R] ≈ collateral + spread − EL. The ratio spread ÷ EL is the market’s price of risk; after a big loss year it rises, then compresses as capital returns.',
 run(el){LK.make(el,{c:[['rc','Collateral yield (T-bills)',0,6,0.25,4,pct],['s','Risk spread',2,15,0.25,6,pct],['pa','Probability of attachment',0.5,10,0.25,3,pct],['loss','Loss if attached',20,100,1,67,pct]],
  calc:s=>{const el=s.pa*s.loss/100,er=s.rc+s.s-el,mult=s.s/el;
   return {out:[[f(er,2)+'%','expected return','good'],[f(el,2)+'%','expected loss'],[f(mult,2)+'×','spread ÷ EL'],[f(s.rc+s.s-s.loss,1)+'%','return in the loss year','bad']],
    chart:V.bars({l:['Collateral','Spread','Expected loss','Expected return'],s:[{n:'%',d:[s.rc,s.s,-el,er],c:'n'}],u:'% a year',h:210,hi:3}),
    verdict:'Investors are paid **'+f(mult,1)+'×** the expected loss. In nineteen years out of twenty they collect the coupon; in a bad year they can lose '+s.loss+'% of principal.',
    steps:[['EL = probability × loss',s.pa+'% × '+s.loss+'% = '+f(el,2)+'%'],['E[R]',s.rc+' + '+s.s+' − '+f(el,2)+' = '+f(er,2)+'%'],['Sheet H check','4.0 + 6.0 − 2.0 = 8.0%; multiple 3.0']]};}});}};

W.pod={t:'Multi-manager pod shop: diversification and pass-through',cat:'Hedge funds',ch:[9,153,210],
 d:'Many pods with low correlation make a calm fund; pass-through costs take a big slice of gross.',
 how:'σ_fund ≈ σ_pod √((1 + (N−1)ρ)/N). As N grows the fund volatility falls towards σ_pod√ρ. Net = (gross − pass-through costs) × (1 − fee).',
 run(el){LK.make(el,{c:[['sp','Pod volatility',2,20,0.5,8,pct],['N','Number of pods',1,300,1,100,num],['rho','Average correlation',0,0.6,0.01,0.1,v=>f(v,2)],['g','Gross return',0,30,0.5,15,pct],['k','Pass-through costs',0,12,0.5,7,pct],['fee','Performance fee',0,30,2.5,20,pct]],
  calc:s=>{const sig=N=>s.sp*Math.sqrt((1+(N-1)*s.rho)/N);const net=(s.g-s.k)*(1-s.fee/100);const Ns=[1,2,5,10,20,50,100,150,200,300];
   return {out:[[f(sig(s.N),2)+'%','fund volatility','good'],[f(s.sp*Math.sqrt(s.rho),2)+'%','floor as N grows'],[f(net,1)+'%','net return'],[pc(net/Math.max(1e-9,s.g),0),'investor share of gross']],
    chart:V.line({x:Ns.map(String),s:[{n:'Fund vol, this ρ',d:Ns.map(sig),c:'n'},{n:'ρ = 0.3',d:Ns.map(N=>s.sp*Math.sqrt((1+(N-1)*0.3)/N)),c:'r',dash:1}],u:'% by number of pods',dp:1,h:210}),
    verdict:'With '+s.N+' pods at ρ '+f(s.rho,2)+', volatility falls from '+s.sp+'% to **'+f(sig(s.N),1)+'%**. But if pods crowd into the same trades (ρ rises), the cushion disappears just when it is needed.',
    steps:[['σ_fund',s.sp+' × √((1 + '+(s.N-1)+' × '+s.rho+')/'+s.N+') = '+f(sig(s.N),2)],['Net','('+s.g+' − '+s.k+') × (1 − '+s.fee+'%) = '+f(net,1)],['Sheet B/C checks','σ 8%, N 100, ρ 0.1: 2.6%; 15% gross, 7% costs, 20% fee: 6.4% net']]};}});}};

/* Private equity labs (PE1–PE7). Figures from the primer's worked cases (Quillon, Brackenvale, Harbour Robotics) are Illustrative. */
W.ladder={t:'Size ladder: buy small, sell bigger',cat:'Private equity',ch:[85,86,96],
 d:'Growth plus a higher exit multiple for a larger company: the two-rung arbitrage.',
 how:'Equity in = multiple × EBITDA − debt + costs. Equity out = exit multiple × grown EBITDA − debt. A company that doubles in size can be resold to a buyer who pays a larger-company multiple.',
 run(el){LK.make(el,{intro:'Defaults: the primer’s small-cap case (EBITDA US$5.0m, 6.7× entry, US$15m debt). Illustrative.',c:[['e0','Entry EBITDA (US$m)',2,20,0.5,5,num],['m0','Entry multiple',4,12,0.1,6.7,v=>x(v,1)],['d','Debt (US$m, held flat)',0,40,1,15,num],['g','EBITDA growth a year',0,30,0.5,19.1,pct],['m1','Exit multiple',4,14,0.1,8.6,v=>x(v,1)],['T','Years',3,8,1,5,yr]],
  calc:s=>{const cost=0.39*s.e0,e1=s.e0*Math.pow(1+s.g/100,s.T),eq0=s.m0*s.e0-s.d+cost,eq1=s.m1*e1-s.d,eqF=s.m0*e1-s.d;const mo=eq1/eq0,r=Math.pow(Math.max(mo,1e-4),1/s.T)-1,moF=eqF/eq0;
   return {out:[[x(mo),'equity multiple',mo>=2.5?'good':''],[pc(r),'IRR'],[x(moF),'if resold at the entry multiple'],[f(e1,1),'exit EBITDA (US$m)']],
    chart:V.wf({r:[['Entry EV',s.m0*s.e0,'t'],['EBITDA growth',s.m0*(e1-s.e0)],['Multiple step-up',(s.m1-s.m0)*e1],['Exit EV',s.m1*e1,'t']],u:'US$m',h:230}),
    verdict:'Growth alone gives **'+x(moF)+'**; the step-up to '+f(s.m1,1)+'× takes it to **'+x(mo)+'**. The multiple rung is worth '+f(((s.m1-s.m0)*e1)/(s.m1*e1-s.m0*s.e0)*100,0)+'% of the EV gain.',
    steps:[['Equity in = m0·E0 − D + costs',f(s.m0,1)+' × '+f(s.e0,1)+' − '+s.d+' + '+f(cost,2)+' = '+f(eq0,2)],['E1 = E0(1+g)^T',f(e1,2)],['Equity out = m1·E1 − D',f(eq1,1)],['Primer check','6.7×, 19.1%, 8.6×: 4.31×; at 6.7× exit 3.20×, IRR 26.2%']]};}});}};

W.quillon={t:'Quillon LBO: rates, leverage and exit',cat:'Private equity',ch:[87],
 d:'A simplified five-year buyout: what happens when floating rates rise under a 6× capital structure.',
 how:'Debt carries SOFR plus a margin. Cash after capex and tax (a share of EBITDA) pays interest first and repays debt with the rest. Exit equity = exit multiple × EBITDA − debt left.',
 run(el){LK.make(el,{intro:'Simplified Quillon-style model, Illustrative: entry EBITDA US$160m, US$60m costs; not the cast’s exact path.',c:[['m0','Entry multiple',10,16,0.5,14,v=>x(v,1)],['L','Debt at entry (× EBITDA)',3,7.5,0.25,6,v=>x(v,2)],['sofr','Average SOFR over the hold',0,6,0.25,3.25,pct],['mg','Margin over SOFR',3,8,0.25,5.75,pct],['g','EBITDA growth a year',-5,12,0.5,5,pct],['cc','Cash conversion before interest',30,70,5,45,pct],['m1','Exit multiple',9,16,0.5,13,v=>x(v,1)]],
  calc:s=>{const E0=160;let D=s.L*E0;const D0=D,eq0=s.m0*E0+60-D0,rate=(Math.max(s.sofr,0.75)+s.mg)/100;const lab=[],intr=[],cash=[];let minI=99,E=E0;
   for(let t=1;t<=5;t++){E=E0*Math.pow(1+s.g/100,t);const I=D*rate,C=s.cc/100*E;minI=Math.min(minI,E/I);D=D+I-C;lab.push('Y'+t);intr.push(+I.toFixed(1));cash.push(+C.toFixed(1));}
   const eq1=s.m1*E-D,mo=eq1/eq0,r=mo>0?Math.pow(mo,1/5)-1:-1;
   return {out:[[x(Math.max(mo,0)),'equity multiple',mo>=2?'good':(mo<1?'bad':'')],[mo>0?pc(r):'wiped out','IRR'],[x(minI),'lowest interest cover (EBITDA ÷ interest)',minI<1.5?'bad':''],[f(D/E,1)+'×','leverage at exit']],
    chart:V.bars({l:lab,s:[{n:'Interest',d:intr,c:'r'},{n:'Cash before interest',d:cash,c:'n'}],u:'US$m a year',h:230}),
    verdict:'All-in coupon **'+pc(rate,2)+'**. Equity of '+f(eq0,0)+' becomes '+f(Math.max(eq1,0),0)+(minI<1.5?'; interest cover falls below 1.5×, the zone where sponsors inject equity or amend.':'.'),
    steps:[['Entry equity = m0·E0 + costs − D0',f(s.m0,1)+' × 160 + 60 − '+f(D0,0)+' = '+f(eq0,0)],['Coupon = max(SOFR, 0.75%) + margin',pc(rate,2)],['Debt each year: D + interest − cash','to '+f(D,0)],['Exit equity = m1·E5 − D5',f(s.m1,1)+' × '+f(E,1)+' − '+f(D,0)]]};}});}};

W.bain={t:'Growth hurdle: EBITDA growth needed for 2.5×',cat:'Private equity',ch:[88,204],
 d:'Solve for the growth a buyout now needs when multiples stop rising and debt costs more.',
 how:'Fix entry and exit multiple, leverage, rate and cash conversion; search for the EBITDA growth that delivers the target multiple in five years.',
 run(el){LK.make(el,{c:[['m0','Entry multiple',8,16,0.5,10,v=>x(v,1)],['m1','Exit multiple',8,16,0.5,12.5,v=>x(v,1)],['ds','Debt share of entry EV',20,70,5,50,pct],['i','Interest rate on debt',3,12,0.25,6,pct],['cc','Cash conversion',30,70,5,50,pct],['tg','Target equity multiple',1.5,3.5,0.1,2.5,v=>x(v,1)]],
  calc:s=>{const run=g=>{let D=s.m0*100*s.ds/100,E=100;for(let t=1;t<=5;t++){E=100*Math.pow(1+g,t);D=D-(s.cc/100*E-s.i/100*D);}return [(s.m1*E-D)/(s.m0*100*(1-s.ds/100)),D,E];};
   let lo=-0.3,hi=0.6;for(let k=0;k<100;k++){const m=(lo+hi)/2;run(m)[0]<s.tg?lo=m:hi=m;}const g=(lo+hi)/2,R=run(g);const flat=(()=>{const a=Object.assign({},s);let lo2=-0.3,hi2=0.6;const r2=gg=>{let D=s.m0*100*s.ds/100,E=100;for(let t=1;t<=5;t++){E=100*Math.pow(1+gg,t);D=D-(s.cc/100*E-s.i/100*D);}return (s.m0*E-D)/(s.m0*100*(1-s.ds/100));};for(let k=0;k<100;k++){const m=(lo2+hi2)/2;r2(m)<s.tg?lo2=m:hi2=m;}return (lo2+hi2)/2;})();
   return {out:[[pc(g,2),'EBITDA growth needed a year','good'],[pc(flat,2),'if exit multiple = entry'],[f(R[1],1),'debt left in year 5 (per 100 EBITDA)']],
    chart:V.hbar({r:[['With multiple expansion',+(g*100).toFixed(2),'','g'],['Flat multiple',+(flat*100).toFixed(2),'','r']],u:'% EBITDA growth a year',lw:180}),
    verdict:'To make **'+f(s.tg,1)+'×** the company must grow EBITDA **'+pc(g,1)+'** a year; without the multiple tailwind it needs **'+pc(flat,1)+'**.',
    steps:[['Each year D_t = D_{t−1} − (c·E_t − i·D_{t−1})','five steps'],['Equity multiple = (m1·E5 − D5) ÷ equity in','solve for g by bisection'],['Primer check (2015 case)','10×→12.5×, 50% debt, 6%: about 5.0%']]};}});}};

W.mip={t:'Management incentive plan: the option on the exit',cat:'Private equity',ch:[89,91],
 d:'Managers receive a share of equity value above a hurdle: a call option on the exit.',
 how:'Pool pays = pool share × max(0, equity value − threshold) × vested share. Below the threshold managers get nothing; above it every extra turn of multiple pays them.',
 run(el){LK.make(el,{intro:'Defaults: Quillon at exit, EBITDA US$205m, net debt US$1,155.2m, threshold US$1,465m. Illustrative.',c:[['m','Exit multiple',10,18,0.25,13,v=>x(v,2)],['th','Threshold equity value (US$m)',800,2200,5,1465,num],['p','Pool share',2,20,0.5,10,pct],['v','Vested share',0,100,5,50,pct]],
  calc:s=>{const val=m=>m*205-1155.2,pay=m=>s.p/100*Math.max(0,val(m)-s.th)*s.v/100;const xs=rng(10,18,16);const be=(s.th+1155.2)/205;
   return {out:[[f(val(s.m),1),'equity value (US$m)'],[f(pay(s.m),1),'MIP payout (US$m)','good'],[x(be),'exit multiple where the MIP starts paying']],
    chart:V.line({x:xs.map(v=>f(v,1)+'×'),s:[{n:'MIP payout (US$m)',d:xs.map(pay),c:'g'}],u:'US$m by exit multiple',dp:1,h:220,dots:1}),
    verdict:'At '+f(s.m,2)+'× the pool pays **'+f(pay(s.m),1)+'m**. Each extra turn of multiple adds '+f(s.p/100*205*s.v/100,1)+'m once above '+f(be,2)+'×.',
    steps:[['Equity = m × 205 − 1,155.2',f(val(s.m),1)],['Pool = '+s.p+'% × max(0, equity − '+s.th+') × '+s.v+'%',f(pay(s.m),2)],['Break-even multiple = (threshold + debt) ÷ EBITDA',f(be,2)]]};}});}};

W.unitr={t:'Unitranche or syndicated: all-in cost',cat:'Private equity',ch:[90,113],
 d:'Compare the yield of one private loan with a first-lien plus second-lien syndicated package.',
 how:'All-in yield solves price = Σ coupon/(1+y/4)^k + par/(1+y/4)^n, with coupon = max(SOFR, floor) + margin. A discount (OID) or fee lifts the yield most when the loan is refinanced early.',
 run(el){LK.make(el,{intro:'Defaults: Brackenvale, US$960m of debt. Option A unitranche at 98, SOFR + 5.75%. Option B: US$720m first lien at 99.5, +4.25%; US$240m second lien at 99.0, +7.25%; 2.25% arranger fee. Illustrative.',c:[['sofr','SOFR (held flat)',0,6,0.25,0,pct],['n','Years to refinancing',2,7,1,3,yr],['fx','Market flex on B',[[0,'None'],[1,'+0.50% margin and 1 point price']],0]],
  calc:s=>{const yld=(P,mg,fl)=>{const c=(Math.max(s.sofr,fl)+mg)/100/4,N=s.n*4;let lo=-0.5,hi=1;for(let k=0;k<200;k++){const y=(lo+hi)/2,q=y/4;let pv=0;for(let j=1;j<=N;j++)pv+=c/Math.pow(1+q,j);pv+=1/Math.pow(1+q,N);pv>P?lo=y:hi=y;}return (lo+hi)/2;};
   const A=yld(0.98,5.75,0.75),fxm=s.fx?0.5:0,fxp=s.fx?0.01:0;const b1=yld(0.995-0.0225-fxp,4.25+fxm,0.5),b2=yld(0.99-0.0225-fxp,7.25+fxm,0.5),B=(720*b1+240*b2)/960;
   return {out:[[pc(A,2),'Option A all-in'],[pc(B,2),'Option B blended all-in',B<A?'good':''],[f((A-B)*960,1),'cost gap a year (US$m)']],
    chart:V.hbar({r:[['A unitranche',+(A*100).toFixed(2),'','n'],['B first lien',+(b1*100).toFixed(2),'','t'],['B second lien',+(b2*100).toFixed(2),'','v'],['B blended',+(B*100).toFixed(2),'','g']],u:'all-in yield, %',lw:150}),
    verdict:'Over '+s.n+' years, Option '+(A<B?'A':'B')+' is cheaper by **'+f(Math.abs(A-B)*100,2)+'%**. Unitranche buys certainty: no flex, one lender, faster close.',
    steps:[['A: price 98, coupon max(SOFR, 0.75) + 5.75',pc(A,2)],['B1: price 99.5 − fee, +4.25'+(s.fx?' (+0.50)':''),pc(b1,2)],['B2: price 99.0 − fee, +7.25'+(s.fx?' (+0.50)':''),pc(b2,2)],['Blend 720 : 240',pc(B,2)]]};}});}};

W.exits={t:'Exit routes for Quillon: cash now versus value',cat:'Private equity',ch:[92,129],
 d:'Sale, IPO, dividend recap or continuation vehicle: what the fund receives now and in total.',
 how:'A sale turns value into cash at once. An IPO sells a small slice at a discount and leaves the rest to sell later. A recap borrows to pay a dividend and keeps the company. A continuation vehicle sells to a new fund at a set price, and some investors roll over.',
 run(el){LK.make(el,{intro:'Defaults: Quillon in June 2026, EBITDA US$205m, debt US$1,155.2m, fund owns 69.97%, cost US$1,025m. Illustrative.',c:[['m','Exit EV multiple',11,15,0.25,13,v=>x(v,2)],['d','IPO discount',5,25,1,15,pct],['p','Share-price change per sell-down',-20,20,1,0,pct],['L','Recap debt limit (× EBITDA)',5,7.5,0.25,6,v=>x(v,2)],['ro','Investors rolling into the CV',0,60,2,14,pct]],
  calc:s=>{const w=0.6997,E=s.m*205-1155.2,sale=w*(E-0.015*s.m*205);const pre=E*(1-s.d/100),sh=(w*pre-150)/(pre+400),fair=sh*(E+400-30);let later=0;for(let k=1;k<=4;k++)later+=fair/4*Math.pow(1+s.p/100,k)*0.95;const ipo0=142.5;
   const div=Math.max(0,s.L*205*0.98-1155.2)*w,cv=w*E*(1-s.ro/100);
   const rows=[['Sale',sale,sale],['IPO',ipo0,ipo0+later],['Dividend recap',div,div+w*Math.max(0,E-Math.max(0,s.L*205-1155.2))],['Continuation vehicle',cv,w*E]];
   return {out:rows.map(r=>[f(r[1],0),r[0]+': cash now (US$m)']),
    chart:V.bars({l:rows.map(r=>r[0]),s:[{n:'Cash now',d:rows.map(r=>+r[1].toFixed(0)),c:'g'},{n:'Total value',d:rows.map(r=>+r[2].toFixed(0)),c:'n'}],u:'US$m to the fund',h:240}),
    verdict:'Against a cost of US$1,025m, a sale returns **'+x(sale/1025)+'** at once. The IPO pays only '+f(ipo0,0)+'m now and leaves '+f(later,0)+'m exposed to the share price.',
    steps:[['Equity E = m × 205 − 1,155.2',f(E,1)],['Sale = 69.97% × (E − 1.5% EV fees)',f(sale,1)],['IPO stake after offering',pc(sh,2)+'; four sell-downs at 5% discount'],['Recap dividend = (L × 205 × 98% − 1,155.2) × 69.97%',f(div,1)],['CV cash = 69.97% × E × (1 − roll)',f(cv,1)]]};}});}};

W.pref={t:'Venture preferences: who gets what at exit',cat:'Private equity',ch:[93,94,114],
 d:'Liquidation preference and participation decide the payout curve for the investor and the founders.',
 how:'Non-participating: the investor takes the greater of its preference or its converted share. Participating: preference first, then its share of the rest. A cap limits participation; above it the investor converts.',
 run(el){LK.make(el,{intro:'Defaults: Harbour Robotics, US$150m for 25%. Illustrative.',c:[['P','Invested (US$m)',20,400,10,150,num],['sh','Ownership on conversion',5,50,1,25,pct],['k','Preference multiple',[[1,'1×'],[1.5,'1.5×'],[2,'2×']],1],['st','Structure',[['n','Non-participating'],['p','Participating'],['c','Participating, capped at 3×']],'n'],['V','Exit value (US$m)',50,3000,25,450,num]],
  calc:s=>{const pay=(V,st)=>{const pr=Math.min(V,s.k*s.P),cv=s.sh/100*V;if(st==='n')return Math.max(pr,cv);const part=pr+s.sh/100*(V-pr);if(st==='p')return part;return Math.max(Math.min(part,3*s.P),cv);};
   const xs=rng(0,3000,12).map(Math.round);const inv=pay(s.V,s.st);
   return {out:[[f(inv,1),'to the investor (US$m)','good'],[f(s.V-inv,1),'to founders and staff (US$m)'],[x(inv/s.P),'investor multiple'],[f(s.k*s.P/(s.sh/100),0),'exit value where non-participating converts']],
    chart:V.line({x:xs.map(v=>String(v)),s:[{n:'Chosen structure',d:xs.map(v=>pay(v,s.st)),c:'g'},{n:'Plain 1× non-participating',d:xs.map(v=>{const pr=Math.min(v,s.P);return Math.max(pr,s.sh/100*v);}),c:'n',dash:1}],u:'investor payout, US$m, by exit value',dp:0,h:230}),
    verdict:'At a US$'+s.V+'m exit the investor takes **'+pc(inv/s.V)+'** of the proceeds while owning '+s.sh+'% on conversion.',
    steps:[['Preference = min(V, k × P)',f(Math.min(s.V,s.k*s.P),1)],['Converted = share × V',f(s.sh/100*s.V,1)],['Payout under the chosen structure',f(inv,1)]]};}});}};


/* Private credit labs (C1, C3–C6, C8, C10). */
W.pcsize={t:'Private credit size: peel the layers',cat:'Private credit',ch:[99,100],
 d:'From manager capital (US$4.1tn) to US corporate loans: each step removes something a narrower measure does not count.',
 how:'Manager capital × gross share removes dry powder; × corporate share removes real estate, ABF and infrastructure; × US share gives the US figure to compare with the Federal Reserve.',
 run(el){LK.make(el,{intro:'Defaults: ACC end-2025 and the primer’s reconciliation (Primer ch. 99).',c:[['T','Manager capital (US$tn)',2,6,0.1,4.1,v=>'US$'+f(v,1)+'tn'],['g','Deployed + leverage share',60,100,0.5,82.8,pct],['c','Corporate share',30,80,1,54,pct],['u','US share',40,80,0.5,64.5,pct]],
  calc:s=>{const G=s.T*s.g/100,C=G*s.c/100,U=C*s.u/100;
   return {out:[[f(G,2)+'tn','gross invested capital'],[f(C,2)+'tn','corporate lending','good'],[f(U,2)+'tn','US corporate'],[f(s.T-G,2)+'tn','dry powder removed']],
    chart:V.hbar({r:[['L5 manager capital (ACC)',+s.T.toFixed(2),'','n'],['Gross invested',+G.toFixed(2),'','t'],['Corporate',+C.toFixed(2),'','g'],['US corporate',+U.toFixed(2),'','v'],['Fed US corporate, 2026 Q2',1.121,'','r'],['FSB narrow, top of range',2.0,'','r']],u:'US$tn',lw:190}),
    verdict:'Corporate lending of **US$'+f(C,2)+'tn** '+(C>=1.5&&C<=2.0?'sits inside':'falls outside')+' the FSB’s US$1.5–2.0tn range; US corporate US$'+f(U,2)+'tn against the Fed’s US$1.12tn.',
    steps:[['Gross = T × g',f(s.T,1)+' × '+s.g+'% = '+f(G,2)],['Corporate = gross × c',f(C,2)],['US = corporate × u',f(U,2)],['Primer check','4.1 × 82.8% × 54% = 1.83; × 64.5% = 1.18']]};}});}};

W.arrcov={t:'ARR loan: hidden EBITDA leverage and headroom',cat:'Private credit',ch:[103,105,106],
 d:'A debt-to-ARR test looks safe until the loan converts to an EBITDA test.',
 how:'Implied EBITDA leverage = (debt ÷ ARR) ÷ margin. Headroom = 1 − actual ratio ÷ covenant.',
 run(el){LK.make(el,{intro:'Defaults: Larkspur at closing (US$720m, ARR US$240m, covenant 3.25×). Illustrative.',c:[['D','Debt incl. PIK (US$m)',300,900,5,720,num],['A','ARR (US$m)',150,450,5,240,num],['k','Debt ÷ ARR covenant',2,4,0.05,3.25,v=>x(v,2)],['m','EBITDA margin at conversion',5,50,1,33,pct]],
  calc:s=>{const r=s.D/s.A,h=1-r/s.k,L=r/(s.m/100);const ms=[10,15,20,25,30,35,40,45,50];
   return {out:[[x(r),'debt ÷ ARR'],[pc(h),'headroom on ARR',h<0.1?'bad':''],[x(L,1),'implied EBITDA leverage',L>8?'bad':'']],
    chart:V.line({x:ms.map(v=>v+'%'),s:[{n:'Implied EBITDA leverage',d:ms.map(v=>r/(v/100)),c:'r'}],u:'× EBITDA by margin at conversion',dp:1,h:220,dots:1}),
    verdict:'At '+x(r)+' ARR and a '+s.m+'% margin the loan is **'+x(L,1)+'** EBITDA. ARR can fall '+pc(Math.max(h,0))+' before the revenue test fails.',
    steps:[['Debt ÷ ARR',s.D+' ÷ '+s.A+' = '+x(r)],['Implied leverage = ratio ÷ m',x(L,2)],['Headroom = 1 − ratio ÷ covenant',pc(h)],['Primer check','3.0× at 33% = 9.0×; at 50% = 6.0×; headroom at closing 7.7%']]};}});}};

W.defrate={t:'One portfolio, many default rates',cat:'Private credit',ch:[107,108],
 d:'Choose what counts as default and how to weight it: the same fund reports 1.0% to 11.0%.',
 how:'Count rate = loans in distress ÷ all loans. Value rate = their principal ÷ all principal. Loss = principal × (1 − recovery), a separate number.',
 run(el){LK.make(el,{intro:'Illustrative fund: 100 loans, US$10,000m (Primer ch. 107).',c:[['sc','What counts',[[1,'Payment defaults only'],[2,'+ restructurings'],[3,'+ non-accruals and amendment PIK']],3],['wt','Weighting',[['n','By number of loans'],['v','By value']],'n'],['r1','Recovery on payment defaults',20,90,5,50,pct],['r2','Recovery on restructurings',20,90,5,65,pct]],
  calc:s=>{const N=[2,3,6],V$=[100,250,510];let n=0,v=0;for(let i=0;i<s.sc;i++){n+=N[i];v+=V$[i];}const rate=s.wt==='n'?n:v/100;const loss=100*(1-s.r1/100)+250*(1-s.r2/100);
   return {out:[[pc(rate/100),'reported default rate','good'],[f(loss,1),'realised loss (US$m)'],[pc(loss/10000,2),'loss rate']],
    chart:V.hbar({r:[['Payment defaults',s.wt==='n'?2:1,'','n'],['+ restructurings',s.wt==='n'?5:3.5,'','t'],['+ non-accrual, PIK',s.wt==='n'?11:8.6,'','r']],u:'% default rate, '+(s.wt==='n'?'by count':'by value'),lw:150}),
    verdict:'This fund can truthfully report **'+pc(rate/100)+'**. Value rates run lower because distressed loans are smaller than average.',
    steps:[['Loans in the measure',n+' of 100'],['Principal in the measure','US$'+v+'m of US$10,000m'],['Loss = 100 × (1 − r1) + 250 × (1 − r2)',f(loss,1)],['Primer check','1.0, 2.0, 3.5, 5.0, 8.6, 11.0%; loss US$137.5m = 1.38%']]};}});}};

W.bbase={t:'ABF warehouse: borrowing base and tranche losses',cat:'Private credit',ch:[109,110,192],
 d:'Size senior and mezzanine advances on an eligible pool, then see which tranche a loss reaches.',
 how:'Borrowing base = advance rate × (eligible − excess concentrations). Each tranche loses only after everything beneath it is gone.',
 run(el){LK.make(el,{intro:'Defaults: Tidewell Lending (Primer ch. 109). Illustrative.',c:[['E','Eligible pool (US$m)',300,700,5,500,num],['X','Excess concentrations (US$m)',0,60,1,20,num],['a1','Senior advance rate',60,90,1,80,pct],['a2','Combined advance rate',70,97,1,91,pct],['L','Pool loss',0,40,0.5,10,pct]],
  calc:s=>{const adj=s.E-s.X,S=adj*s.a1/100,M=Math.max(0,adj*s.a2/100-S),Q=s.E-S-M,loss=s.E*s.L/100;const lq=Math.min(loss,Q),lm=Math.min(Math.max(0,loss-Q),M),ls=Math.max(0,loss-Q-M);
   return {out:[[f(S,1),'senior advance (US$m)'],[f(M,1),'mezzanine (US$m)'],[f(Q,1),'equity, first loss (US$m)'],[pc((M+Q)/s.E),'senior attachment','good']],
    chart:V.hbar({r:[['Equity loss',+lq.toFixed(1),'','r'],['Mezzanine loss',+lm.toFixed(1),'','t'],['Senior loss',+ls.toFixed(1),'','n']],u:'US$m lost at '+s.L+'% pool loss',lw:140}),
    verdict:'A '+s.L+'% loss (US$'+f(loss,1)+'m) '+(ls>0?'reaches the **senior** lender.':lm>0?'reaches the **mezzanine** lender.':'stays in the **equity**.'),
    steps:[['Adjusted = eligible − excess',f(adj,1)],['Senior = a1 × adjusted',f(S,1)],['Mezzanine = a2 × adjusted − senior',f(M,1)],['Attachments: senior (M+Q)/E, mezz Q/E',pc((M+Q)/s.E)+', '+pc(Q/s.E,2)],['Primer check','384.0 / 52.8 / 63.2; 23.2% and 12.64%']]};}});}};

W.verify={t:'Verifying a receivables borrowing base',cat:'Private credit',ch:[111],
 d:'Strip out sold, duplicate, ineligible and unknown invoices before applying the advance rate.',
 how:'Each control removes a different kind of bad collateral: a UCC search finds sold invoices, sorting finds duplicates, direct confirmation finds fiction, and a concentration cap limits one customer.',
 run(el){LK.make(el,{intro:'Defaults: the primer’s illustrative US$100m facility, US$95.0m drawn (Primer ch. 111).',c:[['R','Reported receivables (US$m)',100,200,1,150,num],['sold','Already sold to a factor (US$m)',0,40,1,18,num],['dup','Duplicates (US$m)',0,20,0.5,4,num],['u','Unknown to customers (share)',0,15,0.5,4,pct],['dl','Dilution reserve',0,10,0.5,3,pct]],
  calc:s=>{const base=s.R-s.sold-s.dup-10,unk=base*s.u/100,pool=base-unk,big=36,rest=pool-big,cap=Math.min(big,0.25*rest/0.75),ex=big-cap,el=pool-ex,BB=0.85*el*(1-s.dl/100),gap=BB-95;
   return {out:[[f(BB,2),'verified borrowing base (US$m)'],[f(gap,2),gap<0?'over-advance to repay (US$m)':'headroom (US$m)',gap<0?'bad':'good'],[pc(BB/s.R),'of reported receivables']],
    chart:V.wf({r:[['Reported',s.R,'t'],['Sold',-s.sold],['Duplicates',-s.dup],['Ineligible',-10],['Unknown',-unk],['Concentration',-ex],['Dilution',-el*s.dl/100],['× 85% advance',-(el*(1-s.dl/100))*0.15],['Borrowing base',BB,'t']],u:'US$m',h:240}),
    verdict:'The verified base is **US$'+f(BB,2)+'m**'+(gap<0?', so the borrower must repay US$'+f(-gap,2)+'m.':'.'),
    steps:[['After sold, duplicates, US$10.0m ineligible',f(base,2)],['Unknown at '+s.u+'%',f(unk,2)],['Largest customer US$36.0m capped at 25%','excess '+f(ex,2)],['BB = 85% × eligible × (1 − dilution)',f(BB,2)],['Primer check','US$84.96m; over-advance US$10.04m']]};}});}};

W.pig={t:'Private IG: premium, rating risk and return on capital',cat:'Private credit',ch:[112],
 d:'Split the premium over a public bond, take off the rating-risk loss and divide by the insurer’s capital.',
 how:'Net premium = illiquidity + complexity + structure − (PD gap × LGD). Capital = 2 × NAIC factor × (1 − 16.8%) at 400% ACL.',
 run(el){LK.make(el,{intro:'Defaults: the primer’s illustrative holdco note (Primer ch. 112).',c:[['l','Illiquidity (bps)',0,100,5,45,num],['cx','Complexity (bps)',0,100,5,55,num],['st','Structure (bps)',0,100,5,60,num],['pd','Excess default probability',0,1,0.01,0.34,v=>f(v,2)+'%'],['R','Recovery',30,90,0.1,62.2,pct],['fac','NAIC designation',[[0.158,'1.A (0.158%)'],[1.523,'2.B (1.523%)'],[2.168,'2.C (2.168%)'],[4.537,'3.B (4.537%)']],1.523]],
  calc:s=>{const g=s.l+s.cx+s.st,el=s.pd*(1-s.R/100)*100,net=g-el,K=2*s.fac*(1-0.168);const roc=net/100/K;
   return {out:[[f(g,0)+' bps','gross premium'],[f(net,1)+' bps','net of rating risk','good'],[pc(K/100,2),'capital, % of par'],[pc(roc),'premium ÷ capital']],
    chart:V.hbar({r:[['Illiquidity',s.l,'','n'],['Complexity',s.cx,'','t'],['Structure',s.st,'','g'],['Rating-risk loss',-+el.toFixed(1),'','r']],u:'bps',lw:130}),
    verdict:'Net premium **'+f(net,1)+' bps** on capital of '+pc(K/100,2)+' of par: a **'+pc(roc)+'** return on the capital the note uses.',
    steps:[['Gross = '+s.l+' + '+s.cx+' + '+s.st,f(g,0)+' bps'],['Loss uplift = '+s.pd+'% × '+f(100-s.R,1)+'%',f(el,1)+' bps'],['Capital = 2 × '+s.fac+'% × 0.832',pc(K/100,3)],['Primer check','160 − 12.9 = 147.1 bps; 2.53%; 58.1%']]};}});}};

W.vwar={t:'Venture loan warrant: who supplies the value',cat:'Private credit',ch:[114],
 d:'A warrant pays only above the round price; a few big exits supply almost all of it.',
 how:'Payoff = coverage × loan × max(0, exit multiple − 1). Expected value = Σ probability × payoff.',
 run(el){LK.make(el,{intro:'Defaults: the primer’s US$20m loan with 5% coverage (Primer ch. 114). Illustrative.',c:[['L','Loan (US$m)',5,50,1,20,num],['c','Warrant coverage',1,15,0.5,5,pct],['pS','Probability of a sale at 4×',0,40,1,15,pct],['pI','Probability of an IPO at 20×',0,10,0.5,2,pct]],
  calc:s=>{const cov=s.L*s.c/100,ws=cov*3,wi=cov*19,ev=s.pS/100*ws+s.pI/100*wi;const xs=[0.5,1,2,4,8,12,16,20];
   return {out:[[f(ws,2),'payoff at 4× (US$m)'],[f(wi,2),'payoff at 20× (US$m)'],[f(ev,2),'expected value (US$m)','good'],[pc(ev/s.L,2),'of principal']],
    chart:V.line({x:xs.map(v=>v+'×'),s:[{n:'Warrant payoff (US$m)',d:xs.map(v=>cov*Math.max(0,v-1)),c:'g'}],u:'US$m by exit multiple of the round price',dp:1,h:220,dots:1}),
    verdict:'Expected warrant value **US$'+f(ev,2)+'m** ('+pc(ev/s.L,2)+' of the loan). The IPO case supplies '+pc(ev>0?s.pI/100*wi/ev:0,0)+' of it.',
    steps:[['Coverage = c × L',f(cov,2)],['Payoff at 4× = coverage × 3',f(ws,2)],['Payoff at 20× = coverage × 19',f(wi,2)],['Primer check','US$0.38m (IPO) + US$0.45m (4× sales) of US$0.93m total']]};}});}};


/* Distressed labs (D1–D4). */
W.distress={t:'Distressed bond: price, recovery and time',cat:'Distressed',ch:[116],
 d:'The same recovery is a great or a poor return depending on how long it takes.',
 how:'MOIC = R ÷ P. IRR = (R ÷ P + coupon carry)^(12/m) − 1. Break-even recovery for a target r is P × (1 + r)^(m/12).',
 run(el){LK.make(el,{intro:'Defaults: the primer’s bond bought at 40 (Primer ch. 116). Illustrative.',c:[['P','Price per US$100',10,90,1,40,num],['R','Recovery per US$100',0,100,1,55,num],['m','Months to recovery',3,48,1,12,num],['r','Target return',0,30,1,15,pct]],
  calc:s=>{const mo=s.R/s.P,irr=Math.pow(mo,12/s.m)-1,be=s.P*Math.pow(1+s.r/100,s.m/12);const ms=[6,12,18,24,30,36,42,48];
   return {out:[[x(mo,2),'multiple'],[pc(irr),'annual return',irr<0?'bad':'good'],[f(be,1),'recovery needed for '+s.r+'%']],
    chart:V.line({x:ms.map(v=>v+'m'),s:[{n:'IRR at this recovery',d:ms.map(v=>100*(Math.pow(mo,12/v)-1)),c:'g'},{n:'Target',d:ms.map(()=>s.r),c:'r'}],u:'% a year by months to recovery',dp:1,h:220,dots:1}),
    verdict:'Recovery '+s.R+' on '+s.P+' after '+s.m+' months is **'+pc(irr)+'** a year; you need '+f(be,1)+' to earn '+s.r+'%.',
    steps:[['MOIC = R ÷ P',s.R+' ÷ '+s.P+' = '+x(mo,3)],['IRR = MOIC^(12/m) − 1',pc(irr)],['R* = P(1 + r)^(m/12)',f(be,1)],['Primer check','55 at 12/18/30 months: 37.5%, 23.7%, 13.6%; R* for 15%: 46.0 and 56.7']]};}});}};

W.ch11={t:'Chapter 11 waterfall: priority, gifts and the vote',cat:'Distressed',ch:[118],
 d:'Move enterprise value and the gift, and see each class’s recovery and whether the second lien vote passes.',
 how:'Plan equity = EV − exit debt. The first lien gets takeback debt plus its share of equity; the gift goes to the second lien and old equity. A class accepts with 2/3 by amount and > 1/2 by number.',
 run(el){LK.make(el,{intro:'Defaults: the primer’s illustrative debtor (Primer ch. 118). Claims: DIP US$120m, admin and priority US$50m, first lien US$770m, second lien US$300m.',c:[['EV','Enterprise value (US$m)',400,1300,10,800,num],['tb','Takeback debt to first lien (US$m)',0,500,10,230,num],['g','Equity gifted to juniors',0,20,1,10,pct],['yes','Second lien voting yes (US$m of 270)',0,270,5,170,num]],
  calc:s=>{const ex=120+s.tb,E=Math.max(0,s.EV-ex),fl=Math.min(770,s.tb+E*(1-s.g/100)+(s.g>0?0:10)),sl=E*s.g/100*0.7,eq=E*s.g/100*0.3,ok=s.yes/270>=2/3;
   return {out:[[pc(fl/770),'first lien recovery','good'],[pc(sl/300),'second lien'],[f(eq,1),'old equity (US$m)'],[ok?'Accepts':'Rejects','second lien vote ('+pc(s.yes/270)+')',ok?'good':'bad']],
    chart:V.hbar({r:[['First lien',+(100*fl/770).toFixed(1),'','n'],['Second lien',+(100*sl/300).toFixed(1),'','t'],['Unsecured',+(s.g>0?100*10/180:0).toFixed(1),'','g']],u:'% recovery',lw:110}),
    verdict:'Plan equity US$'+f(E,0)+'m. '+(ok?'The second lien accepts the gift.':'The second lien **rejects**: under cramdown its gift and old equity’s are withdrawn.'),
    steps:[['Exit debt = DIP-to-exit 120 + takeback',f(ex,0)],['Plan equity = EV − exit debt',f(E,0)],['First lien = takeback + (1 − g) × E (+ US$10m cash if no gift)',f(fl,1)],['Gift split 70/30 second lien / equity',f(sl,1)+' / '+f(eq,1)],['Primer check','strict 89.6%; gifts 82.5%, 10.5%, US$13.5m; vote 63.0% fails']]};}});}};

W.lme={t:'LME: drop-down or uptier, who loses',cat:'Distressed',ch:[120],
 d:'A majority of lenders brings US$200m of new money; see how much each structure takes from the excluded minority.',
 how:'Uptier: minority gets max(0, EV − new − exchanged) ÷ claim. Drop-down: the moved assets pay the new money and then the majority; the parent is shared pro rata.',
 run(el){LK.make(el,{intro:'Defaults: the primer’s US$1,000m first lien, majority US$600m (Primer ch. 120). Illustrative.',c:[['EV','Enterprise value at default (US$m)',300,1300,10,600,num],['a','Share of EV moved (drop-down)',10,80,5,40,pct],['typ','Structure',[['u','Uptier'],['d','Drop-down'],['p','Pro rata (benchmark)']],'d']],
  calc:s=>{const N=200,X=600,M=400;let maj,min;
   if(s.typ==='u'){const r=Math.max(0,s.EV-N);maj=Math.min(X,r);min=Math.min(M,Math.max(0,r-X));}
   else if(s.typ==='d'){const ip=s.EV*s.a/100,par=s.EV-ip,a1=Math.max(0,ip-N);maj=Math.min(X,a1+par*X/(X+M));min=Math.min(M,par*M/(X+M));}
   else{const r=Math.max(0,s.EV-N);maj=r*0.6;min=r*0.4;}
   const bm=Math.max(0,Math.min(1,(s.EV-N)/1000));
   return {out:[[pc(maj/X),'majority recovery on old loan','good'],[pc(min/M),'minority recovery',min/M<bm?'bad':''],[pc(bm),'pro rata benchmark'],[f(100*(bm-min/M),1)+'¢','minority loss vs benchmark']],
    chart:V.hbar({r:[['Majority',+(100*maj/X).toFixed(1),'','n'],['Minority',+(100*min/M).toFixed(1),'','r'],['Pro rata',+(100*bm).toFixed(1),'','t']],u:'cents per US$1 of old loan',lw:100}),
    verdict:'At EV US$'+s.EV+'m the minority recovers **'+pc(min/M)+'** against '+pc(bm)+' pro rata.',
    steps:[['New money first',N],['Majority US$600m, minority US$400m',''],['Majority recovery',f(maj,1)],['Minority recovery',f(min,1)],['Primer check','drop-down EV 600: 42.7¢ / 36¢; uptier EV 900: 100% / 25¢']]};}});}};

W.rescue={t:'Rescue loan: the four currencies of return',cat:'Distressed',ch:[122],
 d:'Cash interest, PIK, fees and warrants: see which one makes the return, and what default does.',
 how:'Solve for the IRR on the cash actually funded: 200 × (1 − OID) out; cash interest on a growing balance; balance × (1 + exit fee) plus warrant value at maturity.',
 run(el){LK.make(el,{intro:'Defaults: the primer’s US$200m three-year rescue loan (Primer ch. 122). Illustrative.',c:[['c','Cash interest',0,14,0.5,8,pct],['k','PIK interest',0,8,0.5,4,pct],['o','OID (points)',0,8,0.5,3,num],['e','Exit fee',0,5,0.5,2,pct],['eq','Equity value at year 3 (US$m)',0,1000,25,0,num]],
  calc:s=>{const P=200;let B=P,cf=[-P*(1-s.o/100)];for(let t=1;t<=3;t++){const ci=B*s.c/100;B*=1+s.k/100;cf.push(ci+(t===3?B*(1+s.e/100)+0.05*s.eq:0));}
   const npv=r=>cf.reduce((a,v,t)=>a+v/Math.pow(1+r,t),0);let lo=-0.9,hi=1;for(let i=0;i<100;i++){const m=(lo+hi)/2;npv(m)>0?lo=m:hi=m;}const irr=lo,mo=cf.slice(1).reduce((a,v)=>a+v,0)/-cf[0];
   const B2=P*Math.pow(1+s.k/100,2),dcf=[-P*(1-s.o/100),P*s.c/100,0,0.6*B2];const n2=r=>dcf.reduce((a,v,t)=>a+v/Math.pow(1+r,t),0);lo=-0.9;hi=1;for(let i=0;i<100;i++){const m=(lo+hi)/2;n2(m)>0?lo=m:hi=m;}
   return {out:[[pc(irr),'IRR if repaid at year 3','good'],[x(mo,2),'multiple'],[pc(lo),'IRR if it defaults (60% recovery)','bad']],
    chart:V.bars({l:['Year 0','Year 1','Year 2','Year 3'],s:[{n:'Cash flow to lender (US$m)',d:cf,c:'n'}],u:'US$m',dp:1,h:210}),
    verdict:'All-in **'+pc(irr)+'** against a '+(s.c+s.k)+'% coupon; '+(s.eq>0?'warrants add '+f(0.05*s.eq,1)+'m.':'set the equity value to see the warrants.'),
    steps:[['Funded = 200 × (1 − OID)',f(-cf[0],1)],['Balance at year 3',f(B,1)],['Final payment incl. exit fee and warrants',f(cf[3],1)],['Primer check','13.9% (1.44×); US$800m equity 19.3%; default −9.7%']]};}});}};


/* Secondaries labs (X2, X3). */
W.cvsplit={t:'Continuation vehicle: sources, uses and ownership',cat:'Secondaries',ch:[129,130],
 d:'Set the price, the roll share and the new money; see cash to sellers, primary capital and leverage.',
 how:'Primary capital = new money − cash to sellers − costs. CV ownership = (stake + primary) ÷ (pre-money equity + primary). Costs = 1.5% adviser fee on new money + US$5.0m.',
 run(el){LK.make(el,{intro:'Defaults: Quillon Health Services, June 2026 (Primer ch. 129). Illustrative.',c:[['p','Price, % of reference value',85,110,0.5,100,pct],['r','LPs who roll',0,50,1,14,pct],['N','New money (US$m)',900,1500,10,1200,num]],
  calc:s=>{const S=1054.8*s.p/100,R=S*s.r/100,sell=S-R,C=0.015*s.N+5,K=s.N-sell-C,E=1507.6*s.p/100,own=(S+K)/(E+K),nd=(1155.2-Math.max(0,K-2.24))/205;
   return {out:[[f(sell,1),'cash to sellers (US$m)'],[f(K,1),'primary capital (US$m)',K<0?'bad':'good'],[pc(own,2),'CV ownership'],[x(nd,2),'net debt ÷ EBITDA']],
    chart:V.hbar({r:[['Cash to sellers',+sell.toFixed(1),'','n'],['Rollers’ interests',+R.toFixed(1),'','t'],['Costs',+C.toFixed(1),'','r'],['Primary capital',+Math.max(0,K).toFixed(1),'','g']],u:'US$m uses of funds',lw:130}),
    verdict:K<0?'New money does not cover the sellers: raise more or lower the price.':'Primary capital **US$'+f(K,1)+'m** ('+pc(K/S)+' of the price) cuts net debt to '+x(nd,2)+' EBITDA.',
    steps:[['Stake = 1,054.8 × price',f(S,1)],['Sellers = stake × (1 − roll)',f(sell,1)],['Costs = 1.5% × N + 5.0',f(C,1)],['K = N − sellers − costs',f(K,1)],['Primer check','907.2 / 269.8 / 74.53%; 5.64× → 4.33×']]};}});}};

W.gpstake={t:'Valuing a GP stake: FRE, carry and balance sheet',cat:'Secondaries',ch:[131],
 d:'Discount a manager’s fee earnings and carry separately and compare with the price.',
 how:'FRE grows g₁ to 2030 and g₂ to 2035, is discounted at r_F with a terminal multiple M_F. Carry (US$109.9m for 15%) and balance sheet (US$1,100m) scale with the stake.',
 run(el){LK.make(el,{intro:'Defaults: a 15% stake in Harbourstone Capital (Primer ch. 131). Illustrative.',c:[['s','Stake',5,30,1,15,pct],['g1','FRE growth 2026–30',0,12,0.5,6,pct],['rF','FRE discount rate',8,18,0.5,12,pct],['M','Terminal FRE multiple',8,22,0.5,15,v=>x(v,1)],['P','Price (US$m)',500,3000,25,1500,num]],
  calc:s=>{let f0=625,pv=0,F=[];for(let t=1;t<=10;t++){f0*=1+(t<=5?s.g1:4)/100;F.push(f0);pv+=s.s/100*f0/Math.pow(1+s.rF/100,t);}const tv=s.M*s.s/100*F[9]/Math.pow(1+s.rF/100,10),fre=pv+tv,cy=109.9*s.s/15,bs=1100*s.s/100,Val=fre+cy+bs;
   return {out:[[f(Val,1),'stake value (US$m)','good'],[pc(s.P/Val),'price ÷ value',s.P>Val?'bad':''],[x(s.P/(625*s.s/100),1),'price ÷ 2025 FRE share'],[f(s.P/(s.s/100)/1000,1)+'bn','implied firm value']],
    chart:V.hbar({r:[['FRE (years 1–10)',+pv.toFixed(1),'','n'],['FRE terminal value',+tv.toFixed(1),'','t'],['Carry',+cy.toFixed(1),'','g'],['Balance sheet',+bs.toFixed(1),'','v']],u:'US$m present value',lw:140}),
    verdict:'Value **US$'+f(Val,1)+'m**; the terminal value is '+pc(tv/fre,0)+' of the FRE stream.',
    steps:[['2026 FRE = 625 × (1 + g₁)',f(F[0],1)],['2035 FRE',f(F[9],1)],['FRE stream = PV(years 1–10) + terminal',f(pv,1)+' + '+f(tv,1)],['+ carry + balance sheet',f(cy,1)+' + '+f(bs,1)],['Primer check','1,422.3 + 109.9 + 165.0 = US$1,697.2m; price 88.4%, 16.0×, US$10.0bn']]};}});}};

W.secattr={t:'Secondaries return: growth, discount, deferral, leverage, fees',cat:'Secondaries',ch:[132],
 d:'Build a secondaries fund’s net IRR layer by layer.',
 how:'NAV grows g and distributes 15/20/25/30% then the rest at year 5. Price p; a share δ is paid a year later; a facility of 20% of price at 7% is repaid at year 2; 1% fee on price and 12.5% carry over an 8% preferred return.',
 run(el){LK.make(el,{intro:'Defaults: the primer’s US$1,000m NAV portfolio (Primer ch. 132). Illustrative.',c:[['g','NAV growth',0,15,0.5,8,pct],['p','Price, % of NAV',60,105,1,85,pct],['d','Deferred a year',0,50,5,30,pct],['l','Fund facility, % of price',0,40,5,20,pct]],
  calc:s=>{const IRR=cf=>{let lo=-0.9,hi=2;for(let i=0;i<120;i++){const m=(lo+hi)/2;cf.reduce((a,v,t)=>a+v/Math.pow(1+m,t),0)>0?lo=m:hi=m;}return lo;};
   let N=1000;const D=[];[.15,.2,.25,.3].forEach(r=>{N*=1+s.g/100;const d=N*r;D.push(d);N-=d;});N*=1+s.g/100;D.push(N);
   const lay=(p,dd,ll,fees)=>{const P=p*1000,L=ll*P;const cf=[-P*(1-dd)+L,...D];cf[1]-=P*dd+L*0.07;cf[2]-=L*1.07;if(!fees)return [IRR(cf),cf.slice(1).reduce((a,v)=>a+v,0)/P+ (cf[0]<0?0:0)];const c2=cf.slice();for(let t=1;t<=5;t++)c2[t]-=0.01*P;const prof=c2.reduce((a,v,t)=>a+(t?v:0),0)-P+L*0+0;const pr=c2.slice(1).reduce((a,v)=>a+v,0)-P*(1-dd)-P*dd+L-L;const carry=IRR(c2)>0.08?0.125*Math.max(0,c2.slice(1).reduce((a,v)=>a+v,0)+c2[0]+P*dd*0):0;c2[5]-=carry;return [IRR(c2),(D.reduce((a,v)=>a+v,0)-L*0.14-0.05*P-carry)/P,carry];};
   const a=lay(1,0,0),b=lay(s.p/100,0,0),c=lay(s.p/100,s.d/100,0),e=lay(s.p/100,s.d/100,s.l/100),n=lay(s.p/100,s.d/100,s.l/100,1);
   const L=['Growth (par)','+ discount','+ deferral','+ facility','Net of fees'],v=[a,b,c,e,n].map(z=>100*z[0]);
   return {out:[[pc(n[0]),'net IRR to investors','good'],[x(n[1],2),'net multiple'],[pc(e[0]),'gross IRR'],[f(n[2],1),'carry (US$m)']],
    chart:V.hbar({r:L.map((k,i)=>[k,+v[i].toFixed(1),'',['t','n','g','v','r'][i]]),u:'% IRR after each layer',lw:120}),
    verdict:'Net **'+pc(n[0])+'**: growth '+f(v[0],1)+', discount +'+f(v[1]-v[0],1)+', deferral +'+f(v[2]-v[1],1)+', facility +'+f(v[3]-v[2],1)+', fees '+f(v[4]-v[3],1)+' points.',
    steps:[['Distributions',D.map(z=>f(z,1)).join(', ')],['IRR at par',pc(a[0])],['At price p',pc(b[0])],['With deferral, facility',pc(c[0])+', '+pc(e[0])],['Primer check','8.0, 13.4, 14.7, 15.9, net 13.0%; 1.40×; carry US$48.9m']]};}});}};


/* Real asset labs (R2–R6). */
W.reitgap={t:'Listed vs private property: the pricing gap',cat:'Real assets',ch:[136],
 d:'Compare a REIT-implied cap rate with an appraisal cap rate, and unsmooth an appraisal return.',
 how:'Value per US$1 of NOI = 1 ÷ cap rate. Gap = 1 − c_private ÷ c_REIT. Geltner: r = (r* − α r*₋₁) ÷ (1 − α).',
 run(el){LK.make(el,{intro:'Defaults: September 2022, Nareit and NCREIF NPI (Primer ch. 136).',c:[['cr','REIT-implied cap rate',3,9,0.01,5.97,v=>f(v,2)+'%'],['cp','Appraisal cap rate',2.5,8,0.01,3.82,v=>f(v,2)+'%'],['r1','Reported return this quarter',-10,10,0.5,-2,pct],['r0','Reported return last quarter',-10,10,0.5,1,pct],['a','Smoothing weight α',0,0.8,0.05,0.5,v=>f(v,2)]],
  calc:s=>{const vr=100/s.cr,vp=100/s.cp,gap=1-s.cp/s.cr,tr=(s.r1-s.a*s.r0)/(1-s.a);
   return {out:[['US$'+f(vr,2),'REIT value per US$1 NOI'],['US$'+f(vp,2),'appraised value per US$1 NOI'],[pc(gap),'fall needed to match REITs',gap>0.1?'bad':''],[f(tr,1)+'%','unsmoothed return this quarter']],
    chart:V.hbar({r:[['REIT-implied',+vr.toFixed(2),'','n'],['Appraisal',+vp.toFixed(2),'','t']],u:'$ of value per US$1 of NOI',lw:110}),
    verdict:'Appraisals value rent **'+pc(Math.abs(gap))+'** '+(gap>0?'above':'below')+' the stock market; the unsmoothed quarter is '+f(tr,1)+'%, not '+s.r1+'%.',
    steps:[['1 ÷ c_REIT, 1 ÷ c_private',f(vr,2)+', '+f(vp,2)],['Gap = 1 − c_p ÷ c_R',pc(gap)],['Geltner',f(s.r1,1)+' − '+s.a+' × '+f(s.r0,1)+' ÷ '+f(1-s.a,2)+' = '+f(tr,1)],['Primer check','US$16.75 and US$26.18; 36% gap']]};}});}};

W.bridgeln={t:'Bridge loan under stress: covenants and the extension test',cat:'Real assets',ch:[137],
 d:'Cut NOI and push up the cap rate; see LTV, debt yield, DSCR and the paydown needed to extend.',
 how:'LTV = L ÷ VA; debt yield = NOI ÷ L; DSCR = NOI ÷ interest. Max loan at extension = min(70% × VA, NOI ÷ 8%).',
 run(el){LK.make(el,{intro:'Defaults: the primer’s US$70m apartment bridge loan (Primer ch. 137). Illustrative.',c:[['dn','Fall in NOI',0,40,1,10,pct],['c','Exit cap rate',5,9,0.05,6.75,v=>f(v,2)+'%'],['m','Margin over SOFR 3.92%',2,5,0.05,3,pct]],
  calc:s=>{const L=70,N=6*(1-s.dn/100),VA=N/(s.c/100),i=L*(3.92+s.m)/100,ltv=L/VA,dy=N/L,ds=N/i,mx=Math.min(0.7*VA,N/0.08),pd=Math.max(0,L-mx),eq=VA-L;
   return {out:[[pc(ltv),'LTV',ltv>0.8?'bad':''],[pc(dy,2),'debt yield',dy<0.075?'bad':''],[x(ds,2),'DSCR'],[f(pd,1),'paydown to extend (US$m)',pd>Math.max(0,eq)?'bad':'']],
    chart:V.hbar({r:[['Value',+VA.toFixed(1),'','n'],['Loan',L,'','r'],['Max loan: 70% LTV',+(0.7*VA).toFixed(1),'','t'],['Max loan: 8% debt yield',+(N/0.08).toFixed(1),'','g']],u:'US$m',lw:150}),
    verdict:'Value US$'+f(VA,1)+'m; the borrower must pay in **US$'+f(pd,1)+'m** to extend'+(eq<pd?', more than its US$'+f(Math.max(0,eq),1)+'m of equity.':'.'),
    steps:[['NOI = 6.0 × (1 − fall)',f(N,2)],['Value = NOI ÷ cap rate',f(VA,1)],['Interest = 70 × rate',f(i,2)],['Max loan = min(0.7V, NOI ÷ 8%)',f(mx,1)],['Primer check','US$80.0m; 87.5%, 7.71%, 1.11×; paydown US$14.0m']]};}});}};

W.rab={t:'Regulated water company: what equity earns',cat:'Real assets',ch:[139],
 d:'Change gearing, inflation, the cost of debt and performance; see the equity return.',
 how:'Equity earnings = RCV × allowed return + RCV × inflation − debt × rate + 50% of totex out/under-performance + ODIs.',
 run(el){LK.make(el,{intro:'Defaults: Harrowmere Water, £5,000m RCV, PR24 allowed return 4.03% real (Primer ch. 139). Illustrative.',c:[['g','Gearing',40,80,1,70,pct],['pi','CPIH inflation',0,6,0.25,3,pct],['i','Cost of debt',3,8,0.1,5.2,pct],['tx','Totex saving (+) or overspend (−) £m',-100,100,5,0,num],['od','ODI reward or penalty £m',-50,50,5,0,num]],
  calc:s=>{const R=5000,al=R*0.0403,ix=R*s.pi/100,D=R*s.g/100,E=R-D,int=D*s.i/100,earn=al+ix-int+0.5*s.tx+s.od,re=earn/E;
   return {out:[[pc(re),'equity return',re<0.04?'bad':'good'],['£'+f(earn,1)+'m','equity earnings'],['£'+f(ix,0)+'m','of which indexation (not cash)'],['£'+f(al-int+0.5*s.tx+s.od,1)+'m','cash earnings']],
    chart:V.wf({r:[['Allowed return',+al.toFixed(1),'t'],['Indexation',+ix.toFixed(1)],['Interest',-+int.toFixed(1)],['Totex share',+(0.5*s.tx).toFixed(1)],['ODIs',s.od],['Equity earnings',+earn.toFixed(1),'t']],u:'£m',h:230}),
    verdict:'Equity of £'+f(E,0)+'m earns **'+pc(re)+'**; '+pc(ix/Math.max(earn,1),0)+' of it is indexation, which is not cash.',
    steps:[['Allowed = 4.03% × 5,000',f(al,1)],['Indexation = RCV × CPIH',f(ix,0)],['Interest = debt × rate',f(int,1)],['Primer check','55%: 9.26%; 70%: 11.3%; good year 13.3%; bad year 1.3%']]};}});}};

W.takeout={t:'Data centre take-out: lending against the lease',cat:'Real assets',ch:[141,142],
 d:'Appraise the leased campus and size the ABS; see the cash returned to equity before a dollar of rent.',
 how:'Value = NOI ÷ cap rate. ABS = advance × value. Cash-out = ABS × (1 − 1.5%) − construction loan. DSCR = NOI ÷ ABS interest.',
 run(el){LK.make(el,{intro:'Defaults: the primer’s 100MW campus, cost US$1,200m, construction loan US$811.6m (Primer ch. 141). Illustrative.',c:[['N','First-year NOI (US$m)',70,140,0.01,104.76,num],['c','Appraisal cap rate',5,8,0.05,6.5,v=>f(v,2)+'%'],['a','ABS advance rate',50,75,1,65,pct],['k','ABS coupon',4,8,0.1,6,pct]],
  calc:s=>{const VA=s.N/(s.c/100),A=VA*s.a/100,co=A*0.985-811.6,ds=s.N/(A*s.k/100),dy=s.N/A;
   return {out:[[f(VA,1),'appraised value (US$m)'],[f(A,1),'ABS (US$m)'],[f(co,1),'cash-out to equity (US$m)',co<0?'bad':'good'],[x(ds,2),'DSCR']],
    chart:V.hbar({r:[['Build cost',1200,'','n'],['Appraised value',+VA.toFixed(1),'','t'],['ABS',+A.toFixed(1),'','g'],['Construction loan',811.6,'','r']],u:'US$m',lw:130}),
    verdict:'The ABS is **'+pc(A/1200,0)+'** of cost and returns US$'+f(co,1)+'m of the US$420m equity at completion.',
    steps:[['VA = NOI ÷ c',f(VA,1)],['ABS = a × VA',f(A,1)],['Cash-out = 0.985 × ABS − 811.6',f(co,1)],['Debt yield = NOI ÷ ABS',pc(dy)],['Primer check','US$1,611.7m; US$1,047.6m; US$220.2m; 1.67×; 10.0%']]};}});}};

W.stream={t:'Silver stream: deposit, deliveries and price',cat:'Real assets',ch:[143],
 d:'Pay US$750m for 25% of payable silver (15% after 40Moz) at 20% of spot; see the IRR under any flat price.',
 how:'Cash each year = ounces delivered × price × (1 − 20%). Payable silver 10.8Moz a year for ten years, then 8.1Moz.',
 run(el){LK.make(el,{intro:'Defaults: the primer’s Mine A stream (Primer ch. 143). Illustrative; no inflation.',c:[['p1','Silver price, year 1 ($/oz)',15,120,1,45,num],['p','Silver price, years 2–20 ($/oz)',15,120,1,45,num],['v','Production vs plan',50,120,5,100,pct],['D','Deposit (US$m)',400,1200,10,750,num]],
  calc:s=>{let cum=0,tot=0;const cf=[-s.D],ann=[];for(let y=1;y<=20;y++){const pay=(y<=10?10.8:8.1)*s.v/100;let a;if(cum>=40)a=pay*0.15;else{a=pay*0.25;if(cum+a>40)a=(40-cum)+(pay-(40-cum)/0.25)*0.15;}cum+=a;tot+=a;const c=a*(y===1?s.p1:s.p)*0.8;cf.push(c);ann.push(c);}
   let lo=-0.9,hi=2;for(let i=0;i<120;i++){const m=(lo+hi)/2;cf.reduce((A,v,t)=>A+v/Math.pow(1+m,t),0)>0?lo=m:hi=m;}const sum=ann.reduce((A,v)=>A+v,0);let cu=-s.D,pb='never';for(let t=0;t<20;t++){cu+=ann[t];if(cu>=0){pb='year '+(t+1);break;}}
   return {out:[[pc(lo),'streamer IRR',lo<0.05?'bad':'good'],[x(sum/s.D,2),'cash ÷ deposit'],[f(tot,1)+'Moz','ounces delivered'],[pb,'payback']],
    chart:V.bars({l:ann.map((_,i)=>'Y'+(i+1)),s:[{n:'Cash to streamer (US$m)',d:ann,c:'g'}],u:'US$m',dp:0,h:200}),
    verdict:'At US$'+s.p+' the stream returns **'+pc(lo)+'** and pays back in '+pb+'.',
    steps:[['Years 1–10: 10.8 × 25%','2.70Moz a year at plan'],['Threshold 40Moz then 15%','crossed in year 17 at plan'],['Total cash',f(sum,0)],['Primer check','US$45: 10.0%, 2.13×, year 8; low 4.4%; high 17.8%; −20% volume 7.1%']]};}});}};


/* Hedge fund labs (HF1–HF7). */
W.feemodel={t:'Two fee models: 1.5 and 20 against pass-through',cat:'Hedge funds',ch:[147,153],
 d:'Set each fund’s gross return and costs; see what the investor keeps and the break-even.',
 how:'Classic: net = G − m − p(G − m). Pass-through: net = (1 − p)(G − c). Break-even: G_platform = net_classic ÷ (1 − p) + c.',
 run(el){LK.make(el,{intro:'Defaults: Kestrel against an illustrative platform, US$100m each (Primer ch. 147).',c:[['g1','Kestrel gross return',-10,40,0.5,10,pct],['m','Kestrel management fee',0,3,0.1,1.5,pct],['g2','Platform gross return',-10,40,0.5,20,pct],['c','Platform pass-through costs',0,12,0.1,6.8,pct],['p','Performance fee (both)',0,30,1,20,pct]],
  calc:s=>{const p=s.p/100,n1=s.g1-s.m-Math.max(0,p*(s.g1-s.m)),n2=(s.g2-s.c)-Math.max(0,p*(s.g2-s.c)),be=n1/(1-p)+s.c,k1=s.g1>0?n1/s.g1:0,k2=s.g2>0?n2/s.g2:0;
   return {out:[['US$'+f(n1,2)+'m','Kestrel net on US$100m',n1<0?'bad':''],['US$'+f(n2,2)+'m','platform net on US$100m',n2<0?'bad':''],[pc(k1),'Kestrel investor keeps'],[pc(k2),'platform investor keeps'],[f(be,1)+'%','platform break-even gross']],
    chart:V.hbar({r:[['Kestrel: fees',+(s.g1-n1).toFixed(2),'','r'],['Kestrel: investor',+n1.toFixed(2),'','g'],['Platform: costs and fees',+(s.g2-n2).toFixed(2),'','r'],['Platform: investor',+n2.toFixed(2),'','g']],u:'US$m on US$100m',lw:150}),
    verdict:(n2>n1?'The platform wins':'Kestrel wins')+' by **US$'+f(Math.abs(n2-n1),2)+'m**; the platform must earn '+f(be,1)+'% gross to match.',
    steps:[['Kestrel fees = m + p(G − m)',f(s.g1-n1,2)],['Platform costs + p(G − c)',f(s.g2-n2,2)],['Break-even = net₁ ÷ (1 − p) + c',f(be,1)+'%'],['Primer check','US$6.8m (68%); US$10.56m (52.8%); 15.3%']]};}});}};

W.lsexp={t:'Long/short exposure and what the fee is charged on',cat:'Hedge funds',ch:[148],
 d:'Size the long and short books and their betas; split a year’s return into cash, market and stock picking.',
 how:'Gross = L + S; net = L − S; beta-adjusted = L β_L − S β_S. Fees = m + p(G − m), charged on every part of the gain.',
 run(el){LK.make(el,{intro:'Defaults: Kestrel (Primer ch. 148); return split for 2025. Illustrative.',c:[['L','Long book % NAV',50,200,5,120,pct],['S','Short book % NAV',0,200,5,80,pct],['bL','Long beta',0.5,1.8,0.05,1.1,v=>f(v,2)],['bS','Short beta',0.5,1.8,0.05,1.05,v=>f(v,2)],['a','Stock-specific return',-10,15,0.1,4.63,pct],['mk','Market + cash + factors',-20,30,0.1,9.92,pct]],
  calc:s=>{const G=s.L+s.S,N=s.L-s.S,Nb=s.L*s.bL-s.S*s.bS,gr=s.a+s.mk,fee=1.5+Math.max(0,0.2*(gr-1.5)),net=gr-fee;
   return {out:[[f(G,0)+'%','gross exposure'],[f(N,0)+'%','net exposure'],[f(Nb,0)+'%','beta-adjusted net',Nb>N+5?'bad':''],[pc(s.a>0?fee/s.a:0,0),'fees ÷ stock-specific gain',fee>s.a?'bad':'']],
    chart:V.hbar({r:[['Long book',s.L,'','g'],['Short book',-s.S,'','r'],['Net',N,'','n'],['Beta-adjusted net',+Nb.toFixed(1),'','t']],u:'% of NAV',lw:130}),
    verdict:'Net '+f(N,0)+'% is really **'+f(Nb,0)+'%** of market risk; fees of '+f(fee,2)+' points take '+pc(s.a>0?fee/s.a:0,0)+' of the stock-picking gain.',
    steps:[['Gross, net','L + S, L − S'],['Beta-adjusted','L β_L − S β_S = '+f(Nb,1)+'%'],['Fees on US$100m','1.5 + 0.2 × (G − 1.5) = '+f(fee,2)],['Investor net',f(net,2)+'%'],['Primer check','200%, 40%, 48%; fees US$4.11m = 89% of US$4.63m']]};}});}};

W.basis={t:'Treasury basis trade: leverage, return and the margin call',cat:'Hedge funds',ch:[150],
 d:'Set the spread, haircut and margin; see equity, leverage, return on equity and the stress call.',
 how:'Equity = haircut × bonds + IM × futures + buffer. ROE = (implied repo − repo) × bonds ÷ equity. Stress call = Δhaircut × bonds + ΔIM × futures + mark-to-market.',
 run(el){LK.make(el,{intro:'Defaults: the primer’s US$1bn 10-year basis trade, bonds US$985m (Primer ch. 150). Illustrative.',c:[['sp','Implied repo − repo (bp)',0,60,1,20,num],['h','Repo haircut',0,6,0.25,2,pct],['im','Futures initial margin',1,6,0.25,2,pct],['h2','Stress haircut',0,10,0.25,5,pct],['im2','Stress initial margin',1,8,0.25,3.5,pct],['mt','Bond cheapens vs futures (points)',0,3,0.05,0.75,num]],
  calc:s=>{const A=985,E=A*s.h/100+A*s.im/100+A*0.005,lev=A/E,roe=s.sp/1e4*A/E,call=A*(s.h2-s.h)/100+A*(s.im2-s.im)/100+s.mt*10;
   return {out:[['US$'+f(E,1)+'m','equity in the trade'],[x(lev,0),'leverage'],[pc(roe),'return on equity'],['US$'+f(call,1)+'m','stress call',call>E?'bad':''],[x(call/E,2),'call ÷ equity',call>E?'bad':'']],
    chart:V.hbar({r:[['Haircut add-on',+(A*(s.h2-s.h)/100).toFixed(1),'','r'],['Initial margin add-on',+(A*(s.im2-s.im)/100).toFixed(1),'','r'],['Mark-to-market',+(s.mt*10).toFixed(1),'','r'],['Equity in the trade',+E.toFixed(1),'','n']],u:'US$m',lw:150}),
    verdict:'At '+x(lev,0)+' leverage the trade earns **'+pc(roe)+'** on equity; a stress needs US$'+f(call,1)+'m, '+x(call/E,2)+' its equity.',
    steps:[['Equity = h·A + IM·A + 0.5%·A',f(E,1)],['ROE = spread × A ÷ E',pc(roe)],['Call','Δh·A + ΔIM·A + MTM = '+f(call,1)],['Primer check','US$44.3m, 22×, 4.4%; call US$51.8m = 1.17×']]};}});}};

W.mergarb={t:'Merger arbitrage: implied odds and the cost of delay',cat:'Hedge funds',ch:[151],
 d:'Set the bid, the price, the fall-back and the timetable; see the spread, implied probability and expected gain.',
 how:'p = (P₀(1 + rT) − P_fail) ÷ (P_deal − P_fail). Expected value = q P_deal + (1 − q) P_fail.',
 run(el){LK.make(el,{intro:'Defaults: the primer’s US$50 cash bid (Primer ch. 151). Illustrative.',c:[['D','Deal price',20,250,0.5,50,num],['P','Target price now',15,250,0.1,47.5,num],['F','Fall-back price',5,200,0.5,38,num],['T','Months to close',1,30,1,9,num],['r','Cost of carry',0,8,0.25,4,pct],['q','Your completion probability',50,100,1,95,pct]],
  calc:s=>{const T=s.T/12,sp=(s.D-s.P)/s.P,ann=sp/T,p0=(s.P-s.F)/(s.D-s.F),fw=s.P*(1+s.r/100*T),p1=(fw-s.F)/(s.D-s.F),ev=s.q/100*s.D+(1-s.q/100)*s.F,eg=(ev-s.P)/s.P,cash=s.r/100*T,rr=(s.P-s.F)/Math.max(0.01,s.D-s.P);
   return {out:[[pc(ann),'spread, a year'],[pc(p1),'market-implied odds (with carry)'],[pc(eg),'your expected gain',eg<cash?'bad':'good'],[f(rr,1)+' : 1','loss if broken ÷ gain if closed']],
    chart:V.hbar({r:[['Gain if the deal closes',+(s.D-s.P).toFixed(2),'','g'],['Loss if it breaks',-+(s.P-s.F).toFixed(2),'','r'],['Your expected gain',+(ev-s.P).toFixed(2),'','n']],u:'$ a share',lw:150}),
    verdict:'The market prices **'+pc(p1)+'** odds; at your '+s.q+'% the trade '+(eg>cash?'beats':'trails')+' cash ('+pc(eg)+' vs '+pc(cash)+').',
    steps:[['Spread = (D − P) ÷ P',pc(sp)],['Odds ignoring time',pc(p0)],['Forward = P(1 + rT)','US$'+f(fw,2)],['Expected value','US$'+f(ev,2)],['Primer check','7.02% simple; 79.2% and 91.0%; US$49.40; 15 months: 4.2%']]};}});}};

W.litig={t:'Litigation finance: one case against a portfolio',cat:'Specialty assets',ch:[158],
 d:'Change outcome odds and timing; see the expected multiple, IRR and chance of losing money.',
 how:'E[M] = Σ weight × (p_settle M_settle + p_win M_win × collection). IRR from the average time to proceeds.',
 run(el){LK.make(el,{intro:'Defaults: the primer’s 25-case, US$100m book (Primer ch. 158). Illustrative; loss chance by normal approximation.',c:[['ps','Commercial settle probability',20,80,1,50,pct],['pw','Commercial trial-win probability',0,40,1,20,pct],['col','Arbitration award collection',30,100,5,70,pct],['t','Average years to proceeds',1.5,8,0.1,3.74,v=>f(v,2)],['n','Cases in the book',1,50,1,25,num]],
  calc:s=>{const mc=s.ps/100*2+s.pw/100*3,mp=1.6,ma=0.25*2+0.35*4*s.col/100,M=(30*mc+40*mp+30*ma)/100,irr=Math.pow(M,1/s.t)-1,sd=1.45/Math.sqrt(s.n),z=(1-M)/sd,ph=0.5*(1+Math.tanh(z*0.7978845608*(1+0.044715*z*z)));
   return {out:[[x(M,2),'expected multiple'],[pc(irr),'expected IRR (single-date approx.)'],[pc(ph),'chance of losing money ('+s.n+' cases)',ph>0.1?'bad':'good'],[x(mc,2),'commercial case multiple']],
    chart:V.hbar({r:[['Commercial (US$30m)',+(30*mc).toFixed(1),'','g'],['Patent (US$40m)',+(40*mp).toFixed(1),'','g'],['Arbitration (US$30m)',+(30*ma).toFixed(1),'','g'],['Capital',100,'','n']],u:'expected proceeds, US$m',lw:140}),
    verdict:'Expected **'+x(M,2)+'** over '+f(s.t,1)+' years is '+pc(irr)+' a year; with '+s.n+' cases the chance of a loss is about '+pc(ph,0)+'.',
    steps:[['Commercial','p_s × 2.0 + p_w × 3.0 = '+f(mc,2)],['Arbitration','0.25 × 2.0 + 0.35 × 4.0 × c = '+f(ma,2)],['IRR = M^(1/t) − 1',pc(irr)],['Primer check','1.56×, 13.1%; simulated loss chance 2.9% (25 cases), 22.4% (5 cases)']]};}});}};


/* Industry measurement labs (N1–N4). */
W.cagr={t:'Industry growth: compound rate and the forecast test',cat:'Industry data',ch:[162],
 d:'Set start and end size and the years between; see the growth rate and what it implies for 2030.',
 how:'g = (A_T ÷ A_0)^(1/T) − 1. Projection = A_T × (1 + g′)^n.',
 run(el){LK.make(el,{intro:'Defaults: Preqin private capital plus hedge funds, US$4.3tn (2010) to US$20.4tn (2024) (Primer ch. 162).',c:[['a0','Start size (US$tn)',0.5,30,0.1,4.3,num],['a1','End size (US$tn)',0.5,50,0.1,20.4,num],['T','Years between',1,30,1,14,num],['gp','Growth assumed from here',0,15,0.1,4.7,pct],['n','Years to project',1,10,1,6,num]],
  calc:s=>{const g=Math.pow(s.a1/s.a0,1/s.T)-1,pj=s.a1*Math.pow(1+s.gp/100,s.n),need=Math.pow(30.6/s.a1,1/s.n)-1,L=[],D=[];for(let i=0;i<=s.n;i++){L.push(String(2024+i));D.push(+(s.a1*Math.pow(1+s.gp/100,i)).toFixed(2));}
   return {out:[[pc(g),'compound growth'],['US$'+f(pj,1)+'tn','projected size in '+(2024+s.n)],[pc(need),'growth needed for the US$30.6tn 2030 forecast',need>s.gp/100?'bad':'good']],
    chart:V.line({x:L,s:[{n:'Projected size',d:D,c:'n',fill:1}],u:'US$tn',dp:1,h:200}),
    verdict:'History says **'+pc(g)+'** a year; at '+s.gp+'% the industry reaches US$'+f(pj,1)+'tn, and the US$30.6tn 2030 forecast (iCapital, June 2026) needs '+pc(need)+'.',
    steps:[['Ratio',f(s.a1/s.a0,2)],['g = ratio^(1/T) − 1',pc(g)],['Projection',f(pj,2)],['Primer check','11.7% on unrounded inputs (2010–24); 12.4% (2010–19); 4.7% (2021–24)']]};}});}};

W.drypow={t:'Dry powder: years of runway and the equity cheque',cat:'Industry data',ch:[164,165],
 d:'Divide dry powder by deployment; split a purchase multiple into debt and equity.',
 how:'Years = dry powder ÷ annual deployment. Equity share = (price multiple − debt multiple) ÷ price multiple.',
 run(el){LK.make(el,{intro:'Defaults: Bain global buyout dry powder and 2025 deal value; 2024 multiples from the AIC (Primer ch. 164–165).',c:[['dp','Dry powder (US$bn)',100,3000,10,1300,num],['dv','Annual deal value (US$bn)',100,2000,10,904,num],['eq','Equity share of deal value',20,100,1,50,pct],['pm','Purchase multiple (× EBITDA)',5,16,0.1,11,v=>f(v,1)+'×'],['dm','Debt multiple (× EBITDA)',2,8,0.1,4.9,v=>f(v,1)+'×']],
  calc:s=>{const dep=s.dv*s.eq/100,y=s.dp/dep,es=(s.pm-s.dm)/s.pm;
   return {out:[[f(y,2)+' years','runway at current pace',y>3?'bad':''],['US$'+f(dep,0)+'bn','equity deployed a year'],[pc(es),'equity share of price'],[f(s.pm-s.dm,1)+'×','equity multiple of EBITDA']],
    chart:V.hbar({r:[['Debt',+s.dm.toFixed(1),'','t'],['Equity',+(s.pm-s.dm).toFixed(1),'','g']],u:'× EBITDA',lw:80}),
    verdict:'Dry powder is **'+f(y,2)+' years** of deployment; sponsors put up '+pc(es)+' of each deal in equity.',
    steps:[['Deployment = deal value × equity share',f(dep,0)],['Years = DP ÷ deployment',f(y,2)],['Equity share',pc(es)],['Primer check','2.88 years (buyout); 2007 38% equity; 2024 55%']]};}});}};

W.dpigap={t:'The distribution shortfall',cat:'Industry data',ch:[166],
 d:'Back out NAV from distributions and the rate; compare with a normal distribution rate.',
 how:'NAV = distributions ÷ rate. Shortfall = benchmark rate × NAV − distributions.',
 run(el){LK.make(el,{intro:'Defaults: MSCI global private equity, 2025 (Primer ch. 166).',c:[['D','Distributions (US$bn)',100,1500,1,489,num],['d','Distribution rate',3,35,0.5,11,pct],['b','Benchmark rate',10,35,0.1,21.4,pct],['nav','Your PE NAV (US$bn)',0.1,50,0.01,13.44,num]],
  calc:s=>{const N=s.D/(s.d/100),E=N*s.b/100,S=E-s.D,mine=s.nav*(s.b-s.d)/100;
   return {out:[['US$'+f(N,0)+'bn','implied NAV'],['US$'+f(E,0)+'bn','expected distributions'],['US$'+f(S,0)+'bn','shortfall',S>0?'bad':'good'],['US$'+f(mine,2)+'bn','shortfall on your NAV']],
    chart:V.hbar({r:[['Expected at benchmark',+E.toFixed(0),'','n'],['Actual distributions',s.D,'','g'],['Shortfall',+S.toFixed(0),'','r']],u:'US$bn',lw:150}),
    verdict:'LPs got **US$'+f(S,0)+'bn** less cash than a '+s.b+'% rate would give; on a US$'+f(s.nav,2)+'bn book that is US$'+f(mine,2)+'bn.',
    steps:[['NAV = D ÷ d',f(N,0)],['Expected = b × NAV',f(E,0)],['Shortfall',f(S,0)],['Primer check','US$4,445bn; US$951bn; US$462bn; total 2022–1H26 about US$2.0tn']]};}});}};

W.feepool={t:'The industry revenue and profit pool',cat:'Industry data',ch:[172],
 d:'Change the fee-paying share, fee rates, carry ratio and margins; see the revenue pool and profit.',
 how:'Fees = rate × fee-paying assets. Carry = ratio × PC fees. HF incentive = i ÷ (1 − i) × net gains. Profit = R − F(1 − m) − κP.',
 run(el){LK.make(el,{intro:'Defaults: the primer’s central case on end-2024 assets (Primer ch. 172).',c:[['phi','Fee-paying share of PC assets',40,90,0.1,72.2,pct],['fp','PC fee rate',0.5,2.5,0.01,1.6,pct],['fh','HF management fee',0.5,2,0.01,1.32,pct],['c','Carry ÷ PC fees',0,80,0.1,48.6,pct],['ii','HF incentive rate',0,25,0.01,15.74,pct],['m','FRE margin',20,70,0.1,52.4,pct]],
  calc:s=>{const fpc=15451.9*s.phi/100*s.fp/100,fhf=4510*s.fh/100,tx=0.1*fpc,cy=s.c/100*fpc,inc=527/(1-s.ii/100)*s.ii/100,F=fpc+fhf+tx,Pp=cy+inc,R=F+Pp,pr=R-F*(1-s.m/100)-0.656*Pp;
   return {out:[['US$'+f(R,1)+'bn','revenue pool'],['US$'+f(F,1)+'bn','fee revenue'],['US$'+f(Pp,1)+'bn','performance revenue'],['US$'+f(pr,1)+'bn','pre-tax profit ('+pc(pr/R)+')']],
    chart:V.wf({r:[['PC management fees',+fpc.toFixed(1),'t'],['HF management fees',+fhf.toFixed(1)],['Transaction fees',+tx.toFixed(1)],['Carry',+cy.toFixed(1)],['HF incentive',+inc.toFixed(1)],['Revenue pool',+R.toFixed(1),'t']],u:'US$bn',h:230}),
    verdict:'The industry earns about **US$'+f(R,0)+'bn** a year and keeps US$'+f(pr,0)+'bn before tax.',
    steps:[['PC fees = 15,451.9 × φ × rate',f(fpc,1)],['HF fees = 4,510 × rate',f(fhf,1)],['HF incentive = 527 × i ÷ (1 − i)',f(inc,1)],['Primer check','US$178.5bn, US$59.5bn, US$86.8bn, US$98.4bn; US$441.1bn; profit US$198.0bn']]};}});}};


W.twoprice={t:'Japan: the two-price tender and buyback',cat:'Regions',ch:[175],
 d:'Set the tender price, the parent’s tax basis and paid-in capital; find the buyback price that leaves the parent indifferent, and the saving.',
 how:'P_BB = P_TOB − τ(P_TOB − B) − τ(B − K). Public shares pay P_TOB; the parent’s shares are bought back at P_BB.',
 run(el){LK.make(el,{intro:'Defaults: the illustrative Sorrel Point Sensing carve-out (Primer ch. 175).',c:[['P','Tender price (¥)',2000,4500,10,3100,num],['B','Parent tax basis (¥/share)',0,2000,10,400,num],['K','Paid-in capital (¥/share)',0,1000,10,250,num],['t','Tax rate',0,45,0.01,31.52,pct],['w','Parent stake',20,80,1,55,pct],['e','EBITDA (¥bn)',5,100,0.5,32,num]],
  calc:s=>{const ta=s.t/100,at=s.P-ta*(s.P-s.B),sv=ta*(s.B-s.K),pb=Math.floor(at-sv),pub=(100-s.w)/100*100*s.P/1000,par=s.w/100*100*pb/1000,full=100*s.P/1000,save=full-pub-par;
   return {out:[['¥'+f(pb,0),'buyback price ('+pc(pb/s.P)+' of tender)'],['¥'+f(save,2)+'bn','saved vs one price','good'],[f((pub+par)/s.e,2)+'×','effective EV/EBITDA'],[f(full/s.e,2)+'×','headline EV/EBITDA']],
    chart:V.hbar({r:[['Public shares',+pub.toFixed(2),'','n'],['Parent buyback',+par.toFixed(2),'','b'],['Saving',+save.toFixed(2),'','g']],u:'¥bn (100m shares)',lw:140}),
    verdict:'The parent sells at **¥'+f(pb,0)+'** and is no worse off after tax; the buyer saves **¥'+f(save,1)+'bn**, cutting the entry multiple from '+f(full/s.e,2)+'× to '+f((pub+par)/s.e,2)+'×.',
    steps:[['After-tax if tendered',f(at,2)],['Capital-loss tax saving τ(B − K)',f(sv,2)],['Buyback price (rounded down)',f(pb,0)],['Primer check','¥2,248.96; ¥47.28; ¥2,201; saving ¥49.44bn; 8.14× vs 9.69×']]};}});}};

W.zcltv={t:'India: when a zero-coupon loan breaches its covenant',cat:'Regions',ch:[177],
 d:'Accrete a zero-coupon promoter loan against pledged shares; see when LTV crosses the covenant and what cure a collateral fall needs.',
 how:'LTV_t = L0 × (1 + y)^t ÷ (collateral change). Breach at t* = ln(Lmax/L0) ÷ ln(1 + y). Cure cash = debt − cure LTV × collateral.',
 run(el){LK.make(el,{intro:'Defaults: the illustrative ₹5,000 crore HoldCo NCD (Primer ch. 177).',c:[['L','Opening LTV',10,50,0.5,25,pct],['y','Yield (compounded)',8,25,0.05,18.95,pct],['m','Covenant LTV',25,60,0.5,34,pct],['c','Cure-to LTV',15,50,0.5,30,pct],['d','Collateral fall at month 12',0,50,1,16,pct]],
  calc:s=>{const L0=s.L/100,y=s.y/100,ts=Math.log(s.m/s.L)/Math.log(1+y),months=[0,6,12,18,24,30,36],lA=months.map(t=>+(100*L0*Math.pow(1+y,t/12)).toFixed(1)),lC=months.map(t=>+(100*L0*Math.pow(1+y,t/12)/(t>=12?(1-s.d/100):1)).toFixed(1));
   const debt12=5000*(1+y),col=20000*(1-s.d/100),cure=Math.max(0,debt12-s.c/100*col),sh=Math.max(0,debt12/(s.c/100)-col);
   return {out:[[f(ts,2)+' yrs','breach with no market move (month '+f(ts*12,1)+')',ts<3?'bad':'good'],[f(lA[6],1)+'%','LTV at year 3'],[f(lC[2],1)+'%','LTV at month 12 after the fall',lC[2]>s.m?'bad':'good'],['₹'+f(cure,1)+' cr','cash cure (or ₹'+f(sh,0)+' cr of shares)']],
    chart:V.line({x:months.map(t=>'m'+t),s:[{n:'No fall',d:lA,c:'n'},{n:'Collateral falls at m12',d:lC,c:'r'},{n:'Covenant',d:months.map(()=>s.m),c:'x'}],u:'LTV %',dp:1,h:220}),
    verdict:'Accretion alone breaches '+s.m+'% after **'+f(ts,2)+' years**; a '+s.d+'% collateral fall needs **₹'+f(cure,1)+' crore** of cash to cure (on a ₹5,000 crore loan and ₹20,000 crore collateral).',
    steps:[['t* = ln(Lmax/L0) ÷ ln(1 + y)',f(ts,3)],['Debt at month 12 (₹ crore)',f(debt12,1)],['Collateral after fall',f(col,0)],['Primer check','1.77 years (month 21.3); 42.1% at year 3; cure ₹907.5 crore or ₹3,025 crore of shares']]};}});}};

W.fxhedge={t:'Southeast Asia: the currency decides',cat:'Regions',ch:[180],
 d:'Run a rupiah toll-road stake for a dollar investor, unhedged and fully hedged with forwards.',
 how:'Local IRR ≈ yield + growth. Dollar flows = rupiah flows ÷ S_t. Unhedged S_t = S0(1 + dep)^t; hedged S_t = S0(1 + fwd)^t.',
 run(el){LK.make(el,{intro:'Defaults: the illustrative Indonesian toll road, Rp3.1tn at Rp15,515 (Primer ch. 180).',c:[['y','Payout yield',3,10,0.1,6,pct],['g','Payout growth',0,10,0.1,5,pct],['dep','Rupiah depreciation a year',-5,15,0.1,2.7,pct],['fw','Forward points a year',0,8,0.1,2.5,pct],['n','Holding years',3,10,1,5,num]],
  calc:s=>{const y=s.y/100,g=s.g/100,I=3100,S0=15515;const fl=[];for(let t=1;t<=s.n;t++){let c=I*y*Math.pow(1+g,t-1);if(t===s.n)c+=I*y*Math.pow(1+g,s.n)/y;fl.push(c);}
   const irr=cf=>{let lo=-0.9,hi=1;for(let k=0;k<200;k++){const m=(lo+hi)/2;let v=0;cf.forEach((c,i)=>v+=c/Math.pow(1+m,i));v>0?lo=m:hi=m;}return (lo+hi)/2;};
   const usd=r=>[-I/S0*1e3].concat(fl.map((c,i)=>c/(S0*Math.pow(1+r,i+1))*1e3));
   const rl=irr([-I].concat(fl)),ru=irr(usd(s.dep/100)),rh=irr(usd(s.fw/100)),r0=irr(usd(0));
   return {out:[[pc(rl),'rupiah return'],[pc(ru),'dollar return, unhedged',ru<rh?'bad':'good'],[pc(rh),'dollar return, fully hedged'],[pc(r0),'if the rupiah holds']],
    chart:V.hbar({r:[['Rupiah',+(rl*100).toFixed(2),'','n'],['USD, rupiah stable',+(r0*100).toFixed(2),'','g'],['USD, hedged',+(rh*100).toFixed(2),'','b'],['USD, unhedged',+(ru*100).toFixed(2),'',ru<0?'r':'m']],u:'% a year',lw:150}),
    verdict:'A '+pc(rl)+' rupiah return becomes **'+pc(ru)+'** unhedged at '+s.dep+'% a year depreciation, or **'+pc(rh)+'** hedged: the hedge gives up the forward points for certainty.',
    steps:[['Exit value = next payout ÷ yield (Rp bn)',f(fl[fl.length-1]-I*y*Math.pow(1+g,s.n-1),1)],['Hedged ≈ (1 + r_L) ÷ (1 + fwd) − 1',pc((1+rl)/(1+s.fw/100)-1)],['Primer check','11.0% local; 8.1% at −2.7% a year; hedged 8.3%; exit Rp3,956.5bn']]};}});}};

W.netkeep={t:'What an Asian lender keeps',cat:'Regions',ch:[183],
 d:'Compare an Australian sponsor loan and an Indian NCD for a dollar fund after hedging, withholding tax and expected loss.',
 how:'Keep = coupon + fee ÷ years − hedge − withholding × coupon − PD × LGD.',
 run(el){LK.make(el,{intro:'Defaults: the illustrative Hong Kong credit fund, November 2026 rates (Primer ch. 183).',c:[['ca','Australia coupon (BBSW + margin)',5,16,0.01,10.43,pct],['ha','AUD hedge cost',-2,4,0.01,0.61,pct],['cb','India NCD coupon',8,20,0.01,13.5,pct],['hb','INR hedge cost (forward premium)',0,7,0.01,4.03,pct],['w','Withholding tax',0,20,0.5,10,pct],['pa','Australia PD',0,6,0.1,1.5,pct],['pb','India PD',0,10,0.1,3,pct]],
  calc:s=>{const fa=1.5/3,fb=1/3,la=s.pa*0.4,lb=s.pb*0.5,ka=s.ca+fa-s.ha-s.w/100*s.ca-la,kb=s.cb+fb-s.hb-s.w/100*s.cb-lb,cm=(ka-fb+s.hb+lb)/(1-s.w/100);
   return {out:[[f(ka,2)+'%','Australia keeps'],[f(kb,2)+'%','India keeps',kb<ka?'bad':'good'],[f(kb-ka,2)+'pp','India minus Australia'],[pc(cm/100),'India coupon to match']],
    chart:V.bars({l:['Yield','− hedge','− tax','− loss','Keep'],s:[{n:'Australia',d:[+(s.ca+fa).toFixed(2),+s.ha.toFixed(2),+(s.w/100*s.ca).toFixed(2),+la.toFixed(2),+ka.toFixed(2)],c:'n'},{n:'India',d:[+(s.cb+fb).toFixed(2),+s.hb.toFixed(2),+(s.w/100*s.cb).toFixed(2),+lb.toFixed(2),+kb.toFixed(2)],c:'m'}],u:'% a year',dp:2,h:220}),
    verdict:'India’s headline lead of '+f(s.cb+fb-s.ca-fa,2)+'pp becomes **'+f(kb-ka,2)+'pp** after costs; it needs a **'+pc(cm/100)+'** coupon to match.',
    steps:[['Australia: yield − hedge − tax − loss',f(ka,2)],['India',f(kb,2)],['Loss = PD × LGD (40% / 50%)',f(la,2)+' / '+f(lb,2)],['Primer check','8.68% vs 6.95%; match at about 15.4%']]};}});}};

W.coinv={t:'Sovereigns: fund commitment vs co-investment',cat:'Regions',ch:[182],
 d:'Split a sovereign’s money between a fund and fee-free co-investment; see the blended net multiple and fee drag.',
 how:'Fund net = gross − fee × years × commitment − carry × (gross − cost − fees). Co-invest net = gross.',
 run(el){LK.make(el,{intro:'Defaults: the primer’s Gulf sovereign, US$1bn fund and US$500m co-invest (Primer ch. 182).',c:[['F','Fund commitment (US$m)',100,3000,10,1000,num],['C','Co-investment (US$m)',0,3000,10,500,num],['m','Gross multiple',1,4,0.01,2,x],['n','Years',2,10,1,5,num],['fee','Management fee',0,3,0.05,1.5,pct],['k','Carry',0,30,1,20,pct]],
  calc:s=>{const G=s.F*s.m,fee=s.F*s.fee/100*s.n,cy=Math.max(0,s.k/100*(G-s.F-fee)),fn=G-fee-cy,cn=s.C*s.m,tot=fn+cn,inv=s.F+s.C,ir=v=>Math.pow(v,1/s.n)-1,gp=(s.m-1)*inv;
   return {out:[[f(fn/s.F,2)+'× / '+pc(ir(fn/s.F)),'through the fund'],[f(s.m,2)+'× / '+pc(ir(s.m)),'co-investment'],[f(tot/inv,2)+'× / '+pc(ir(tot/inv)),'blended','good'],[pc((fee+cy)/gp),'fees and carry ÷ gross profit']],
    chart:V.wf({r:[['Gross value',+(G+cn).toFixed(0),'t'],['Management fee',-+fee.toFixed(0)],['Carry',-+cy.toFixed(0)],['Net value',+tot.toFixed(0),'t']],u:'US$m',h:220}),
    verdict:'Co-investing **US$'+f(s.C,0)+'m** lifts the blended return to **'+pc(ir(tot/inv))+'** and cuts fees to '+pc((fee+cy)/gp)+' of gross profit.',
    steps:[['Fee',f(fee,0)],['Carry',f(cy,0)],['Fund net',f(fn,0)],['Primer check','1.74× 11.7%; 2.0× 14.9%; blended 1.83× 12.8%; 26% → 17%']]};}});}};


W.pecash={t:'An LP’s private equity cash and commitment capacity',cat:'Themes',ch:[184],
 d:'Set the distribution rate and yearly commitments; see five years of calls, distributions, the PE weight and the commitment that restores target.',
 how:'Calls = κ(U + C); distributions = d × opening NAV; NAV = NAV(1 + g) − D + calls. Total assets grow 3.75% a year from US$112bn.',
 run(el){LK.make(el,{intro:'Defaults: the illustrative pension Saltmarsh (Primer ch. 184). A constant 14% distribution rate keeps the US$1.6bn plan on target.',c:[['d','Distribution rate (% of NAV)',5,25,0.5,14,pct],['C','New commitments a year (US$bn)',0,4,0.01,1.6,num],['k','Call rate',10,40,1,25,pct],['g','Portfolio growth',0,12,0.25,7,pct],['T','Target weight',5,20,0.5,12,pct]],
  calc:s=>{const sim=C=>{let N=13.44,U=4.7,TC=0,TD=0;const w=[];for(let t=1;t<=5;t++){const c=s.k/100*(U+C);U=U+C-c;const D=s.d/100*N;N=N*(1+s.g/100)-D+c;TC+=c;TD+=D;w.push(+(100*N/(112*Math.pow(1.0375,t))).toFixed(2));}return {TC,TD,N,w};};
   const r=sim(s.C);let lo=0,hi=10;for(let i=0;i<80;i++){const m=(lo+hi)/2;sim(m).w[4]>s.T?hi=m:lo=m;}const cap=(lo+hi)/2;
   return {out:[['US$'+f(r.TC,2)+'bn','calls, 2026–30'],['US$'+f(r.TD,2)+'bn','distributions'],[f(r.w[4],2)+'%','PE weight 2030',Math.abs(r.w[4]-s.T)<0.5?'good':'bad'],['US$'+f(cap,2)+'bn','commitment a year that hits target']],
    chart:V.line({x:['2026','2027','2028','2029','2030'],s:[{n:'PE weight',d:r.w,c:'n'},{n:'Target',d:[s.T,s.T,s.T,s.T,s.T],c:'x'}],u:'% of assets',dp:2,h:200}),
    verdict:'At a **'+s.d+'%** distribution rate the weight ends at '+f(r.w[4],2)+'%; to hit '+s.T+'% commit **US$'+f(cap,2)+'bn** a year.',
    steps:[['Net cash flow, five years',f(r.TD-r.TC,2)],['PE NAV 2030',f(r.N,2)],['Total assets 2030','134.64'],['Primer check','slow exits 14.05% and US$0.52bn; base 11.37% and US$1.97bn; fast 9.80% and US$2.96bn']]};}});}};

W.bdcstress={t:'A BDC in a stress year',cat:'Themes',ch:[186],
 d:'Move SOFR, defaults, recovery and spreads; see NII, dividend cover and the hit to NAV for an illustrative listed BDC.',
 how:'Income = (loans − ½ defaults)(SOFR + 5.25%). Interest = half fixed at 5.80%, half SOFR + 2.10%. Fees US$115m; 17.5% incentive above a 6% hurdle. NAV hit = defaults × (1 − recovery) + markdown ≈ (loans − ½ defaults) × 2.06 × widening, fitted to the primer’s adverse case.',
 run(el){LK.make(el,{intro:'Defaults: Fund S, the adverse case (Primer ch. 186). The markdown is a fitted approximation of the primer’s full model.',c:[['r','SOFR',0,8,0.05,2.4,pct],['dr','Defaults (% of loans)',0,15,0.1,5,pct],['rc','Recovery',0,90,1,50,pct],['ds','Spread widening (pts)',0,5,0.1,1.5,num],['pk','PIK share of interest',0,30,1,8,pct]],
  calc:s=>{const L=10000,D=L*s.dr/100,inc=(L-D/2)*(s.r+5.25)/100,ie=2600*0.058+2600*(s.r+2.1)/100,pre=inc-ie-115,hur=288,inf=pre<=hur?0:Math.min(0.175*pre,pre-hur),nii=pre-inf,ps=nii/192,cov=ps/2.08,cash=(nii-s.pk/100*inc)/192/2.08,loss=D*(1-s.rc/100),mk=(L-D/2)*2.06*s.ds/100,nav=4800-loss-mk;
   return {out:[['US$'+f(ps,2),'NII a share ('+pc(cov)+' of US$2.08)',cov<0.95?'bad':'good'],[pc(cash),'cash NII cover (after PIK)'],['US$'+f(nav/192,2),'NAV a share ('+pc(nav/4800-1)+')',nav<4800*0.9?'bad':''],[f(5200/nav,2)+'×','leverage (from 1.08×)']],
    chart:V.wf({r:[['NAV start',4800,'t'],['Credit loss',-+loss.toFixed(0)],['Markdown (reverses)',-+mk.toFixed(0)],['NAV end',+nav.toFixed(0),'t']],u:'US$m',h:220}),
    verdict:(cov<0.95?'NII covers only '+pc(cov)+' of the dividend, so the board **cuts it**. ':'NII covers '+pc(cov)+' of the dividend. ')+'NAV falls **'+pc(1-nav/4800)+'**; the markdown of US$'+f(mk,0)+'m reverses as loans repay, the US$'+f(loss,0)+'m of defaults does not.',
    steps:[['Interest income',f(inc,1)],['Interest expense',f(ie,1)],['Pre-incentive NII',f(pre,1)],['Incentive fee',f(inf,1)],['Primer check','adverse US$745.9m, US$267.8m, US$1.56 (75%), NAV −11.5%; severe (SOFR 5.40, 7.5%, 40%, +2.5) US$2.42 (117%), −18.6%']]};}});}};

W.hypergap={t:'The hyperscalers’ funding gap',cat:'Themes',ch:[189],
 d:'Set capex, operating cash growth, shareholder returns and stakes; see free cash flow and the gap outside money must fill.',
 how:'Gap = capex + shareholder returns + stakes − operating cash. Base: four quarters to Sept 2026, OCF US$723.8bn.',
 run(el){LK.make(el,{intro:'Defaults: the primer’s illustrative 2027 (ch. 189): US$1tn capex, OCF +15%, no new stakes.',c:[['K','Capex (US$bn)',500,1500,5,1000,num],['g','Operating cash growth',-10,40,1,15,pct],['R','Shareholder returns (US$bn)',0,250,1,115.6,num],['S','Stakes and acquisitions (US$bn)',0,250,1,0,num]],
  calc:s=>{const O=723.8*(1+s.g/100),G=s.K+s.R+s.S-O,fcf=O-s.K;
   return {out:[['US$'+f(O,1)+'bn','operating cash'],['US$'+f(fcf,1)+'bn','free cash flow',fcf<0?'bad':''],['US$'+f(G,1)+'bn','funding gap',G>0?'bad':'good'],[f(s.K/O,2)+'×','capex ÷ operating cash']],
    chart:V.hbar({r:[['Capex',s.K,'','n'],['Returns + stakes',+(s.R+s.S).toFixed(1),'','m'],['Operating cash',+O.toFixed(1),'','g'],['Gap',+G.toFixed(1),'',G>0?'r':'g']],u:'US$bn',lw:130}),
    verdict:'Outside money must supply **US$'+f(G,1)+'bn**: '+f(G/82.9,2)+'× the US$82.9bn core gap of the year to Sept 2026. And US$1,303.8bn of signed leases sit outside these lines.',
    steps:[['OCF = 723.8 × (1 + g)',f(O,1)],['Gap = K + R + S − OCF',f(G,1)],['Each +US$100bn capex','+US$100bn gap'],['Primer check','2027: US$832.3bn OCF, gap US$283.3bn, 1.20×; at +25% OCF US$210.9bn; at US$1.2tn capex US$483.3bn']]};}});}};

W.aiscore={t:'AI disruption score to equity value',cat:'Themes',ch:[190],
 d:'Score a software company for AI risk and see the AI-case growth, exit multiple and equity multiple against the base plan.',
 how:'Growth = base − 0.1pp per point above 25. Multiple × (1 − 0.5% per point above 25). Debt held constant.',
 run(el){LK.make(el,{intro:'Defaults: HelpCo, seat-priced ticketing software (Primer ch. 190).',c:[['S','AI risk score',0,100,0.1,76.3,num],['E','EBITDA (US$m)',10,300,1,55,num],['M','Current multiple',8,30,0.5,16,x],['nd','Net debt ÷ EBITDA',0,10,0.1,7,x],['g','Base growth',0,25,0.5,10,pct],['k','Sensitivity (× primer)',0,3,0.05,1,x]],
  calc:s=>{const z=s.S-25,g2=s.g-0.1*z*s.k,M2=s.M*(1-0.005*z*s.k),Dt=s.E*s.nd,E0=s.E*s.M-Dt,Eb=s.E*Math.pow(1+s.g/100,5)*s.M-Dt,E5=s.E*Math.pow(1+g2/100,5),Ea=E5*M2-Dt;
   return {out:[[pc(g2/100)+' / '+f(M2,1)+'×','AI-case growth / exit multiple'],[f(Eb/E0,2)+'×','base-plan equity multiple'],[f(Ea/E0,2)+'×','AI-case equity multiple',Ea<E0?'bad':'good'],[pc(Dt/(E5*M2)),'LTV at exit (from '+pc(Dt/(s.E*s.M))+')']],
    chart:V.hbar({r:[['Equity today',+E0.toFixed(0),'','n'],['Base plan, yr 5',+Eb.toFixed(0),'','g'],['AI case, yr 5',+Ea.toFixed(0),'',Ea<E0?'r':'m']],u:'US$m',lw:130}),
    verdict:'A score of **'+f(s.S,1)+'** turns a '+f(Eb/E0,2)+'× plan into **'+f(Ea/E0,2)+'×**: the debt stays, so equity absorbs the fall.',
    steps:[['EBITDA yr 5 (AI case)',f(E5,1)],['EV yr 5',f(E5*M2,0)],['Debt',f(Dt,0)],['Primer check','HelpCo 4.9%, 11.9×, US$69.8m, EV US$830m, equity US$445m (0.90×) vs base 2.09×']]};}});}};

W.tariff={t:'Tariffs through a buyout',cat:'Themes',ch:[193],
 d:'Set tariff rates on China and Vietnam and the pass-through; see EBITDA, leverage against the covenant and who pays.',
 how:'Bill = rates × imports. Suppliers absorb σ; customers π of the rest; price rise = passed ÷ revenue; volume falls one-for-one; lost contribution 25¢ per $.',
 run(el){LK.make(el,{intro:'Defaults: the illustrative US housewares importer at August 2025 rates (Primer ch. 193).',c:[['tc','China tariff',0,150,1,30,pct],['tv','Vietnam tariff',0,60,1,20,pct],['sg','Suppliers absorb',0,30,1,4,pct],['pi','Passed to customers',0,100,1,60,pct],['L','Debt (US$m)',0,800,5,500,num],['cv','Covenant (× EBITDA)',3,9,0.1,7,x]],
  calc:s=>{const G=240*s.tc/100+80*s.tv/100,pass=G*(1-s.sg/100)*s.pi/100,dp=pass/800,B=G*(1-dp),sup=B*s.sg/100,ret=B*(1-s.sg/100)*s.pi/100,co=B-sup-ret,lost=800*dp*0.25,E=100-co-lost,E5=E+5,lev=s.L/E5;
   return {out:[['US$'+f(G,1)+'m','gross tariff bill'],['US$'+f(E,1)+'m','EBITDA (from US$100m)',E<70?'bad':''],[f(lev,1)+'×','leverage with US$5m savings',lev>s.cv?'bad':'good'],[f(E5/(s.L*0.095),2)+'×','interest cover',E5/(s.L*0.095)<1.5?'bad':'']],
    chart:V.hbar({r:[['Suppliers',+sup.toFixed(1),'','x'],['Retailers',+ret.toFixed(1),'','b'],['Company',+co.toFixed(1),'','r'],['Lost contribution',+lost.toFixed(1),'','m']],u:'US$m',lw:130}),
    verdict:'EBITDA falls to **US$'+f(E,1)+'m**; the US$'+f(s.L,0)+'m loan is **'+f(lev,1)+'×**'+(lev>s.cv?', above the '+s.cv+'× covenant on day one.':', inside the '+s.cv+'× covenant.'),
    steps:[['Price rise',pc(dp)],['Bill on goods sold',f(B,1)],['Company absorbs + lost contribution',f(co,1)+' + '+f(lost,1)],['Primer check','US$88.0m; 6.3%; US$82.4m; US$3.3m / US$47.5m / US$31.7m; US$12.7m; EBITDA US$55.7m; 8.2×; cover 1.28×']]};}});}};

W.feeeff={t:'Headline vs effective fund fees',cat:'Themes',ch:[194],
 d:'Apply size breaks, fee holidays, offsets and expenses; see the life-of-fund cost as a share of commitments.',
 how:'Fees = IP rate × 5 + post rate × 2.40 commitment-years − holiday. Economic cost = fees + portfolio fees × (1 − offset) + expenses.',
 run(el){LK.make(el,{intro:'Defaults: the pension fund in the illustrative US$5bn buyout fund (Primer ch. 194).',c:[['a','Investment-period fee',0.5,2.5,0.05,1.75,pct],['b','Post-period fee',0.5,2.5,0.05,1.5,pct],['sb','Size break',0,0.75,0.05,0.25,pct],['h','Fee holiday (months)',0,12,1,6,num],['o','Offset of portfolio fees',0,100,5,100,pct],['ex','Fund expenses (life)',0,5,0.01,2.12,pct]],
  calc:s=>{const head=s.a*5+s.b*2.4,a2=s.a-s.sb,b2=s.b-s.sb,net=a2*5+b2*2.4-a2*s.h/12,port=1.0,eco=net+port*(1-s.o/100)+s.ex,ecoH=head+port*(1-s.o/100)+s.ex;
   return {out:[[f(head,2)+'%','headline fees (of commitments)'],[f(net,2)+'%','after breaks and holiday','good'],[f(eco,2)+'%','all-in economic cost'],['US$'+f(eco*3,2)+'m','on a US$300m commitment']],
    chart:V.wf({r:[['Headline',+head.toFixed(2),'t'],['Size break',-+((s.sb)*7.4).toFixed(2)],['Holiday',-+(a2*s.h/12).toFixed(2)],['Unoffset portfolio fees',+(port*(1-s.o/100)).toFixed(2)],['Expenses',+s.ex.toFixed(2)],['All-in',+eco.toFixed(2),'t']],u:'% of commitments',h:220}),
    verdict:'The headline **'+f(head,2)+'%** becomes **'+f(eco,2)+'%** all-in; a foundation paying headline would bear '+f(ecoH,2)+'%.',
    steps:[['Headline = a × 5 + b × 2.40',f(head,2)],['After size break',f(a2*5+b2*2.4,2)],['After holiday',f(net,2)],['Primer check','12.35%; 10.50%; 9.75% (US$29.25m); expenses 2.12%; foundation all-in 14.47%']]};}});}};


W.planasset={t:'ERISA: the 25% plan-asset test',cat:'Regulation',ch:[197],
 d:'Test one fund vehicle: benefit-plan money as a share of the total less the GP’s commitment, and the headroom before a transfer breaches 25%.',
 how:'Share = benefit-plan money ÷ (total − GP commitment). Headroom = 25% × (total − GP) − benefit-plan money. Run per vehicle, per class, after every transfer.',
 run(el){LK.make(el,{intro:'Defaults: HCP VI’s Cayman vehicle (Primer ch. 197).',c:[['T','Vehicle size (US$m)',100,6000,10,2100,num],['G','GP commitment (US$m)',0,500,5,0,num],['B','Benefit-plan money (US$m)',0,2000,5,450,num],['X','Proposed transfer to a plan investor (US$m)',0,500,5,0,num]],
  calc:s=>{const den=s.T-s.G,sh=(s.B+s.X)/den,hd=0.25*den-s.B;
   return {out:[[pc(sh),'benefit-plan share',sh>=0.25?'bad':'good'],['US$'+f(hd,0)+'m','headroom before 25%'],['US$'+f(0.25*den,0)+'m','25% limit'],[sh>=0.25?'Plan assets':'Not plan assets','status',sh>=0.25?'bad':'good']],
    chart:V.hbar({r:[['Benefit-plan money',s.B+s.X,'',sh>=0.25?'r':'n'],['25% limit',+(0.25*den).toFixed(0),'','x'],['Headroom',+Math.max(0,hd-s.X).toFixed(0),'','g']],u:'US$m',lw:150}),
    verdict:sh>=0.25?'At **'+pc(sh)+'** the vehicle’s assets become plan assets: the manager becomes an ERISA fiduciary.':'At **'+pc(sh)+'** the vehicle passes; a transfer of **US$'+f(hd,0)+'m** or more to a benefit-plan investor would breach.',
    steps:[['Denominator = total − GP',f(den,0)],['Share',pc(sh)],['Headroom',f(hd,0)],['Primer check','Cayman 21.4%, US$525m limit, US$75m headroom; Delaware 3.3% (US$100m of US$3,060m)']]};}});}};

W.cvchair={t:'IFRS 15: when can carry be recognised?',cat:'Accounting',ch:[200],
 d:'Apply a haircut to unrealised value and test whether investors would still get back more than they paid in.',
 how:'Constrained value = (1 − h) × unrealised + distributed. Carry is recognised only if this exceeds paid-in capital. Carry shown ignores the preferred return.',
 run(el){LK.make(el,{intro:'Defaults: HCP VI at end-2025 with CVC’s 40% haircut (Primer ch. 200).',c:[['U','Unrealised value (US$m)',1000,12000,10,6450,num],['D','Distributed (US$m)',0,6000,10,1800,num],['P','Paid in (US$m)',1000,10000,0.1,5745.6,num],['h','Haircut',0,60,0.5,40,pct],['c','Carry rate',0,30,1,20,pct]],
  calc:s=>{const V2=s.U*(1-s.h/100)+s.D,ex=V2-s.P,cy=Math.max(0,s.c/100*ex),be=1-(s.P-s.D)/s.U;
   return {out:[['US$'+f(V2,0)+'m','constrained value'],['US$'+f(ex,0)+'m','surplus over paid-in',ex<0?'bad':'good'],['US$'+f(cy,1)+'m','carry recognisable (no pref)'],[pc(be),'break-even haircut']],
    chart:V.hbar({r:[['Unrealised after haircut',+(s.U*(1-s.h/100)).toFixed(0),'','n'],['Distributed',s.D,'','g'],['Paid in',s.P,'','x']],u:'US$m',lw:170}),
    verdict:ex<0?'At a '+s.h+'% haircut investors would not get their capital back: **no carry** is highly probable, so none is recognised.':'Carry of about **US$'+f(cy,1)+'m** passes the constraint before the preferred return.',
    steps:[['Constrained value',f(V2,1)],['Break-even haircut = 1 − (P − D) ÷ U',pc(be)],['With 8% pref and catch-up','carry US$110.3m at 5%, nil above 6.7% (primer)'],['Primer check','US$3,870m + US$1,800m = US$5,670m < US$5,745.6m; 38.8%']]};}});}};

W.wrapcap={t:'Capital on US$100m of loans by wrapper',cat:'Capital rules',ch:[201],
 d:'Pick a holder (1 bank, 2 US insurer, 3 EU insurer) and see the capital each wrapper costs.',
 how:'Bank: SA 100% × 8%, opaque fund 1,250%, senior 15% floor. US insurer: NAIC 2.B 1.523%, Schedule BA 30%, A note 0.816%. EU insurer: charge × modified duration.',
 run(el){LK.make(el,{intro:'Defaults: US$100m of five-year BBB-quality loans, duration 4.21 (Primer ch. 201).',c:[['H','Holder (1 bank, 2 US insurer, 3 EU insurer)',1,3,1,3,num],['D','Modified duration',1,8,0.01,4.21,num],['y','EU regime (0 today, 1 from 2027)',0,1,1,0,num]],
  calc:s=>{const lab=['Loans direct','Fund, look-through','Fund, opaque','Rated BBB note','Senior financing (A)'];let v,h;
   if(s.H==1){v=[8,8,100,null,1.2];h='Bank (SA)';}else if(s.H==2){v=[1.523,30,30,1.523,0.816];h='US life insurer';}else{v=[3*s.D,3*s.D,49,(s.y?7.5:19.7)*s.D,(s.y?4.4:16.6)*s.D];h='EU insurer';}
   const rows=lab.map((l,i)=>[l,v[i]==null?0:+v[i].toFixed(2),v[i]==null?'not typical':'',v[i]==null?'x':(v[i]===Math.min(...v.filter(z=>z!=null))?'g':v[i]===Math.max(...v.filter(z=>z!=null))?'r':'n')]);
   const ok=v.filter(z=>z!=null),mn=Math.min(...ok),mx=Math.max(...ok);
   return {out:[[h,'holder'],['US$'+f(mn,2)+'m','cheapest: '+lab[v.indexOf(mn)],'good'],['US$'+f(mx,1)+'m','dearest: '+lab[v.indexOf(mx)],'bad'],[f(mx/mn,0)+'×','dearest ÷ cheapest']],
    chart:V.hbar({r:rows,u:'US$m capital on US$100m',lw:150}),
    verdict:'For the **'+h+'** the cheapest form is “'+lab[v.indexOf(mn)]+'” (US$'+f(mn,2)+'m) and the dearest “'+lab[v.indexOf(mx)]+'” (US$'+f(mx,1)+'m): the wrapper, not the loan, sets the capital.',
    steps:[['Bank opaque fund','1,250% × 8% = US$100m'],['US fund interest','Schedule BA 30%'],['EU non-STS CQS 3 note','19.7% × D'],['Primer check','bank US$8.0m / US$100m / US$1.2m; US US$1.52m / US$30m / US$0.82m; EU US$12.6m / US$49.0m / US$83.0m / US$69.9m']]};}});}};

W.swing={t:'Anti-dilution: who pays to leave',cat:'Capital rules',ch:[202],
 d:'Redeem units from a semi-liquid credit fund that sells loans at a cost; compare stayers’ NAV with and without a swing price.',
 how:'Loans sold = cash paid ÷ (1 − cost). Stayers’ NAV = (assets − loans sold) ÷ remaining units. A swing factor pays leavers NAV × (1 − swing).',
 run(el){LK.make(el,{intro:'Defaults: the €1bn fund in Primer ch. 202.',c:[['r','Units redeemed',0,30,0.5,6,pct],['k','Cost of selling loans',0,10,0.1,1.5,pct],['sw','Swing factor',0,10,0.1,0,pct]],
  calc:s=>{const A=1000,N=10,n=N*s.r/100,paid=n*100*(1-s.sw/100),sold=paid/(1-s.k/100),nav=(A-sold)/(N-n),nav0=(A-n*100/(1-s.k/100))/(N-n);
   return {out:[['€'+f(nav0,2),'stayers’ NAV, no tool'],['€'+f(nav,2),'stayers’ NAV, with swing',nav>=100?'good':'bad'],['€'+f(100*(1-s.sw/100),2),'paid per unit to leavers'],['€'+f(sold-paid,2)+'m','selling cost']],
    chart:V.hbar({r:[['Before',100,'','x'],['Stayers, no tool',+nav0.toFixed(3),'','r'],['Stayers, swing',+nav.toFixed(3),'','g']],u:'€ per unit',lw:140}),
    verdict:'Without a tool leavers pass **'+pc(1-nav0/100)+'** of the stayers’ wealth to themselves; a swing of about '+pc(s.k/100)+' charges the cost to those who leave.',
    steps:[['Units leaving (m)',f(n,2)],['Loans sold (€m)',f(sold,2)],['Remaining units (m)',f(N-n,2)],['Primer check','€60.9m sold, €0.9m lost, NAV €99.90']]};}});}};

W.carrytax={t:'Tax on €1m of carry in ten regimes',cat:'Tax',ch:[203,37],
 d:'Compare what an executive keeps on qualifying carry, and what happens when a condition fails.',
 how:'Kept = 1 − effective rate. Cliffs where the primer gives them: UK 47%, Madrid 45%, Japan ~56%.',
 run(el){LK.make(el,{intro:'Defaults: tax year 2026, resident at top rates, all conditions met (Primer ch. 203 and ch. 37).',c:[['C','Carry (€m)',0.1,10,0.1,1,num],['fail','Fail a condition? (0 no, 1 yes)',0,1,1,0,num]],
  calc:s=>{const R=[['Hong Kong (eligible)',0],['Luxembourg (contractual)',12.8],['Japan',20.315,56],['Spain (Madrid)',22.5,45],['US (>3 years)',23.8],['Singapore',24],['Italy',26],['Germany',28.485],['UK',34.1,47],['France',35.4]];
   const rows=R.map(r=>{const t=s.fail&&r[2]?r[2]:r[1];return [r[0]+(s.fail&&r[2]?' (cliff)':''),+(100-t).toFixed(1),'',s.fail&&r[2]?'r':'n'];}).sort((a,b)=>b[1]-a[1]);
   const ks=rows.map(r=>r[1]),hi=Math.max(...ks),lo=Math.min(...ks);
   return {out:[['€'+f(s.C*hi*10,0)+'k','most kept ('+rows[0][0]+')'],['€'+f(s.C*lo*10,0)+'k','least kept ('+rows[rows.length-1][0]+')','bad'],[f(hi-lo,1)+' pts','spread'],[s.fail?'Cliffs applied':'All conditions met','case']],
    chart:V.hbar({r:rows,u:'% kept',lw:170}),
    verdict:'On €'+f(s.C,1)+'m the kept share runs from **'+f(lo,1)+'%** to **'+f(hi,1)+'%**'+(s.fail?'; failing a condition costs most in Japan and Madrid.':'. The flashpoint is the conditions, not the headline.'),
    steps:[['France','31.4% + 4% = 35.4%'],['Germany','60% × 47.475% = 28.485%'],['Spain (Madrid)','50% × 45% = 22.5%'],['Primer check','kept €646,000 / €715,150 / €740,000 / €775,000 / €796,850']]};}});}};


W.vbridge={t:'Rebuild a buyout value bridge',cat:'Due diligence',ch:[204],
 d:'Rebuild a manager’s value bridge on all equity invested and see how much of the gain really came from operations, buying cheaply, re-rating and leverage.',
 how:'Gain = exit equity − all equity invested. Organic = (EBITDA growth of the original business) × entry multiple. Add-on arbitrage = add-on EBITDA × (entry − add-on multiple). Re-rating = (exit − entry multiple) × exit EBITDA. Leverage = gain − equity × (all-equity multiple − 1).',
 run(el){LK.make(el,{intro:'Defaults: Deal A (Primer ch. 204, illustrative). Synergies fixed at US$2m of EBITDA.',c:[['e0','Entry EBITDA (US$m)',5,100,1,20,num],['m0','Entry multiple (x)',5,16,0.1,10,num],['e1','Exit EBITDA of original business, excl. synergies (US$m)',5,150,1,26,num],['ea','Add-on EBITDA (US$m)',0,40,1,8,num],['ma','Add-on multiple (x)',4,14,0.1,7,num],['m1','Exit multiple (x)',5,18,0.1,11.5,num],['nd0','Entry net debt (US$m)',0,400,5,110,num],['ndr','Debt repaid from cash (US$m)',0,200,5,40,num]],
  calc:s=>{const syn=2,EV0=s.e0*s.m0,Ea=s.ea*s.ma,ndAdd=Ea*30/56,eq0=EV0-s.nd0,eqA=Ea-ndAdd,inv=eq0+eqA,E1=s.e1+syn+s.ea,EV1=E1*s.m1,nd1=s.nd0+ndAdd-s.ndr,out=EV1-nd1,gain=out-inv;
   const org=(s.e1-s.e0)*s.m0,sy=syn*s.m0,arb=s.ea*(s.m0-s.ma),rr=(s.m1-s.m0)*E1,dr=s.ndr;
   const allEq=EV0+Ea,allOut=EV1+s.ndr+33.6*(s.nd0+ndAdd)/140,mu=allOut/allEq,lev=gain-inv*(mu-1);
   const mgrG=(E1-s.e0)*s.m0,mgrTot=out-eq0,mgrShare=mgrG/mgrTot;
   return {out:[['US$'+f(gain,0)+'m','gain on all equity ('+f(out/inv,2)+'x)'],[pc(mgrShare),'manager’s bridge: “EBITDA growth”'],[pc((org+sy)/gain),'operations proper (rebuilt)',(org+sy)/gain<0.5?'bad':'good'],[pc(lev/gain),'from leverage']],
    chart:V.wf({r:[['Organic growth',+org.toFixed(1)],['Synergies',+sy.toFixed(1)],['Add-ons bought cheap',+arb.toFixed(1)],['Re-rating',+rr.toFixed(1)],['Debt repaid',+dr.toFixed(1)],['Gain',+(org+sy+arb+rr+dr).toFixed(1),'t']],u:'US$m',h:230}),
    verdict:'The manager’s bridge credits **'+pc(mgrShare)+'** to EBITDA growth. Rebuilt on all equity, operations explain **'+pc((org+sy)/gain)+'** and leverage about **'+pc(lev/gain)+'** of a '+f(gain,0)+'m gain.',
    steps:[['Equity invested (entry + add-on)',f(eq0,0)+' + '+f(eqA,0)+' = '+f(inv,0)],['Exit EV',f(E1,0)+' × '+f(s.m1,1)+' = '+f(EV1,0)],['Exit equity',f(EV1,0)+' − '+f(nd1,0)+' = '+f(out,0)],['All-equity multiple (approx.)',f(mu,2)+'x'],['Primer check','gain US$198m, 2.71x; operations ≈ 40%; leverage US$93m (47%)']]};}});}};

W.navfair={t:'Who pays when an evergreen fund is overvalued',cat:'Due diligence',ch:[205],
 d:'Overstate an evergreen fund’s NAV, let investors redeem and subscribe at the reported price, then correct the marks and see the cut for those who stay.',
 how:'Extra fees = incentive × overstatement + management fee × overstatement. Redeemers and subscribers deal at the reported price less fees. After the correction, unit value = fair assets ÷ units left.',
 run(el){LK.make(el,{intro:'Defaults: the primer’s evergreen credit fund (ch. 205, illustrative): US$2,000m reported, US$100m too high.',c:[['N','Reported NAV (US$m)',500,10000,50,2000,num],['o','Overstatement',0,20,0.5,5,pct],['r','Units redeemed before correction',0,50,1,20,pct],['S','New subscriptions (US$m)',0,1000,10,100,num],['inc','Incentive fee on the false gain',0,20,0.5,12.5,pct]],
  calc:s=>{const ov=s.N*s.o/100,fee=ov*(s.inc/100+0.0125),px=(s.N-fee)/s.N,units=s.N,red=units*s.r/100,cashOut=red*px,newU=s.S/px,fairAssets=s.N-ov-fee-cashOut+s.S,uLeft=units-red+newU,fv=fairAssets/uLeft,rep=(s.N-fee-cashOut+s.S),cut=1-fairAssets/rep;
   const fair0=(s.N-ov)/units,stay=(units-red)*(fair0-fv),redG=red*(px-fair0),newL=s.S-newU*fv;
   return {out:[[pc(cut),'NAV cut at correction','bad'],['US$'+f(fee,2)+'m','extra fees to manager'],['US$'+f(redG,2)+'m','gain to redeemers'],['US$'+f(stay,2)+'m','loss to investors who stay','bad']],
    chart:V.hbar({r:[['Manager',+fee.toFixed(2),'','r'],['Redeemers',+redG.toFixed(2),'','r'],['New investors',-(+newL.toFixed(2)),'','n'],['Stayers',-(+stay.toFixed(2)),'','n']],u:'US$m gain (+) or loss (−)',lw:120}),
    verdict:'The correction cuts NAV by **'+pc(cut)+'**, more than the '+f(s.o,1)+'% error, because redemptions took cash at the inflated price. Investors who stay lose **US$'+f(stay,1)+'m**.',
    steps:[['Dealing price',f(px,4)],['Cash to redeemers',f(cashOut,2)],['Fair assets after',f(fairAssets,1)],['Units left',f(uLeft,2)+'m'],['Unit value after',f(fv,4)],['Primer check','5.92% cut; manager US$13.75m, redeemers US$17.25m, new −US$5.92m, stayers −US$25.08m']]};}});}};

W.unsmooth2={t:'Unsmooth a private return series',cat:'Portfolio risk',ch:[207],
 d:'Pick the true volatility, beta and smoothing parameter of a private sleeve and see what reports show, and how much of portfolio risk is hidden.',
 how:'Reported vol = σ × √((1 − φ)/(1 + φ)). Reported beta ≈ β × (1 − φ). Two-factor portfolio: equities 16% vol; private weight w, rest split between equity and bonds.',
 run(el){LK.make(el,{intro:'Defaults: Saltmarsh private equity (Primer ch. 207): β 1.10, σ 21%, φ 0.5.',c:[['sg','True volatility',5,35,0.5,21,pct],['b','True equity beta',0.2,1.6,0.05,1.1,num],['ph','Smoothing φ',0,0.9,0.01,0.5,num],['w','Private weight in portfolio',0,50,1,27,pct],['we','Public equity weight',0,80,1,43,pct]],
  calc:s=>{const sg=s.sg/100,rs=sg*Math.sqrt((1-s.ph)/(1+s.ph)),rb=s.b*(1-s.ph),w=s.w/100,we=s.we/100,wb=Math.max(0,1-w-we);
   const pv=(bb,ss)=>{const be=we+w*bb,idio=Math.max(0,ss*ss-bb*bb*0.0256);return Math.sqrt(be*be*0.0256+wb*wb*0.0036+w*w*idio);};
   const vR=pv(rb,rs),vT=pv(s.b,sg),eqR=(vR/0.16),eqT=(vT/0.16);
   return {out:[[pc(rs),'reported volatility'],[f(rb,2),'reported beta'],[pc(vR)+' → '+pc(vT),'portfolio volatility'],['+'+pc(vT/vR-1),'risk hidden by smoothing','bad']],
    chart:V.bars({l:['Volatility','Beta ×10%'],s:[{n:'Reported',d:[+(rs*100).toFixed(1),+(rb*10).toFixed(1)],c:'g'},{n:'True',d:[+(s.sg).toFixed(1),+(s.b*10).toFixed(1)],c:'r'}],u:'%',dp:1,h:200,vals:1}),
    verdict:'Smoothing at φ = '+f(s.ph,2)+' shows **'+pc(rs)+'** volatility and beta **'+f(rb,2)+'** for a sleeve that really has '+pc(sg)+' and '+f(s.b,2)+'. Portfolio volatility is **'+pc(vT)+'**, not '+pc(vR)+'.',
    steps:[['√((1 − φ)/(1 + φ))',f(Math.sqrt((1-s.ph)/(1+s.ph)),3)],['Reported vol',pc(rs)],['Bond weight',pc(wb)],['Primer check','21% → 12.1%; β 1.10 → 0.55; portfolio 9.0% → 10.7% (with credit and real assets)']]};}});}};

W.ratedfeeder={t:'Rated feeder: insurer capital on private equity',cat:'Structures',ch:[209],
 d:'Split a US life insurer’s private equity exposure into rated notes and equity and compare the NAIC capital charge with holding the fund directly.',
 how:'Direct: 30% of exposure. Feeder: Class A × A factor + Class B × BBB factor + equity × 45%. Annual saving = capital saved × cost of capital − structure costs.',
 run(el){LK.make(el,{intro:'Defaults: US$300m, 50% A (0.816%), 15% BBB (1.523%), 35% equity (Primer ch. 209).',c:[['E','Exposure (US$m)',50,2000,10,300,num],['a','Class A share',0,80,1,50,pct],['bb','Class B share',0,40,1,15,pct],['fa','Class A factor',0.2,5,0.001,0.816,pct],['fb','Class B factor',0.5,10,0.01,1.523,pct],['k','Cost of capital',4,15,0.5,10,pct]],
  calc:s=>{const ea=s.E*s.a/100,eb=s.E*s.bb/100,ee=Math.max(0,s.E-ea-eb),ca=ea*s.fa/100,cb=eb*s.fb/100,ce=ee*0.45,tot=ca+cb+ce,dir=0.3*s.E,sav=dir-tot,net=sav*s.k/100-0.0025*s.E;
   return {out:[['US$'+f(dir,1)+'m','direct fund interest (30%)'],['US$'+f(tot,1)+'m','through the feeder ('+pc(tot/s.E)+')','good'],['US$'+f(sav,1)+'m','capital saved'],['US$'+f(net,1)+'m','net gain a year',net>0?'good':'bad']],
    chart:V.hbar({r:[['Class A',+ca.toFixed(2),'','n'],['Class B',+cb.toFixed(2),'','n'],['Equity',+ce.toFixed(2),'','r'],['Direct (30%)',+dir.toFixed(1),'','x']],u:'US$m capital',lw:110}),
    verdict:'The feeder charges **US$'+f(tot,1)+'m** against US$'+f(dir,1)+'m direct, mostly on the equity piece. If regulators treat the notes as equity because the insurer also holds the equity, the saving disappears.',
    steps:[['Class A',f(ea,0)+' × '+f(s.fa,3)+'% = '+f(ca,2)],['Class B',f(eb,0)+' × '+f(s.fb,3)+'% = '+f(cb,2)],['Equity',f(ee,0)+' × 45% = '+f(ce,2)],['Structure cost 0.25%',f(0.0025*s.E,2)],['Primer check','US$49.2m vs US$90.0m; net ≈ US$3.3m a year']]};}});}};

W.navvsec={t:'NAV loan or secondary sale?',cat:'Structures',ch:[209],
 d:'A fund needs cash for its investors. Compare borrowing against NAV with selling fund stakes at a discount, and find when interest overtakes the discount.',
 how:'Secondary: NAV sold = cash ÷ price; discount paid at once. Loan: interest compounds at SOFR + spread. Break-even when (1 + r)^t − 1 equals the discount ÷ cash (flat NAV).',
 run(el){LK.make(el,{intro:'Defaults: US$4.0bn NAV, US$400m needed, SOFR 3.92%, alternative lender +5.6, secondary at 87% (Primer ch. 209).',c:[['N','Fund NAV (US$m)',500,20000,100,4000,num],['C','Cash needed (US$m)',50,2000,10,400,num],['sp','Loan spread over SOFR (pts)',1,8,0.1,5.6,num],['p','Secondary price (% of NAV)',60,100,0.5,87,pct],['d','NAV change',-40,20,1,0,pct]],
  calc:s=>{const r=0.0392+s.sp/100,sold=s.C/(s.p/100),disc=sold-s.C,be=Math.log(1+disc/s.C)/Math.log(1+r),ltv=s.C/(s.N*(1+s.d/100));
   return {out:[['US$'+f(s.C*r,1)+'m','loan interest a year ('+pc(r)+')'],['US$'+f(disc,1)+'m','secondary discount, paid now'],[f(be,1)+' yrs','break-even (flat NAV)'],[pc(ltv),'LTV after NAV change',ltv>0.15?'bad':'']],
    chart:V.line({x:['0','1','2','3','4','5'],s:[{n:'Loan cost',d:[0,1,2,3,4,5].map(t=>+(s.C*(Math.pow(1+r,t)-1)).toFixed(1)),c:'r'},{n:'Secondary discount',d:[0,1,2,3,4,5].map(()=>+disc.toFixed(1)),c:'n'}],u:'US$m cumulative cost',dp:0,h:210}),
    verdict:'Borrowing costs **US$'+f(s.C*r,1)+'m** a year; selling costs **US$'+f(disc,1)+'m** at once. Interest overtakes the discount after **'+f(be,1)+' years** if NAV is flat. Every LP bears the loan’s leverage.',
    steps:[['Loan rate','3.92% + '+f(s.sp,1)+' = '+pc(r)],['NAV sold',f(sold,1)],['Discount',f(disc,1)],['LTV',pc(ltv)],['Primer check','US$38.1m a year; US$459.8m sold, US$59.8m discount; 1.5 years; NAV −25% → LTV 13.3%']]};}});}};


W.mygaspread={t:'Annuity spread and return on capital',cat:'Insurance and capital',ch:[65],
 d:'Price a five-year fixed annuity (MYGA): pick the crediting rate and the private-credit share and see the net spread and the return on the capital it ties up.',
 how:'Liability cost = crediting + 0.40% acquisition + 0.10% maintenance. Asset yield = public blend 5.03% + private share × premium. Loss = 0.10% public, 0.34% private. Expenses 0.05% public, 0.30% private. Capital ≈ 6.1% + 1.5% × private share of assets. Return on capital after 21% tax, capital earning 5.03% less 0.05%.',
 run(el){LK.make(el,{intro:'Defaults: Ardmore Life, US$1bn of 2025 MYGAs, case (b) (Primer ch. 65, illustrative).',c:[['A','Premium (US$m)',100,5000,50,1000,num],['cr','Crediting rate',3,6.5,0.05,4.85,pct],['p','Private-credit share',0,70,5,40,pct],['pr','Private yield premium (pts)',0,4,0.1,2,num],['h','Required return on capital',6,15,0.5,10,pct]],
  calc:s=>{const p=s.p/100,cl=s.cr/100+0.005,y=0.0503+p*s.pr/100,l=(1-p)*0.001+p*0.0034,x=(1-p)*0.0005+p*0.003,sp=y-l-x-cl,K=s.A*(0.0614+0.013*p),inc=(sp*s.A+(0.0503-0.0005)*K)*(1-0.21),roc=inc/K;
   return {out:[[f(sp*100,2)+'%','net spread',sp<0?'bad':'good'],['US$'+f(sp*s.A,1)+'m','spread a year before tax'],['US$'+f(K,1)+'m','capital held'],[pc(roc),'return on capital',roc<s.h/100?'bad':'good']],
    chart:V.wf({r:[['Asset yield',+(y*100).toFixed(2)],['Expected loss',-(+(l*100).toFixed(2))],['Expenses',-(+(x*100).toFixed(2))],['Liability cost',-(+(cl*100).toFixed(2))],['Net spread',+(sp*100).toFixed(2),'t']],u:'% of assets a year',h:220}),
    verdict:'At '+f(s.cr,2)+'% crediting with '+f(s.p,0)+'% private credit the spread is **'+f(sp*100,2)+'%** and the return on capital **'+pc(roc)+'**, '+(roc<s.h/100?'below':'above')+' the '+f(s.h,1)+'% hurdle.',
    steps:[['Liability cost',pc(cl)],['Asset yield',pc(y)],['Loss + expenses',pc(l+x)],['Capital',f(K,1)],['Primer check','(a) −0.47%, RoC −2.1%; (b) +0.14%, RoC 5.5%']]};}});}};

W.fwdflow={t:'Forward flow: how far a commitment stretches',cat:'Asset-based finance',ch:[69],
 d:'A buyer commits a fixed amount to buy an originator’s short loans as they are made. See how much origination it funds a year and what it earns.',
 how:'Turns a year = 52 ÷ loan life in weeks. Annual capacity = commitment × turns. Yield ≈ (discount ÷ (1 − discount)) × turns − annual loss rate on outstanding.',
 run(el){LK.make(el,{intro:'Defaults: KKR–PayPal, €3bn replenishing commitment, loans of about six weeks (Primer ch. 69). Discount and losses illustrative.',c:[['C','Commitment (€bn)',0.5,10,0.5,3,num],['wk','Average loan life (weeks)',2,52,1,6,num],['d','Purchase discount',0,4,0.05,1,pct],['ls','Annual loss on outstanding',0,8,0.1,2,pct],['cap','Programme cap (€bn)',5,80,1,40,num]],
  calc:s=>{const t=52/s.wk,vol=s.C*t,yr=s.cap/vol,y=(s.d/100)/(1-s.d/100)*t-s.ls/100;
   return {out:[[f(t,1),'turns a year'],['€'+f(vol,1)+'bn','origination funded a year'],[f(yr,1)+' yrs','to reach the €'+f(s.cap,0)+'bn cap'],[pc(y),'yield on the commitment',y>0?'good':'bad']],
    chart:V.bars({l:['Commitment','Funded a year','Programme cap'],s:[{n:'€bn',d:[s.C,+vol.toFixed(1),s.cap],c:'n'}],u:'€bn',dp:1,h:200,vals:1}),
    verdict:'A **€'+f(s.C,1)+'bn** commitment turning **'+f(t,1)+'** times a year funds about **€'+f(vol,0)+'bn** of loans a year; exposure at any time stays near €'+f(s.C,1)+'bn.',
    steps:[['Turns','52 ÷ '+s.wk+' = '+f(t,2)],['Capacity',f(vol,1)],['Discount yield',pc((s.d/100)/(1-s.d/100)*t)],['Less losses',pc(s.ls/100)],['Primer check','€3bn, up to €40bn; ~8 turns ≈ €24bn a year']]};}});}};

W.cvroll={t:'Continuation vehicle: sell or roll?',cat:'Private equity',ch:[129],
 d:'An LP in the old fund chooses between cash at the CV price and rolling into the CV. Compare the net return from rolling with the LP’s own alternative.',
 how:'Roll value at exit = stake × gross multiple. Carry = carry rate × gain. Net multiple = (value − carry) ÷ stake. Net IRR = net multiple^(1/years) − 1. Selling and reinvesting at the alternative return gives stake × (1 + alt)^years.',
 run(el){LK.make(el,{intro:'Defaults: an LP with US$50m of the asset (Primer ch. 129, illustrative). The Quillon CV priced at 100% of reference value.',c:[['S','LP stake at CV price (US$m)',5,500,5,50,num],['M','Expected gross multiple',1,3.5,0.05,1.8,num],['T','Years to exit',2,8,0.5,5,num],['c','CV carry',0,25,1,20,pct],['alt','LP’s alternative net return',2,20,0.5,10,pct]],
  calc:s=>{const V2=s.S*s.M,cy=s.c/100*Math.max(0,V2-s.S),net=V2-cy,irr=Math.pow(net/s.S,1/s.T)-1,altV=s.S*Math.pow(1+s.alt/100,s.T);
   return {out:[['US$'+f(s.S,0)+'m','cash if the LP sells'],['US$'+f(net,1)+'m','net value if it rolls'],[pc(irr),'net IRR from rolling',irr>s.alt/100?'good':'bad'],[irr>s.alt/100?'Roll':'Sell','better choice',irr>s.alt/100?'good':'bad']],
    chart:V.line({x:Array.from({length:Math.floor(s.T)+1},(_,i)=>'Y'+i),s:[{n:'Roll (net)',d:Array.from({length:Math.floor(s.T)+1},(_,i)=>+(s.S*Math.pow(1+irr,i)).toFixed(1)),c:'n'},{n:'Sell and reinvest',d:Array.from({length:Math.floor(s.T)+1},(_,i)=>+(s.S*Math.pow(1+s.alt/100,i)).toFixed(1)),c:'g'}],u:'US$m',dp:0,h:210}),
    verdict:'Rolling returns **'+pc(irr)+'** a year net, against **'+pc(s.alt/100)+'** from selling and reinvesting: **'+(irr>s.alt/100?'roll':'sell')+'**. In the Quillon CV, 86% of LPs sold.',
    steps:[['Gross value',f(V2,1)],['Carry',f(cy,1)],['Net value',f(net,1)],['Sell and reinvest',f(altV,1)],['Primer check','US$50m at 1.8× over 5 years: US$82m net, ≈ 10.4% a year']]};}});}};

W.lbocover={t:'Interest cover: 1989 against today',cat:'Private equity',ch:[14,87],
 d:'Set the debt, its rate and EBITDA and see the interest cover, the equity cushion and how far EBITDA can fall before cash interest is not covered.',
 how:'Interest = debt × rate. Cover = EBITDA ÷ interest. Equity share = equity ÷ (debt + preferred + equity). EBITDA headroom = 1 − interest ÷ EBITDA.',
 run(el){LK.make(el,{intro:'Defaults: RJR Nabisco, February 1989 (Primer ch. 14).',c:[['D','Debt (US$m)',1000,40000,100,26162,num],['r','Weighted interest rate',3,15,0.01,11.66,pct],['E','EBITDA (US$m)',500,10000,10,3578,num],['P','PIK preferred (US$m)',0,8000,50,4059,num],['Q','Common equity (US$m)',100,20000,50,1500,num]],
  calc:s=>{const I=s.D*s.r/100,cv=s.E/I,tot=s.D+s.P+s.Q,es=s.Q/tot,hd=1-I/s.E;
   return {out:[['US$'+f(I,0)+'m','interest a year'],[f(cv,2)+'×','EBITDA interest cover',cv<1.5?'bad':'good'],[pc(es),'common equity share',es<0.2?'bad':''],[pc(hd),'EBITDA can fall before cover < 1×',hd<0.25?'bad':'good']],
    chart:V.hbar({r:[['EBITDA',s.E,'','g'],['Interest',+I.toFixed(0),'','r'],['Cover 1.5× needs',+(1.5*I).toFixed(0),'','x']],u:'US$m a year',lw:130}),
    verdict:'Cover of **'+f(cv,2)+'×** with **'+pc(es)+'** common equity: '+(cv<1.5?'thinner than the 1.5–2.0× lenders look for today.':'inside the range lenders look for today.'),
    steps:[['Interest',f(s.D,0)+' × '+f(s.r,2)+'% = '+f(I,0)],['Total capital',f(tot,0)],['Debt share',pc(s.D/tot)],['Primer check','US$3,050m; 1.17×; equity 4.7%; debt 82.5%']]};}});}};

W.ltcmlev={t:'Leverage, ruin and the loss spiral',cat:'Hedge funds',ch:[15],
 d:'Set assets, capital and a loss: see the fall that wipes out equity, the asset return needed for a target ROE, and how leverage rises as losses eat capital.',
 how:'Leverage L = assets ÷ capital. Ruin fall = 1 ÷ L. Asset return for target ROE = ROE ÷ L (no fees or funding). After a loss with positions unchanged, leverage = assets ÷ (capital − loss).',
 run(el){LK.make(el,{intro:'Defaults: LTCM, 1998 — assets US$125bn, capital US$4.8bn; 31 July capital US$4.1bn, August loss US$1.8bn (Primer ch. 15, President\u2019s Working Group).',c:[['A','Assets (US$bn)',20,200,5,125,num],['E','Capital (US$bn)',1,20,0.1,4.8,num],['E2','Capital before shock (US$bn)',1,20,0.1,4.1,num],['Lo','Loss in the shock (US$bn)',0,4,0.1,1.8,num],['R','Target ROE',5,60,1,40,pct]],
  calc:s=>{const L=s.A/s.E,ru=1/L,ar=s.R/100/L,c2=Math.max(s.E2-s.Lo,0.01),L2=s.A/c2,lp=s.Lo/s.E2,la=s.Lo/s.A;
   return {out:[[f(L,0)+'×','leverage'],[pc(ru),'fall that wipes out capital','bad'],[pc(ar),'asset return for target ROE','good'],[f(L2,0)+'×','leverage after the loss',L2>40?'bad':'']],
    chart:V.hbar({r:[['Leverage before',+L.toFixed(1)],['Leverage after loss',+L2.toFixed(1)]],u:'times capital',h:150}),
    verdict:'At **'+f(L,0)+'×**, a **'+pc(ru)+'** fall in assets wipes out capital. A US$'+f(s.Lo,1)+'bn loss is '+pc(lp)+' of capital but only '+pc(la)+' of assets, and leverage jumps to **'+f(L2,0)+'×** just when the fund needs to cut it.',
    steps:[['Leverage',f(s.A,0)+' ÷ '+f(s.E,1)+' = '+f(L,1)+'×'],['Ruin fall','1 ÷ '+f(L,1)+' = '+pc(ru)],['ROE '+f(s.R,0)+'%',f(s.R,0)+'% ÷ '+f(L,1)+' = '+pc(ar)],['After loss',f(s.A,0)+' ÷ ('+f(s.E2,1)+' − '+f(s.Lo,1)+') = '+f(L2,1)+'×']]};}});}};

})();
