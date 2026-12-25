
/* ===== Layar: Beranda, Catat (pencatat waktu + formulir), detail latihan ===== */
const ui={view:'beranda',catat:{type:'lari',mode:'timer',draft:null},hist:{tab:'daftar',type:'all',range:'all',from:'',to:'',month:null,day:null,metric:'jarak',weeks:8},prog:{tab:'jadwal',ws:null}};
const srcTag=(k)=>'<span class="src '+k+'">'+(k==='dihitung'?'Dihitung':'Dicatat')+'</span>';
const demoTag='<em class="tag demo">Contoh</em>';

function wcard(w,showDate){
  const T=typeOf(w.type),bits=[];
  if(w.durationSec)bits.push(fmtDur(w.durationSec));
  if(w.distanceKm)bits.push(fmtDist(w));
  const pi=paceInfo(w);
  return '<button class="wcard" type="button" data-act="detail" data-id="'+esc(w.id)+'" style="--tc:var('+T.color+')"><span class="wic">'+ic(T.icon)+'</span><span class="wmain"><span class="wt">'+esc(T.label)+(w.kind?' · '+U(w.kind):'')+(w.demo?' '+demoTag:'')+'</span><span class="wsub">'+(showDate===false?'':esc(dateLabel(w.date))+' · ')+(bits.join(' · ')||'Tanpa durasi atau jarak')+'</span></span>'+(pi?'<span class="wpace">'+esc(pi.value)+'</span>':'')+ic('right','chev')+'</button>';
}

