/* ---------- Colour PDF report. Self-contained: no external PDF library needed. ---------- */
class MiniPDF{
 constructor(){this.pages=[[]];this.p=0;this.size=10;this.bold=false;this.color="#000000";this.m=document.createElement("canvas").getContext("2d")}
 addPage(){this.pages.push([]);this.p=this.pages.length-1}
 out(s){this.pages[this.p].push(s)}
 rgb(h){return [1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255).toFixed(3)).join(" ")}
 font(size,bold=false,color="#162a3c"){this.size=size;this.bold=bold;this.color=color}
 clean(t){return String(t).replace(/≥/g,">=").replace(/≤/g,"<=").replace(/µε/g,"microstrain").replace(/µ/g,"u").replace(/[’‘]/g,"'").replace(/[–—]/g,"-")}
 width(t){this.m.font=(this.bold?"bold ":"")+"100px Helvetica, Arial, sans-serif";return this.m.measureText(this.clean(t)).width*this.size/100}
 wrap(t,w){const lines=[];let cur="";for(const word of this.clean(t).split(" ")){const next=cur?cur+" "+word:word;if(cur&&this.width(next)>w){lines.push(cur);cur=word}else cur=next}lines.push(cur);return lines}
 text(t,x,y){const s=this.clean(t).replace(/[\\()]/g,"\\$&");this.out(`BT /F${this.bold?2:1} ${this.size} Tf ${this.rgb(this.color)} rg ${x.toFixed(2)} ${(842-y).toFixed(2)} Td (${s}) Tj ET`)}
 rect(x,y,w,h,fill,stroke){const r=`${x.toFixed(2)} ${(842-y-h).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re`;if(fill)this.out(`${this.rgb(fill)} rg ${r} f`);if(stroke)this.out(`${this.rgb(stroke)} RG .5 w ${r} S`)}
 path(pts,color,w=.6,dash=false){this.out(`${this.rgb(color)} RG ${w} w ${dash?"[2 2] 0 d":"[] 0 d"} `+pts.map((p,i)=>`${p[0].toFixed(2)} ${(842-p[1]).toFixed(2)} ${i?"l":"m"}`).join(" ")+" S [] 0 d")}
 area(pts,color){this.out(`${this.rgb(color)} rg `+pts.map((p,i)=>`${p[0].toFixed(2)} ${(842-p[1]).toFixed(2)} ${i?"l":"m"}`).join(" ")+" f")}
 blob(){
  const objs=["<< /Type /Catalog /Pages 2 0 R >>",""];
  objs.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>","<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
  const kids=[];this.pages.forEach(c=>{const s=c.join("\n"),n=objs.length+1;kids.push(n+" 0 R");objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${n+1} 0 R >>`,`<< /Length ${s.length} >>\nstream\n${s}\nendstream`)});
  objs[1]=`<< /Type /Pages /Kids [${kids.join(" ")}] /Count ${kids.length} >>`;
  let pdf="%PDF-1.4\n";const off=objs.map((o,i)=>{const at=pdf.length;pdf+=`${i+1} 0 obj\n${o}\nendobj\n`;return at});
  const x=pdf.length;pdf+=`xref\n0 ${objs.length+1}\n0000000000 65535 f \n`+off.map(o=>String(o).padStart(10,"0")+" 00000 n \n").join("")+`trailer\n<< /Size ${objs.length+1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`;
  return new Blob([Uint8Array.from(pdf,ch=>{const c=ch.charCodeAt(0);return c<256?c:63})],{type:"application/pdf"})}
}

function downloadReport(){
 const d=new MiniPDF(),M=40,CW=515;let y=0;
 const NAVY="#0c1e32",BLUE="#1b699e",SKY="#3cc8ff",GREEN="#13915a",YELLOW="#d9a600",ORANGE="#e8730c",RED="#d32f45",PURPLE="#6a4cc3",TEAL="#008c80";
 const SECTION=[BLUE,TEAL,PURPLE,ORANGE,"#0b86c4",RED,GREEN,"#b0368c","#52677a"];
 const tone=v=>v>.8?RED:v>.55?ORANGE:v>.3?YELLOW:GREEN;
 const tint=(h,a=.86)=>"#"+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*(1-a)+255*a).toString(16).padStart(2,"0")).join("");
 const need=h=>{if(y+h>795){d.addPage();y=M;return true}return false};
 let colour=BLUE,num=0;
 const H=(t,room=60)=>{need(room+34);colour=SECTION[num++];y+=14;d.rect(M,y,CW,22,tint(colour,.88));d.rect(M,y,5,22,colour);d.font(13,true,colour);d.text(num+". "+t,M+12,y+15.5);y+=28};
 const P=(t,size=9.5,bold=false,color)=>{d.font(size,bold,color);d.wrap(t,CW).forEach(l=>{need(13);d.font(size,bold,color);d.text(l,M,y+=12.5)})};
 /* table: a cell is a string, or {t, c: text colour, bg, bold, bar: 0..1} */
 const table=(head,rows,ws)=>{
  const draw=(r,isHead,i)=>{const cells=r.map((c,k)=>{const o=typeof c==="object"?c:{t:c};d.font(8.3,isHead||o.bold);return{...o,lines:d.wrap(o.t,ws[k]*CW-9)}});
   const h=Math.max(...cells.map(c=>c.lines.length))*10+7;
   if(!isHead&&need(h))draw(head,true);
   d.rect(M,y,CW,h,isHead?colour:i%2?tint(colour,.94):"#ffffff");
   let x=M;cells.forEach((c,k)=>{const w=ws[k]*CW;if(c.bg)d.rect(x+1,y+1,w-2,h-2,c.bg);if(c.bar!=null){d.rect(x+34,y+5,w-42,6,"#e3e9ef");d.rect(x+34,y+5,(w-42)*cl(c.bar,0,1),6,c.c)}
    c.lines.forEach((l,j)=>{d.font(8.3,isHead||c.bold,isHead?"#ffffff":c.c||"#162a3c");d.text(l,x+4.5,y+11+j*10)});x+=w});
   d.path([[M,y+h],[M+CW,y+h]],"#d5dde5",.4);y+=h};
  need(40);draw(head,true);rows.forEach((r,i)=>draw(r,false,i))};
 const pill=(t,c)=>({t,c,bg:tint(c,.82),bold:true});

 const mode=$("#mode").selectedOptions[0].text,open=S.alerts.filter(l=>l.st==="open"),tot=S.found+S.fal,fr=tot?S.fal/tot*100:0,m=med(),list=ranked();
 /* title band */
 d.rect(0,0,595,92,NAVY);[BLUE,TEAL,GREEN,YELLOW,ORANGE,RED,PURPLE].forEach((c,i)=>d.rect(i*85,92,85,6,c));
 d.font(24,true,"#ffffff");d.text("AssetIQ Energies",M,42);d.font(12,false,"#bfe9ff");d.text("AI Predictive Simulation Report | "+mode+" | Shell Flow Station 1 - Port Harcourt",M,66);
 y=102;P("Generated: "+new Date().toLocaleString()+"   |   Simulation clock: "+clock()+"   |   Prepared by: "+who,9);
 P("All values come from a browser simulation, not from live plant data.",9,true,RED);

 H("Executive summary",130);
 [["Fleet health",fleet()+"%",tone(1-fleet()/100)],["Assets monitored",String(A.length),BLUE],["Open alerts",String(open.length),open.length?RED:GREEN],["Data quality",dq().toFixed(1)+"%",TEAL],["Cost avoided","US$"+Math.round(S.cost/1000)+"k",PURPLE]].forEach((k,i)=>{const x=M+i*104;d.rect(x,y,99,48,k[2]);d.font(18,true,"#ffffff");d.text(k[1],x+8,y+24);d.font(8,false,"#ffffff");d.text(k[0],x+8,y+39)});
 y+=54;
 P("Scope: 1 site, "+A.length+" asset groups. "+open.length+" alert(s) open, "+S.found+" confirmed by staff, "+S.fal+" marked false. Estimated downtime avoided "+S.down+" h and maintenance cost avoided US$"+Math.round(S.cost).toLocaleString()+".");
 const worst=list[0];
 P(open.length?"Top priority: "+worst.a.id+" "+worst.a.name+". 30-day failure probability "+pc(worst.f.p30)+", remaining life "+rulT(worst.f)+". Action: "+action(worst.a)+".":"No open alerts. Continue routine monitoring and scheduled inspections.",9.5,true,open.length?RED:GREEN);

 H("Pilot evidence against targets");
 const status=v=>v==null?"n/a":pill(v?"Met":"Not met",v?GREEN:RED);
 table(["Measure","Result","Target","Status"],[["Data quality",dq().toFixed(1)+"%",">= 95%",status(dq()>=95)],["Confirmed findings",String(S.found),"Verified by qualified staff","-"],["False alert rate",tot?fr.toFixed(0)+"% ("+S.fal+" of "+tot+")":"n/a","<= 25%",status(tot?fr<=25:null)],["Median response time",m==null?"n/a":m+" h","<= 48 h",status(m==null?null:m<=48)],["Downtime avoided",S.down+" h","Estimate","-"],["Maintenance cost avoided","US$"+Math.round(S.cost).toLocaleString(),"Planned vs emergency repair","-"]],[.3,.25,.3,.15]);

 H("Asset status and AI priority");
 table(["Asset","Health","Status","Remaining life","30-day risk","Recommended action"],list.map(({a,f})=>[{t:a.id+" "+a.name,bold:true},{t:health(a)+"%",c:tone(a.dev),bar:health(a)/100,bold:true},pill(sev(a.dev),tone(a.dev)),rulT(f),pill(pc(f.p30),tone(f.p30)),action(a)]),[.27,.16,.11,.13,.1,.23]);

 H("Sensor snapshot");
 table(["Asset","Sensor","Current","Baseline","Warning limit","State"],A.flatMap(a=>a.s.map(x=>[{t:a.id,bold:true},x.n,{t:x.v.toFixed(x.d)+" "+x.u,c:tone(x.e),bold:true},x.b+" "+x.u,x.w+" "+x.u,pill(sev(x.e),tone(x.e))])),[.1,.27,.18,.16,.16,.13]);

 H("Recent trends (last 90 samples; dashed red = warning limit)",75);
 const LINES=["#0b86c4",PURPLE,TEAL,"#b0368c"];
 A.forEach(a=>{need(68);d.rect(M,y+2,8,8,tone(a.dev));d.font(9,true);d.text(a.id+" "+a.name,M+13,y+10);y+=15;const w=CW/4-6;
  a.s.forEach((x,i)=>{const x0=M+i*(w+8),lo=Math.min(x.b,x.w,...x.h),hi=Math.max(x.b,x.w,...x.h),Y=v=>y+34-(v-lo)/(hi-lo||1)*31,pts=x.h.map((v,j)=>[x0+j/(N-1)*w,Y(v)]),c=x.e>.3?tone(x.e):LINES[i];
   d.rect(x0,y,w,36,"#ffffff",tint(c,.55));d.area([[x0,y+36],...pts,[x0+w,y+36]],tint(c,.8));d.path(pts,c,.9);d.path([[x0,Y(x.w)],[x0+w,Y(x.w)]],RED,.7,true);d.font(7,true,c);d.text(x.n,x0,y+45)});y+=50});

 H("Alert ledger");
 if(S.alerts.length)table(["Raised","Asset","Failure mode","Severity","Match","Outcome","Response"],S.alerts.slice(0,40).map(l=>[l.when,{t:l.a,bold:true},l.mode,pill(sev(l.dev),tone(l.dev)),l.conf+"%",l.out||"Pending",l.rt!=null?l.rt+" h":"-"]),[.14,.09,.22,.12,.08,.23,.12]);
 else P("No alerts raised in this run.",9.5,true,GREEN);

 H("Failure-mode register");
 table(["Asset","Failure mode","Signals watched","Verification"],A.flatMap(a=>a.m.map(f=>[{t:a.id,bold:true},f.n,a.s.filter((_,i)=>f.sig[i]>=.4).map(s=>s.n).join(", "),f.chk])),[.1,.24,.36,.3]);

 H("Pilot funding request (US$100,000)",190);
 const FC=[BLUE,TEAL,PURPLE,ORANGE,GREEN,"#b0368c"];
 table(["Item","Share","Amount (US$k)"],[...FUND.map((f,i)=>[f[0],{t:f[1]+"%",c:FC[i],bar:f[1]/35,bold:true},String(f[1])]),[{t:"Total",bold:true},{t:"100%",bold:true},{t:"100",bold:true}]],[.48,.34,.18]);

 H("Assumptions and limits",90);
 ["Data is simulated. Real sensors, thresholds, communications and inspection methods depend on each asset and site.","The AI models are trained on synthetic fault signatures. Accuracy on real plant data is not yet proven.","The US$100,000 budget split was set for the earlier 4-asset pilot. Downtime values and maintenance savings are planning assumptions.","The system advises only. Qualified staff verify every alert; there is no control write-back."].forEach(t=>P("- "+t));

 const n=d.pages.length;d.pages.forEach((_,i)=>{d.p=i;d.rect(0,816,595,3,BLUE);d.font(8,false,"#666666");d.text("AssetIQ Energies | simulated data | page "+(i+1)+" of "+n,M,832)});
 const link=document.createElement("a");link.href=URL.createObjectURL(d.blob());link.download="AssetIQ-AI-Report-"+new Date().toISOString().slice(0,10)+".pdf";document.body.appendChild(link);link.click();link.remove();
}
