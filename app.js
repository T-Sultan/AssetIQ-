const $=s=>document.querySelector(s),R=Math.random,cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const G=()=>Math.sqrt(-2*Math.log(1-R()))*Math.cos(6.283185*R());
const N=90,TPD=4,RATE=.006,SAVE=22000,FUND=[["Sensors and edge hardware",18],["Software engineering",32],["Reliability and inspection specialists",17],["Cybersecurity and OT integration",13],["Validation and pilot operations",12],["Contingency",8]];

/* tag, name, monitored, consequence 1-5, US$ per downtime hour, listed by user, sensors [name,unit,baseline,limit,decimals], modes [name,weights,verification,action,repair hours] */
const DEF=[
["XT-01","Subsea production systems (Xmas trees and manifolds)","Valve condition, pressure, temperature, leakage and flow performance",5,6500,1,
 [["Valve stroke time","s",22,35,1],["Annulus pressure","bar",35,60,1],["Leak indication","ppm",3,25,1],["Production flow","m³/h",310,250,0]],
 [["Valve seal degradation",[.9,.6,1,.2],"Valve leak-off test, ROV inspection","Plan ROV intervention and seal repair",36],["Choke erosion / flow restriction",[.2,.5,.1,1],"Choke position and flow test","Schedule choke insert replacement",24]]],
["SCM-02","Subsea control modules (SCMs) and umbilicals","Hydraulic pressure, electrical faults, communication failures and valve response",5,6000,1,
 [["Hydraulic supply","bar",207,175,0],["Insulation leakage","mA",1.5,8,1],["Comms error rate","%",.2,4,2],["Valve response","s",18,32,1]],
 [["Hydraulic leak",[1,0,.1,.9],"Hydraulic fluid consumption trend, ROV survey","Isolate leaking line, plan SCM change-out",30],["Umbilical electrical fault",[0,1,.9,.2],"Insulation resistance and line monitor test","Switch to redundant line, plan umbilical repair",40]]],
["PL-03","Subsea pipelines, flowlines and risers","Corrosion, wall thickness, pressure loss, leakage and fatigue",5,7000,1,
 [["Wall thickness","mm",11.2,10.2,2],["Pressure loss","bar",2.1,5,2],["Flow imbalance","%",.4,3,2],["Fatigue strain","µε",110,240,0]],
 [["Corrosion / wall loss",[1,.4,.1,.2],"UT crawler or inline inspection","Plan inline inspection, review inhibitor dosing",24],["Leak onset",[.1,.9,1,.1],"Survey, tracer or pressure test","Reduce pressure and dispatch leak survey",48],["Riser fatigue",[.2,0,.1,1],"Strain review and visual inspection","Engineering fatigue assessment",36]]],
["K-201","Gas compressors","Vibration, bearing wear, temperature, surge and performance degradation",5,4200,1,
 [["Frame vibration","mm/s",3.2,7,2],["Discharge temperature","°C",98,130,1],["Surge margin","%",25,10,1],["Polytropic efficiency","%",82,72,1]],
 [["Valve fouling",[.7,1,.2,.8],"Valve inspection at next stop","Clean or replace compressor valves",16],["Bearing wear",[1,.4,0,.2],"Vibration spectrum and oil analysis","Plan bearing replacement",20],["Surge instability",[.5,.2,1,.5],"Anti-surge valve and controller check","Test anti-surge system, adjust operating point",8]]],
["GT-05","Gas turbines and prime movers","Exhaust temperature, vibration, combustion performance and component degradation",5,5200,1,
 [["Exhaust temp spread","°C",18,55,1],["Shaft vibration","mm/s",2.8,7.1,2],["Combustion dynamics","kPa",4,14,1],["Heat rate","MJ/kWh",11.2,12.6,2]],
 [["Combustor degradation",[1,.2,.9,.5],"Borescope of combustors and fuel nozzles","Plan combustion inspection",30],["Compressor blade fouling",[.1,.5,0,1],"Performance test, inlet filter check","Schedule compressor wash",8]]],
["P-101","Critical pumps","Bearing wear, cavitation, vibration, seal leakage and pump efficiency",4,2800,1,
 [["Vibration","mm/s",2.1,4.5,2],["Bearing temperature","°C",62,80,1],["Seal leakage","ml/h",2,15,1],["Pump efficiency","%",78,66,1]],
 [["Bearing wear",[1,.9,.1,.2],"Vibration spectrum and oil analysis","Replace bearings at planned stop",12],["Cavitation",[.8,0,.1,1],"Suction pressure check, NPSH review","Restore suction conditions, inspect impeller",8],["Seal failure",[.1,.4,1,0],"Seal pot and walk-down check","Replace mechanical seal",10]]],
["V-401","Pressure vessels and production separators","Corrosion, pressure, temperature, wall thickness and structural integrity",4,3500,1,
 [["Wall thickness","mm",24,21,2],["Operating pressure","bar",31,39,1],["Temperature","°C",64,85,1],["Interface level error","%",1.5,12,1]],
 [["Internal corrosion",[1,.1,.2,0],"Ultrasonic thickness survey","Plan internal inspection",24],["Sand / solids build-up",[.1,.6,.4,1],"Level profile and sand detector review","Schedule jetting and clean-out",14]]],
["BOP-06","BOPs and wellhead equipment","Pressure integrity, valve response, hydraulic performance and component reliability",5,6800,1,
 [["Pressure test decay","bar/h",.4,3,2],["Valve response","s",12,28,1],["Accumulator pressure","bar",207,170,0],["Actuation cycles drift","%",1,10,1]],
 [["Pressure seal wear",[1,.3,.1,.4],"Certified pressure test","Replace seals before next operation",30],["Hydraulic degradation",[.1,.9,1,.3],"Accumulator and function test","Service hydraulic control unit",18]]],
["TR-07","Electrical power generation and distribution","Transformer temperature, insulation degradation, voltage, current and electrical faults",4,3200,1,
 [["Winding temperature","°C",68,105,1],["Dissolved gas","ppm",120,700,0],["Voltage unbalance","%",.6,3,2],["Load current","A",410,520,0]],
 [["Insulation degradation",[.7,1,.2,0],"Dissolved gas analysis and insulation test","Plan transformer outage and oil treatment",20],["Electrical phase fault",[.4,.1,1,.8],"Thermography and protection relay review","Inspect connections and rebalance load",8]]],
["ICS-08","Instrumentation, control and safety systems","Instrument drift, sensor faults, control-loop performance, communication and availability",5,4000,1,
 [["Instrument drift","% span",.2,2,2],["Loop error","%",1.1,6,2],["Packet loss","%",.1,2.5,2],["Availability","%",99.9,98,2]],
 [["Sensor drift",[1,.8,0,.1],"Calibrate against reference","Calibrate or replace transmitter",4],["Network degradation",[0,.4,1,.9],"Network diagnostics and redundancy test","Repair communication path",6]]],
["E-301","Heat exchangers","Fouling, differential pressure, outlet temperature and heat duty",3,1800,0,
 [["Differential pressure","bar",.6,1.4,2],["Outlet temperature","°C",72,90,1],["Flow rate","m³/h",240,190,0],["Heat duty","MW",3.4,2.4,2]],
 [["Tube fouling",[1,.7,.4,.8],"Bundle inspection, cleaning trial","Schedule bundle cleaning",18],["Tube leak",[0,.3,1,.7],"Hydrotest and sample analysis","Isolate and plug leaking tubes",24]]],
["WI-09","Water injection and produced water treatment","Filter blockage, pump vibration, oil-in-water and injection pressure",3,1900,0,
 [["Filter differential","bar",.8,2.4,2],["Oil in water","mg/L",15,30,1],["Injection pressure","bar",140,115,0],["Pump vibration","mm/s",2.4,5.5,2]],
 [["Filter blockage",[1,.4,.7,0],"Filter inspection and backwash test","Backwash or replace filter media",6],["Injection pump wear",[0,.1,.8,1],"Vibration analysis and pump curve test","Plan pump overhaul",16]]],
["FL-10","Flare and vent gas systems","Pilot flame, flare flow, tip temperature and knock-out drum level",4,2500,0,
 [["Pilot flame instability","%",2,20,1],["Flare gas flow","kSm³/d",45,95,0],["Tip temperature","°C",320,520,0],["KO drum level","%",25,70,0]],
 [["Flare tip damage",[.8,.2,1,0],"Drone thermal inspection","Plan tip replacement",36],["Liquid carry-over",[.5,.7,.2,1],"Drum level and drain check","Drain drum, check level control",6]]],
["TK-11","Storage tanks and export metering","Tank floor corrosion, level discrepancy, meter factor and vapour pressure",3,2200,0,
 [["Floor thickness","mm",8,6.5,2],["Level discrepancy","mm",2,15,1],["Meter factor shift","%",.05,.5,3],["Vapour pressure","kPa",45,70,1]],
 [["Tank floor corrosion",[1,.5,0,.1],"Acoustic emission or floor scan","Plan tank inspection",48],["Meter drift",[0,.5,1,.1],"Meter proving","Prove and recalibrate meter",5]]]];

