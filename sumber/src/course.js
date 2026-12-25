/* ===== Profil rute: siluet kilometer lari per minggu. Dipakai aplikasi dan halaman depan. ===== */
function mountCourse(host,weeks,o){
  o=o||{};const n=weeks.length;if(!host||n<2)return null;
  const NS='http://www.w3.org/2000/svg',id='c'+Math.random().toString(36).slice(2,8);
  let sel=o.sel==null?(o.at==null?n-1:Math.round(o.at)):o.sel,prog=o.at==null?-1:o.at,W=0,raf=0;
  host.classList.add('course');
  host.innerHTML='<svg role="img" aria-hidden="true"></svg><input type="range" min="1" max="'+n+'" step="1" value="'+(sel+1)+'" aria-label="'+(o.label||'Pilih minggu program')+'">';
  const svg=host.firstChild,inp=host.lastChild;
  const max=Math.max.apply(null,weeks.map(w=>w.km))||1;
  let P=[],X,Y,base;
  /* lengkung monoton supaya puncak tidak melebihi datanya */
  function curve(p){
    const m=[],d=[];for(let i=0;i<p.length-1;i++)d.push((p[i+1][1]-p[i][1])/(p[i+1][0]-p[i][0]));
    m[0]=d[0];for(let i=1;i<p.length-1;i++)m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);m[p.length-1]=d[d.length-1];
    let s='M'+p[0][0].toFixed(1)+' '+p[0][1].toFixed(1);
    for(let i=0;i<p.length-1;i++){const h=(p[i+1][0]-p[i][0])/3;s+='C'+(p[i][0]+h).toFixed(1)+' '+(p[i][1]+m[i]*h).toFixed(1)+' '+(p[i+1][0]-h).toFixed(1)+' '+(p[i+1][1]-m[i+1]*h).toFixed(1)+' '+p[i+1][0].toFixed(1)+' '+p[i+1][1].toFixed(1);}
    return s;
  }
  const yAt=f=>{const i=Math.max(0,Math.min(n-2,Math.floor(f))),k=Math.max(0,Math.min(1,f-i)),e=k*k*(3-2*k);return P[i][1]+(P[i+1][1]-P[i][1])*e;};
  function draw(){
    W=Math.max(280,Math.round(host.clientWidth||o.w||720));
    const H=typeof o.h==='function'?o.h(W):(o.h||240),small=W<620,pl=o.bleed?0:14,pr=o.bleed?(small?22:64):16,top=o.top==null?46:o.top,bot=34;
    base=H-bot;const iw=W-pl-pr;
    X=i=>pl+iw*i/(n-1);Y=v=>base-(base-top)*(.16+.84*v/max);
    P=weeks.map((w,i)=>[X(i),Y(w.km)]);
    const tail=o.bleed?'L'+W+' '+P[n-1][1].toFixed(1):'',ridge=curve(P)+tail,lastX=o.bleed?W:X(n-1),area=ridge+'L'+lastX+' '+base+'L'+X(0)+' '+base+'Z';
    const low=P.map(p=>[p[0],p[1]+Math.max(13,(base-p[1])*.3)]),road=curve(low)+(o.bleed?'L'+W+' '+low[n-1][1].toFixed(1):'');
    const ph=[];weeks.forEach((w,i)=>{const l=ph[ph.length-1];if(!l||l.t!==w.phase)ph.push({t:w.phase,a:i,b:i});else l.b=i;});
    let g='<defs><clipPath id="'+id+'"><rect class="c-clip" x="0" y="0" width="0" height="'+H+'"/></clipPath><linearGradient id="'+id+'d" gradientUnits="userSpaceOnUse" x1="0" y1="'+top+'" x2="0" y2="'+base+'"><stop class="g0" offset="0"/><stop class="g0" offset="1" stop-opacity=".5"/></linearGradient><linearGradient id="'+id+'s" gradientUnits="userSpaceOnUse" x1="0" y1="'+top+'" x2="0" y2="'+base+'"><stop class="g0" offset="0" stop-opacity=".3"/><stop class="g0" offset="1" stop-opacity=".07"/></linearGradient><linearGradient id="'+id+'r" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="'+W+'" y2="0"><stop class="g1" offset="0"/><stop class="g0" offset=".5"/><stop class="g2" offset="1"/></linearGradient></defs>';
    g+='<path class="c-area" fill="url(#'+id+'s)" d="'+area+'"/><path class="c-done" fill="url(#'+id+'d)" d="'+area+'" clip-path="url(#'+id+')"/><path class="c-road" d="'+road+'"/>';
    ph.forEach((p,k)=>{if(k&&p.t!=='Race Day'){const x=(X(p.a)+X(p.a-1))/2;g+='<line class="c-div" x1="'+x+'" x2="'+x+'" y1="'+(yAt(p.a-.5)+2)+'" y2="'+base+'"/>';}});
    g+='<path class="c-ridge" stroke="url(#'+id+'r)" d="'+ridge+'"/><line class="c-base" x1="'+X(0)+'" x2="'+lastX+'" y1="'+base+'" y2="'+base+'"/>';
    ph.forEach((p,k)=>{if(p.t==='Race Day')return;const x=k?(X(p.a)+X(p.a-1))/2+4:X(0)+(o.bleed?(small?16:o.inset||24):0),nm=small?p.t.split(' ')[0]:p.t;g+='<text data-p="'+p.a+'-'+p.b+'" x="'+x+'" y="'+(H-8)+'">'+nm.replace('&','&amp;')+'</text>';});
    const rx=X(n-1),ry=P[n-1][1];
    g+='<g class="c-pinw" transform="translate('+rx+' '+(ry-3)+')"><path class="c-pin" d="M0 0C-3-9-12-13-12-23a12 12 0 0 1 24 0C12-13 3-9 0 0z"/><circle class="c-pinh" cx="0" cy="-23" r="4.6"/></g>';
    g+='<g class="c-sel"'+(o.quietSel?' style="opacity:0"':'')+'><line class="c-hair"/><circle class="c-dot" r="7"/></g><circle class="c-me" r="8"/>';
    svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.setAttribute('width',W);svg.setAttribute('height',H);svg.innerHTML=g;
    inp.style.left=(X(0)-14)+'px';inp.style.width=(iw+28)+'px';
    setProg(prog);setSel(sel,true);
  }
  function setProg(f){
    prog=f;const r=svg.querySelector('.c-clip'),me=svg.querySelector('.c-me');if(!r)return;
    if(f<0){r.setAttribute('width',0);me.style.display='none';return;}
    r.setAttribute('width',Math.max(0,f>=n-1?W:X(f)));me.style.display=o.noMe?'none':'';me.setAttribute('cx',X(f));me.setAttribute('cy',yAt(f));
  }
  function setSel(i,quiet){
    sel=Math.max(0,Math.min(n-1,i));const x=X(sel),y=P[sel][1],h=svg.querySelector('.c-hair'),d=svg.querySelector('.c-dot');
    h.setAttribute('x1',x);h.setAttribute('x2',x);h.setAttribute('y1',y);h.setAttribute('y2',base);d.setAttribute('cx',x);d.setAttribute('cy',y);
    svg.querySelectorAll('text[data-p]').forEach(t=>{const a=t.dataset.p.split('-');t.classList.toggle('on',sel>=+a[0]&&sel<=+a[1]);});
    if(+inp.value!==sel+1)inp.value=sel+1;
    inp.setAttribute('aria-valuetext',o.value?o.value(weeks[sel]):String(sel+1));
    if(o.onSel)o.onSel(weeks[sel],sel,quiet);
  }
  function runTo(f,ms,follow){
    cancelAnimationFrame(raf);let t0=0;
    (function st(t){if(!t){raf=requestAnimationFrame(st);return;}if(!t0)t0=t;const k=Math.min(1,(t-t0)/ms),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;setProg(f*e);if(follow)setSel(Math.round(f*e));if(k<1)raf=requestAnimationFrame(st);})(0);
  }
  const show=()=>{if(o.quietSel){o.quietSel=false;const c=svg.querySelector('.c-sel');if(c)c.style.opacity=1;}};
  inp.addEventListener('input',()=>{show();cancelAnimationFrame(raf);if(o.scrub)setProg(+inp.value-1);setSel(+inp.value-1);});
  /* klik setelah kursor sudah di minggu itu tidak memicu change, jadi keduanya didengar */
  if(o.onPick){let last=0;const pick=()=>{if(Date.now()-last<80)return;last=Date.now();o.onPick(weeks[sel],sel);};inp.addEventListener('change',pick);inp.addEventListener('click',pick);}
  if(matchMedia('(hover:hover)').matches)host.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||e.buttons)return;const r=svg.getBoundingClientRect(),i=Math.round((e.clientX-r.left-X(0))/((X(n-1)-X(0))/(n-1)));
    if(i>=0&&i<n&&i!==sel){show();cancelAnimationFrame(raf);if(o.scrub)setProg(i);setSel(i);}
  },{passive:true});
  draw();
  let ro=null;if(typeof ResizeObserver!=='undefined'){ro=new ResizeObserver(()=>{if(host.isConnected&&Math.abs(host.clientWidth-W)>2)draw();});ro.observe(host);}
  return{runTo,setSel,setProg,draw,destroy(){cancelAnimationFrame(raf);if(ro)ro.disconnect();}};
}
