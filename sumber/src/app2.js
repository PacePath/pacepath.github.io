
/* ===== Komponen: lembar dialog, toast, konfeti, suara, grafik ===== */
const layers=()=>$('#layers');
const sheetStack=[];
function openSheet(html,opts){
  opts=opts||{};
  const prevFocus=document.activeElement;
  const wrap=document.createElement('div');
  wrap.className='layer'+(opts.center?' center':'');
  wrap.innerHTML='<div class="scrim" data-close></div><div class="sheet'+(opts.wide?' wide':'')+'" role="dialog" aria-modal="true" aria-label="'+esc(opts.label||'Dialog')+'" tabindex="-1">'+(opts.center?'':'<div class="grab"></div>')+'<div class="sheet-body">'+html+'</div></div>';
  layers().appendChild(wrap);
  document.body.classList.add('noscroll');
  requestAnimationFrame(()=>wrap.classList.add('in'));
  const api={el:wrap,body:$('.sheet-body',wrap),onClose:null,persistent:!!opts.persistent,closed:false,
    close(){
      if(api.closed)return;api.closed=true;
      const i=sheetStack.indexOf(api);if(i>=0)sheetStack.splice(i,1);
      wrap.classList.remove('in');
      setTimeout(()=>wrap.remove(),reduceMotion?0:220);
      if(!sheetStack.length)document.body.classList.remove('noscroll');
      if(api.onClose)try{api.onClose();}catch(e){}
      try{prevFocus&&prevFocus.focus&&prevFocus.focus();}catch(e){}
    }};
  wrap.addEventListener('click',e=>{if(e.target.closest('[data-close]')&&!(e.target.classList.contains('scrim')&&api.persistent))api.close();});
  sheetStack.push(api);
  setTimeout(()=>{const f=$('[autofocus]',wrap)||$('.sheet',wrap);try{f.focus({preventScroll:true});}catch(e){}},30);
  return api;
}
function closeAllSheets(){sheetStack.slice().forEach(s=>s.close());}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sheetStack.length){const t=sheetStack[sheetStack.length-1];if(!t.persistent)t.close();}});
function confirmBox(o){
  return new Promise(res=>{
    const s=openSheet('<h3 class="sh-title">'+esc(o.title)+'</h3><p class="sh-msg">'+esc(o.msg||'')+'</p><div class="row-btns"><button class="btn ghost" data-r="0" autofocus>'+esc(o.cancel||'Batal')+'</button><button class="btn '+(o.danger?'danger':'primary')+'" data-r="1">'+esc(o.ok||'Ya')+'</button></div>',{center:true,label:o.title});
    let done=false;
    s.el.addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(b){done=true;s.close();res(b.dataset.r==='1');}});
    s.onClose=()=>{if(!done)res(false);};
  });
}
function toast(msg,opts){
  opts=opts||{};
  const host=$('#toasts');if(!host)return;
  const t=document.createElement('div');t.className='toast';t.setAttribute('role','status');
  t.innerHTML='<span>'+esc(msg)+'</span>'+(opts.action?'<button class="toast-act" type="button">'+esc(opts.action.label)+'</button>':'');
  host.appendChild(t);
  requestAnimationFrame(()=>t.classList.add('in'));
  const kill=()=>{t.classList.remove('in');setTimeout(()=>t.remove(),reduceMotion?0:250);};
  if(opts.action)$('.toast-act',t).onclick=()=>{opts.action.fn();kill();};
  setTimeout(kill,opts.long?7500:3400);
}
function confetti(big){
  if(reduceMotion)return;
  const c=$('#confetti');if(!c)return;
  let ctx;try{ctx=c.getContext('2d');}catch(e){return;}
  if(!ctx)return;
  c.width=innerWidth;c.height=innerHeight;
  const cs=getComputedStyle(document.documentElement);
  const cols=['--accent','--navy','--t-jalan','--t-sepeda','--gold'].map(v=>cs.getPropertyValue(v).trim()||'#1F5FD6');
  const n=big?150:70,ps=[];
  for(let i=0;i<n;i++)ps.push({x:innerWidth/2+(Math.random()-.5)*120,y:innerHeight*.55,vx:(Math.random()-.5)*12,vy:-Math.random()*13-4,s:5+Math.random()*6,r:Math.random()*6,vr:(Math.random()-.5)*.4,c:cols[i%cols.length]});
  const t0=performance.now();
  (function f(t){
    const k=t-t0;ctx.clearRect(0,0,c.width,c.height);
    ps.forEach(p=>{p.vy+=.35;p.x+=p.vx;p.y+=p.vy;p.vx*=.992;p.r+=p.vr;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.r);ctx.fillStyle=p.c;ctx.globalAlpha=Math.max(0,1-k/2200);ctx.fillRect(-p.s/2,-p.s/3,p.s,p.s*.6);ctx.restore();});
    if(k<2200)requestAnimationFrame(f);else ctx.clearRect(0,0,c.width,c.height);
  })(t0);
}
function buzz(p){if(S&&!S.profile.sound)return;try{if(navigator.vibrate)navigator.vibrate(p);}catch(e){}}
function countUp(el,now){
  const to=parseFloat(el.dataset.to)||0,dec=+el.dataset.dec||0;
  const fmt=v=>new Intl.NumberFormat(NUMLOC(),{minimumFractionDigits:dec,maximumFractionDigits:dec}).format(v);
  if(now||reduceMotion||to===0){el.textContent=fmt(to);return;}
  const t0=performance.now(),D=800;
  (function f(t){const k=Math.max(0,Math.min(1,(t-t0)/D)),e=1-Math.pow(1-k,3);el.textContent=fmt(to*e);if(k<1)requestAnimationFrame(f);else el.textContent=fmt(to);})(t0);
}
/* gerak hanya saat layar baru dibuka; saat data berubah, nilai langsung tampil */
let fxFresh=false,seenIO=null;
function whenSeen(el,fn){
  if(!('IntersectionObserver' in window))return fn();
  if(!seenIO)seenIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){seenIO.unobserve(e.target);const f=e.target._seen;e.target._seen=null;if(f)f();}}),{root:$('#main'),threshold:.15});
  el._seen=fn;seenIO.observe(el);
}
const nextPaint=f=>requestAnimationFrame(()=>requestAnimationFrame(f));
function animateRings(root){
  const fresh=fxFresh&&!reduceMotion;
  $$('.ring-p',root).forEach(c=>{
    const C=parseFloat(c.getAttribute('stroke-dasharray')),p=parseFloat(c.dataset.pct)||0,end=()=>{c.style.strokeDashoffset=C*(1-p);};
    if(!fresh){c.style.transition='none';end();return;}
    c.style.strokeDashoffset=C;whenSeen(c.closest('.ring')||c,()=>nextPaint(end));
  });
  $$('.cu',root).forEach(n=>{if(fresh)whenSeen(n,()=>countUp(n));else countUp(n,true);});
  $$('.bar-fill',root).forEach(b=>{const end=()=>{b.style.width=b.dataset.w;};if(!fresh){b.style.transition='none';end();return;}whenSeen(b.parentNode,()=>nextPaint(end));});
}
function ringSVG(pct,size,stroke,center,done){
  const r=(size-stroke)/2,C=2*Math.PI*r;
  return '<div class="ring'+(done?' done':'')+'" style="width:'+size+'px;height:'+size+'px"><svg viewBox="0 0 '+size+' '+size+'" aria-hidden="true"><circle class="ring-t" cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke-width="'+stroke+'"/><circle class="ring-p" cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke-width="'+stroke+'" stroke-linecap="round" stroke-dasharray="'+C.toFixed(2)+'" stroke-dashoffset="'+C.toFixed(2)+'" data-pct="'+pct+'" transform="rotate(-90 '+size/2+' '+size/2+')"/></svg><div class="ring-c">'+center+'</div></div>';
}