const A=DEF.map(d=>({id:d[0],name:d[1],mon:d[2],cons:d[3],rate:d[4],listed:d[5],
 s:d[6].map(x=>({n:x[0],u:x[1],b:x[2],w:x[3],d:x[4],s:Math.abs(x[3]-x[2])*.035})),
 m:d[7].map(x=>({n:x[0],sig:x[1],chk:x[2],act:x[3],hrs:x[4]}))}));

/* ---------- AI: one small neural network per asset, trained in the browser on synthetic signatures ---------- */
function train(a){
 const labels=["Normal",...a.m.map(m=>m.n),"Operating change"],K=labels.length,H=10;
 const sample=c=>{const x=[0,0,0,0].map(()=>G()*.045);
  if(c>0&&c<K-1){const v=.2+R()*.95;a.m[c-1].sig.forEach((w,i)=>x[i]+=w*v)}
  else if(c===K-1)x[Math.floor(R()*4)]+=.25+R()*.45;return x};
 const W1=Array.from({length:H},()=>[G()*.5,G()*.5,G()*.5,G()*.5,0]),W2=Array.from({length:K},()=>Array.from({length:H+1},()=>G()*.1));
 const fwd=x=>{const h=W1.map(w=>Math.tanh(w[0]*x[0]+w[1]*x[1]+w[2]*x[2]+w[3]*x[3]+w[4]));h.push(1);
  const z=W2.map(w=>w.reduce((s,v,i)=>s+v*h[i],0)),mx=Math.max(...z),e=z.map(v=>Math.exp(v-mx)),t=e.reduce((p,q)=>p+q);return{h,p:e.map(v=>v/t)}};
 for(let it=0;it<14000;it++){const c=it%K,x=sample(c),{h,p}=fwd(x),lr=.08*(1-it/16000);
  const err=p.map((v,k)=>v-(k===c?1:0)),back=[];for(let j=0;j<H;j++)back[j]=err.reduce((s,e,k)=>s+e*W2[k][j],0)*(1-h[j]*h[j]);
  for(let k=0;k<K;k++)for(let j=0;j<=H;j++)W2[k][j]-=lr*err[k]*h[j];
  for(let j=0;j<H;j++){for(let i=0;i<4;i++)W1[j][i]-=lr*back[j]*x[i];W1[j][4]-=lr*back[j]}}
 let ok=0;const T=600;for(let i=0;i<T;i++){const c=i%K,p=fwd(sample(c)).p;if(p.indexOf(Math.max(...p))===c)ok++}
 a.labels=labels;a.acc=ok/T;a.predict=x=>fwd(x).p;
}
A.forEach(train);