/* ---------- BERANDA ---------- */
function renderHome(){
  const el=$('#v-beranda'),now=new Date(),h=now.getHours();
  const greet=h<11?'Selamat pagi':h<15?'Selamat siang':h<18?'Selamat sore':'Selamat malam';
  const ws=startOfWeek(now),tstr=today(),plan=planFor(tstr),done=S.workouts.filter(w=>w.date===tstr);
  const st=streak(),name=S.profile.name;
  const quote=QUOTES[Math.floor(now.getTime()/864e5)%QUOTES.length];
  const timerOn=TS.active||TS.review;

  let strip='';
  for(let i=0;i<7;i++){
    const d=addDays(ws,i),ds=dstr(d),hv=S.workouts.filter(w=>w.date===ds),has=hv.length>0,p=planFor(ds);
    const state=has?'done':(p&&p.rest)?'rest':p?'plan':'';
    const desc=DAYS_LONG[i]+' '+d.getDate()+' '+MONTHS[d.getMonth()]+(has?', latihan selesai':p&&p.rest?', hari istirahat':p?', ada rencana latihan':'');
    const w0=hv[0],tt=has?(w0.kind?U(w0.kind):esc(typeOf(w0.type).label)):p&&p.rest?'Istirahat':p?esc(shortTitle(p)):'';
    const kk=has?(w0.distanceKm?fmtDist(w0):fmtDur(w0.durationSec)||''):p&&!p.rest?(p.km?nf1.format(p.km)+' km':p.kmText?esc(p.kmText):p.min?p.min+' menit':''):'';
    strip+='<button type="button" class="dayb '+state+(ds===tstr?' today':'')+'" data-act="goDay" data-date="'+ds+'" aria-label="'+esc(desc)+'"><span class="dn">'+DAYS[i]+'</span><span class="dd">'+d.getDate()+'</span><span class="dm">'+(has?ic('check'):p&&p.rest?ic('moon'):'')+'</span><span class="di" style="'+(has?solid(w0.type):p&&!p.rest?solid(p.type):'')+'">'+(has?ic(typeOf(w0.type).icon):p&&p.rest?ic('moon'):p?ic(typeOf(p.type).icon):'')+'</span><span class="dt">'+tt+'</span><span class="dk">'+kk+'</span></button>';
  }

  const btns='<div class="td-b"><button class="btn primary" type="button" data-act="startPlan">'+ic('play')+'<span>Mulai latihan</span></button><button class="btn outline" type="button" data-act="manualHome"><span>Isi manual</span></button></div>';
  let todayBody;
  if(timerOn){
    todayBody='<div class="td-main"><p class="td-s">'+(TS.review?'Ringkasan menunggu disimpan':'Latihan sedang berjalan')+'</p><p class="td-t">'+esc(typeOf(TS.review?TS.review.type:TS.act).label)+'</p><span class="rclock" id="resume-clock">'+clock(TS.review?TS.review.durationSec:elapsedMs()/1000)+'</span></div><div class="td-b"><button class="btn primary" type="button" data-act="openResume"><span>Buka pencatat</span></button></div>';
  }else if(done.length){
    todayBody='<div class="stack-s">'+done.map(w=>wcard(w,false)).join('')+'</div><div class="td-b"><button class="btn outline" type="button" data-act="manualHome"><span>Catat lagi</span></button></div>';
  }else if(plan&&plan.rest){
    todayBody='<div class="td-main"><p class="td-t">Hari istirahat</p><p class="td-s">Pulihkan diri dengan caramu sendiri.</p></div>'+btns.replace('btn primary','btn outline');
  }else if(plan){
    const T=typeOf(plan.type);
    todayBody='<div class="td-main plan-row"><p class="td-t">'+esc(plan.title||T.label)+'</p><p class="td-s">'+planSub(plan)+'</p></div>'+btns;
  }else{
    todayBody='<div class="td-main"><p class="td-t">Belum ada rencana</p><p class="td-s">Mulai sesi bebas, atau susun jadwal di Program.</p></div>'+btns;
  }
  const pill=timerOn?'':done.length?'<span class="pill">Selesai</span>':plan&&plan.rest?'':plan?'<span class="pill">Belum</span>':'';

  let goalHTML;
  const ps=progStats();
  if(!S.goals.length&&ps){
    const pct=ps.wkTotal?ps.wkDone/ps.wkTotal:0;
    const center='<span class="ring-n"><span class="cu" data-to="'+ps.wkDone+'" data-dec="0">0</span></span><span class="ring-u">dari '+ps.wkTotal+' sesi</span>';
    goalHTML='<div class="goal-main">'+ringSVG(pct,128,11,center,ps.wkTotal>0&&ps.wkDone>=ps.wkTotal)+'<div class="goal-txt"><p class="goal-l">'+esc(ps.phase)+'</p><p class="goal-s">Lari minggu ini: '+nf1.format(ps.doneKm)+' dari '+nf1.format(ps.planKm)+' km</p></div></div>';
  }else if(!S.goals.length){
    goalHTML='<div class="empty-s"><p>Belum ada target mingguan. Tentukan sendiri jumlah sesi, jarak, atau durasi per minggu.</p><button class="btn soft" type="button" data-act="addGoal">Atur target</button></div>';
  }else{
    const list=weekList(ws),g0=S.goals[0],v=goalVal(g0,list),pct=Math.min(1,v/g0.target),ok=v>=g0.target,dec=g0.metric==='jarak'?1:0;
    const center='<span class="ring-n"><span class="cu" data-to="'+v+'" data-dec="'+dec+'">0</span></span><span class="ring-u">dari '+nf1.format(g0.target)+' '+goalUnit(g0)+'</span>';
    const others=S.goals.slice(1).map(g=>{const gv=goalVal(g,list),gp=Math.min(1,gv/g.target);return '<div class="mini-goal"><div class="mg-top"><span>'+esc(goalLabel(g))+'</span><b>'+(gv>=g.target?'Tercapai':nf1.format(gv)+'/'+nf1.format(g.target))+'</b></div><div class="bar"><i class="bar-fill'+(gp>=1?' ok':'')+'" data-w="'+Math.round(gp*100)+'%"></i></div></div>';}).join('');
    goalHTML='<div class="goal-main">'+ringSVG(pct,128,11,center,ok)+'<div class="goal-txt"><p class="goal-l">'+esc(goalLabel(g0))+(g0.demo?' '+demoTag:'')+'</p><p class="goal-s">'+(ok?'Target minggu ini tercapai. Kerja bagus!':'Sisa '+nf1.format(Math.max(0,g0.target-v))+' '+goalUnit(g0)+' lagi.')+'</p></div></div>'+(others?'<div class="mini-goals">'+others+'</div>':'');
  }

  const recent=S.workouts.slice().sort((a,b)=>b.date.localeCompare(a.date)||(b.createdAt||0)-(a.createdAt||0)).slice(0,3);
  const wl=weekList(ws);

  el.innerHTML=
   '<section class="hero"><p class="date">'+longDate(now)+'</p><h1 class="hello"><span>'+greet+(name?',':'')+'</span>'+(name?' '+U(name):'')+'</h1><div class="hero-row">'+(st>0?'<span class="chip flame on">'+ic('flame')+st+' hari beruntun</span>':'')+'<button class="quote" type="button" data-act="nextQuote">'+esc(quote)+'</button></div>'+
   (hasDemo()?'<div class="note demo-note"><div>'+ic('info')+'<p><b>Kamu melihat data contoh.</b> Semuanya berlabel “Contoh” dan tidak bercampur dengan latihan sungguhan.</p></div><button class="btn soft sm" type="button" data-act="removeDemo">Hapus data contoh</button></div>':'')+'</section>'+
   '<section class="card a-today">'+(!timerOn&&(done.length||(plan&&!plan.rest))?'<span class="td-ic">'+ic(typeOf(done.length?done[0].type:plan.type).icon)+'</span>':'')+'<div class="card-h"><h2>Hari ini</h2>'+pill+'</div>'+todayBody+'</section>'+
   '<section class="week-strip a-week" aria-label="Minggu ini">'+strip+'</section>'+
   pathCard(ps)+
   '<section class="card a-goal"><div class="card-h"><h2>'+(S.goals.length?'Target mingguan':'Minggu ini')+'</h2><button class="lnk" type="button" data-act="goTargets">Atur target</button></div>'+goalHTML+
     '<div class="wk-stats"><div><b>'+wl.length+'</b><span>sesi</span></div><div><b>'+nf1.format(sumKm(wl))+'</b><span>km</span></div><div><b>'+nf0.format(sumSec(wl)/60)+'</b><span>menit</span></div></div></section>'+
   heatHTML()+
   '<section class="card a-recent"><div class="card-h"><h2>Terakhir dicatat</h2>'+(recent.length?'<button class="lnk" type="button" data-act="toHistory">Lihat riwayat</button>':'')+'</div>'+(recent.length?'<div class="stack-s">'+recent.map(w=>wcard(w)).join('')+'</div>':'<div class="empty"><div class="empty-ic">'+ic('run')+'</div><p><b>Belum ada latihan.</b><br>Yuk catat latihan pertamamu. Sekali jalan kaki 10 menit pun layak dicatat.</p><button class="btn soft" type="button" data-act="manualHome">Catat latihan pertama</button></div>')+'</section>'+
   levelHTML();
  animateRings(el);mountPath('#home-path',false);
}
const planSub=p=>esc(planTarget(p))||(p.title&&p.title!==typeOf(p.type).label?esc(typeOf(p.type).label):'Tanpa target khusus');
/* judul rencana yang muat di sel sempit */
const shortTitle=p=>String(p.title||typeOf(p.type).label).replace(/^RACE DAY.*$/,'Race Day').replace(/^Gym\s*–\s*/,'Gym ');

