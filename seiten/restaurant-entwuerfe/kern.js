
import {SITES,IMG,VID} from "./data.js";
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");
const eur=c=>(c/100).toFixed(2).replace(".",",")+" €";
function plan(h,hol,n,tail,step){
 const s=new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Berlin",dateStyle:"short",timeStyle:"short"}).format(new Date());
 const day=s.slice(0,10),now=+s.slice(11,13)*60+ +s.slice(14,16),out=[];
 for(let i=0;i<n;i++){const d=new Date(day+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+i);const k=d.toISOString().slice(0,10);let o=h[d.getUTCDay()];if(!o||hol.includes(k))continue;if(typeof o[0]==="number")o=[o];
  const t=[];for(const r of o)for(let x=r[0]+(tail>30?0:15);x<=r[1]-tail;x+=step)if(i||x>=now+20)t.push(String(Math.floor(x/60)).padStart(2,"0")+":"+String(x%60).padStart(2,"0"));
  if(t.length)out.push({d:k,i:i,t:t})}
 return out}
function unit(p,l){return (p.v?p.v[l.v][1]:p.p)+(l.x||[]).reduce((s,i)=>s+p.x[i][1],0)}
function label(p,l){return [p.v&&p.v[l.v][0]].concat((l.o||[]).map((c,i)=>p.o[i][1][c]),(l.z||[]).map(z=>"ohne "+z),(l.x||[]).map(i=>"+ "+p.x[i][0])).filter(Boolean).join(", ")}
function valid(p,l){const I=(n,m)=>Number.isInteger(n)&&n>=0&&n<m,A=a=>Array.isArray(a)&&new Set(a).size===a.length;
 return !!p&&!!l&&Number.isInteger(l.q)&&l.q>0&&l.q<=20&&(p.v?I(l.v,p.v.length):l.v==null)&&Array.isArray(l.o)&&l.o.length===(p.o||[]).length&&l.o.every((c,i)=>I(c,p.o[i][1].length))&&A(l.z)&&l.z.every(z=>(p.z||[]).includes(z))&&A(l.x)&&l.x.every(i=>I(i,(p.x||[]).length))}