/* ---------- simulation ---------- */
let S,who=null,running=true,speed=1,auto=false,sel=3,tab="cc";
function resetAsset(a){a.fault=null;a.shift=null;a.cool=0;a.dev=0;a.noted=false;a.dh=Array(N).fill(0);a.s.forEach(x=>{x.h=Array(N).fill(x.b);x.v=x.b;x.e=0});a.p=a.labels.map((_,i)=>i?0:1)}
function reset(){S={t:0,alerts:[],log:[],found:0,fal:0,resp:[],down:0,cost:0,id:0,ok:0,tot:0};A.forEach(a=>{resetAsset(a);for(let i=0;i<N;i++)stepAsset(a)});S.ok=S.tot=0}
const day=()=>1+Math.floor(S.t/TPD);
const clock=()=>"Day "+day()+" "+String((S.t%TPD)*6).padStart(2,"0")+":00";
const log=m=>{S.log.unshift(clock()+"  "+m);S.log.length=Math.min(S.log.length,60)};
function stepAsset(a){
 if(a.fault)a.fault.sev=Math.min(1.15,a.fault.sev+RATE);
 if(a.shift&&--a.shift.t<=0)a.shift=null;
 a.s.forEach((x,i)=>{const span=x.w-x.b;let off=0;
  if(a.fault)off+=span*a.m[a.fault.i].sig[i]*a.fault.sev;
  if(a.shift&&a.shift.k===i)off+=span*.5;
  S.tot++;if(R()>.004){S.ok++;x.v=x.b+off+x.s*G()}
  x.h.push(x.v);x.h.shift();x.e=.8*x.e+.2*(x.v-x.b)/span});
 const vec=a.s.map(x=>x.e);a.dev=Math.max(0,...vec);a.p=a.predict(vec);a.dh.push(a.dev);a.dh.shift();
}
const phi=z=>{const t=1/(1+.2316419*Math.abs(z)),q=.3989423*Math.exp(-z*z/2)*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return z>0?1-q:q};
function forecast(a){
 const y=a.dh.slice(-28),n=y.length,mx=(n-1)/2,my=y.reduce((p,q)=>p+q)/n;let sxy=0,sxx=0;y.forEach((v,i)=>{sxy+=(i-mx)*(v-my);sxx+=(i-mx)**2});
 const slope=sxy/sxx,res=Math.sqrt(y.reduce((s,v,i)=>s+(v-my-slope*(i-mx))**2,0)/(n-2)),perDay=slope*TPD;
 if(a.dev>=1)return{perDay:Math.max(0,perDay),res,rul:0,p30:.99};
 if(a.dev<.18||perDay<.004)return{perDay:0,res,rul:null,p30:cl(.01+a.dev*.12,0,.2)};
 const rul=(1-a.dev)/perDay,sd=rul*.25+1;return{perDay,res,rul,p30:cl(phi((30-rul)/sd),.01,.99)};
}
const health=a=>Math.round(100-85*cl(a.dev,0,1));
const sev=d=>d>.8?"Critical":d>.55?"Warning":d>.3?"Advisory":"Normal";
const col=d=>d>.8?"var(--cr)":d>.55?"var(--wr)":d>.3?"var(--ad)":"var(--ok)";
const rulT=f=>f.rul==null?"No trend":f.rul===0?"At limit":f.rul>90?">90 days":f.rul<1?"<1 day":Math.round(f.rul)+" days";
function topMode(a){let i=1;for(let k=2;k<a.labels.length-1;k++)if(a.p[k]>a.p[i])i=k;return{i:i-1,m:a.m[i-1],p:a.p[i]}}
const openAlert=a=>S.alerts.find(l=>l.a===a.id&&l.st==="open");
function raise(a){const t=topMode(a),al={id:++S.id,a:a.id,i:t.i,mode:t.m.n,conf:Math.round(cl(t.p,0,.99)*100),dev:a.dev,st:"open",t:S.t,when:clock(),out:"",due:S.t+3+Math.floor(R()*6),truth:!!a.fault};S.alerts.unshift(al);log("AI advisory: "+a.id+" "+al.mode+" ("+al.conf+"% confidence). Awaiting staff verification.")}
function tick(){
 S.t++;
 A.forEach(a=>{stepAsset(a);if(a.cool>0)a.cool--;
  const o=openAlert(a),benign=a.p[0]+a.p[a.p.length-1];
  if(o)o.dev=a.dev;
  else if(a.dev>.3&&a.cool===0){if(benign<.5)raise(a);else if(!a.noted&&a.p[a.p.length-1]>.5){a.noted=true;log("AI classed a change on "+a.id+" as an operating shift. No alert raised.")}}
  if(a.dev<.2)a.noted=false});
 if(auto)S.alerts.filter(l=>l.st==="open"&&S.t>=l.due).forEach(l=>resolve(l.id,l.truth));
}
function resolve(id,yes){
 const l=S.alerts.find(x=>x.id===id);if(!l||l.st!=="open")return;const a=A.find(x=>x.id===l.a),h=a.m[l.i].hrs;
 l.rt=(S.t-l.t)*6;S.resp.push(l.rt);
 if(yes){l.st="done";l.out="Confirmed, work order raised";S.found++;S.down+=h;S.cost+=h*a.rate+SAVE;resetAsset(a);log("Staff confirmed "+a.id+". Work order raised, simulated repair complete.")}
 else{l.st="false";l.out="False alert";S.fal++;a.fault=null;a.shift=null;a.cool=40;log("Staff marked "+a.id+" alert as false.")}
}

