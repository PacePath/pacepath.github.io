/* ===== Hasil latihan & riwayat ===== */
const Q=(id,en)=>LANG==='en'?en:id;
const realOf=t=>S.workouts.filter(w=>w.type===t&&!w.demo);
const byDate=(a,b)=>a.date.localeCompare(b.date)||(a.createdAt||0)-(b.createdAt||0);
/* rekor per jenis, hanya bila ada minimal 3 latihan pembanding */
function records(){
  const r={},put=(w,t)=>{(r[w.id]=r[w.id]||[]).push(t);};
  Object.keys(TYPES).forEach(t=>{
    const l=realOf(t);if(l.length<3)return;
    const d=l.filter(w=>w.distanceKm),s=l.filter(w=>w.durationSec),p=l.filter(w=>w.distanceKm>=1&&w.durationSec);
    if(d.length>2)put(d.reduce((a,w)=>w.distanceKm>a.distanceKm?w:a),Q('Terjauh','Longest'));
    else if(s.length>2)put(s.reduce((a,w)=>w.durationSec>a.durationSec?w:a),Q('Terlama','Longest'));
    if(t==='lari'&&p.length>2)put(p.reduce((a,w)=>w.durationSec/w.distanceKm<a.durationSec/a.distanceKm?w:a),Q('Tercepat','Fastest'));
  });
  return r;
}
/* angka utama sebuah latihan */
function mainNum(w){
  if(w.distanceKm)return w.type==='renang'?{v:Math.round(w.distanceKm*1000),dec:0,u:'m'}:{v:Math.round(w.distanceKm*100)/100,dec:(String(Math.round(w.distanceKm*100)/100).split('.')[1]||'').length,u:'km'};
  if(w.durationSec)return w.durationSec<60?{v:w.durationSec,dec:0,u:Q('detik','sec')}:{v:Math.round(w.durationSec/60),dec:0,u:Q('menit','min')};
  return null;
}
const nTxt=m=>new Intl.NumberFormat(NUMLOC(),{maximumFractionDigits:2}).format(m.v);
const loadOf=w=>w.durationSec?w.durationSec/60:w.distanceKm?w.distanceKm*7:30;
const solid=t=>'--tc:var('+typeOf(t).color+');--sc:var('+typeOf(t).color.replace('--t-','--s-')+')';

