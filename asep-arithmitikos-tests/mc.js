/* postgradsuccess.org – μηχανισμός τεστ πολλαπλής επιλογής */
(function(g){
const K=["Α","Β","Γ","Δ","Ε"];
function run(Q,P,cfg){const $=id=>document.getElementById(id),L=cfg.limit,
 fmt=s=>String(s/60|0).padStart(2,"0")+":"+String(s%60).padStart(2,"0");
 let cur=0,ans=Q.map(()=>-1),left=L,tid,done=false;
 const show=id=>["intro","test","res"].forEach(x=>$(x).classList.toggle("hide",x!=id));
 const pas=q=>q.p!=null?`<div class="passage"><b>${P[q.p].t}</b>${P[q.p].x}</div>`:"";
 const pre=q=>(q.pre?`<p class="hint">${q.pre}</p>`:"");
 const opts=(q,v,ro)=>`<div class="opts">${q.o.map((o,k)=>{let c="opt";
   if(ro){if(k==q.a)c+=" right";else if(k==v)c+=" wrong"}else if(k==v)c+=" sel";
   return`<button class="${c}" data-v="${k}" ${ro?"disabled":""}><span class="k">${K[k]}</span><span>${o}</span></button>`}).join("")}</div>`;
 function render(){const q=Q[cur];
  $("qhead").textContent=`Ερώτηση ${cur+1} από ${Q.length}`;
  $("scene").innerHTML=pas(q)+(q.fig||"")+pre(q)+`<p class="qtext"><b>${q.q}</b></p>`+opts(q,ans[cur]);
  $("scene").querySelectorAll(".opt").forEach(b=>b.onclick=()=>{ans[cur]=+b.dataset.v;render()});
  $("dots").innerHTML=Q.map((_,i)=>`<button class="dot${ans[i]>=0?" ans":""}${i==cur?" cur":""}" data-i="${i}">${i+1}</button>`).join("");
  $("dots").querySelectorAll(".dot").forEach(d=>d.onclick=()=>{cur=+d.dataset.i;render()});
  $("prev").disabled=cur==0;$("next").textContent=cur==Q.length-1?"Υποβολή":"Επόμενη ›"}
 function finish(to){if(done)return;done=true;clearInterval(tid);
  const okv=Q.map((q,i)=>ans[i]===q.a),sc=okv.filter(Boolean).length;
  $("score").textContent=sc+" / "+Q.length;
  $("tmsg").textContent=(to?"Ο χρόνος έληξε. ":"")+"Χρόνος που χρησιμοποιήθηκε: "+fmt(L-Math.max(left,0))+".";
  $("tbl").innerHTML="<tr><th>Ερ.</th><th>Τύπος</th><th>Απάντηση</th><th>Σωστή</th><th></th></tr>"+Q.map((q,i)=>
   `<tr><td>${i+1}</td><td>${q.c}</td><td>${ans[i]<0?"–":K[ans[i]]}</td><td>${K[q.a]}</td><td class="${okv[i]?"ok":"bad"}">${okv[i]?"✓":"✗"}</td></tr>`).join("");
  $("review").innerHTML=Q.map((q,i)=>`<details class="rev"><summary>Ερώτηση ${i+1} – ${q.c} <span class="tag ${okv[i]?"ok":"bad"}">${okv[i]?"σωστή":ans[i]<0?"χωρίς απάντηση":"λάθος"}</span></summary><div class="body">${pas(q)}${q.fig||""}${pre(q)}<p><b>${q.q}</b></p>${opts(q,ans[i],true)}<div class="ex"><b>Σωστή απάντηση: ${K[q.a]}.</b> ${q.ex}</div></div></details>`).join("");
  show("res");scrollTo(0,0)}
 $("start").onclick=()=>{cur=0;ans=Q.map(()=>-1);left=L;done=false;$("timer").textContent=fmt(L);$("timer").classList.remove("low");show("test");render();clearInterval(tid);
  tid=setInterval(()=>{left--;$("timer").textContent=fmt(Math.max(left,0));$("timer").classList.toggle("low",left<=60);if(left<=0)finish(true)},1000)};
 $("prev").onclick=()=>{cur>0&&(cur--,render())};
 $("next").onclick=()=>{cur<Q.length-1?(cur++,render()):finish(false)};
 $("finish").onclick=()=>finish(false);$("again").onclick=()=>show("intro")}
g.MC={run}})(this);