/* ---------- charts ---------- */
function canvas(c){const r=devicePixelRatio||1,W=c.clientWidth,H=c.clientHeight;c.width=W*r;c.height=H*r;const g=c.getContext("2d");g.scale(r,r);const cs=getComputedStyle(document.documentElement);return{g,W,H,v:n=>cs.getPropertyValue(n).trim()}}
function line(g,pts,color,w=1.6,dash=[]){g.setLineDash(dash);g.strokeStyle=color;g.lineWidth=w;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke();g.setLineDash([])}
function band(g,up,lo,color){g.globalAlpha=.18;g.fillStyle=color;g.beginPath();[...up,...lo.reverse()].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.fill();g.globalAlpha=1}
function spark(c,x){const{g,W,H,v}=canvas(c),lo=Math.min(x.b,x.w,...x.h),hi=Math.max(x.b,x.w,...x.h),pad=(hi-lo)*.12,y=q=>H-(q-lo+pad)/(hi-lo+2*pad)*H;
 line(g,[[0,y(x.w)],[W,y(x.w)]],v("--cr"),1,[4,4]);line(g,x.h.map((q,i)=>[i/(N-1)*W,y(q)]),v("--ac"))}
function axes(g,W,H,v,X,Y,labels){g.font="11px Barlow,sans-serif";[0,.5,1].forEach(q=>{line(g,[[30,Y(q)],[W,Y(q)]],q===1?v("--cr"):v("--ln"),1,q===1?[4,4]:[]);g.fillStyle=v("--mu");g.fillText(q*100+"%",0,Y(q)+4)});labels.forEach(([d,t])=>{g.fillStyle=v("--mu");g.fillText(t,cl(X(d)-14,30,W-42),H-3)})}
function drawForecast(a,f){const{g,W,H,v}=canvas($("#fc")),X=d=>30+(d+22)/52*(W-34),Y=q=>H-20-cl(q,0,1.2)/1.2*(H-28);
 axes(g,W,H,v,X,Y,[[-22,"-22 d"],[0,"Today"],[30,"+30 d"]]);
 line(g,a.dh.map((q,i)=>[X((i-N+1)/TPD),Y(q)]).slice(1),v("--ac"),2);
 const ds=[...Array(31).keys()],mid=d=>a.dev+f.perDay*d,s=d=>f.res+.02+f.perDay*d*.25;
 band(g,ds.map(d=>[X(d),Y(mid(d)+s(d))]),ds.map(d=>[X(d),Y(mid(d)-s(d))]),v("--wr"));
 line(g,ds.map(d=>[X(d),Y(mid(d))]),v("--wr"),2,[6,4]);line(g,[[X(0),0],[X(0),H-18]],v("--ln"),1)}

