(function(){
'use strict';
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s)),W=__WEEKS__;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
let L='id';try{const l=localStorage.getItem('pacepath.lang');L=l==='id'||l==='en'?l:(String(navigator.language||'id').toLowerCase().startsWith('id')?'id':'en');}catch(e){}
/* ikuti tema yang dipilih di aplikasi */
try{const t=(JSON.parse(localStorage.getItem('fittrack.v1')||'{}').profile||{}).theme;if(t==='dark'||t==='light')document.documentElement.setAttribute('data-theme',t);}catch(e){}
const dark=()=>{const a=document.documentElement.getAttribute('data-theme');return a?a==='dark':matchMedia('(prefers-color-scheme: dark)').matches;};
const T=(id,en)=>L==='en'?en:id,N=v=>new Intl.NumberFormat(L==='en'?'en-US':'id-ID').format(v);

/* rute */
function read(w){
  $('#r-km').textContent=N(w.km);
  $('#r-w').textContent=T('Minggu ','Week ')+w.w+T(' dari 30',' of 30');
  $('#r-p').textContent=w.phase==='Race Day'?'Race Day':w.phase+T(', lari terjauh ',', longest run ')+N(w.max)+' km';
}
let api=null;
function route(first){
  if(api)api.destroy();
  api=mountCourse($('#rute'),W,{bleed:true,inset:Math.max(24,(innerWidth-1240)/2),scrub:true,noMe:false,at:29,sel:29,top:48,label:T('Pilih minggu program','Pick a program week'),
    value:w=>T('Minggu ','Week ')+w.w+', '+N(w.km)+' km',h:w=>w<620?190:Math.max(250,Math.min(360,innerHeight*.36)),onSel:read});
  if(first&&!calm&&api){api.setProg(0);api.setSel(0);setTimeout(()=>api.runTo(29,2600,true),350);}
}

/* tabel fase, dihitung dari program */
const FOKUS={'Base Building':['Easy run, tempo, dan interval pendek untuk membangun dasar.','Easy runs, tempo and short intervals to build a base.'],'Build & Improve':['Jarak bertambah, interval memanjang ke 600 dan 800 m.','More distance, intervals stretch to 600 and 800 m.'],'Race Specific':['Long run terpanjang dan tempo di pace lomba.','The longest long runs, and tempo at race pace.'],'Tapering':['Jarak turun bertahap supaya kaki segar di garis start.','Distance eases off so your legs are fresh at the start line.'],'Race Day':['Hari lomba.','Race day.']};
function table(){
  const ps=[];W.forEach(w=>{let p=ps[ps.length-1];if(!p||p.n!==w.phase)ps.push(p={n:w.phase,a:w.w,b:w.w,lo:w.km,hi:w.km,m:w.max});p.b=w.w;p.lo=Math.min(p.lo,w.km);p.hi=Math.max(p.hi,w.km);p.m=Math.max(p.m,w.max);});
  $('#fase').innerHTML=ps.map(p=>'<tr'+(p.n==='Race Day'?' class="rd"':'')+'><td>'+p.n.replace('&','&amp;')+'</td><td data-l="'+T('Minggu','Week')+'">'+(p.a===p.b?p.a:p.a+'–'+p.b)+'</td><td data-l="'+T('Per minggu','Per week')+'">'+(p.n==='Race Day'?N(p.hi):N(p.lo)+'–'+N(p.hi))+' km</td><td data-l="'+T('Lari terjauh','Longest run')+'">'+N(p.m)+' km</td><td>'+FOKUS[p.n][L==='en'?1:0]+'</td></tr>').join('');
}

/* bahasa & gambar */
$$('[data-en]').forEach(n=>{n._id=n.innerHTML;});
function shots(){$$('[data-shot]').forEach(i=>{const s='shots/'+i.dataset.shot+(innerWidth<=760&&i.closest('.feat')?'-m':'')+'-'+L+(dark()?'-dark':'')+'.webp';if(i.getAttribute('src')!==s)i.src=s;});}
/* ---- muncul saat digulir ---- */
const io=!calm&&'IntersectionObserver' in window?new IntersectionObserver(es=>{let k=0;es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);e.target.style.setProperty('--d',Math.min(k++,6)*90+'ms');e.target.classList.add('in');});},{rootMargin:'0px 0px -12% 0px'}):null;
function words(h){
  let k=0;(function walk(n){Array.from(n.childNodes).forEach(c=>{if(c.nodeType!==3)return walk(c);const f=document.createDocumentFragment();c.nodeValue.split(/( +)/).forEach(t=>{if(!t||/^ +$/.test(t)){f.append(t);return;}const w=document.createElement('span'),i=document.createElement('i');w.className='w';i.textContent=t;i.style.setProperty('--k',k++);w.append(i);f.append(w);});c.replaceWith(f);});})(h);
}
function reveals(){
  if(!io)return;
  $$('h1,h2').forEach(h=>{words(h);h.classList.add('words');io.observe(h);});
  const add=(s,c)=>$$(s).forEach(n=>{n.classList.add('rv');if(c)n.classList.add(c);io.observe(n);});
  add('.hero .lead,.hero .cta,.now,.stage .cap,.feat article>div,.prog .lead,.plan-in>*,.ways>div,.inst .cap,.end .b');add('.feat figure','wipe');add('#fase tr,.plan-out p,.honest li','x');
  if(!CSS.supports('animation-timeline: view()'))add('.desk,.phone');
}
/* perangkat bergeser halus mengikuti kursor */
if(!calm&&matchMedia('(hover:hover)').matches){const d=$('.stage');d.addEventListener('pointermove',e=>{const r=d.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5,s=(q,m)=>{const n=$(q);n.style.setProperty('--px',(x*m).toFixed(1)+'px');n.style.setProperty('--py',(y*m).toFixed(1)+'px');};s('.desk',-16);s('.phone',26);},{passive:true});}

