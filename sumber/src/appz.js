
/* ===== PacePath: level, jejak 12 minggu, efek scroll, riak sentuh, bahasa ===== */
const LEVELS=[[0,'Pemula'],[25,'Pelari santai'],[75,'Pelari tangguh'],[150,'Pelari andal'],[300,'Pelari elit'],[600,'Legenda jalanan']];
function levelInfo(){
  const km=S.workouts.filter(w=>!w.demo&&(w.type==='lari'||w.type==='jalan'||w.type==='sepeda')).reduce((a,w)=>a+(w.distanceKm||0),0);
  let i=0;LEVELS.forEach((l,k)=>{if(km>=l[0])i=k;});
  const cur=LEVELS[i],nx=LEVELS[i+1];
  return{i,n:i+1,name:cur[1],km,next:nx?nx[1]:null,left:nx?nx[0]-km:0,pct:nx?Math.max(0,Math.min(1,(km-cur[0])/(nx[0]-cur[0]))):1};
}
function levelHTML(){
  const L=levelInfo();
  return '<section class="card lvl a-lvl" aria-label="Level pelari"><span class="lvl-em" aria-hidden="true">'+L.n+'</span><div class="lvl-m"><div class="lvl-top"><b>'+L.name+'</b><span class="lvl-badge">Level '+L.n+'</span></div>'+
    '<div class="bar"><i class="bar-fill" data-w="'+Math.round(L.pct*100)+'%"></i></div>'+
    '<p class="lvl-s">'+(L.next?nf1.format(L.left)+' km lagi menuju '+L.next:'Teruskan! Kamu mencapai level tertinggi.')+'</p></div></section>';
}
function heatHTML(){
  const real=S.workouts.filter(w=>!w.demo),by={};
  real.forEach(w=>{const o=by[w.date]||(by[w.date]={m:0,n:0});o.n++;o.m+=(w.durationSec||0)/60;});
  const t0=startOfWeek(new Date()),first=addDays(t0,-7*11),ts=today();
  let cells='';
  for(let c=0;c<12;c++)for(let r=0;r<7;r++){
    const d=addDays(first,c*7+r),ds=dstr(d);
    if(ds>ts){cells+='<i class="hm fut"></i>';continue;}
    const o=by[ds];let lv=0;
    if(o){lv=o.m<=0?1:o.m<20?1:o.m<45?2:o.m<75?3:4;}
    const tt=shortDate(d)+(o?' · '+(o.m>0?nf0.format(o.m)+' menit':o.n+' latihan'):'');
    cells+='<i class="hm l'+lv+(ds===ts?' td':'')+'" title="'+esc(tt)+'" data-t="'+esc(tt+(o?'':' · tidak ada latihan'))+'" style="--i:'+(c*7+r)+'"></i>';
  }
  return '<section class="card a-heat"><div class="card-h"><h2>Jejak 12 minggu</h2></div><div class="heat" role="img" aria-label="Jejak 12 minggu">'+cells+'</div>'+
    '<div class="heat-leg"><span>Sedikit</span><i class="hm l0"></i><i class="hm l1"></i><i class="hm l2"></i><i class="hm l3"></i><i class="hm l4"></i><span>Banyak</span></div><p class="heat-r" aria-live="polite">Ketuk satu kotak untuk melihat harinya.</p></section>';
}

/* ---- bahasa ---- */
function setLang(l){
  if(l!==('id')&&l!=='en')return;
  if(l===LANG)return;
  if(l==='id')untranslateAll();
  LANG=l;try{localStorage.setItem(LKEY,l);}catch(e){}
  applyLangToDocument();
  const b=$('#lang-btn');if(b)b.textContent=LANG==='en'?'EN':'ID';
  applyTheme();
  rerender();
  $$('[data-act="setLang"]').forEach(x=>{const on=x.dataset.l===LANG;x.classList.toggle('on',on);x.setAttribute('aria-checked',on);});
  toast(LANG==='en'?'Language set to English.':'Bahasa diatur ke Indonesia.');
}