/* ---------- profil rute program ---------- */
let pathApi=null;
const raceHead=ps=>'<div><p class="race-n">'+(ps.days>0?ps.days:ps.days===0?'Hari ini!':'Selesai')+'</p>'+(ps.days>0?'<p class="race-l">hari menuju lomba</p>':'')+'</div>';
function pathCard(ps){
  if(!ps)return '<section class="card a-path"><div class="path-h"><div><h2>Punya target half marathon?</h2><p>Pasang jadwal 30 minggu: lari, interval, latihan kekuatan, dan tapering sampai hari lomba.</p></div></div><div><button class="btn soft" type="button" data-act="addProgram">'+ic('plus')+'<span>Pasang program</span></button></div></section>';
  return '<section class="card a-path"><div class="path-h"><div><h2>Menuju Race Day</h2><p>'+esc(longDate(pdate(ps.race)))+'</p><p>'+'Target '+PROG_META.target+'</p></div>'+raceHead(ps)+'</div><div id="home-path"></div><div class="read" aria-live="polite"></div></section>';
}
function weekRead(w,n,link){
  return '<b>Minggu '+w.w+' dari '+n+'</b><span>'+(w.phase==='Race Day'?'Race Day':esc(w.phase))+'</span><span>'+nf1.format(w.km)+' km lari</span>'+(w.phase==='Race Day'?'':'<span>terjauh '+nf1.format(w.max)+' km</span>')+'<span>'+w.done+' dari '+w.n+' sesi selesai</span>'+(link?'<button class="lnk" type="button" data-act="openWeek" data-date="'+w.a+'">Buka di jadwal</button>':'');
}
function mountPath(sel,pick){
  if(pathApi){pathApi.destroy();pathApi=null;}
  const host=$(sel);if(!host)return;const ws=progWeeks();if(ws.length<2){host.remove();return;}
  const pos=progPos(ws),out=host.parentNode.querySelector('.read'),fresh=fxFresh&&!reduceMotion;
  let at=Math.max(0,ws.findIndex(w=>today()<=w.b));if(today()>ws[ws.length-1].b)at=ws.length-1;
  if(pick&&ui.prog.ws){const a=dstr(addDays(ui.prog.ws,3)),i=ws.findIndex(w=>a>=w.a&&a<=w.b);if(i>=0)at=i;}
  pathApi=mountCourse(host,ws,{at:pos,sel:at,quietSel:!pick,h:w=>pick?(w<520?170:190):w<520?190:w<900?220:250,top:42,label:'Pilih minggu program',value:w=>(LANG==='en'?'Week ':'Minggu ')+w.w+', '+nf1.format(w.km)+' km',
    onSel:(w,i,quiet)=>{if(!quiet)sfx('scrub',Math.round(w.km/3));if(out)out.innerHTML=weekRead(w,ws.length,!pick);},
    onPick:pick?w=>{ui.prog.ws=startOfWeek(pdate(w.w===1?w.a:dstr(addDays(pdate(w.a),2))));renderProgram();const i=$('#prog-path input');if(i)i.focus({preventScroll:true});}:null});
  if(pathApi&&fresh){pathApi.setProg(0);whenSeen(host,()=>pathApi&&pathApi.runTo(pos,1100));}
}