/* ---- rencana lomba ---- */
const DAY=864e5,SPAN=207,noon=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate(),12),iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),plus=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n,12);
const pd=$('#p-date'),pr=$('#p-rng'),now0=noon(new Date());
{let d=plus(now0,SPAN);while(d.getDay()!==0)d=plus(d,1);pd.value=iso(d);pd.min=iso(plus(now0,1));}
let api2=null;
function plan(redraw){
  const m=+pr.value,sec=Math.round(m*60/21.1),hm=Math.floor(m/60)+':'+String(m%60).padStart(2,'0');
  $('#p-time').textContent=hm;pr.setAttribute('aria-valuetext',hm);$('#p-pace').textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')+' /km';
  if(!redraw)return;
  const a=pd.value.split('-').map(Number);if(a.length!==3||!a[0]||pd.value<pd.min)return;
  const race=new Date(a[0],a[1]-1,a[2],12),st=plus(race,-SPAN),d=Math.round((now0-st)/DAY),w=Math.min(29,Math.floor(d/7));
  $('#p-start').textContent=new Intl.DateTimeFormat(L==='en'?'en-GB':'id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(st);
  $('#p-now').textContent=d<0?T('Mulai '+(-d)+' hari lagi','Starting in '+(-d)+(d===-1?' day':' days')):T('Minggu ','Week ')+(w+1)+', '+W[w].phase;
  $('#p-go').href='app/?race='+pd.value;
  if(api2)api2.destroy();const pos=d<0?0:Math.min(29,d/7-.5<0?0:d/7-.5);
  api2=mountCourse($('#p-rute'),W,{at:pos,sel:Math.max(0,w),quietSel:true,h:w=>w<620?170:220,top:42,label:T('Pilih minggu program','Pick a program week')});
  if(api2&&!calm){api2.setProg(0);api2.runTo(pos,900);}
}
pd.addEventListener('change',()=>plan(true));pr.addEventListener('input',()=>plan(false));

let live=null;
function frame(){if(live)live.src='app/?demo=1&embed=1&l='+L+'&theme='+(dark()?'dark':'light')+'#beranda';}
function lang(l,first){
  L=l;document.documentElement.lang=l;
  $$('[data-en]').forEach(n=>{n.innerHTML=l==='en'?n.dataset.en:n._id;});
  const b=$('#lang');b.textContent=l==='en'?'ID':'EN';b.setAttribute('aria-label',l==='en'?'Ganti ke bahasa Indonesia':'Switch to English');
  document.title=T('PacePath: pencatat latihan dan program half marathon 30 minggu','PacePath: workout log and 30-week half marathon program');
  table();shots();route(first);plan(true);if(first)reveals();else{$$('.words').forEach(h=>h.classList.remove('words'));frame();}
}
$('#lang').addEventListener('click',()=>{const l=L==='en'?'id':'en';try{localStorage.setItem('pacepath.lang',l);}catch(e){}lang(l);});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{shots();frame();});
lang(L,true);

/* aplikasi sungguhan di bingkai ponsel, dimuat saat mendekat dan hanya di layar lebar */
if('IntersectionObserver' in window&&innerWidth>760)new IntersectionObserver((es,o)=>{if(!es.some(e=>e.isIntersecting))return;o.disconnect();live=document.createElement('iframe');live.title=T('Aplikasi PacePath dengan data contoh','PacePath app with sample data');frame();$('#live').appendChild(live);},{rootMargin:'500px'}).observe($('.devices'));

const top=$('.top');let on=false;
addEventListener('scroll',()=>{const s=scrollY>8;if(s!==on){on=s;top.classList.toggle('on',s);}},{passive:true});
let dp=null;const pw=$('#pwa');
addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;pw.hidden=false;});
pw.addEventListener('click',()=>{if(dp){dp.prompt();dp.userChoice.finally(()=>{dp=null;pw.hidden=true;});}});
})();