/* ---------- what-if Monte Carlo ---------- */
let W=null;
function monte(){
 const a=A[+$("#wa").value],m=a.m[+$("#wm").value],d0=+$("#wd").value/100,load=+$("#wl").value/100,plan=+$("#wp").value,n=1000,D=90;
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,gs=()=>Math.sqrt(-2*Math.log(rnd()))*Math.cos(6.283185*rnd());
 const days=Array.from({length:D+1},()=>[]),fail=[];
 for(let r=0;r<n;r++){let d=d0,f=Infinity;const rate=RATE*TPD*.7*Math.pow(load,3)*(.35+d0)*Math.exp(.4*gs());
  for(let t=0;t<=D;t++){if(t){d+=Math.max(0,rate*(1+.6*d)+.008*gs());if(d>=1&&f===Infinity)f=t}days[t].push(Math.min(d,1.2))}fail.push(f)}
 const pct=q=>days.map(x=>[...x].sort((p,q)=>p-q)[Math.floor(q*(n-1))]);
 const planned=m.hrs*a.rate+SAVE,unplanned=m.hrs*2.5*a.rate+3*SAVE;
 const strat=T=>{let p=0,len=0;fail.forEach(f=>{if(f<=T){p++;len+=f}else len+=T});p/=n;len/=n;const cost=p*unplanned+(1-p)*(T<=D?planned:0);return{p,cost,perDay:cost/Math.max(len,1)}};
 const run=(()=>{let p=0,len=0;fail.forEach(f=>{if(f<=D){p++;len+=f}else len+=D});p/=n;return{p,cost:p*unplanned,perDay:p*unplanned/(len/n)}})();
 let best=1,bc=Infinity;for(let T=1;T<=D;T++){const s=strat(T),c=s.perDay;if(c<bc){bc=c;best=T}}
 const med=[...fail].sort((p,q)=>p-q)[n/2];
 W={a,m,plan,best,run,sel:strat(plan),opt:strat(best),med,lo:pct(.1),mid:pct(.5),hi:pct(.9),p30:fail.filter(f=>f<=30).length/n};
}
const money=v=>"US$"+Math.round(v).toLocaleString(),pc=v=>Math.round(v*100)+"%";
function renderSim(){
 if(!W)monte();["wd","wl"].forEach(k=>$("#o-"+k).textContent=$("#"+k).value+"%");$("#o-wp").textContent=W.plan;
 const{g,W:w,H,v}=canvas($("#mc")),X=d=>30+d/90*(w-34),Y=q=>H-20-cl(q,0,1.2)/1.2*(H-28);
 axes(g,w,H,v,X,Y,[[0,"Today"],[30,"30 d"],[60,"60 d"],[90,"90 d"]]);
 band(g,W.hi.map((q,i)=>[X(i),Y(q)]),W.lo.map((q,i)=>[X(i),Y(q)]),v("--ac"));line(g,W.mid.map((q,i)=>[X(i),Y(q)]),v("--ac"),2);line(g,[[X(W.plan),0],[X(W.plan),H-18]],v("--ok"),2);
 $("#wk").innerHTML=[["Failure probability in 30 days",pc(W.p30)],["Median time to failure",W.med>90?">90 days":W.med+" days"],["AI optimum maintenance day","Day "+W.best],["Saving per operating day vs run-to-failure",money(Math.max(0,W.run.perDay-W.opt.perDay))]].map(k).join("");
 $("#wt").innerHTML=[["Run to failure (90 days)",W.run],["Your plan: day "+W.plan,W.sel],["AI optimum: day "+W.best,W.opt]].map(([n,s])=>`<tr><td>${n}</td><td>${pc(s.p)}</td><td>${money(s.cost)}</td><td>${money(s.perDay)}</td></tr>`).join("");
}
function modes(){$("#wm").innerHTML=A[+$("#wa").value].m.map((m,i)=>`<option value="${i}">${m.n}</option>`).join("")}
function useLive(){const a=A[+$("#wa").value];modes();$("#wm").value=topMode(a).i;$("#wd").value=Math.round(cl(a.dev,0,.95)*100);monte();renderSim()}