/* ---------- DETAIL ---------- */
function openEdit(id){
  const w=S.workouts.find(x=>x.id===id);if(!w)return;
  const s=openSheet('<h3 class="sh-title">Edit latihan</h3><p class="sh-msg">'+esc(typeOf(w.type).label)+'. Ubah data yang perlu, lalu simpan.</p><div id="edit-host"></div>',{label:'Edit latihan',persistent:true});
  mountForm($('#edit-host',s.el),w,{saveLabel:'Simpan perubahan',extra:'<button class="btn ghost" type="button" data-x="cancel">Batal</button>',onSave(v){Object.assign(w,v);save();s.close();rerender();toast('Perubahan disimpan.');}});
  s.el.addEventListener('click',e=>{if(e.target.closest('[data-x="cancel"]'))s.close();});
}

/* ---------- FORMULIR LATIHAN ---------- */
function splitDur(sec){if(!sec)return{h:'',m:'',s:''};return{h:Math.floor(sec/3600)||'',m:Math.floor(sec%3600/60)||'',s:sec%60||''};}
function formHTML(w,cfg){
  const T=typeOf(w.type),d=splitDur(w.durationSec),isM=!!T.meters;
  const dv=w.distanceKm!=null?(isM?Math.round(w.distanceKm*1000):+(+w.distanceKm).toFixed(3)):'';
  const inten=['ringan','sedang','berat'].map(k=>'<label class="chip-r"><input type="radio" name="intensity" value="'+k+'"'+(w.intensity===k?' checked data-was="1"':'')+'><span>'+INTENS[k]+'</span></label>').join('');
  return '<form class="wform" novalidate>'+
   '<div class="err-sum" role="alert" hidden></div>'+
   (cfg.note?'<p class="note-s">'+cfg.note+'</p>':'')+
   '<label class="fld"><span class="lbl">Tanggal</span><input type="date" name="date" value="'+esc(w.date||today())+'" max="'+today()+'"><span class="err" data-err="date"></span></label>'+
   '<fieldset class="fld"><legend class="lbl">Durasi <small>isi yang kamu tahu</small></legend><div class="trio"><label><input name="h" inputmode="numeric" placeholder="0" value="'+d.h+'"><span>jam</span></label><label><input name="m" inputmode="numeric" placeholder="0" value="'+d.m+'"><span>menit</span></label><label><input name="s" inputmode="numeric" placeholder="0" value="'+d.s+'"><span>detik</span></label></div><span class="err" data-err="dur"></span></fieldset>'+
   (T.dist?'<label class="fld"><span class="lbl">Jarak'+(T.optDist?' <small>jika ada</small>':'')+'</span><div class="unit"><input name="dist" inputmode="decimal" placeholder="'+(isM?'mis. 400':'mis. 5,2')+'" value="'+dv+'"><span>'+(isM?'meter':'km')+'</span></div><span class="err" data-err="dist"></span></label>':'')+
   (T.steps?'<label class="fld"><span class="lbl">Jumlah langkah <small>opsional</small></span><input name="steps" inputmode="numeric" placeholder="mis. 6500" value="'+(w.steps!=null?w.steps:'')+'"><span class="err" data-err="steps"></span></label>':'')+
   (T.kind?'<label class="fld"><span class="lbl">'+T.kind+' <small>opsional</small></span><input name="kind" type="text" maxlength="60" placeholder="'+(T.kinds.length?'pilih atau ketik':'mis. Badminton')+'" value="'+esc(w.kind||'')+'">'+(T.kinds.length?'<span class="chips-in">'+T.kinds.map(k=>'<button type="button" class="chip-b" data-kind="'+esc(k)+'">'+esc(k)+'</button>').join('')+'</span>':'')+'</label>':'')+
   '<div class="calc" data-calc aria-live="polite"></div>'+
   '<fieldset class="fld"><legend class="lbl">Intensitas <small>opsional, ketuk lagi untuk batal</small></legend><div class="chips-r">'+inten+'</div></fieldset>'+
   '<label class="fld"><span class="lbl">Kalori <small>opsional</small></span><div class="unit"><input name="kcal" inputmode="numeric" placeholder="mis. 320" value="'+(w.calories!=null?w.calories:'')+'"><span>kkal</span></div><span class="hint">Isi jika kamu tahu angkanya dari jam tangan atau aplikasi lain. PacePath tidak memperkirakan kalori.</span><span class="err" data-err="kcal"></span></label>'+
   (T.route?'<label class="fld"><span class="lbl">Rute <small>opsional</small></span><input name="route" type="text" maxlength="120" placeholder="mis. Taman kota, 2 putaran" value="'+esc(w.route||'')+'"><span class="hint">Versi web ini tidak merekam GPS. Tulis nama rute atau area sendiri.</span></label>':'')+
   '<label class="fld"><span class="lbl">Catatan <small>opsional</small></span><textarea name="notes" rows="3" maxlength="500" placeholder="Rasanya bagaimana? Cuaca? Sepatu baru?">'+esc(w.notes||'')+'</textarea></label>'+
   '<div class="row-btns sticky">'+(cfg.extra||'')+'<button class="btn primary big" type="submit">'+esc(cfg.saveLabel||'Simpan')+'</button></div></form>';
}
function softVals(form,type){
  const T=typeOf(type),g=n=>form.elements[n]?form.elements[n].value:'';
  const h=parseNum(g('h'))||0,m=parseNum(g('m'))||0,s=parseNum(g('s'))||0;
  let dist=parseNum(g('dist'));if(dist!=null&&!isNaN(dist)&&T.meters)dist=dist/1000;
  const sec=h*3600+m*60+s;
  return{durationSec:sec>0&&isFinite(sec)?Math.round(sec):null,distanceKm:dist>0&&isFinite(dist)?dist:null};
}
function readForm(form,type){
  const T=typeOf(type),g=n=>form.elements[n]?form.elements[n].value:'',errs={};
  const date=g('date');
  if(!date)errs.date='Pilih tanggal latihan.';else if(date>today())errs.date='Tanggal tidak boleh di masa depan. Pilih hari ini atau sebelumnya.';
  const P=n=>parseNum(g(n));
  const h=P('h'),m=P('m'),s=P('s');let durationSec=null;
  const bad=x=>x!=null&&(isNaN(x)||x<0||Math.floor(x)!==x);
  if(bad(h)||bad(m)||bad(s))errs.dur='Isi durasi dengan angka bulat, misalnya 32 menit.';
  else if((m!=null&&m>59)||(s!=null&&s>59))errs.dur='Menit dan detik maksimal 59. Pindahkan kelebihannya ke jam atau menit.';
  else if(h!=null&&h>48)errs.dur='Durasi jam terlalu besar. Periksa kembali angkanya.';
  else{const t=(h||0)*3600+(m||0)*60+(s||0);if(t>0)durationSec=t;}
  let distanceKm=null;
  if(T.dist){
    const d=P('dist');
    if(d!=null){
      if(isNaN(d))errs.dist='Jarak harus berupa angka, misalnya '+(T.meters?'400':'5,2')+'.';
      else if(d<=0)errs.dist='Jarak harus lebih dari 0.';
      else if(T.meters?d>100000:d>1000)errs.dist='Jarak terlalu besar. Periksa satuan ('+(T.meters?'meter':'km')+').';
      else distanceKm=T.meters?d/1000:d;
    }
  }
  let steps=null;
  if(T.steps){const v=P('steps');if(v!=null){if(isNaN(v)||v<0||Math.floor(v)!==v||v>200000)errs.steps='Langkah harus berupa angka bulat antara 0 dan 200.000.';else steps=v;}}
  let calories=null;{const v=P('kcal');if(v!=null){if(isNaN(v)||v<0||v>20000)errs.kcal='Kalori harus berupa angka antara 0 dan 20.000.';else calories=Math.round(v);}}
  if(!errs.dur&&!errs.dist&&!durationSec&&!distanceKm)errs.dur='Isi minimal durasi atau jarak supaya latihan bisa disimpan.';
  const chk=form.querySelector('input[name="intensity"]:checked');
  const v={date,durationSec,distanceKm,steps,calories,intensity:chk?chk.value:null,kind:(g('kind')||'').trim(),route:(g('route')||'').trim(),notes:(g('notes')||'').trim()};
  let warn=null;
  const pi=paceInfo({type,durationSec,distanceKm});
  if(pi&&(type==='lari')&&(pi.raw<150||pi.raw>1200))warn='Pace terlihat tidak biasa ('+pi.value+'). Periksa kembali durasi dan jarak yang kamu isi.';
  if(pi&&type==='jalan'&&(pi.raw<240||pi.raw>1500))warn='Pace terlihat tidak biasa ('+pi.value+'). Periksa kembali durasi dan jarak yang kamu isi.';
  return{v,errs,warn};
}
function mountForm(host,w,cfg){
  host.innerHTML=formHTML(w,cfg);
  const form=$('form',host),type=w.type;
  const upd=()=>{
    const T=typeOf(type),sv=softVals(form,type),pi=paceInfo({type,...sv});
    $('[data-calc]',form).innerHTML=T.dist&&!T.optDist?(pi?'<span class="calc-k">Dihitung otomatis</span><b>'+esc(pi.label)+': '+esc(pi.value)+'</b>'+srcTag('dihitung'):'<span class="calc-k">'+(type==='lari'||type==='jalan'?'Pace':type==='sepeda'?'Kecepatan':'Pace')+' dihitung otomatis jika durasi dan jarak diisi.</span>'):'';
  };
  form.addEventListener('input',upd);upd();
  form.addEventListener('click',e=>{
    const kb=e.target.closest('[data-kind]');
    if(kb){form.elements.kind.value=kb.dataset.kind;form.elements.kind.focus();return;}
    const r=e.target.closest('input[name="intensity"]');
    if(r){
      if(r.dataset.was==='1'){r.checked=false;r.dataset.was='0';}
      else{$$('input[name="intensity"]',form).forEach(x=>x.dataset.was='0');r.dataset.was='1';}
    }
  });
  form.addEventListener('submit',async ev=>{
    ev.preventDefault();
    const r=readForm(form,type);
    $$('[data-err]',form).forEach(n=>n.textContent='');
    $$('[aria-invalid]',form).forEach(n=>n.removeAttribute('aria-invalid'));
    const keys=Object.keys(r.errs),sum=$('.err-sum',form);
    if(keys.length){
      keys.forEach(k=>{const n=$('[data-err="'+k+'"]',form);if(n)n.textContent=r.errs[k];});
      const first={date:'date',dur:'h',dist:'dist',steps:'steps',kcal:'kcal'}[keys[0]];
      keys.forEach(k=>{const nm={date:'date',dur:'h',dist:'dist',steps:'steps',kcal:'kcal'}[k],inp=form.elements[nm];if(inp)inp.setAttribute('aria-invalid','true');});
      sum.hidden=false;sum.textContent='Ada '+keys.length+' isian yang perlu diperbaiki. Lihat pesan berwarna merah di bawah.';
      try{form.elements[first].focus();form.elements[first].scrollIntoView({block:'center',behavior:reduceMotion?'auto':'smooth'});}catch(e){}
      buzz(30);sfx('error');return;
    }
    sum.hidden=true;
    if(r.warn){const ok=await confirmBox({title:'Periksa lagi angkanya',msg:r.warn,ok:'Tetap simpan',cancel:'Perbaiki'});if(!ok)return;}
    cfg.onSave(r.v);
  });
}

