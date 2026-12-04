(function(g){
const N=18,H=i=>{const m=540+30*i;return String(m/60|0).padStart(2,"0")+":"+(m%60?"30":"00")};
const dur=l=>l==1?"30΄":l==2?"1 ώρα":(l/2).toString().replace(".",",")+(l%2?" ώρες":" ώρες");
const cells=(a)=>{const c=Array(N).fill(0);a.forEach(([s,l,f])=>{for(let i=s;i<s+l;i++)c[i]=f?2:1});return c};
const bar=(n,c)=>`<div class="bar"><b>${n}</b><div>${c.map((v,i)=>`<i class="${["","x","f"][v]}" title="${H(i)}"></i>`).join("")}</div></div>`;
const axis=`<div class="bar ax"><b></b><div>${[...Array(N)].map((_,i)=>`<i>${i%2?"":9+i/2}</i>`).join("")}</div></div>`;
const legend=`<p class="hint">Σκούρο: απασχολημένος · γκρι: μπορεί να μετακινηθεί · κενό: ελεύθερος</p>`;
function prod(f,fn){const a=[];(function r(i){if(i==f.length)return fn(a);for(let v=0;v<f[i].o.length;v++){a[i]=v;r(i+1)}})(0)}
function sols(q){if(!q._s){if(q.solve)q._s=q.solve();else{q._s=[];prod(q.f,a=>{if(q.ok(a))q._s.push(a.slice())})}}return q._s}
const same=(q,a)=>sols(q).some(s=>s.every((v,i)=>v===a[i]));
function cal(d){const dow=x=>(x-1+d.first)%7,days=[...Array(d.n)].map((_,i)=>i+1);
 const first=days.find(x=>dow(x)<5&&d.p.every(p=>p(x,dow(x))));
 return{q:d.q,scene:d.s,f:[{l:"Ημέρα",o:days.map(String),grid:d.first}],ok:a=>a[0]+1===first}}
function rank(d){const n=d.p.length,v=d.v||"πούλησε περισσότερο από",lab=d.lab||"πωλήσεις",ex=d.c||[];
 const li=d.s.map(([x,y])=>d.nom?`<li>${d.nom[x]} ${v} ${d.acc[y]}.</li>`:`<li>${d.p[x]}: ${v} ${d.p[y]}.</li>`).concat(ex.map(c=>`<li>${c.t}</li>`));
 return{q:d.q,scene:(d.pre||"")+"<ul>"+li.join("")+"</ul>",
 f:d.p.map(p=>({l:p,o:d.p.map((_,i)=>i==0?"1η (περισσότερες "+lab+")":i==n-1?n+"η (λιγότερες "+lab+")":(i+1)+"η")})),
 ok:a=>new Set(a).size==n&&d.s.every(([x,y])=>a[x]<a[y])&&ex.every(c=>c.f(a))}}
function rooms(d){const cap=j=>Array.isArray(d.cap)?d.cap[j]:d.cap,hr=h=>h==1?"1 ώρα":String(h).replace(".",",")+" ώρες";
 const allow=(p,j)=>(!p.r||d.r[j]==p.r)&&(!p.only||p.only.includes(d.r[j]));
 const P=d.pos||0,ord=["πρώτη","δεύτερη","τρίτη","τέταρτη"],opts=P?d.r.flatMap(r=>[...Array(P)].map((_,k)=>r+" – "+ord[k])):d.r;
 const room=v=>P?Math.floor(v/P):v;
 const okPos=a=>{if(!P)return true;for(let j=0;j<d.r.length;j++){const ks=a.map((v,i)=>[v,i]).filter(([v])=>room(v)==j).map(([v,i])=>[v%P,i]).sort((x,y)=>x[0]-y[0]);
  if(ks.some(([k],n)=>k!=n))return false;let t=d.open[j];for(const[,i]of ks){const p=d.p[i];if(p.from!=null&&t<p.from)return false;t+=p.h;if(p.to!=null&&t>p.to)return false}}return true};
 return{q:d.q,scene:d.s,f:d.p.map(p=>({l:`${p.n} (${hr(p.h)}${p.note?", "+p.note:p.r?", απαιτεί το "+p.r+" δωμάτιο":""})`,o:opts})),
 ok:a=>d.r.every((r,j)=>d.p.reduce((s,p,i)=>s+(room(a[i])==j?p.h:0),0)<=cap(j))&&d.p.every((p,i)=>allow(p,room(a[i])))&&okPos(a)}}
function resched(d){
 const feas=s=>{if(d.you.some(([a,l])=>a<s+2&&a+l>s))return false;
  return d.p.every(p=>{const hit=p.ap.filter(([a,l])=>a<s+2&&a+l>s);if(!hit.length)return true;
   if(hit.length>1||!hit[0][2])return false;const[a,l]=hit[0],o=p.ap.filter(x=>x!==hit[0]);
   return[-1,1].some(k=>{const b=a+k;return b>=0&&b+l<=N&&!(b<s+2&&b+l>s)&&!o.some(([c,m])=>c<b+l&&c+m>b)})})};
 const feasible=[...Array(d.orig)].map((_,i)=>i).filter(feas);
 return{q:d.q,feasible,scene:axis+d.p.map(p=>bar(p.n,cells(p.ap))).join("")+bar("Εσείς",cells(d.you))+legend+d.s,
 f:[{l:"Νέα ώρα έναρξης (διάρκεια 1 ώρα)",o:[...Array(d.orig)].map((_,i)=>H(i))}],ok:a=>a[0]===feasible[0]}}
function tasks(d){const T=d.t,out=[];
 const sc=T.map(t=>`<li>${t.n} (${dur(t.len)})${t.from?`: όχι πριν τις ${H(t.from)}`:""}${t.after?`: μετά την ολοκλήρωση ${t.after.map(j=>"«"+T[j].n+"»").join(" και ")}`:""}</li>`).join("");
 const solve=()=>{const v=[],a=[];(function r(i){if(i==T.length){v.push(a.slice());return}const t=T[i];
  for(let s=t.from||0;s+t.len<=N;s++){let ok=1;for(let c=s;c<s+t.len;c++)if(d.busy[c])ok=0;if(!ok)continue;
   for(let j=0;j<i&&ok;j++){const u=T[j];if(a[j]<s+t.len&&a[j]+u.len>s)ok=0;
    if((t.after||[]).includes(j)&&a[j]+u.len>s)ok=0;if((u.after||[]).includes(i)&&s+t.len>a[j])ok=0}
   if(ok){a[i]=s;r(i+1)}}})(0);
  const sum=x=>x.reduce((p,c)=>p+c,0),end=x=>Math.max(...x.map((s,i)=>s+T[i].len));
  const ms=Math.min(...v.map(sum)),me=Math.min(...v.map(end));
  q.dbg={valid:v.length,bySum:v.filter(x=>sum(x)==ms).length,byEnd:v.filter(x=>end(x)==me).length};
  return v.filter(x=>sum(x)==ms&&end(x)==me)};
 const q={q:d.q,scene:`<p>Εργασίες:</p><ul>${sc}</ul>`+axis+bar("Εσείς",d.busy.map(x=>x?1:0))+`<p class="hint">Σκούρο: απασχολημένος. Οι εργασίες πρέπει να προγραμματιστούν όσο το δυνατόν νωρίτερα.</p>`+d.s,
  f:T.map(t=>({l:t.n,o:[...Array(N-t.len+1)].map((_,i)=>H(i))})),solve};
 q.ok=a=>same(q,a);return q}
const defOk=q=>{if(!q.ok||q.solve)return;};
function run(Q,cfg){const $=id=>document.getElementById(id),L=cfg.limit,fmt=s=>String(s/60|0).padStart(2,"0")+":"+String(s%60).padStart(2,"0");
 let cur=0,ans=Q.map(q=>q.f.map(()=>-1)),left=L,tid,done=false;
 const show=id=>["intro","test","res"].forEach(x=>$(x).classList.toggle("hide",x!=id));
 const fld=(q,qi,ro)=>q.f.map((f,i)=>{const v=ans[qi][i];
  if(f.grid!==undefined){const wk=["Δε","Τρ","Τε","Πε","Πα","Σα","Κυ"];
   return`<div class="cal">${wk.map(w=>`<u>${w}</u>`).join("")}${Array(f.grid).fill("<span></span>").join("")}${f.o.map((o,k)=>`<button class="day${v==k?" sel":""}" data-i="${i}" data-v="${k}" ${ro?"disabled":""}>${o}</button>`).join("")}</div>`}
  return`<label class="fld"><span>${f.l}</span><select data-i="${i}" ${ro?"disabled":""}><option value="-1">—</option>${f.o.map((o,k)=>`<option value="${k}"${v==k?" selected":""}>${o}</option>`).join("")}</select></label>`}).join("");
 const lab=(q,a)=>q.f.map((f,i)=>(f.grid!==undefined?"Ημέρα ":f.l+": ")+(a[i]<0?"–":f.o[a[i]])).join(" · ");
 function render(){const q=Q[cur];$("qhead").textContent=`Ερώτηση ${cur+1} από ${Q.length}. ${q.q}`;
  $("scene").innerHTML=q.scene;$("fields").innerHTML=fld(q,cur);
  $("fields").querySelectorAll("select").forEach(s=>s.onchange=()=>{ans[cur][+s.dataset.i]=+s.value;render()});
  $("fields").querySelectorAll(".day").forEach(b=>b.onclick=()=>{ans[cur][+b.dataset.i]=+b.dataset.v;render()});
  $("dots").innerHTML=Q.map((_,i)=>`<button class="dot${ans[i].every(x=>x>=0)?" ans":""}${i==cur?" cur":""}" data-i="${i}">${i+1}</button>`).join("");
  $("dots").querySelectorAll(".dot").forEach(d=>d.onclick=()=>{cur=+d.dataset.i;render()});
  $("prev").disabled=cur==0;$("next").textContent=cur==Q.length-1?"Υποβολή":"Επόμενη ›"}
 function finish(to){if(done)return;done=true;clearInterval(tid);let sc=0;const okv=Q.map((q,i)=>ans[i].every(x=>x>=0)&&q.ok(ans[i]));okv.forEach(x=>sc+=x);
  $("score").textContent=sc+" / "+Q.length;$("tmsg").textContent=(to?"Ο χρόνος έληξε. ":"")+"Χρόνος που χρησιμοποιήθηκε: "+fmt(L-Math.max(left,0))+".";
  $("tbl").innerHTML="<tr><th>Ερ.</th><th>Κατηγορία</th><th></th></tr>"+Q.map((q,i)=>`<tr><td>${i+1}</td><td>${cfg.cat[i]}</td><td class="${okv[i]?"ok":"bad"}">${okv[i]?"✓":"✗"}</td></tr>`).join("");
  $("review").innerHTML=Q.map((q,i)=>`<details class="rev"><summary>Ερώτηση ${i+1} · ${cfg.cat[i]} <span class="tag ${okv[i]?"ok":"bad"}">${okv[i]?"σωστή":"λάθος"}</span></summary><div class="body"><p>${q.q}</p><div class="box">${q.scene}</div><p><b>Η απάντησή σας:</b> ${lab(q,ans[i])}</p><p><b>Σωστή απάντηση:</b> ${lab(q,sols(q)[0])}</p><div class="ex">${cfg.ex[i]}</div></div></details>`).join("");
  show("res");scrollTo(0,0)}
 $("start").onclick=()=>{cur=0;ans=Q.map(q=>q.f.map(()=>-1));left=L;done=false;$("timer").textContent=fmt(L);$("timer").classList.remove("low");show("test");render();clearInterval(tid);
  tid=setInterval(()=>{left--;$("timer").textContent=fmt(Math.max(left,0));$("timer").classList.toggle("low",left<=60);if(left<=0)finish(true)},1000)};
 $("prev").onclick=()=>{cur>0&&(cur--,render())};$("next").onclick=()=>{cur<Q.length-1?(cur++,render()):finish(false)};$("finish").onclick=()=>finish(false);$("again").onclick=()=>show("intro")}
const E={cal,rank,rooms,resched,tasks,run,sols,H};if(typeof module!="undefined")module.exports=E;else g.E=E})(this);