/* kartu riwayat: angka besar, pita jarak, lencana rekor */
function hcard(w,max,rec){
  const T=typeOf(w.type),m=mainNum(w),pi=paceInfo(w),bits=[esc(dateLabel(w.date))];
  if(w.distanceKm&&w.durationSec)bits.push(fmtDur(w.durationSec));if(pi)bits.push(esc(pi.value));
  return '<button class="wcard hcard" type="button" data-act="detail" data-id="'+esc(w.id)+'" style="'+solid(w.type)+'"><span class="wic">'+ic(T.icon)+'</span><span class="wmain"><span class="wt">'+(w.kind?U(w.kind):esc(T.label))+(w.demo?' '+demoTag:'')+(rec[w.id]?rec[w.id].map(r=>'<em class="rec" data-u>'+ic('trophy')+r+'</em>').join(''):'')+'</span><span class="wsub">'+(w.kind?esc(T.label)+' · ':'')+bits.join(' · ')+'</span></span>'+
    (m?'<span class="hnum" data-u><b>'+nTxt(m)+'</b>'+m.u+'</span>':'')+'<i class="hbar" style="width:'+Math.max(4,Math.round(loadOf(w)/max*100))+'%"></i></button>';
}
/* tujuh hari dalam satu minggu, tinggi batang = lama latihan */
function weekBars(ws,list){
  let h='';const mx=Math.max(30,...list.map(loadOf));
  for(let i=0;i<7;i++){const ds=dstr(addDays(ws,i)),l=list.filter(w=>w.date===ds);h+='<i title="'+DAYS[i]+'"><u>'+l.map(w=>'<s style="'+solid(w.type)+';height:'+Math.max(5,Math.round(loadOf(w)/mx*34/l.length))+'px"></s>').join('')+'</u>'+DAYS[i].charAt(0)+'</i>';}
  return '<span class="wbars" aria-hidden="true" data-u>'+h+'</span>';
}
function historySummary(list,rec){
  const by={};list.forEach(w=>{by[w.type]=(by[w.type]||0)+1;});
  const ks=Object.keys(by).sort((a,b)=>by[b]-by[a]),km=sumKm(list),sec=sumSec(list),h=Math.floor(sec/3600);
  const days=new Set(list.map(w=>w.date)).size,first=list[list.length-1].date,last=list[0].date;
  const recs=list.filter(w=>rec[w.id]).slice(0,4);
  const big=km?{v:Math.round(km*10)/10,dec:km%1?1:0,u:'km'}:{v:list.length,dec:0,u:Q('latihan','workouts')};
  return '<section class="card h-sum" data-u><div class="hs-a"><p class="hs-n"><b class="cu" data-to="'+big.v+'" data-dec="'+big.dec+'">0</b> '+big.u+'</p><p class="hs-r">'+(first===last?esc(dateLabel(last)):rangeLabel(pdate(first),pdate(last)))+' <span class="src dihitung">'+Q('Dihitung','Computed')+'</span></p>'+
    '<div class="hs-s"><span><b>'+list.length+'</b>'+Q('latihan','workouts')+'</span><span><b>'+(h?h+Q(' j ',' h '):'')+Math.round(sec%3600/60)+Q(' mnt',' min')+'</b>'+Q('total waktu','total time')+'</span><span><b>'+days+'</b>'+Q('hari aktif','active days')+'</span></div></div>'+
    '<div class="hs-b"><h2>'+Q('Yang paling sering','What you do most')+'</h2><div class="mix">'+ks.map(k=>'<i style="'+solid(k)+';flex:'+by[k]+'"></i>').join('')+'</div><ul>'+ks.slice(0,4).map(k=>'<li style="'+solid(k)+'"><span>'+ic(typeOf(k).icon)+esc(Q(typeOf(k).label,trStr(typeOf(k).label)||typeOf(k).label))+'</span><b>'+by[k]+'×</b></li>').join('')+'</ul></div>'+
    (recs.length?'<div class="hs-c"><h2>'+Q('Rekormu','Your records')+'</h2>'+recs.map(w=>{const m=mainNum(w),pi=paceInfo(w),fast=rec[w.id].includes(Q('Tercepat','Fastest'))&&rec[w.id].length===1;return '<button type="button" class="hrec" data-act="detail" data-id="'+esc(w.id)+'" style="'+solid(w.type)+'">'+ic('trophy')+'<span>'+rec[w.id].join(', ')+'<small>'+esc(Q(typeOf(w.type).label,trStr(typeOf(w.type).label)||typeOf(w.type).label))+', '+shortDate(pdate(w.date))+'</small></span><b>'+(fast?esc(pi.value):nTxt(m)+' '+m.u)+'</b></button>';}).join('')+'</div>':'')+'</section>';
}