/* ---- scroll ---- */
const mainEl=$('#main'),appEl=$('#app'),navEl=$('#nav'),topEl=$('#topbar'),sprog=$('#sprog'),totop=$('#totop');
let lastY=0,accY=0,ticking=false,navShown=true,topOn=false,upOn=false;
function setNav(show){if(navShown===show)return;navShown=show;navEl.classList.toggle('hide',!show);appEl.classList.toggle('nav-hidden',!show);}
/* hanya transform dan kelas: tidak ada perhitungan ulang tata letak saat menggulir */
function onScroll(){
  ticking=false;
  const y=mainEl.scrollTop,max=mainEl.scrollHeight-mainEl.clientHeight;
  sprog.style.transform='scaleX('+(max>0?Math.min(1,y/max):0).toFixed(3)+')';
  if((y>6)!==topOn){topOn=y>6;topEl.classList.toggle('scrolled',topOn);}
  if((y>700)!==upOn){upOn=y>700;totop.classList.toggle('show',upOn);}
  const dy=y-lastY;lastY=y;
  if((dy>0&&accY<0)||(dy<0&&accY>0))accY=0;
  accY+=dy;
  if(y<60||max-y<40)setNav(true);
  else if(accY>36)setNav(false);
  else if(accY<-20)setNav(true);
}
mainEl.addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll);}},{passive:true});
/* ---- muncul saat digulir ---- */
let rvIO=null;
const RV_BOX='.prof-c,.c-left,.h-cal,.p-side,.p-sched,.days,.week-strip,.act-grid';
const RV_IN=':scope>*,.prof-c>*,.c-left>*,.h-cal>*,.p-side>*,.p-sched>*,.days>*,.week-strip>*,.act-grid>*,.grp .wcard,.h-sum>*,.a-recent .wcard,.badge,.cmp>*';
function revealView(){
  if(rvIO){rvIO.disconnect();rvIO=null;}
  const v=$('#v-'+ui.view);
  $$('.heat',v).forEach(h=>{if(!reduceMotion)whenSeen(h,()=>h.classList.add('go'));});
  if(reduceMotion||!('IntersectionObserver' in window))return;
  rvIO=new IntersectionObserver(es=>{let k=0;es.forEach(e=>{if(!e.isIntersecting)return;const n=e.target;rvIO.unobserve(n);n.style.setProperty('--d',Math.min(k++,6)*45+'ms');n.classList.add('in');});},{root:mainEl,rootMargin:'0px 0px -7% 0px'});
  $$(RV_IN,v).forEach(n=>{
    if(n.matches(RV_BOX)||!n.offsetParent)return;
    n.classList.add('rv');if(n.matches('.wcard,.daycard'))n.classList.add('rv-x');else if(n.matches('.dayb,.tile,.badge'))n.classList.add('rv-pop');
    rvIO.observe(n);
  });
}
document.addEventListener('animationend',e=>{const n=e.target;if(n.classList&&n.classList.contains('rv')&&/^rv/.test(e.animationName)){n.classList.remove('rv','in','rv-x','rv-pop');n.style.removeProperty('--d');}else if(/^sl[RL]$/.test(e.animationName))n.classList.remove('slide-r','slide-l');});
function slide(sel,dir){const n=$(sel);if(n&&!reduceMotion)n.classList.add(dir>0?'slide-r':'slide-l');}
/* geser jari kiri/kanan: ganti minggu di Program, ganti bulan di Kalender */
{let x0=0,y0=0,box=null;
 mainEl.addEventListener('touchstart',e=>{box=e.target.closest('.days,.cal-g');x0=e.touches[0].clientX;y0=e.touches[0].clientY;},{passive:true});
 mainEl.addEventListener('touchend',e=>{if(!box)return;const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0,cal=box.matches('.cal-g');box=null;if(Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*1.6)return;ACTIONS[cal?(dx<0?'calNext':'calPrev'):(dx<0?'weekNext':'weekPrev')]();},{passive:true});}
document.addEventListener('click',e=>{const c=e.target.closest('.hm[data-t]');if(!c)return;const r=c.closest('.card').querySelector('.heat-r');$$('.hm.pick').forEach(n=>n.classList.remove('pick'));c.classList.add('pick');if(r)r.textContent=c.dataset.t;});

function fxOnGo(pi,ni){
  navEl.style.setProperty('--ni',ni);navEl.dataset.ni=ni;
  setNav(true);lastY=0;accY=0;sprog.style.transform='scaleX(0)';topOn=upOn=false;topEl.classList.remove('scrolled');totop.classList.remove('show');
  revealView();
}
totop.innerHTML=ic('up');

/* ---- riak sentuh ---- */
document.addEventListener('pointerdown',e=>{
  if(reduceMotion||e.button>0)return;
  const t=e.target.closest&&e.target.closest('.btn,.icon-btn,.wcard,.dayb,.seg button,.chip-b,.lang-pick button');
  if(!t||t.disabled)return;
  const r=t.getBoundingClientRect(),s=Math.max(r.width,r.height)*2.2,sp=document.createElement('span');
  sp.className='rpl';sp.style.cssText='width:'+s+'px;height:'+s+'px;left:'+(e.clientX-r.left-s/2)+'px;top:'+(e.clientY-r.top-s/2)+'px';
  t.appendChild(sp);sp.addEventListener('animationend',()=>sp.remove());setTimeout(()=>sp.remove(),900);
},{passive:true});

Object.assign(ACTIONS,{
  toggleLang:()=>setLang(LANG==='en'?'id':'en'),
  setLang:el=>setLang(el.dataset.l),
  toTop:()=>{try{mainEl.scrollTo({top:0,behavior:reduceMotion?'auto':'smooth'});}catch(e){mainEl.scrollTop=0;}},
  nextQuote:el=>{
    let q;do{q=QUOTES[Math.floor(Math.random()*QUOTES.length)];}while(q===el.dataset.q&&QUOTES.length>1);
    el.dataset.q=q;el.classList.remove('swap');void el.offsetWidth;el.classList.add('swap');el.textContent=q;
  }
});
{const b=$('#lang-btn');if(b)b.textContent=LANG==='en'?'EN':'ID';}
init();vMulai();
})();