/* ---------- rendering ---------- */
const k=x=>`<div class="k"><div class="num">${x[1]}</div><span class="mu">${x[0]}</span></div>`;
const ranked=()=>A.map(a=>{const f=forecast(a);return{a,f,score:f.p30*a.cons}}).sort((x,y)=>y.score-x.score||y.a.dev-x.a.dev);
const action=a=>{const o=openAlert(a);return o?a.m[o.i].act:a.dev>.3?"Check operating conditions":"Continue routine monitoring"};
const fleet=()=>Math.round(A.reduce((s,a)=>s+health(a),0)/A.length);
const dq=()=>S.tot?100*S.ok/S.tot:100;
const med=()=>S.resp.length?[...S.resp].sort((a,b)=>a-b)[Math.floor(S.resp.length/2)]:null;
function banner(){
 const o=S.alerts.filter(l=>l.st==="open").sort((x,y)=>y.dev-x.dev),b=$("#banner");
 if(o.length){const l=o[0],a=A.find(x=>x.id===l.a),f=forecast(a);b.style.setProperty("--c",col(l.dev));
  b.innerHTML=`<div class="sm mu">${sev(l.dev).toUpperCase()} AI ADVISORY${o.length>1?" · "+o.length+" OPEN":""}</div><h2>${a.id} ${a.name}: ${l.mode}</h2><div>Remaining life: <b>${rulT(f)}</b>. Verify: ${a.m[l.i].chk}. Recommended: ${a.m[l.i].act}.</div>`}
 else{b.style.setProperty("--c","var(--ok)");const w=A.filter(a=>a.dev>.3).length;b.innerHTML=`<div class="sm mu">FLEET HEALTH REPORT</div><h2>${w?w+" asset(s) outside baseline, no fault diagnosed":"All 14 monitored assets are operating normally"}</h2><div>Continue routine monitoring and scheduled inspections.</div>`}
}
function render(){
 if(!who)return;$("#clock").textContent=clock();banner();const m=med();
 $("#kpis").innerHTML=[["Fleet health",fleet()+"%"],["Assets monitored",A.length],["Open alerts",S.alerts.filter(l=>l.st==="open").length],["Data quality",dq().toFixed(1)+"%"],["Confirmed findings",S.found],["Downtime avoided",S.down+" h"],["Cost avoided","$"+Math.round(S.cost/1000)+"k"]].map(k).join("");
 if(tab==="cc"){const r=ranked();
  $("#assets").innerHTML=A.map((a,i)=>`<button class="ac" data-i="${i}" style="--c:${col(a.dev)}"><div class="ring" style="--v:${health(a)}"><b>${health(a)}</b></div><div><b>${a.id}</b> <span class="sm" style="color:${col(a.dev)}">${sev(a.dev)}</span><div class="sm">${a.name}</div></div></button>`).join("");
  $("#prio").innerHTML=r.map((x,n)=>`<tr data-a="${A.indexOf(x.a)}"><td>${n+1}</td><td><b>${x.a.id}</b></td><td style="color:${col(x.a.dev)}">${health(x.a)}%</td><td>${pc(x.f.p30)}</td><td>${rulT(x.f)}</td><td>${action(x.a)}</td></tr>`).join("");
  const rows=[["≥ 80%",.8,2],["60–80%",.6,.8],["40–60%",.4,.6],["20–40%",.2,.4],["< 20%",0,.2]];
  $("#matrix").innerHTML=rows.map((q,ri)=>`<div class="mu" style="align-self:center">${q[0]}</div>`+[1,2,3,4,5].map(c=>{const h=(4-ri)+c,bg=h>=7?"--cr":h>=5?"--wr":h>=4?"--ad":"--ok";return `<div class="cell" style="background:color-mix(in srgb,var(${bg}) 30%,transparent)">${r.filter(x=>x.a.cons===c&&x.f.p30>=q[1]&&x.f.p30<q[2]).map(x=>`<button data-i="${A.indexOf(x.a)}">${x.a.id}</button>`).join("")}</div>`}).join("")).join("")+"<div></div>"+[1,2,3,4,5].map(c=>`<div class="mu" style="text-align:center">${c}</div>`).join("");
  $("#alerts").innerHTML=S.alerts.map(l=>`<div class="al ${l.st==="open"?"":"closed"}" style="--c:${col(l.dev)}"><b>${l.a}</b> · ${l.mode}<div class="mu sm">${l.when} · ${l.conf}% confidence</div>${l.st==="open"?`<div style="display:flex;gap:6px;margin-top:6px"><button data-c="${l.id}">Confirm finding</button><button data-x="${l.id}">False alert</button></div>`:`<div class="sm">${l.out}</div>`}</div>`).join("")||'<div class="mu">No alerts.</div>';
  $("#log").innerHTML=S.log.map(x=>`<div>${x}</div>`).join("")}
 if(tab==="twin"){const a=A[sel],f=forecast(a),o=openAlert(a);
  if($("#charts").dataset.a!==a.id){$("#charts").dataset.a=a.id;$("#pick").value=sel;
   $("#charts").innerHTML=a.s.map((x,i)=>`<div class="ch"><div><span>${x.n}</span><b id="v${i}"></b></div><canvas id="c${i}"></canvas><span class="mu sm">Baseline ${x.b} · limit ${x.w} ${x.u}</span></div>`).join("");
   $("#inj").innerHTML=a.m.map((m,i)=>`<button data-f="${i}">Inject: ${m.n}</button>`).join("")+'<button data-f="shift">Benign operating shift</button><button data-f="clr">Reset asset</button>'}
  $("#meta").textContent=`Health ${health(a)}% · ${sev(a.dev)} · consequence ${a.cons}/5 · ${a.mon}`;
  a.s.forEach((x,i)=>{$("#v"+i).textContent=x.v.toFixed(x.d)+" "+x.u;$("#v"+i).style.color=col(x.e);spark($("#c"+i),x)});
  const bar=(n,v,c="var(--ac)")=>`<div class="row"><span>${n}</span><div class="bar"><i style="width:${v*100}%;background:${c}"></i></div><b>${pc(v)}</b></div>`;
  $("#probs").innerHTML=a.labels.map((n,i)=>bar(n,a.p[i])).join("");
  const pos=a.s.map(x=>Math.max(0,x.e)),sum=pos.reduce((p,q)=>p+q);
  $("#why").innerHTML=a.dev<.15?'<div class="mu">All sensors are close to baseline.</div>':a.s.map((x,i)=>bar(x.n,pos[i]/sum,col(x.e))).join("");
  $("#advice").innerHTML=o?`<b>Recommended:</b> ${a.m[o.i].act}.<br><span class="mu">Verify first: ${a.m[o.i].chk}. Estimated repair ${a.m[o.i].hrs} h.</span>`:`<b>Recommended:</b> ${action(a)}.`;
  drawForecast(a,f);$("#fcText").innerHTML=`Remaining useful life: <b>${rulT(f)}</b> · 30-day failure probability: <b>${pc(f.p30)}</b> · trend ${(f.perDay*100).toFixed(1)}% of limit per day`}
 if(tab==="sim")renderSim();
 if(tab==="evi"){const t=S.found+S.fal,fr=t?S.fal/t*100:0;
  $("#ev").innerHTML=[["Data quality (target ≥ 95%)",dq().toFixed(1)+"%"],["Confirmed findings",S.found],["False alerts (target ≤ 25%)",S.fal+(t?" ("+fr.toFixed(0)+"%)":"")],["Median response (target ≤ 48 h)",m==null?"–":m+" h"],["Downtime avoided (estimate)",S.down+" h"],["Cost avoided (estimate)",money(S.cost)]].map(k).join("");
  $("#card").innerHTML=`<p style="margin-top:0">14 neural networks (4 inputs, 10 hidden units), one per asset, trained in this browser at page load. Average accuracy on 600 fresh synthetic samples per asset: <b>${(100*A.reduce((s,a)=>s+a.acc,0)/14).toFixed(1)}%</b>.</p><p class="mu" style="margin-bottom:0">This shows the method works on simulated fault signatures. It is not evidence of accuracy on real plant data. Remaining life comes from a linear trend on recent health deviation; the what-if view uses Monte Carlo simulation.</p>`;
  $("#ledger").innerHTML=S.alerts.map(l=>`<tr><td>${l.when}</td><td>${l.a}</td><td>${l.mode}</td><td>${sev(l.dev)}</td><td>${l.conf}%</td><td>${l.out||"Pending"}</td><td>${l.rt!=null?l.rt+" h":"–"}</td></tr>`).join("")||'<tr><td colspan="7" class="mu">No alerts yet.</td></tr>'}
}
function show(t){tab=t;document.querySelectorAll("#tabs button").forEach(b=>b.classList.toggle("on",b.dataset.t===t));["cc","twin","sim","reg","evi","plan"].forEach(x=>$("#t-"+x).classList.toggle("hid",x!==t));render()}