function client(C){
 const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
 const P=Object.fromEntries(C.P.map(p=>[p.id,p])),KEY="korb-"+C.k,AK="auftrag-"+C.k;
 const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
 const eur=c=>(c/100).toFixed(2).replace(".",",")+" €";
 const E=(t,a,...c)=>{const e=document.createElement(t);for(const k in a||{})k.startsWith("on")?e.addEventListener(k.slice(2),a[k]):a[k]!=null&&a[k]!==false&&e.setAttribute(k,a[k]===true?"":a[k]);e.append(...c.filter(x=>x!=null));return e};
 let B=[];try{B=(JSON.parse(get(KEY))||[]).filter(l=>valid(P[l.id],l))}catch(e){}
 const key=l=>JSON.stringify([l.id,l.v,l.o,l.z,l.x]);
 let tt;const toast=m=>{const t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("on"),2200)};
 const save=()=>{put(KEY,JSON.stringify(B));draw()};
 const add=l=>{const f=B.find(b=>key(b)===key(l));f?f.q=Math.min(20,f.q+l.q):B.push(l);save();toast(P[l.id].n+" liegt im Warenkorb")};
 const blank=p=>({id:p.id,v:p.v?0:null,o:(p.o||[]).map(()=>0),z:[],x:[],q:1});
 const dl=(x)=>x.i===0?"Heute":x.i===1?"Morgen":new Date(x.d+"T12:00:00Z").toLocaleDateString("de-DE",{weekday:"short",day:"numeric",month:"long",timeZone:"UTC"});
 function slots(f,pl){const d=f.elements.day,t=f.elements.time,od=d.value,fill=()=>{const x=pl.find(x=>x.d===d.value),o=t.value;t.replaceChildren(...(x?x.t:[]).map(s=>E("option",{value:s},s+" Uhr")));if(x&&x.t.includes(o))t.value=o};
  d.replaceChildren(...pl.map(x=>E("option",{value:x.d},dl(x))));if(pl.some(x=>x.d===od))d.value=od;d.onchange=fill;fill()}
 const bf=$("#bf"),rf=$("#rf");const ship=()=>!!C.lief&&bf.elements.mode.value==="l";if(C.lief)$$("[name=mode]",bf).forEach(r=>r.onchange=()=>draw());
 function draw(){
  const n=B.reduce((s,l)=>s+l.q,0),sum=B.reduce((s,l)=>s+l.q*unit(P[l.id],l),0);
  $$(".cn").forEach(e=>{e.textContent=n;e.hidden=!n});$("#bar").hidden=!n;$("#bar span").textContent=n+(n===1?" Artikel":" Artikel");$("#bar b").textContent=eur(sum);
  $("#cl").replaceChildren(...B.map((l,i)=>{const p=P[l.id],q=d=>{l.q+=d;if(l.q<1)B.splice(i,1);l.q=Math.min(20,l.q);save()},s=label(p,l);
   return E("li",{},E("div",{},E("b",{},p.n),s?E("small",{},s):null,E("small",{},eur(unit(p,l)*l.q))),E("span",{class:"qt"},E("button",{type:"button","aria-label":p.n+" weniger",onclick:()=>q(-1)},"−"),E("i",{},l.q),E("button",{type:"button","aria-label":p.n+" mehr",onclick:()=>q(1)},"+")))}));
  $("#ce").hidden=!!n;bf.hidden=!n;$("#cs").textContent=eur(sum+(ship()?C.lief.fee:0));if(C.lief){const l=ship();$("#adr").hidden=!l;["street","zip"].forEach(n=>bf.elements[n].required=l);$("#lm").hidden=!l||sum>=C.lief.min;$("#dt").textContent=l?"Liefertag":"Abholtag"}
  const pre=Math.max(0,...B.map(l=>P[l.id].pre||0));$("#pre").hidden=!pre;
  slots(bf,plan(C.h,C.hol,C.days,15,15).filter(x=>x.i>=pre).slice(0,pre?10:5))}
 /* Produktfenster */
 const ps=$("#ps");let L;
 const chip=(type,name,txt,on,fn)=>E("label",{class:"ch"},E("input",{type:type,name:name,checked:on,onchange:fn}),E("span",{},txt));
 function sheet(p){L=blank(p);const pr=()=>{$("#pa").textContent="In den Warenkorb · "+eur(unit(p,L)*L.q);$("#pq").textContent=L.q};
  const g=(t,c)=>E("fieldset",{},E("legend",{},t),E("div",{class:"chs"},...c));
  $("#pb").replaceChildren(...[p.im?E("img",{src:"/i/"+p.im+"/720x480.webp",alt:"",width:720,height:480}):null,E("div",{class:"pt"},E("h3",{},p.n),E("p",{},p.d),p.a?E("p",{class:"al"},"Kennzeichnung laut Aushang: "+p.a):null,p.pre?E("p",{class:"al"},"Bitte eine Woche vorher bestellen."):null,
   p.v?g("Variante",p.v.map((v,i)=>chip("radio","v",v[0]+" · "+eur(v[1])+(v[2]?" ("+v[2]+")":""),!i,()=>{L.v=i;pr()}))):null,
   ...(p.o||[]).map((o,j)=>g(o[0],o[1].map((c,i)=>chip("radio","o"+j,c,!i,()=>{L.o[j]=i;pr()})))),
   p.z?g("Salat: abwählen, was nicht rein soll",p.z.map(z=>chip("checkbox","z",z,true,e=>{L.z=e.target.checked?L.z.filter(a=>a!==z):L.z.concat(z);pr()}))):null,
   p.x?g("Extra dazu",p.x.map((x,i)=>chip("checkbox","x",x[0]+" + "+eur(x[1]),false,e=>{L.x=e.target.checked?L.x.concat(i).sort():L.x.filter(a=>a!==i);pr()}))):null)].filter(Boolean));
  $("#pm").onclick=()=>{L.q=Math.max(1,L.q-1);pr()};$("#pp").onclick=()=>{L.q=Math.min(20,L.q+1);pr()};$("#pa").onclick=()=>{add(L);ps.close()};pr();ps.showModal();$("#pb").scrollTop=0}
 $("#px").onclick=()=>ps.close();ps.addEventListener("click",e=>{if(e.target===ps)ps.close()});
 document.addEventListener("click",e=>{const b=e.target.closest("[data-p]");if(b){const p=P[b.dataset.p];p.v||p.o||p.z||p.x||p.pre?sheet(p):add(blank(p));return}
  const c=e.target.closest("[data-c]");if(c)tab(+c.dataset.c);
  if(e.target.closest("#mn a"))$("#mn").close()});
 /* Kategorien */
 function tab(i){const f=()=>{$$("#tabs button").forEach((b,j)=>b.setAttribute("aria-pressed",j===i));$$(".cat").forEach((s,j)=>s.hidden=j!==i)};document.startViewTransition&&!matchMedia("(prefers-reduced-motion:reduce)").matches?document.startViewTransition(f):f();const t=$$("#tabs button")[i],w=$("#tabs");w.scrollTo({left:t.offsetLeft-w.clientWidth/2+t.offsetWidth/2,behavior:"smooth"})}
 $$("#tabs button").forEach((b,i)=>b.onclick=()=>{tab(i);const y=$("#karte .mt").getBoundingClientRect().top;if(y<0)scrollBy({top:y-110})});
 /* Dein Döner */
 const w=$("#wahl");if(w){let id="doener",l=blank(P[id]);const up=()=>{const p=P[id];$$("[data-w]",w).forEach(b=>b.setAttribute("aria-pressed",b.dataset.w===id));$("#wt").textContent=[p.n,label(p,l)].join(" · ");$("#wp").textContent=eur(unit(p,l));const im=$("#wi"),s="/i/"+p.im+"/900x900.webp";if(!im.src.endsWith(s)){im.src=s}};
  $$("[data-w]",w).forEach(b=>b.onclick=()=>{id=b.dataset.w;l={...l,id:id};up()});
  $$("[name=wf]",w).forEach((r,i)=>r.onchange=()=>{l.o=[i];up()});
  $$("[name=wz]",w).forEach(c=>c.onchange=()=>{l.z=c.checked?l.z.filter(z=>z!==c.value):l.z.concat(c.value);up()});
  $("#wa").onclick=()=>add({...l,o:[...l.o],z:[...l.z]});up()}
 /* Weltreise */
 const we=$("#welt");if(we){let ci=-1,tm;const go=(i,quiet)=>{if(i===ci)return;ci=i;const w=C.W[i],p=P["w"+i];$$(".wc button",we).forEach((b,j)=>{const on=j===i;b.setAttribute("aria-pressed",on);if(on&&!quiet)b.parentElement.scrollTo({left:b.offsetLeft-b.parentElement.clientWidth/2+b.offsetWidth/2,behavior:"smooth"})});$$(".ct2",we).forEach((g,j)=>g.classList.toggle("on",j===i));
   const g=$$(".ct2",we)[i],f=$(".fl",we);f.setAttribute("d","M50 50L"+g.dataset.x+" "+g.dataset.y);f.style.transition="none";f.style.strokeDashoffset=100;f.getBoundingClientRect();f.style.transition="";f.style.strokeDashoffset=0;
   const box=$(".wp",we),old=$("img:not(.aus)",box),im=E("img",{src:"/i/"+w[1]+"/640x640.webp",alt:"Pizza "+w[0]+", Symbolfoto",width:640,height:640,class:"aus"});box.append(im);const show=()=>{if(C.W[ci]!==w){im.remove();return}im.getBoundingClientRect();im.classList.remove("aus");if(old){old.classList.add("aus");setTimeout(()=>old.remove(),900)}};im.complete?show():(im.onload=show,im.onerror=show);
   $(".cy",we).textContent=w[0];$(".zu",we).textContent=p.d.charAt(0).toUpperCase()+p.d.slice(1);$(".pr1",we).textContent=eur(p.p);$("#wadd").dataset.p="w"+i;$("#wadd").setAttribute("aria-label","Pizza "+w[0]+" auswählen");
   const k=$(".km",we),z=w[2],t0=performance.now();cancelAnimationFrame(tm);const F=n=>Math.round(n).toLocaleString("de-DE")+" km von Schneeberg";if(matchMedia("(prefers-reduced-motion:reduce)").matches)k.textContent=F(z);else{const s=t=>{const q=Math.min(1,Math.max(0,(t-t0)/800));k.textContent=F(z*(1-Math.pow(1-q,3)));if(q<1)tm=requestAnimationFrame(s)};tm=requestAnimationFrame(s)}};
  $$(".wc button",we).forEach((b,i)=>b.onclick=()=>go(i));$$(".ct2",we).forEach((g,i)=>g.addEventListener("click",()=>go(i)));$("#wn").onclick=()=>go((ci+1)%C.W.length);go(4,true)}
 /* Senden */
 async function send(f,url,body){const m=$(".msg",f),b=$("[type=submit]",f);m.textContent="";b.disabled=true;try{const r=await fetch(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)}),j=await r.json();if(!r.ok)throw new Error(j.fehler);return j}catch(e){m.textContent=e.message&&!/fetch|JSON|load/i.test(e.message)?e.message:"Das hat nicht geklappt. Bitte prüfe deine Verbindung und versuche es noch einmal.";return null}finally{b.disabled=false}}
 bf.onsubmit=async e=>{e.preventDefault();const v=bf.elements,j=await send(bf,"/api/bestellung",{items:B,name:v.name.value,phone:v.phone.value,day:v.day.value,time:v.time.value,note:v.note.value,mode:ship()?"l":"b",street:ship()?v.street.value:"",zip:ship()?v.zip.value:""});if(j){B=[];save();put(AK,j.id);bf.reset();draw();track(j.id,true)}};
 if(rf){slots(rf,plan(C.h,C.hol,30,60,30));rf.onsubmit=async e=>{e.preventDefault();const v=rf.elements,j=await send(rf,"/api/reservierung",{guests:+v.guests.value,name:v.name.value,phone:v.phone.value,day:v.day.value,time:v.time.value,note:v.note.value});if(j){put(AK+"-r",j.id);track(j.id,true,true)}}}
 const T={};async function track(id,go,res){const box=$(res?"#rst":"#ost"),frm=$(res?"#rwrap":"#owrap");clearTimeout(T[res]);let j;try{const r=await fetch("/api/status?id="+encodeURIComponent(id));if(r.status===404){put(AK+(res?"-r":""),null);box.hidden=true;frm.hidden=false;return}j=await r.json()}catch(e){T[res]=setTimeout(()=>track(id,false,res),8000);return}
  const st=res?["Angefragt","Bestätigt"]:j.kind==="l"?["Eingegangen","In Arbeit","Unterwegs","Geliefert"]:["Eingegangen","In Arbeit","Fertig zum Abholen","Abgeholt"],no=j.status===9;
  const sig=j.id+j.status;if(box.dataset.s!==sig){box.dataset.s=sig;
  box.replaceChildren(E("div",{class:"tk"+(go?" go":"")},E("p",{class:"th"},(res?"Tischanfrage ":"Bestellung ")+j.no),E("p",{},j.when),...j.lines.map(x=>E("p",{},x)),j.total?E("p",{class:"ts"},"Summe "+eur(j.total)):null),
   E("div",{class:"sts"},E("h3",{},no?"Leider nicht möglich":st[Math.min(j.status,st.length-1)]),no?null:E("ol",{},...st.map((s,i)=>E("li",{class:i<=j.status?"ok":""},s))),
    C.live?null:E("p",{},(res?"Deine Anfrage":"Deine Bestellung")+" ist gespeichert und steht auf dem Küchenbildschirm dieses Entwurfs. Das Restaurant hat sie nicht erhalten."),
    E("button",{type:"button",class:"btn g",onclick:()=>{put(AK+(res?"-r":""),null);clearTimeout(T[res]);box.hidden=true;frm.hidden=false}},res?"Neue Anfrage":"Neue Bestellung")))}
  box.hidden=false;frm.hidden=true;if(go)box.scrollIntoView({block:"center",behavior:"smooth"});if(!no&&j.status<st.length-1)T[res]=setTimeout(()=>track(id,false,res),5000)}
 draw();const a=get(AK);if(a)track(a);if(rf&&get(AK+"-r"))track(get(AK+"-r"),false,true);
 /* Karte, Menü, Öffnungszeiten */
 $("#mo").onclick=()=>$("#mn").showModal();$("#mc").onclick=()=>$("#mn").close();
 const mp=$("#mp");mp.onclick=()=>{mp.parentElement.replaceChildren(E("iframe",{src:"https://www.google.com/maps?output=embed&z=16&hl=de&q="+encodeURIComponent(C.adr),title:"Google Maps: "+C.adr,loading:"lazy",allowfullscreen:true}))};
 const s=new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Berlin",dateStyle:"short",timeStyle:"short"}).format(new Date()),m=+s.slice(11,13)*60+ +s.slice(14,16);let o=C.hol.includes(s.slice(0,10))?null:C.h[new Date(s.slice(0,10)+"T12:00:00Z").getUTCDay()];if(o&&typeof o[0]==="number")o=[o];const r=(o||[]).find(r=>m>=r[0]&&m<r[1]),nx=(o||[]).find(r=>m<r[0]),hm=x=>Math.floor(x/60)+":"+String(x%60).padStart(2,"0");
 $$(".now").forEach(e=>{e.textContent=r?"Jetzt geöffnet bis "+hm(r[1])+" Uhr":nx?"Öffnet heute um "+hm(nx[0])+" Uhr":"Gerade geschlossen";e.classList.toggle("on",!!r)});
 new IntersectionObserver(e=>$("#bar").classList.toggle("weg",e[0].isIntersecting),{rootMargin:"-20% 0px -20% 0px"}).observe($("#bestellen"));
 /* Bewegung */
 const hd=$(".hd"),h=$("#start"),rm=matchMedia("(prefers-reduced-motion:reduce)").matches;let q=0;const sc=()=>{q=0;hd.classList.toggle("s",scrollY>40);if(!rm){const d=Math.max(1,h.offsetHeight-innerHeight);h.style.setProperty("--p",Math.min(1,Math.max(0,scrollY/d)).toFixed(4))}};addEventListener("scroll",()=>{q||(q=requestAnimationFrame(sc))},{passive:true});sc();
 const sv=navigator.connection&&navigator.connection.saveData,io=new IntersectionObserver(es=>es.forEach(x=>{const v=x.target;if(x.isIntersecting){if(!v.src)v.src=innerWidth<700&&v.dataset.m||v.dataset.v;v.play().then(()=>v.classList.add("on")).catch(()=>{})}else v.pause()}),{rootMargin:"120px"});if(!rm&&!sv)$$("video[data-v]").forEach(v=>io.observe(v))
}
export {SITES,IMG,VID,esc,eur,plan,unit,label,valid,client};