/* hal menarik yang bisa dihitung dari catatan sendiri */
function insights(w){
  const out=[],T=typeOf(w.type),all=realOf(w.type).filter(x=>x.id!==w.id),pi=paceInfo(w),lab=Q(T.label.toLowerCase(),(trStr(T.label)||T.label).toLowerCase());
  const rc=records()[w.id];if(rc)out.push(['trophy',Q('Rekor: '+rc.join(' dan ').toLowerCase()+' dari '+(all.length+1)+' '+lab+' yang kamu catat.','Record: '+rc.join(' and ').toLowerCase()+' of your '+(all.length+1)+' logged '+lab+' sessions.')]);
  const avg=(l,f)=>l.reduce((a,x)=>a+f(x),0)/l.length;
  const D=all.filter(x=>x.distanceKm),P=all.filter(x=>x.distanceKm&&x.durationSec),M=all.filter(x=>x.durationSec);
  if(w.distanceKm&&D.length>1){const d=w.distanceKm-avg(D,x=>x.distanceKm),a=Math.abs(d),t=w.type==='renang'?nf0.format(a*1000)+' m':nf1.format(a)+' km';if(a>=(w.type==='renang'?.025:.1))out.push(['target',d>0?Q(t+' lebih jauh dari rata-ratamu.',t+' farther than your average.'):Q(t+' lebih pendek dari rata-ratamu.',t+' shorter than your average.')]);}
  else if(!w.distanceKm&&w.durationSec&&M.length>1){const d=(w.durationSec-avg(M,x=>x.durationSec))/60,a=Math.round(Math.abs(d));if(a>=1)out.push(['target',d>0?Q(a+' menit lebih lama dari rata-ratamu.',a+' min longer than your average.'):Q(a+' menit lebih singkat dari rata-ratamu.',a+' min shorter than your average.')]);}
  if(pi&&(w.type==='lari'||w.type==='jalan')&&P.length>1){const d=pi.raw-P.reduce((a,x)=>a+x.durationSec,0)/P.reduce((a,x)=>a+x.distanceKm,0),a=Math.round(Math.abs(d));if(a>=2)out.push(['flame',d<0?Q(a+' detik per km lebih cepat dari rata-ratamu.',a+' sec per km faster than your average.'):Q(a+' detik per km lebih santai dari rata-ratamu.',a+' sec per km easier than your average.')]);}
  const pl=planFor(w.date);if(pl&&!pl.rest&&pl.type===w.type&&pl.km&&w.distanceKm&&!w.imp){const p=Math.round(w.distanceKm/pl.km*100);out.push(['cal',Q('Rencana '+nf1.format(pl.km)+' km, terlaksana '+p+'%.','Planned '+nf1.format(pl.km)+' km, '+p+'% completed.')]);}
  if(w.type==='lari'&&w.distanceKm>=1)out.push(['run',Q('Setara '+nf1.format(w.distanceKm/.4)+' putaran lintasan 400 m.','That is '+nf1.format(w.distanceKm/.4)+' laps of a 400 m track.')]);
  const wl=weekList(startOfWeek(pdate(w.date))).filter(x=>!x.demo),wk=sumKm(wl);if(w.distanceKm&&wk>w.distanceKm)out.push(['hist',Q(Math.round(w.distanceKm/wk*100)+'% dari jarak di minggu itu.',Math.round(w.distanceKm/wk*100)+'% of that week\'s distance.')]);
  return out.slice(0,5);
}
function openDetail(id){
  if(!S.workouts.some(x=>x.id===id))return;
  const s=openSheet('<div class="rd"></div>',{label:'Detail latihan',wide:true}),host=$('.rd',s.el);s.el.classList.add('rd-l');
  let cur=id;
  const seq=()=>S.workouts.slice().sort(byDate);
  function paint(dir){
    const w=S.workouts.find(x=>x.id===cur);if(!w)return s.close();
    const T=typeOf(w.type),m=mainNum(w),pi=paceInfo(w),all=seq(),at=all.indexOf(w);
    /* 12 latihan sejenis di sekitar latihan ini */
    const val=x=>w.distanceKm?(x.distanceKm||0):(x.durationSec||0),same=all.filter(x=>x===w||(x.type===w.type&&!!x.demo===!!w.demo&&val(x)>0)),si=same.indexOf(w),a=Math.max(0,Math.min(same.length-12,si-8)),near=same.slice(a,a+12);
    const mx=Math.max(...near.map(val))||1;
    const st=(l,v,k)=>'<div><span>'+l+'</span><b>'+v+'</b>'+srcTag(k)+'</div>',stats=[],miss=[];
    if(m&&w.distanceKm){if(w.durationSec)stats.push(st('Durasi',fmtDur(w.durationSec),'dicatat'));}
    if(!w.durationSec)miss.push('durasi');
    if(pi)stats.push(st(pi.label,esc(pi.value),'dihitung'));
    if(T.dist&&!w.distanceKm)miss.push('jarak');
    if(w.steps!=null)stats.push(st('Langkah',nf0.format(w.steps),'dicatat'));else if(T.steps)miss.push('langkah');
    if(w.calories!=null)stats.push(st('Kalori',nf0.format(w.calories)+' kkal','dicatat'));else miss.push('kalori');
    if(w.intensity)stats.push(st('Intensitas',INTENS[w.intensity],'dicatat'));else miss.push('intensitas');
    if(T.route&&!w.route)miss.push('rute');if(!w.notes)miss.push('catatan');
    const ins=insights(w),mt=x=>Q(x,{durasi:'duration',jarak:'distance',langkah:'steps',kalori:'calories',intensitas:'intensity',rute:'route',catatan:'notes'}[x]);
    host.innerHTML='<div class="rd-hero" style="'+solid(w.type)+'"><div class="rd-top"><span class="rd-ty">'+ic(T.icon)+'<span>'+esc(T.label)+'</span></span><span class="rd-nav"><button type="button" data-go="-1" aria-label="Latihan sebelumnya"'+(at<1?' disabled':'')+'>'+ic('left')+'</button><button type="button" data-go="1" aria-label="Latihan berikutnya"'+(at>=all.length-1?' disabled':'')+'>'+ic('right')+'</button><button type="button" data-close aria-label="Tutup">'+ic('x')+'</button></span></div>'+
      '<p class="rd-d">'+esc(longDate(pdate(w.date)))+(w.demo?' '+demoTag:'')+'</p>'+(w.kind?'<h3 class="rd-t">'+U(w.kind)+'</h3>':'')+(m?'<p class="rd-n" data-u><b class="cu" data-to="'+m.v+'" data-dec="'+m.dec+'">'+nTxt(m)+'</b><span>'+m.u+'</span></p>':'<h3 class="rd-t">'+(w.kind?'':esc(T.label))+'</h3>')+
      (near.length>1&&m?'<div class="rd-bars" role="group" aria-label="Latihan sejenis">'+near.map((x,i)=>'<button type="button" data-id="'+esc(x.id)+'"'+(x===w?' class="on" aria-current="true"':'')+' aria-label="'+esc(shortDate(pdate(x.date)))+'" style="--i:'+i+'"><i style="height:'+Math.max(6,Math.round(val(x)/mx*100))+'%"></i></button>').join('')+'</div><p class="rd-bl" data-u><span>'+shortDate(pdate(near[0].date))+'</span><span>'+Q('Ketuk batang untuk berpindah','Tap a bar to switch')+'</span><span>'+shortDate(pdate(near[near.length-1].date))+'</span></p>':'')+'</div>'+
      '<div class="rd-body">'+(stats.length?'<div class="rd-stats">'+stats.join('')+'</div>':'')+
      (w.route?'<p class="rd-route">'+ic('pin')+U(w.route)+'</p>':'')+(w.notes?'<blockquote class="rd-note">'+U(w.notes).replace(/\n/g,'<br>')+'</blockquote>':'')+
      (ins.length?'<section class="rd-ins"><div class="card-h"><h2>Dibanding catatanmu</h2>'+srcTag('dihitung')+'</div><ul data-u>'+ins.map((x,i)=>'<li style="--i:'+i+'">'+ic(x[0])+'<span>'+esc(x[1])+'</span></li>').join('')+'</ul></section>':'')+
      '<p class="calc-note">'+(w.imp?'Diimpor dari checklist Excel. Jarak sesuai rencana, bukan hasil ukur.':w.source==='timer'?'Dicatat dengan pencatat waktu.':'Diisi manual.')+'</p>'+
      (miss.length?'<button class="rd-miss" type="button" data-x="edit">'+ic('plus')+'<span data-u>'+Q('Lengkapi: ','Add: ')+miss.map(mt).join(', ')+'</span></button>':'')+
      '<div class="rd-act"><button class="icon-btn" type="button" data-x="del" aria-label="Hapus">'+ic('trash')+'</button><button class="btn soft" type="button" data-x="edit">'+ic('edit')+'<span>Edit</span></button><button class="btn primary" type="button" data-x="share">'+ic('up')+'<span>Bagikan</span></button></div></div>';
    if(!reduceMotion)$$('.cu',host).forEach(n=>countUp(n));
    if(dir&&!reduceMotion){host.classList.remove('slide-r','slide-l');void host.offsetWidth;host.classList.add(dir>0?'slide-r':'slide-l');}
    $('.sheet',s.el).scrollTop=0;
  }
  paint(0);
  const move=d=>{const l=seq(),i=l.findIndex(x=>x.id===cur)+d;if(l[i]){cur=l[i].id;paint(d);}};
  s.el.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1);});
  let x0=0,y0=0;host.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY;},{passive:true});
  host.addEventListener('touchend',e=>{const t=e.changedTouches[0],dx=t.clientX-x0;if(Math.abs(dx)>70&&Math.abs(dx)>1.8*Math.abs(t.clientY-y0))move(dx<0?1:-1);},{passive:true});
  s.el.addEventListener('click',async e=>{
    const g=e.target.closest('[data-go]'),br=e.target.closest('.rd-bars [data-id]'),b=e.target.closest('[data-x]');
    if(g)return move(+g.dataset.go);
    if(br){if(br.dataset.id===cur)return;const l=seq(),d=l.findIndex(x=>x.id===br.dataset.id)-l.findIndex(x=>x.id===cur);cur=br.dataset.id;return paint(d);}
    if(!b)return;const w=S.workouts.find(x=>x.id===cur);if(!w)return;
    if(b.dataset.x==='edit'){s.close();setTimeout(()=>openEdit(w.id),60);}
    if(b.dataset.x==='share')shareWorkout(w);
    if(b.dataset.x==='del'){
      const ok=await confirmBox({title:'Hapus latihan ini?',msg:typeOf(w.type).label+' pada '+dateLabel(w.date).toLowerCase()+' akan dihapus dari riwayat.',ok:'Hapus',danger:true});if(!ok)return;
      const idx=S.workouts.indexOf(w);if(idx<0)return;S.workouts.splice(idx,1);save();s.close();rerender();
      toast('Latihan dihapus.',{long:true,action:{label:'Urungkan',fn:()=>{S.workouts.push(w);save();rerender();toast('Latihan dikembalikan.');}}});
    }
  });
}
/* gambar 1080 × 1350 untuk dibagikan; tanpa catatan dan rute supaya hal pribadi tidak ikut */
async function shareWorkout(w){
  const c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d');if(!x)return toast('Gambar tidak bisa dibuat di browser ini.');
  try{await Promise.all([document.fonts.load('800 80px Archivo'),document.fonts.load('800 80px Jakarta')]);}catch(e){}
  const T=typeOf(w.type),col=getComputedStyle(document.documentElement).getPropertyValue(T.color.replace('--t-','--s-')).trim()||'#1857E8',tr=t=>Q(t,trStr(t)||t);
  const tx=(t,px,py,sz,wt,al,st)=>{x.globalAlpha=al==null?1:al;x.font=(wt||700)+' '+sz+'px '+(st==='condensed'?'Archivo':'Jakarta')+', system-ui, sans-serif';try{x.fontStretch=st||'normal';}catch(e){}x.fillText(t,px,py);x.globalAlpha=1;};
  x.fillStyle=col;x.fillRect(0,0,1080,1350);x.fillStyle='#fff';
  tx('PacePath',80,140,54,800,1,'expanded');tx(longDate(pdate(w.date)),80,300,38,600,.85);tx((w.kind||tr(T.label)).slice(0,30),80,372,58,760);
  const m=mainNum(w);if(m){let z=330;const t=nTxt(m);do{x.font='780 '+z+'px Archivo';try{x.fontStretch='condensed';}catch(e){}z-=10;}while(x.measureText(t).width>720&&z>120);tx(t,70,690,z,780,1,'condensed');const wd2=x.measureText(t).width;x.font='780 '+z+'px Archivo';try{x.fontStretch='condensed';}catch(e){}tx(m.u,95+x.measureText(t).width,690,84,720,1);}
  const st=[];if(w.distanceKm&&w.durationSec)st.push([tr('Durasi'),fmtDur(w.durationSec)]);const pi=paceInfo(w);if(pi)st.push([tr(pi.label),pi.value]);if(w.intensity)st.push([tr('Intensitas'),tr(INTENS[w.intensity])]);
  st.slice(0,3).forEach((r,i)=>{tx(r[0],80+i*325,820,32,600,.85);tx(r[1],80+i*325,878,46,740);});
  const val=q=>w.distanceKm?(q.distanceKm||0):(q.durationSec||0),same=realOf(w.type).filter(q=>q===w||val(q)>0).sort(byDate),si=same.indexOf(w),near=same.slice(Math.max(0,si-11),si+1),mx=Math.max(1e-6,...near.map(val));
  if(near.length>1){const bw=920/near.length;near.forEach((q,i)=>{const h=Math.max(12,val(q)/mx*300);x.globalAlpha=q===w?1:.32;x.fillRect(80+i*bw,1270-h,bw*.72,h);});x.globalAlpha=1;}
  const blob=await new Promise(r=>c.toBlob(r,'image/png'));if(!blob)return toast('Gambar tidak bisa dibuat di browser ini.');
  const name='pacepath-'+w.date+'.png',f=new File([blob],name,{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:'PacePath'});return;}catch(e){if(e.name==='AbortError')return;}}
  const u=URL.createObjectURL(blob),l=document.createElement('a');l.href=u;l.download=name;document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('Gambar hasil latihan diunduh.');
}