/* ---------- events ---------- */
document.addEventListener("click",e=>{const t=e.target.closest("button,tr[data-a]");if(!t)return;const d=t.dataset;
 if(d.t)show(d.t);
 else if(d.i!=null||d.a!=null&&t.tagName==="TR"){sel=+(d.i??d.a);show("twin")}
 else if(d.c){resolve(+d.c,true);render()}else if(d.x){resolve(+d.x,false);render()}
 else if(d.f){const a=A[sel];
  if(d.f==="clr"){const o=openAlert(a);if(o){o.st="done";o.out="Closed: test reset"}resetAsset(a);log("Reset "+a.id)}
  else if(d.f==="shift"){a.shift={t:30,k:Math.floor(R()*4)};log("Test: benign operating shift on "+a.id)}
  else{a.fault={i:+d.f,sev:.15};a.cool=0;log("Test: injected "+a.m[+d.f].n+" on "+a.id)}
  running=true;$("#run").textContent="Pause";render()}});
$("#pick").innerHTML=$("#wa").innerHTML=A.map((a,i)=>`<option value="${i}">${a.id} · ${a.name}</option>`).join("");
$("#pick").onchange=e=>{sel=+e.target.value;render()};
$("#wa").onchange=useLive;$("#live").onclick=useLive;
["wm","wd","wl","wp"].forEach(i=>$("#"+i).oninput=()=>{monte();renderSim()});
$("#best").onclick=()=>{$("#wp").value=W.best;monte();renderSim()};
$("#regb").innerHTML=A.map((a,i)=>`<tr data-a="${i}"><td>${i+1}</td><td><b>${a.id}</b></td><td>${a.name}</td><td>${a.listed?"Yes":"Proposed"}</td><td>${a.mon}</td><td>${a.m.map(m=>m.n).join(", ")}</td><td>${a.listed?"Your list":"Added"}</td></tr>`).join("");
$("#fund").innerHTML=FUND.map(x=>`<div class="row" style="grid-template-columns:1fr 90px 52px"><span>${x[0]}</span><div class="bar"><i style="width:${x[1]*3}%"></i></div><b>$${x[1]}k</b></div>`).join("");
$("#run").onclick=e=>{running=!running;e.target.textContent=running?"Pause":"Resume"};
$("#spd").onclick=e=>{speed=speed===1?4:speed===4?12:1;e.target.textContent="Speed "+speed+"×"};
$("#auto").onclick=e=>{auto=!auto;e.target.classList.toggle("on",auto);e.target.textContent="Staff verify: "+(auto?"auto":"manual")};
$("#theme").onclick=e=>{const d=document.documentElement,l=d.dataset.theme!=="light";d.dataset.theme=l?"light":"dark";e.target.textContent=l?"Dark theme":"Light theme";render()};
$("#mode").onchange=e=>{show(e.target.value);say("Mode: "+e.target.selectedOptions[0].text+". The system is advisory and read-only.")};