/* ---- grafik SVG interaktif ---- */
function niceMax(v){if(v<=0)return 1;const p=Math.pow(10,Math.floor(Math.log10(v))),n=v/p;return[1,1.2,1.6,2,2.4,2.8,3.2,4,6,8,10].find(k=>n<=k+1e-9)*p;}
function barChart(items,fmtAxis,intMode,W,H){
  W=W||340;H=H||200;const L=38,R=4,T=14,B=28,iw=W-L-R,ih=H-T-B;
  const top=Math.max(0,...items.map(i=>i.value));
  const max=intMode?Math.max(4,Math.ceil(top/4)*4):niceMax(top),bw=iw/items.length;
  let g='';
  for(let k=0;k<=4;k++){const y=T+ih-ih*k/4;g+='<line class="grid" x1="'+L+'" x2="'+(W-R)+'" y1="'+y+'" y2="'+y+'"/><text class="ax" x="'+(L-6)+'" y="'+(y+3.5)+'" text-anchor="end">'+fmtAxis(max*k/4)+'</text>';}
  const step=bw<34?2:1;
  items.forEach((it,i)=>{
    const h=it.value>0?Math.max(3,ih*it.value/max):0,w=Math.min(64,bw*.66),x=L+i*bw+(bw-w)/2,y=T+ih-h;
    g+='<g class="bargrp" style="--i:'+i+'" data-i="'+i+'" tabindex="0" role="button" aria-label="'+esc(String(it.tip).replace(/<[^>]+>/g,''))+'"><rect class="hit" x="'+(L+i*bw)+'" y="'+T+'" width="'+bw+'" height="'+ih+'"/><rect class="cbar" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="5"/></g>';
    if((items.length-1-i)%step===0)g+='<text class="ax" x="'+(x+w/2)+'" y="'+(H-8)+'" text-anchor="middle">'+esc(it.label)+'</text>';
  });
  return '<svg class="chart" viewBox="0 0 '+W+' '+H+'" role="group" aria-label="Grafik batang">'+g+'</svg>';
}
function lineChart(pts,fmtAxis,W,H){
  W=W||340;H=H||200;const L=42,R=12,T=14,B=28,iw=W-L-R,ih=H-T-B;
  const vals=pts.map(p=>p.y);let lo=Math.min(...vals),hi=Math.max(...vals);
  const pd=Math.max((hi-lo)*.25,5);lo-=pd;hi+=pd;
  const X=i=>L+(pts.length===1?iw/2:iw*i/(pts.length-1)),Y=v=>T+ih*(v-lo)/(hi-lo);
  let g='';
  for(let k=0;k<=3;k++){const v=lo+(hi-lo)*k/3,y=Y(v);g+='<line class="grid" x1="'+L+'" x2="'+(W-R)+'" y1="'+y+'" y2="'+y+'"/><text class="ax" x="'+(L-6)+'" y="'+(y+3.5)+'" text-anchor="end">'+fmtAxis(v)+'</text>';}
  const d=pts.map((p,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(p.y).toFixed(1)).join(' ');
  g+='<path class="area" d="'+d+' L'+X(pts.length-1)+' '+(T+ih)+' L'+X(0)+' '+(T+ih)+'Z"/><path class="line" pathLength="1" d="'+d+'"/>';
  pts.forEach((p,i)=>{g+='<g class="ptgrp" data-i="'+i+'" tabindex="0" role="button" aria-label="'+esc(String(p.tip).replace(/<[^>]+>/g,''))+'"><circle class="hit" cx="'+X(i)+'" cy="'+Y(p.y)+'" r="14"/><circle class="pt" cx="'+X(i)+'" cy="'+Y(p.y)+'" r="4.5"/></g>';});
  const lab=(i,a)=>'<text class="ax" x="'+X(i)+'" y="'+(H-8)+'" text-anchor="'+a+'">'+esc(pts[i].label)+'</text>';
  g+=lab(0,pts.length>1?'start':'middle');if(pts.length>2)g+=lab(Math.floor((pts.length-1)/2),'middle');if(pts.length>1)g+=lab(pts.length-1,'end');
  return '<svg class="chart" viewBox="0 0 '+W+' '+H+'" role="group" aria-label="Grafik garis">'+g+'</svg>';
}
function bindChart(root,items){
  const out=$('.readout',root);
  const sel=i=>{
    $$('[data-i]',root).forEach(n=>n.classList.toggle('sel',+n.dataset.i===i));
    if(out&&items[i])out.innerHTML=items[i].tip;
  };
  root.addEventListener('click',e=>{const n=e.target.closest('[data-i]');if(n)sel(+n.dataset.i);});
  root.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const n=e.target.closest('[data-i]');if(n){e.preventDefault();sel(+n.dataset.i);}}});
  sel(items.length-1);
}