/* ---------- CATAT & PENCATAT WAKTU ---------- */
function timerHTML(){
  const st=!TS.active?'idle':TS.running?'running':'paused';
  const sec=Math.floor(elapsedMs()/1000);
  const btns=st==='idle'?'<button class="btn primary xl" type="button" data-act="tStart">'+ic('play')+'<span>Mulai</span></button>':
    st==='running'?'<button class="btn outline xl" type="button" data-act="tPause">'+ic('pause')+'<span>Jeda</span></button><button class="btn primary xl" type="button" data-act="tFinish">'+ic('stop')+'<span>Selesai</span></button>':
    '<button class="btn outline xl" type="button" data-act="tResume">'+ic('play')+'<span>Lanjutkan</span></button><button class="btn primary xl" type="button" data-act="tFinish">'+ic('stop')+'<span>Selesai</span></button>';
  return '<div class="timer" data-state="'+st+'"><div class="clock-wrap"><svg class="clock-ring" viewBox="0 0 240 240" aria-hidden="true"><circle class="trk" cx="120" cy="120" r="108" fill="none" stroke-width="12"/><circle id="clock-prog" class="prg" cx="120" cy="120" r="108" fill="none" stroke-width="12" stroke-linecap="round" stroke-dasharray="678.6" stroke-dashoffset="678.6" transform="rotate(-90 120 120)"/></svg><div class="clock-in"><div class="clock" id="clock" role="timer">'+clock(sec)+'</div><div class="tstate" id="tstate">'+(st==='idle'?'Siap mulai':st==='running'?'Sedang berjalan':'Dijeda')+'</div></div></div><div class="tbtns">'+btns+'</div>'+(TS.active?'<button class="lnk center" type="button" data-act="tCancel">Batalkan sesi ini</button>':'<p class="hint c">Pencatat tetap akurat walau layar dikunci sebentar. Kamu bisa menyunting hasilnya sebelum disimpan.</p>')+'</div>';
}
/* latihan terakhir untuk olahraga yang dipilih, supaya ada patokan sebelum mulai */
function lastOf(t,locked){
  if(locked)return '';const l=realOf(t).sort(byDate).reverse();
  if(!l.length)return '<section class="card c-last"><div class="card-h"><h2>Terakhir kali</h2></div><p class="soft-p">Belum ada catatan untuk olahraga ini. Yang pertama akan muncul di sini.</p></section>';
  return '<section class="card c-last"><div class="card-h"><h2>Terakhir kali</h2></div><div class="stack-s">'+l.slice(0,2).map(w=>hcard(w,Math.max(...l.map(loadOf)),records())).join('')+'</div></section>';
}
function renderCatat(){
  const el=$('#v-catat'),c=ui.catat;
  if(TS.active){c.type=TS.act;c.mode='timer';}
  if(TS.review){c.type=TS.review.type;c.mode='timer';}
  const locked=TS.active||!!TS.review;
  el.innerHTML='<div class="v-head"><h1 class="h1">Catat latihan</h1><p class="sub">'+(TS.review?'Latihan selesai. Periksa ringkasannya.':TS.active?'Latihan sedang dicatat.':'Pilih aktivitas, lalu mulai pencatat waktu atau isi sendiri.')+'</p></div><div class="c-left stack-s">'+
   '<div class="act-grid'+(locked?' locked':'')+'" role="radiogroup" aria-label="Jenis aktivitas">'+TYPE_ORDER.map(k=>{const T=TYPES[k];return '<button type="button" role="radio" aria-checked="'+(c.type===k)+'" class="tile'+(c.type===k?' on':'')+'" data-act="pickType" data-type="'+k+'" style="--tc:var('+T.color+')"'+(locked?' aria-disabled="true"':'')+'>'+ic(T.icon)+'<span>'+esc(T.label)+'</span></button>';}).join('')+'</div>'+
   (locked?'':'<div class="seg" role="radiogroup" aria-label="Cara mencatat"><button type="button" role="radio" aria-checked="'+(c.mode==='timer')+'" class="'+(c.mode==='timer'?'on':'')+'" data-act="setMode" data-mode="timer">'+ic('play')+'Pencatat waktu</button><button type="button" role="radio" aria-checked="'+(c.mode==='manual')+'" class="'+(c.mode==='manual'?'on':'')+'" data-act="setMode" data-mode="manual">'+ic('edit')+'Isi manual</button></div>')+
   '</div><section class="card" id="catat-panel" style="'+solid(c.type)+'"></section>'+lastOf(c.type,locked);
  const panel=$('#catat-panel',el);
  if(TS.review){
    panel.innerHTML='<div class="card-h"><h2>Ringkasan latihan</h2>'+srcTag('dicatat')+'</div><div id="rev-host"></div>';
    mountForm($('#rev-host',panel),{type:TS.review.type,date:TS.review.date,durationSec:TS.review.durationSec},{note:'Periksa dan sunting sebelum disimpan. Kolom kosong berarti datanya belum ada.',saveLabel:'Simpan latihan',extra:'<button class="btn ghost" type="button" data-act="discardReview">Buang</button>',onSave:v=>commitWorkout(v,{type:TS.review.type},'timer')});
  }else if(c.mode==='timer'){
    panel.innerHTML=timerHTML();
  }else{
    const dr=c.draft||{};
    panel.innerHTML='<div id="man-host"></div>';
    mountForm($('#man-host',panel),{type:c.type,date:dr.date||today(),durationSec:dr.durationSec||null,calories:dr.calories!=null?dr.calories:null,notes:dr.notes||''},{saveLabel:'Simpan latihan',onSave:v=>commitWorkout(v,{type:c.type},'manual')});
  }
  updateNavDot();tick();
}
function updateNavDot(){const d=$('#nav .nav-dot');if(d)d.hidden=!(TS.active||TS.review);}
function tick(){
  if(!TS.active)return;
  const ms=elapsedMs(),sec=Math.floor(ms/1000);
  const c=$('#clock');if(c)c.textContent=clock(sec);
  const p=$('#clock-prog');if(p)p.style.strokeDashoffset=678.6*(1-((ms%60000)/60000));
  const r=$('#resume-clock');if(r)r.textContent=clock(sec);
}
let wl=null;
function keepAwake(on){
  try{
    if(on&&navigator.wakeLock){navigator.wakeLock.request('screen').then(l=>{wl=l;}).catch(()=>{});}
    else if(wl){wl.release();wl=null;}
  }catch(e){}
}
function tStart(){TS={...TS,active:true,running:true,act:ui.catat.type,startedAt:Date.now(),acc:0,startDate:today(),review:null};saveTimer();sfx('start');musicSync();buzz(40);keepAwake(true);renderCatat();toast('Pencatat waktu dimulai. Semangat!');}
function tPause(){TS.acc=elapsedMs();TS.running=false;saveTimer();sfx('pause');buzz(20);renderCatat();}
function tResume(){TS.startedAt=Date.now();TS.running=true;saveTimer();sfx('on');buzz(20);renderCatat();}
function tFinish(){
  const sec=Math.round(elapsedMs()/1000);
  TS.review={type:TS.act,date:TS.startDate||today(),durationSec:sec>0?sec:null,source:'timer'};
  TS.active=false;TS.running=false;TS.acc=0;saveTimer();keepAwake(false);sfx('finish');musicSync();buzz([60,40,60]);renderCatat();
}
async function tCancel(){
  const ok=await confirmBox({title:'Batalkan sesi ini?',msg:'Waktu yang sudah berjalan tidak akan disimpan.',ok:'Batalkan sesi',cancel:'Lanjut latihan',danger:true});
  if(!ok)return;
  TS={...TS,active:false,running:false,acc:0,review:null};saveTimer();keepAwake(false);musicSync();renderCatat();toast('Sesi dibatalkan.');
}