/* ---------- login (front-end demo gate only) ---------- */
const USERS={
 "abodunde tobi":{password:"12345",name:"Abodunde Tobi · Software Engineer",critical:false},
 "mr tonte":{password:"1234",name:"Mr Tonte · Project Manager",critical:false},
 "engr hamza":{password:"01234",name:"Engr Hamza · Managing Director",critical:true},
 "engr isreal jonnes":{password:"0000",name:"Engr Isreal Jonnes · Chief Financial Officer",critical:true}};
const store={get(){try{return sessionStorage.getItem("aiq")}catch(e){return null}},set(v){try{v?sessionStorage.setItem("aiq",v):sessionStorage.removeItem("aiq")}catch(e){}}};
function gate(){$("#login").classList.toggle("hid",!!who);$("#app").inert=!who;$("#who").textContent=who?"Signed in: "+who:"";if(!who)$("#lu").focus()}
function start(u){who=u.name;reset();running=true;$("#run").textContent="Pause";
 if(u.critical){const a=A[3];a.fault={i:0,sev:.6};for(let i=0;i<45;i++)stepAsset(a);raise(a);S.alerts[0].truth=true;sel=3}
 else log("Healthy fleet report: all 14 assets within simulated baselines.");
 log("Session started for "+u.name);gate();W=null;$("#wa").value=sel;modes();useLive();show("cc")}
let fails=0,lock=0;
$("#lf").onsubmit=e=>{e.preventDefault();if(Date.now()<lock){$("#le").textContent="Too many attempts. Wait 30 seconds.";return}
 const key=$("#lu").value.trim().toLowerCase(),u=Object.hasOwn(USERS,key)?USERS[key]:null;
 if(u&&$("#lp").value===u.password){fails=0;$("#le").textContent="";$("#lp").value="";store.set(key);start(u)}
 else{if(++fails>=5){lock=Date.now()+30000;fails=0}$("#le").textContent="Username or password is incorrect.";$("#lp").value=""}};
$("#sh").onchange=e=>$("#lp").type=e.target.checked?"text":"password";
$("#out").onclick=()=>{store.set(null);who=null;gate()};
const say=m=>{$("#msg").textContent=m;clearTimeout(say.t);say.t=setTimeout(()=>$("#msg").textContent="",4000)};

$("#pdf").onclick=()=>{try{downloadReport();say("Colour report downloaded.")}catch(e){console.error(e);say("The report could not be built. Try again.")}};

reset();const saved=store.get();if(saved&&USERS[saved])start(USERS[saved]);else gate();
setInterval(()=>{if(who&&running){for(let i=0;i<speed;i++)tick();render()}},1000);
addEventListener("resize",render);