function goalSnap(){const l=weekList(startOfWeek(new Date()));return S.goals.map(g=>goalVal(g,l)>=g.target);}
function commitWorkout(v,w0,source){
  const before=goalSnap(),lv0=levelInfo().i;
  const w={id:uid(),type:w0.type,...v,source,demo:false,createdAt:Date.now()};
  const prev=S.workouts.filter(x=>x.type===w.type),prs=[];
  const firstEver=!S.workouts.some(x=>!x.demo);
  if(prev.length&&w.distanceKm&&w.distanceKm>Math.max(0,...prev.map(x=>x.distanceKm||0)))prs.push('Jarak terpanjang untuk '+typeOf(w.type).label.toLowerCase());
  const pi=paceInfo(w);
  if(w.type==='lari'&&pi&&w.distanceKm>=1){const best=Math.min(...prev.map(x=>{const p=paceInfo(x);return p&&x.distanceKm>=1?p.raw:Infinity;}));if(isFinite(best)&&pi.raw<best)prs.push('Pace lari tercepat');}
  S.workouts.push(w);save();
  const lvNow=levelInfo(),lvUp=lvNow.i>lv0;
  TS.review=null;saveTimer();ui.catat.draft=null;
  const after=goalSnap(),newly=S.goals.filter((g,i)=>after[i]&&!before[i]&&w.date>=dstr(startOfWeek(new Date())));
  sfx(newly.length>0||firstEver||prs.length>0||lvUp?'fanfare':'success');buzz([40,30,80]);confetti(newly.length>0||firstEver||prs.length>0||lvUp);
  const T=typeOf(w.type);
  const lines=[['Jenis',esc(T.label)+(w.kind?' · '+U(w.kind):'')],['Tanggal',esc(dateLabel(w.date))]];
  if(w.durationSec)lines.push(['Durasi',fmtDur(w.durationSec)]);
  if(w.distanceKm)lines.push(['Jarak',fmtDist(w)]);
  if(pi)lines.push([pi.label+' (dihitung)',esc(pi.value)]);
  const s=openSheet('<div class="success"><div class="burst">'+ic('check')+'</div><h3 class="sh-title">Latihan tersimpan!</h3><p class="sh-msg">'+(firstEver?'Latihan pertamamu sudah tercatat. Ini awal yang bagus.':'Satu jejak lagi untuk perjalananmu.')+'</p></div>'+
    '<dl class="dlist compact">'+lines.map(l=>'<div class="drow"><dt>'+l[0]+'</dt><dd>'+l[1]+'</dd></div>').join('')+'</dl>'+
    (prs.length?'<div class="pr">'+prs.map(p=>'<span class="chip gold">'+ic('trophy')+esc(p)+'</span>').join('')+'<p class="calc-note">Dihitung dari catatanmu sebelumnya.</p></div>':'')+
    (lvUp?'<div class="pr"><span class="chip gold">'+ic('trophy')+'Naik level: '+lvNow.name+'</span></div>':'')+
    (newly.length?'<div class="pr"><span class="chip ok">'+ic('target')+'Target tercapai: '+esc(goalLabel(newly[0]))+'</span></div>':'')+
    '<div class="row-btns"><button class="btn outline" type="button" data-x="again">Catat lagi</button><button class="btn primary" type="button" data-x="hist">Lihat riwayat</button></div>',{label:'Latihan tersimpan'});
  s.el.addEventListener('click',e=>{const b=e.target.closest('[data-x]');if(!b)return;s.close();if(b.dataset.x==='hist'){ui.hist.tab='daftar';go('riwayat');}else{go('catat');}});
  s.onClose=()=>rerender();
  rerender();
}
