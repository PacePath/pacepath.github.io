
/* ===== Layar: Program, Riwayat, Profil, pengingat, router ===== */
const LOGO_FULL='data:image/webp;base64,__LOGO_FULL__';
const LOGO_FULL_D='data:image/webp;base64,__LOGO_FULL_DARK__';
const logoFull=(w,alt)=>'<img class="lg-l" src="'+LOGO_FULL+'" alt="'+alt+'" width="'+w+'" height="'+w+'"><img class="lg-d" src="'+LOGO_FULL_D+'" alt="'+alt+'" width="'+w+'" height="'+w+'">';

/* ---------- PROGRAM ---------- */
const clearPlan=ds=>{if(S.plan.template[wd(pdate(ds))])S.plan.overrides[ds]={none:true};else delete S.plan.overrides[ds];};
function renderProgram(){
  const el=$('#v-program'),p=ui.prog;if(!p.ws)p.ws=startOfWeek(new Date());
  const ps=progStats();
  const tabs='<div class="seg p-tabs" role="tablist"><button type="button" role="tab" aria-selected="'+(p.tab==='jadwal')+'" class="'+(p.tab==='jadwal'?'on':'')+'" data-act="progTab" data-tab="jadwal">'+ic('cal')+'Jadwal</button><button type="button" role="tab" aria-selected="'+(p.tab==='target')+'" class="'+(p.tab==='target'?'on':'')+'" data-act="progTab" data-tab="target">'+ic('target')+'Target</button></div>';
  let sched='',goals='';
  {
    const we=addDays(p.ws,6),isNow=dstr(p.ws)===dstr(startOfWeek(new Date()));
    let rows='';
    for(let i=0;i<7;i++){
      const d=addDays(p.ws,i),ds=dstr(d),pl=planFor(ds),ws=S.workouts.filter(w=>w.date===ds),isT=ds===today(),past=ds<today();
      const T=pl&&!pl.rest?typeOf(pl.type):null;
      const st=ws.length?'<span class="pill ok">Selesai</span>':pl&&pl.rest?'<span class="pill rest">Istirahat</span>':pl&&pl.skip?'<span class="pill">Dilewati</span>':pl&&past?'<span class="pill">Belum dilakukan</span>':'';
      const main=T?'<span class="wic" style="--tc:var('+T.color+')">'+ic(T.icon)+'</span><span class="wmain"><span class="wt">'+esc(pl.title||T.label)+(pl.demo?' '+demoTag:'')+'</span><span class="wsub">'+planSub(pl)+'</span></span>':
        pl&&pl.rest?'<span class="wic rest">'+ic('moon')+'</span><span class="wmain"><span class="wt">Hari istirahat'+(pl.demo?' '+demoTag:'')+'</span><span class="wsub">Pemulihan juga bagian dari program</span></span>':
        '<span class="wic ghost">'+ic('plus')+'</span><span class="wmain"><span class="wt mute">Belum ada rencana</span><span class="wsub">Ketuk untuk menambah</span></span>';
      rows+='<button type="button" class="daycard'+(isT?' today':'')+'" data-act="dayMenu" data-date="'+ds+'"><span class="dcl"><b>'+DAYS[i]+'</b><span>'+d.getDate()+'</span></span><span class="dcm">'+main+'</span><span class="dcs">'+st+(ws.length>0&&!(pl&&!pl.rest)?'':'')+'</span></button>';
    }
    sched='<section class="stack-s p-sched"><div class="wk-nav"><button class="icon-btn" type="button" data-act="weekPrev" aria-label="Minggu sebelumnya">'+ic('left')+'</button><div class="wk-l"><b>'+rangeLabel(p.ws,we)+'</b><span>'+(isNow?'Minggu ini':p.ws.getFullYear())+'</span></div><button class="icon-btn" type="button" data-act="weekNext" aria-label="Minggu berikutnya">'+ic('right')+'</button></div>'+(isNow?'':'<button class="lnk center" type="button" data-act="weekNow">Kembali ke minggu ini</button>')+'<div class="days">'+rows+'</div><p class="calc-note">Ketuk sebuah hari untuk mengubah rencana, menjadwalkan ulang, atau menandainya sebagai istirahat.</p></section>';
  }
  {
    const list=weekList(startOfWeek(new Date()));
    goals='<section class="p-side p-goals">'+(ps?'<div class="card prog-card"><div class="card-h"><h2>Program Half Marathon</h2></div><div class="bar"><i class="bar-fill" data-w="'+Math.round(ps.done/ps.total*100)+'%"></i></div><p class="goal-s">'+ps.done+' dari '+ps.total+' sesi selesai</p><p class="calc-note">Target '+PROG_META.target+' (pace '+PROG_META.paceRace+').</p><div class="row-btns"><button class="btn ghost sm" type="button" data-act="remProgram">Hapus</button><button class="btn soft sm" type="button" data-act="addProgram">Ganti tanggal lomba</button></div></div>':'<div class="card"><div class="card-h"><h2>Program Half Marathon</h2></div><p class="soft-p">Jadwal 30 minggu yang dihitung mundur dari tanggal lombamu.</p><button class="btn soft" type="button" data-act="addProgram">'+ic('plus')+'<span>Pasang program</span></button></div>')+'<h2 class="grp-h">Target mingguan</h2>'+(S.goals.length?'<div class="stack-s">'+S.goals.map(g=>{const v=goalVal(g,list),pct=Math.min(1,v/g.target),dec=g.metric==='jarak';
      return '<div class="card goal-card"><div class="card-h"><h3>'+esc(goalLabel(g))+(g.demo?' '+demoTag:'')+'</h3><span class="pill '+(pct>=1?'ok':'')+'">'+(pct>=1?'Tercapai':Math.round(pct*100)+'%')+'</span></div><div class="bar lg"><i class="bar-fill'+(pct>=1?' ok':'')+'" data-w="'+Math.round(pct*100)+'%"></i></div><p class="goal-s">Minggu ini: '+nf1.format(v)+' dari '+nf1.format(g.target)+' '+goalUnit(g)+' <span class="srcs">'+srcTag('dihitung')+'</span></p><div class="row-btns"><button class="btn ghost sm" type="button" data-act="goalDel" data-id="'+g.id+'">'+ic('trash')+'Hapus</button><button class="btn soft sm" type="button" data-act="goalEdit" data-id="'+g.id+'">'+ic('edit')+'Ubah</button></div></div>';}).join('')+'</div>':
      '<div class="empty"><div class="empty-ic">'+ic('target')+'</div><p><b>Belum ada target.</b><br>Target itu fleksibel: pilih jumlah sesi, jarak, durasi, atau jenis aktivitas tertentu.</p></div>')+
      (S.goals.length<5?'<button class="btn soft" type="button" data-act="addGoal">'+ic('plus')+'<span>Tambah target</span></button>':'')+
      '<p class="calc-note">Target ini kamu yang menentukan. PacePath tidak memberi saran target medis. Untuk kebutuhan kesehatan, tanyakan tenaga kesehatan.</p></section>';
  }
  el.dataset.tab=p.tab;
  el.innerHTML='<div class="v-head"><h1 class="h1">Program</h1><p class="sub">Susun jadwal mingguan dan target yang sesuai dengan dirimu.</p></div>'+tabs+(ps?'<section class="card a-path p-path"><div class="path-h"><div><h2>Menuju Race Day</h2><p>'+esc(longDate(pdate(ps.race)))+'</p></div>'+raceHead(ps)+'</div><div id="prog-path"></div><div class="read" aria-live="polite"></div></section>':'')+sched+goals;
  animateRings(el);mountPath('#prog-path',true);
}
function openDayMenu(ds){
  const d=pdate(ds),pl=planFor(ds),ws=S.workouts.filter(w=>w.date===ds),isT=ds===today();
  const b=(x,icn,label,cls)=>'<button class="btn '+(cls||'outline')+' left" type="button" data-x="'+x+'">'+ic(icn)+'<span>'+label+'</span></button>';
  let acts='';
  if(pl&&!pl.rest){
    if(isT)acts+=b('start','play','Mulai latihan sekarang','primary');
    acts+=b('edit','edit','Edit rencana')+b('move','cal','Jadwalkan ulang')+(pl.skip?b('unskip','undo','Batalkan status dilewati'):b('skip','x','Tandai dilewati'))+b('rest','moon','Tandai sebagai istirahat')+b('del','trash','Hapus rencana','danger-o');
  }else if(pl&&pl.rest){
    acts+=b('edit','plus','Ganti dengan rencana latihan','primary')+b('del','undo','Batalkan hari istirahat');
  }else{
    acts+=b('edit','plus','Tambah rencana latihan','primary')+b('rest','moon','Tandai sebagai istirahat');
  }
  if(ds<=today())acts+=b('log','edit','Catat latihan untuk tanggal ini');
  const s=openSheet('<h3 class="sh-title">'+esc(longDate(d))+'</h3><p class="sh-msg">'+(pl?(pl.rest?'Hari istirahat':'Rencana: '+esc(pl.title||typeOf(pl.type).label)):'Belum ada rencana')+'</p>'+(ws.length?'<div class="stack-s">'+ws.map(w=>wcard(w,false)).join('')+'</div>':'')+'<div class="stack-s acts">'+acts+'</div>',{label:'Atur hari'});
  s.el.addEventListener('click',async e=>{
    if(e.target.closest('[data-act="detail"]')){s.close();return;}
    const x=e.target.closest('[data-x]');if(!x)return;const k=x.dataset.x;
    if(k==='start'){s.close();startPlan();}
    else if(k==='edit'){s.close();setTimeout(()=>openPlanEditor(ds),60);}
    else if(k==='move'){s.close();setTimeout(()=>openMove(ds),60);}
    else if(k==='skip'||k==='unskip'){S.plan.overrides[ds]={...pl,skip:k==='skip'};if(!k.startsWith('un'))S.plan.overrides[ds].skip=true;else delete S.plan.overrides[ds].skip;save();s.close();rerender();toast(k==='skip'?'Ditandai dilewati.':'Status dilewati dibatalkan.');}
    else if(k==='rest'){S.plan.overrides[ds]={rest:true};save();s.close();rerender();toast('Ditandai sebagai hari istirahat.');}
    else if(k==='log'){s.close();ui.catat.mode='manual';ui.catat.draft={date:ds};go('catat');}
    else if(k==='del'){
      if(pl&&pl.rest){S.plan.overrides[ds]={none:true};save();s.close();rerender();toast('Hari istirahat dibatalkan.');return;}
      if(S.plan.template[wd(d)]&&!S.plan.overrides[ds]){s.close();setTimeout(()=>openDelScope(ds),60);}
      else{clearPlan(ds);save();s.close();rerender();toast('Rencana dihapus.');}
    }
  });
}
function openDelScope(ds){
  const s=openSheet('<h3 class="sh-title">Hapus rencana ini?</h3><p class="sh-msg">Rencana ini berulang setiap '+DAYS_LONG[wd(pdate(ds))]+'. Mau menghapus yang mana?</p><div class="stack-s"><button class="btn outline" type="button" data-x="one">Hanya tanggal ini</button><button class="btn danger" type="button" data-x="all">Semua '+DAYS_LONG[wd(pdate(ds))]+'</button><button class="btn ghost" type="button" data-close>Batal</button></div>',{center:true,label:'Hapus rencana'});
  s.el.addEventListener('click',e=>{const x=e.target.closest('[data-x]');if(!x)return;
    if(x.dataset.x==='one')S.plan.overrides[ds]={none:true};else delete S.plan.template[wd(pdate(ds))];
    save();s.close();rerender();toast('Rencana dihapus.');});
}
function openPlanEditor(ds){
  const d=pdate(ds),ex=planFor(ds),cur=ex&&!ex.rest?ex:{type:'lari',title:'',min:'',km:''};
  let type=cur.type;
  const hasT=!!S.plan.template[wd(d)]&&!S.plan.overrides[ds];
  const s=openSheet('<h3 class="sh-title">'+(ex&&!ex.rest?'Edit rencana':'Tambah rencana')+'</h3><p class="sh-msg">'+esc(longDate(d))+'</p><form class="wform" novalidate><div class="err-sum" role="alert" hidden></div><fieldset class="fld"><legend class="lbl">Jenis aktivitas</legend><div class="mini-tiles" role="radiogroup">'+typeList([type]).map(k=>'<button type="button" role="radio" aria-checked="'+(k===type)+'" class="mt'+(k===type?' on':'')+'" data-type="'+k+'" style="--tc:var('+TYPES[k].color+')">'+ic(TYPES[k].icon)+'<span>'+esc(TYPES[k].label)+'</span></button>').join('')+'</div></fieldset>'+
    '<label class="fld"><span class="lbl">Nama rencana <small>opsional</small></span><input name="title" maxlength="50" placeholder="mis. Lari santai" value="'+esc(cur.title||'')+'"></label>'+
    '<div class="two"><label class="fld"><span class="lbl">Target durasi</span><div class="unit"><input name="min" inputmode="numeric" placeholder="opsional" value="'+(cur.min||'')+'"><span>menit</span></div></label><label class="fld" data-kmwrap><span class="lbl">Target jarak</span><div class="unit"><input name="km" inputmode="decimal" placeholder="opsional" value="'+(cur.km||'')+'"><span>km</span></div></label></div><span class="err" data-err="t"></span>'+
    '<label class="check"><input type="checkbox" name="rep"'+((hasT||!ex)?' checked':'')+'><span>Ulangi setiap '+DAYS_LONG[wd(d)]+'</span></label>'+
    '<div class="row-btns"><button class="btn ghost" type="button" data-close>Batal</button><button class="btn primary" type="submit">Simpan rencana</button></div></form>',{label:'Rencana latihan',persistent:true});
  const form=$('form',s.el),kmw=$('[data-kmwrap]',s.el);
  const sync=()=>{kmw.hidden=!typeOf(type).dist;};sync();
  s.el.addEventListener('click',e=>{const t=e.target.closest('.mt');if(!t)return;type=t.dataset.type;$$('.mt',s.el).forEach(n=>{n.classList.toggle('on',n===t);n.setAttribute('aria-checked',n===t);});sync();});
  form.addEventListener('submit',ev=>{
    ev.preventDefault();
    const mn=parseNum(form.elements.min.value),km=typeOf(type).dist?parseNum(form.elements.km.value):null,er=$('[data-err="t"]',s.el);
    let msg='';
    if(mn!=null&&(isNaN(mn)||mn<1||mn>600||Math.floor(mn)!==mn))msg='Target durasi harus berupa angka bulat 1 sampai 600 menit.';
    else if(km!=null&&(isNaN(km)||km<=0||km>500))msg='Target jarak harus berupa angka lebih dari 0 dan maksimal 500 km.';
    if(msg){er.textContent=msg;return;}
    const item={type,title:form.elements.title.value.trim(),min:mn||0,km:km||0};
    ['pace','phase','week','prog','skip'].forEach(k=>{if(ex&&ex[k]!=null)item[k]=ex[k];});
    if(ex&&ex.kmText&&!item.km)item.kmText=ex.kmText;
    if(!item.min)delete item.min;if(!item.km)delete item.km;
    if(form.elements.rep.checked){S.plan.template[wd(d)]=item;delete S.plan.overrides[ds];}
    else S.plan.overrides[ds]=item;
    save();s.close();rerender();toast('Rencana disimpan.');
  });
}
function openMove(ds){
  const pl=planFor(ds),d=pdate(ds);
  const s=openSheet('<h3 class="sh-title">Jadwalkan ulang</h3><p class="sh-msg">Pindahkan “'+esc(pl.title||typeOf(pl.type).label)+'” dari '+esc(longDate(d))+' ke tanggal lain. Hanya tanggal ini yang berubah.</p><form class="wform" novalidate><label class="fld"><span class="lbl">Pindah ke tanggal</span><input type="date" name="to" value="'+dstr(addDays(d,1))+'"><span class="err" data-err="to"></span></label><div class="row-btns"><button class="btn ghost" type="button" data-close>Batal</button><button class="btn primary" type="submit">Pindahkan</button></div></form>',{label:'Jadwalkan ulang'});
  $('form',s.el).addEventListener('submit',async ev=>{
    ev.preventDefault();
    const to=ev.target.elements.to.value,er=$('[data-err="to"]',s.el);
    if(!to){er.textContent='Pilih tanggal tujuan.';return;}
    if(to===ds){er.textContent='Pilih tanggal yang berbeda dari tanggal awal.';return;}
    const ex=planFor(to);
    if(ex&&!ex.rest){const ok=await confirmBox({title:'Timpa rencana di tanggal itu?',msg:'Tanggal tujuan sudah punya rencana. Rencana lama akan diganti.',ok:'Timpa'});if(!ok)return;}
    const item={...pl};clearPlan(ds);S.plan.overrides[to]=item;save();s.close();
    ui.prog.ws=startOfWeek(pdate(to));rerender();toast('Dipindahkan ke '+dateLabel(to)+'.');
  });
}
const raceFld=v=>'<label class="fld"><span class="lbl">Tanggal lomba</span><input type="date" name="race" value="'+v+'" min="'+dstr(addDays(new Date(),1))+'"><span class="hint">Jadwal dihitung mundur 30 minggu dari tanggal ini, dan bisa diganti nanti.</span><span class="err" data-err="race"></span></label>';
function openAddProgram(){
  const ps=progStats();
  const s=openSheet('<h3 class="sh-title">'+(ps?'Ganti tanggal lomba':'Pasang program half marathon')+'</h3><p class="sh-msg">'+(ps?'Seluruh jadwal program ikut bergeser. Latihan yang sudah dicatat tidak berubah.':'204 sesi dalam 30 minggu. Rencana yang sudah kamu buat sendiri tidak ditimpa.')+'</p><form class="wform" novalidate>'+raceFld(RACEQ||(ps?ps.race:defaultRace()))+'<div class="row-btns"><button class="btn ghost" type="button" data-close>Batal</button><button class="btn primary" type="submit">'+(ps?'Geser jadwal':'Pasang')+'</button></div></form>',{label:'Program',center:true});
  $('form',s.el).addEventListener('submit',e=>{e.preventDefault();const v=e.target.elements.race.value;if(!v||v<=today()){$('[data-err="race"]',s.el).textContent='Pilih tanggal setelah hari ini.';return;}
    installProgram(v);ui.prog.ws=null;s.close();rerender();toast('Program dipasang. Lomba: '+dateLabel(v)+'.');});
}
function startPlan(){
  const p=planFor(today());
  ui.catat.type=p&&!p.rest?p.type:'lari';ui.catat.mode='timer';go('catat');
}
function openGoalEditor(id){
  const g=S.goals.find(x=>x.id===id)||{metric:'sesi',target:'',activityType:'kekuatan'};
  const s=openSheet('<h3 class="sh-title">'+(id?'Ubah target':'Tambah target')+'</h3><p class="sh-msg">Target dihitung per minggu, Senin sampai Minggu.</p><form class="wform" novalidate><label class="fld"><span class="lbl">Jenis target</span><select name="metric"><option value="sesi">Jumlah sesi</option><option value="jarak">Jarak (km)</option><option value="durasi">Durasi (menit)</option><option value="aktivitas">Sesi jenis aktivitas tertentu</option></select></label><label class="fld" data-actwrap><span class="lbl">Jenis aktivitas</span><select name="act">'+typeList([g.activityType]).map(k=>'<option value="'+k+'">'+esc(TYPES[k].label)+'</option>').join('')+'</select></label><label class="fld"><span class="lbl">Angka target</span><input name="target" inputmode="decimal" placeholder="mis. 3" value="'+esc(g.target)+'"><span class="err" data-err="t"></span></label><div class="row-btns"><button class="btn ghost" type="button" data-close>Batal</button><button class="btn primary" type="submit">Simpan target</button></div></form>',{label:'Target',persistent:true});
  const f=$('form',s.el);f.elements.metric.value=g.metric;f.elements.act.value=g.activityType||'kekuatan';
  const sync=()=>{$('[data-actwrap]',s.el).hidden=f.elements.metric.value!=='aktivitas';};sync();
  f.elements.metric.addEventListener('change',sync);
  f.addEventListener('submit',ev=>{
    ev.preventDefault();
    const m=f.elements.metric.value,v=parseNum(f.elements.target.value),er=$('[data-err="t"]',s.el),max={sesi:21,aktivitas:21,jarak:1000,durasi:6000}[m];
    if(v==null||isNaN(v)||v<=0){er.textContent='Isi angka target lebih dari 0.';return;}
    if(v>max){er.textContent='Angka terlalu besar untuk satu minggu. Maksimal '+nf0.format(max)+'.';return;}
    if((m==='sesi'||m==='aktivitas')&&Math.floor(v)!==v){er.textContent='Jumlah sesi harus berupa angka bulat.';return;}
    const o={id:id||uid(),metric:m,target:v};if(m==='aktivitas')o.activityType=f.elements.act.value;
    if(id)S.goals[S.goals.findIndex(x=>x.id===id)]=o;else S.goals.push(o);
    save();s.close();rerender();toast('Target disimpan.');
  });
}

/* ---------- RIWAYAT ---------- */
function filteredList(){
  const f=ui.hist,t=new Date();let a='0000-00-00',b='9999-99-99';
  if(f.range==='7')a=dstr(addDays(t,-6));
  else if(f.range==='30')a=dstr(addDays(t,-29));
  else if(f.range==='bulan')a=dstr(new Date(t.getFullYear(),t.getMonth(),1));
  else if(f.range==='kustom'){if(f.from)a=f.from;if(f.to)b=f.to;}
  return S.workouts.filter(w=>(f.type==='all'||w.type===f.type)&&w.date>=a&&w.date<=b).sort((x,y)=>y.date.localeCompare(x.date)||(y.createdAt||0)-(x.createdAt||0));
}
function renderHistory(){
  const el=$('#v-riwayat'),h=ui.hist;
  const tabs='<div class="seg three" role="tablist">'+[['daftar','hist',Q('Daftar','List')],['kalender','cal','Kalender'],['kemajuan','trophy','Kemajuan']].map(t=>'<button type="button" role="tab" aria-selected="'+(h.tab===t[0])+'" class="'+(h.tab===t[0]?'on':'')+'" data-act="histTab" data-tab="'+t[0]+'">'+ic(t[1])+(t[0]==='daftar'?'<span data-u>'+t[2]+'</span>':t[2])+'</button>').join('')+'</div>';
  const chips='<div class="chips-scroll" role="group" aria-label="Filter jenis aktivitas"><button type="button" class="fchip'+(h.type==='all'?' on':'')+'" aria-pressed="'+(h.type==='all')+'" data-act="fType" data-type="all">Semua</button>'+typeList(S.workouts.map(w=>w.type)).map(k=>'<button type="button" class="fchip'+(h.type===k?' on':'')+'" aria-pressed="'+(h.type===k)+'" data-act="fType" data-type="'+k+'" style="--tc:var('+TYPES[k].color+')">'+ic(TYPES[k].icon)+esc(TYPES[k].label)+'</button>').join('')+'</div>';
  let body='';
  if(h.tab==='daftar'){
    const range='<div class="filters"><label class="fld inl"><span class="lbl">Tanggal</span><select data-chg="range"><option value="all">Semua tanggal</option><option value="7">7 hari terakhir</option><option value="30">30 hari terakhir</option><option value="bulan">Bulan ini</option><option value="kustom">Pilih tanggal</option></select></label>'+(h.range==='kustom'?'<div class="two"><label class="fld"><span class="lbl">Dari</span><input type="date" data-chg="from" value="'+h.from+'"></label><label class="fld"><span class="lbl">Sampai</span><input type="date" data-chg="to" value="'+h.to+'"></label></div>':'')+'</div>';
    const list=filteredList();
    let inner,top='';
    if(!S.workouts.length){
      inner='<div class="empty"><div class="empty-ic">'+ic('run')+'</div><p><b>Riwayat masih kosong.</b><br>Catat latihan pertamamu dan jejakmu akan muncul di sini.</p><button class="btn primary" type="button" data-act="manualHome">Catat latihan pertama</button></div>';
    }else if(!list.length){
      inner='<div class="empty"><div class="empty-ic">'+ic('hist')+'</div><p><b>Tidak ada latihan yang cocok.</b><br>Coba ubah filter jenis aktivitas atau rentang tanggal.</p><button class="btn soft" type="button" data-act="clearFilters">Hapus filter</button></div>';
    }else{
      const groups={};list.forEach(w=>{const k=dstr(startOfWeek(pdate(w.date)));(groups[k]=groups[k]||[]).push(w);});
const rec=records(),mxL=Math.max(...list.map(loadOf));
      top=historySummary(list,rec);inner=Object.keys(groups).sort().reverse().map(k=>{const ws=pdate(k),gk=sumKm(groups[k]);return '<div class="grp"><h3 class="grp-h"><span>'+rangeLabel(ws,addDays(ws,6))+'<small>'+(gk?nf1.format(gk)+' km':groups[k].length+' sesi')+'</small></span>'+weekBars(ws,groups[k])+'</h3><div class="stack-s">'+groups[k].map(w=>hcard(w,mxL,rec)).join('')+'</div></div>';}).join('');
    }
    body=(S.workouts.length?range:'')+top+inner;
  }else if(h.tab==='kalender'){
    body=calendarHTML();
  }else{
    body=progressHTML();
  }
  el.innerHTML='<div class="v-head"><h1 class="h1">Riwayat</h1><p class="sub">Lihat semua latihan dan kemajuanmu.</p></div><div class="h-bar stack-s">'+tabs+chips+'</div>'+body;
  const sel=$('[data-chg="range"]',el);if(sel)sel.value=h.range;
  animateRings(el);
  if(h.tab==='kemajuan')mountCharts(el);
}
function calendarHTML(){
  const h=ui.hist;if(!h.month){const n=new Date();h.month=new Date(n.getFullYear(),n.getMonth(),1,12);if(!h.day)h.day=today();}
  const y=h.month.getFullYear(),m=h.month.getMonth(),first=new Date(y,m,1,12),off=wd(first),days=new Date(y,m+1,0).getDate();
  let cells='';for(let i=0;i<off;i++)cells+='<span class="cal-e"></span>';
  for(let d=1;d<=days;d++){
    const ds=y+'-'+pad(m+1)+'-'+pad(d),ws=S.workouts.filter(w=>w.date===ds&&(h.type==='all'||w.type===h.type)),pl=planFor(ds);
    const types=[...new Set(ws.map(w=>w.type))].slice(0,3);
    const dots=types.map(t=>'<i style="background:var('+typeOf(t).color+')"></i>').join('')||(pl&&!pl.rest?'<i class="planring"></i>':'');
    cells+='<button type="button" class="calday'+(ds===today()?' today':'')+(h.day===ds?' sel':'')+(ws.length?' has':'')+'"'+(types.length?' style="--tc:var('+typeOf(types[0]).color+')"':'')+' data-act="calDay" data-date="'+ds+'" aria-label="'+d+' '+MONTHS[m]+(ws.length?', '+ws.length+' latihan':'')+'"><span>'+d+'</span>'+(types.length?'<span class="cd-i">'+types.slice(0,2).map(t=>'<i style="color:var('+typeOf(t).color+')">'+ic(typeOf(t).icon)+'</i>').join('')+'</span>':'<span class="dots">'+dots+'</span>')+'</button>';
  }
  let dayPanel='';
  if(h.day){
    const ws=S.workouts.filter(w=>w.date===h.day&&(h.type==='all'||w.type===h.type)),pl=planFor(h.day);
    dayPanel='<section class="card"><div class="card-h"><h2>'+esc(longDate(pdate(h.day)))+'</h2></div>'+(pl?'<p class="soft-p">'+(pl.rest?'Hari istirahat':'Rencana: '+esc(pl.title||typeOf(pl.type).label)+(planTarget(pl)?' · '+esc(planTarget(pl)):''))+'</p>':'')+(ws.length?'<div class="stack-s">'+ws.map(w=>wcard(w,false)).join('')+'</div>':'<p class="soft-p">Belum ada latihan tercatat di tanggal ini.</p>')+(h.day<=today()?'<button class="btn soft" type="button" data-act="logDay" data-date="'+h.day+'">Catat untuk tanggal ini</button>':'')+'</section>';
  }
  return '<div class="h-cal stack-s"><section class="card"><div class="wk-nav"><button class="icon-btn" type="button" data-act="calPrev" aria-label="Bulan sebelumnya">'+ic('left')+'</button><div class="wk-l"><b>'+MONTHS[m]+' '+y+'</b></div><button class="icon-btn" type="button" data-act="calNext" aria-label="Bulan berikutnya">'+ic('right')+'</button></div><div class="cal-h">'+DAYS.map(d=>'<span>'+d+'</span>').join('')+'</div><div class="cal-g">'+cells+'</div><p class="legend">Ikon = latihan tercatat · cincin = rencana</p></section>'+dayPanel+'</div>';
}
function progressHTML(){
  const h=ui.hist,thisWs=startOfWeek(new Date());
  const tf=l=>h.type==='all'?l:l.filter(w=>w.type===h.type);
  const cur=tf(weekList(thisWs)),prev=tf(weekList(addDays(thisWs,-7)));
  const dl=(a,b,fmt,u)=>{const d=a-b;if(Math.abs(d)<1e-9)return '<span class="dl eq">sama</span>';return '<span class="dl '+(d>0?'up':'down')+'">'+(d>0?'+':'−')+fmt(Math.abs(d))+' '+u+'</span>';};
  const cmp='<section class="card"><div class="card-h"><h2>Minggu ini vs minggu lalu</h2>'+srcTag('dihitung')+'</div><div class="cmp">'+
    '<div><span class="k">Sesi</span><b>'+cur.length+'</b>'+dl(cur.length,prev.length,nf0.format.bind(nf0),'sesi')+'<small>Lalu: '+prev.length+'</small></div>'+
    '<div><span class="k">Jarak</span><b>'+nf1.format(sumKm(cur))+'<i>km</i></b>'+dl(sumKm(cur),sumKm(prev),nf1.format.bind(nf1),'km')+'<small>Lalu: '+nf1.format(sumKm(prev))+' km</small></div>'+
    '<div><span class="k">Durasi</span><b>'+nf0.format(sumSec(cur)/60)+'<i>mnt</i></b>'+dl(sumSec(cur)/60,sumSec(prev)/60,nf0.format.bind(nf0),'mnt')+'<small>Lalu: '+nf0.format(sumSec(prev)/60)+' mnt</small></div></div><p class="calc-note">Minggu ini baru berjalan '+(wd(new Date())+1)+' dari 7 hari, jadi angkanya masih bertambah.</p></section>';
  const M=[['jarak','Jarak'],['durasi','Durasi'],['sesi','Sesi'],['pace','Pace']];
  const mt='<div class="chart-c"><div class="seg four" role="tablist" aria-label="Metrik grafik">'+M.map(m=>'<button type="button" role="tab" aria-selected="'+(h.metric===m[0])+'" class="'+(h.metric===m[0]?'on':'')+'" data-act="metric" data-m="'+m[0]+'">'+m[1]+'</button>').join('')+'</div><div class="seg three" role="radiogroup" aria-label="Rentang minggu">'+[4,8,12].map(n=>'<button type="button" role="radio" aria-checked="'+(h.weeks===n)+'" class="'+(h.weeks===n?'on':'')+'" data-act="weeks" data-n="'+n+'">'+n+' minggu</button>').join('')+'</div></div>';
  return cmp+'<section class="card chart-card"><div class="card-h"><h2>Grafik '+(M.find(m=>m[0]===h.metric)[1].toLowerCase())+'</h2>'+srcTag('dihitung')+'</div>'+mt+'<div id="chart-host"></div></section><p class="legend c"><span class="src dicatat">Dicatat</span> data yang kamu isi · <span class="src dihitung">Dihitung</span> hasil hitungan aplikasi</p>';
}
function mountCharts(root){
  const h=ui.hist,host=$('#chart-host',root),thisWs=startOfWeek(new Date());
  const CW=Math.max(300,Math.round(host.clientWidth||340)),CH=CW<520?210:CW<900?280:320;
  const tf=l=>h.type==='all'?l:l.filter(w=>w.type===h.type);
  if(h.metric==='pace'){
    const a=dstr(addDays(thisWs,-7*(h.weeks-1)));
    const runs=S.workouts.filter(w=>w.type==='lari'&&w.durationSec&&w.distanceKm&&w.date>=a).sort((x,y)=>x.date.localeCompare(y.date));
    if(runs.length<2){host.innerHTML='<div class="empty-s"><p>Catat minimal 2 lari yang diisi durasi dan jaraknya untuk melihat grafik pace.</p></div>';return;}
    const pts=runs.map(w=>{const p=w.durationSec/w.distanceKm,d=pdate(w.date);return{y:p,label:d.getDate()+'/'+(d.getMonth()+1),tip:'<b>'+esc(dateLabel(w.date))+'</b> · '+fmtPace(p)+' · '+nf2.format(w.distanceKm)+' km'+(w.demo?' (contoh)':'')};});
    host.innerHTML='<p class="readout" aria-live="polite"></p>'+lineChart(pts,v=>fmtPace(v,''),CW,CH)+'<p class="calc-note">Makin ke atas berarti makin cepat. Ketuk titik untuk melihat detail.</p>';
    bindChart(host,pts);return;
  }
  const items=[];
  for(let i=h.weeks-1;i>=0;i--){
    const ws=addDays(thisWs,-7*i),l=tf(weekList(ws));
    const val=h.metric==='jarak'?sumKm(l):h.metric==='durasi'?sumSec(l)/60:l.length;
    const unit=h.metric==='jarak'?nf1.format(val)+' km':h.metric==='durasi'?nf0.format(val)+' menit':val+' sesi';
    items.push({value:val,label:ws.getDate()+'/'+(ws.getMonth()+1),tip:'<b>'+rangeLabel(ws,addDays(ws,6))+(i===0?' (minggu ini)':'')+'</b> · '+unit});
  }
  if(!items.some(i=>i.value>0)){host.innerHTML='<div class="empty-s"><p>Belum ada data pada rentang ini. Catat latihan agar grafik terisi.</p></div>';return;}
  host.innerHTML='<p class="readout" aria-live="polite"></p>'+barChart(items,v=>h.metric==='sesi'?nf0.format(v):nf1.format(v),h.metric==='sesi',CW,CH)+'<p class="calc-note">Label bawah = tanggal awal minggu. Ketuk batang untuk melihat angkanya.</p>';
  bindChart(host,items);
}

/* ---------- PROFIL ---------- */
function reminderDays(r){return r.days.length===7?'Setiap hari':r.days.map(i=>DAYS[i]).join(', ');}
const ONSITE=!!window.PP_SITE&&!EMBED;
function renderProfil(){
  const el=$('#v-profil'),real=S.workouts.filter(w=>!w.demo),bg=badges();
  const days=new Set(real.map(w=>w.date)).size,name=S.profile.name,th=S.profile.theme;
  const rem=S.reminders.length?S.reminders.map(r=>'<div class="rem'+(r.on?'':' off')+'"><div class="rem-m"><b>'+esc(r.time)+'</b><span>'+esc(r.label||(r.kind==='istirahat'?'Hari istirahat':'Waktunya latihan'))+'</span><small>'+(r.kind==='istirahat'?'Istirahat · ':'Latihan · ')+reminderDays(r)+'</small></div><label class="switch"><input type="checkbox" data-chg="remToggle" data-id="'+r.id+'"'+(r.on?' checked':'')+' aria-label="Aktifkan pengingat '+esc(r.time)+'"><span></span></label><div class="rem-a"><button class="icon-btn sm" type="button" data-act="remEdit" data-id="'+r.id+'" aria-label="Ubah pengingat">'+ic('edit')+'</button><button class="icon-btn sm" type="button" data-act="remDel" data-id="'+r.id+'" aria-label="Hapus pengingat">'+ic('trash')+'</button></div></div>').join(''):'<div class="empty-s"><p>Belum ada pengingat. Notifikasi baru dikirim setelah kamu setuju.</p></div>';
  el.innerHTML=
   '<div class="prof-c"><section class="prof-head"><div class="ph-t"><div class="avatar" aria-hidden="true">'+esc((name||'P').trim().charAt(0).toUpperCase())+'</div><div><h1 class="h1">'+(name?U(name):'Profilmu')+'</h1><button class="lnk" type="button" data-act="editName">'+(name?'Ubah nama':'Tambah nama')+'</button></div></div>'+(L=>'<div class="ph-l"><div class="lvl-top"><b>'+L.name+'</b><span class="lvl-badge">Level '+L.n+'</span></div><div class="bar"><i class="bar-fill" data-w="'+Math.round(L.pct*100)+'%"></i></div><p class="lvl-s">'+(L.next?nf1.format(L.left)+' km lagi menuju '+L.next:'Teruskan! Kamu mencapai level tertinggi.')+'</p></div>')(levelInfo())+
   '<div class="wk-stats"><div><b>'+real.length+'</b><span>latihan</span></div><div><b>'+nf1.format(sumKm(real))+'</b><span>km total</span></div><div><b>'+days+'</b><span>hari aktif</span></div></div>'+(hasDemo()?'<p class="calc-note">Hanya dari latihan sungguhanmu, tanpa data contoh.</p>':'')+'</section>'+
   '<section class="card"><div class="card-h"><h2>Lencana</h2><span class="pill">'+bg.filter(b=>b.got).length+'/'+bg.length+'</span></div><div class="badges">'+bg.map((b,i)=>'<div class="badge'+(b.got?' got':'')+'" style="--bc:var('+['--s-lari','--s-race','--s-badminton','--s-jalan','--s-renang','--s-kekuatan','--s-gold','--s-sepeda'][i%8]+')"><span class="bi">'+ic(['run','flame','star','pin','mount','dumbbell','target','cal'][i%8])+'</span><b>'+esc(b.t)+'</b><small>'+(b.got?'Diraih':esc(b.p))+'</small></div>').join('')+'</div><p class="calc-note">Lencana dihitung otomatis dari latihan sungguhan. Tujuannya menyemangati, bukan menilai.</p></section>'+
   syncCardHTML()+'</div><div class="prof-c">'+
   '<section class="card"><div class="card-h"><h2>Bahasa</h2></div><div class="seg" role="radiogroup" aria-label="Bahasa">'+[['id','Bahasa Indonesia'],['en','English']].map(t=>'<button type="button" role="radio" aria-checked="'+(LANG===t[0])+'" class="'+(LANG===t[0]?'on':'')+'" data-act="setLang" data-l="'+t[0]+'" lang="'+t[0]+'" data-u>'+t[1]+'</button>').join('')+'</div></section>'+
   '<section class="card"><div class="card-h"><h2>Tampilan</h2></div><div class="seg three" role="radiogroup" aria-label="Tema">'+[['auto','Otomatis','sun'],['light','Terang','sun'],['dark','Gelap','moon']].map(t=>'<button type="button" role="radio" aria-checked="'+(th===t[0])+'" class="'+(th===t[0]?'on':'')+'" data-act="theme" data-t="'+t[0]+'">'+t[1]+'</button>').join('')+'</div></section>'+audioCardHTML()+
   '<section class="card"><div class="card-h"><h2>Pengingat</h2><button class="btn soft sm" type="button" data-act="remAdd">'+ic('plus')+'Tambah</button></div>'+rem+
     '<p class="calc-note">Pengingat berbunyi saat PacePath terbuka. Notifikasi sistem hanya dikirim bila kamu mengizinkannya, dan aplikasi web tidak bisa mengingatkan saat tertutup. Untuk itu, pakai alarm bawaan ponsel. Status: <b>'+({unset:'belum diatur',granted:'notifikasi diizinkan',denied:'notifikasi ditolak, hanya di dalam aplikasi',inapp:'hanya di dalam aplikasi'}[S.notif]||'belum diatur')+'</b>.</p>'+(S.reminders.length?'<button class="btn ghost sm" type="button" data-act="remTest">Uji pengingat sekarang</button>':'')+'</section>'+
   '<section class="card"><div class="card-h"><h2>Data dan privasi</h2></div><ul class="plist"><li>Data tersimpan di perangkat ini. Salinannya hanya dikirim ke server PacePath (Supabase) jika kamu masuk untuk sinkronisasi.</li><li>Izin lokasi tidak diminta. Izin notifikasi hanya diminta saat kamu menyalakan pengingat.</li></ul><div class="stack-s"><button class="btn outline left" type="button" data-act="exportData">'+ic('copy')+'<span>Ekspor data (JSON atau CSV)</span></button><button class="btn outline left" type="button" data-act="importData">'+ic('undo')+'<span>Pulihkan dari hasil ekspor</span></button>'+(hasDemo()?'<button class="btn outline left" type="button" data-act="removeDemo">'+ic('trash')+'<span>Hapus data contoh</span></button>':'')+'<button class="btn danger-o left" type="button" data-act="wipe">'+ic('trash')+'<span>Hapus semua data saya</span></button></div></section>'+
   '<section class="card about">'+logoFull(104,'Logo PacePath')+'<div><h2>PacePath</h2><p>Pencatat dan pendamping latihan harianmu. Versi 2.0</p><p class="calc-note">PacePath bukan alat medis dan tidak menggantikan saran tenaga kesehatan.</p>'+(ONSITE?'<a class="lnk" href="../">Halaman depan PacePath</a>':'')+'</div></section></div>';
  animateRings(el);
}
function openNameSheet(first){
  const s=openSheet('<h3 class="sh-title">Siapa namamu?</h3><p class="sh-msg">Dipakai untuk sapaan di Beranda. Boleh dikosongkan.</p><form class="wform" novalidate><label class="fld"><span class="lbl">Nama panggilan</span><input name="n" maxlength="30" autocomplete="off" placeholder="mis. Dina" value="'+esc(S.profile.name)+'" autofocus></label><div class="row-btns"><button class="btn ghost" type="button" data-close>Batal</button><button class="btn primary" type="submit">Simpan</button></div></form>',{label:'Nama',center:true});
  $('form',s.el).addEventListener('submit',e=>{e.preventDefault();S.profile.name=e.target.elements.n.value.trim();save();s.close();rerender();toast('Nama disimpan.');});
}
function ensureConsent(){
  return new Promise(res=>{
    if(S.notif!=='unset')return res(true);
    const s=openSheet('<div class="d-head"><span class="wic lg" style="--tc:var(--accent)">'+ic('bell')+'</span><div><h3 class="sh-title">Izinkan pengingat?</h3><p class="sh-msg">PacePath hanya mengingatkan jika kamu setuju.</p></div></div><p class="sh-msg">Pengingat akan muncul di dalam aplikasi saat terbuka. Jika kamu mengizinkan notifikasi, browser juga bisa menampilkannya sebagai notifikasi. Kamu bisa mematikan pengingat kapan saja.</p><div class="stack-s"><button class="btn primary" type="button" data-x="yes">Izinkan notifikasi</button><button class="btn outline" type="button" data-x="in">Hanya di dalam aplikasi</button><button class="btn ghost" type="button" data-x="no">Nanti saja</button></div>',{label:'Izin notifikasi',persistent:true});
    let done=false;
    s.el.addEventListener('click',async e=>{
      const x=e.target.closest('[data-x]');if(!x)return;done=true;
      if(x.dataset.x==='yes'){
        try{if('Notification' in window){const r=await Notification.requestPermission();S.notif=r==='granted'?'granted':'denied';}else S.notif='inapp';}catch(err){S.notif='inapp';}
        if(S.notif==='denied')toast('Notifikasi tidak diizinkan. Pengingat tetap tampil di dalam aplikasi.',{long:true});
      }else if(x.dataset.x==='in')S.notif='inapp';
      else{s.close();return res(false);}
      save();s.close();res(true);
    });
    s.onClose=()=>{if(!done)res(false);};
  });
}
function openReminderEditor(id){
  const r=S.reminders.find(x=>x.id===id)||{label:'',kind:'latihan',time:'06:00',days:[0,2,4],on:true};
  const s=openSheet('<h3 class="sh-title">'+(id?'Ubah pengingat':'Pengingat baru')+'</h3><form class="wform" novalidate><div class="err-sum" role="alert" hidden></div><fieldset class="fld"><legend class="lbl">Jenis</legend><div class="chips-r"><label class="chip-r"><input type="radio" name="kind" value="latihan"'+(r.kind==='latihan'?' checked':'')+'><span>Latihan</span></label><label class="chip-r"><input type="radio" name="kind" value="istirahat"'+(r.kind==='istirahat'?' checked':'')+'><span>Hari istirahat</span></label></div></fieldset><label class="fld"><span class="lbl">Pesan <small>opsional</small></span><input name="label" maxlength="50" placeholder="mis. Lari pagi" value="'+esc(r.label)+'"></label><label class="fld"><span class="lbl">Jam</span><input type="time" name="time" value="'+esc(r.time)+'"></label><fieldset class="fld"><legend class="lbl">Hari</legend><div class="chips-r">'+DAYS.map((d,i)=>'<label class="chip-r"><input type="checkbox" name="d" value="'+i+'"'+(r.days.includes(i)?' checked':'')+'><span>'+d+'</span></label>').join('')+'</div></fieldset><span class="err" data-err="r"></span><div class="row-btns"><button class="btn ghost" type="button" data-close>Batal</button><button class="btn primary" type="submit">Simpan pengingat</button></div></form>',{label:'Pengingat',persistent:true});
  $('form',s.el).addEventListener('submit',async e=>{
    e.preventDefault();const f=e.target.elements,er=$('[data-err="r"]',s.el);
    const days=$$('input[name="d"]:checked',s.el).map(x=>+x.value);
    if(!f.time.value){er.textContent='Pilih jam pengingat.';return;}
    if(!days.length){er.textContent='Pilih minimal satu hari.';return;}
    if(!(await ensureConsent())){return;}
    const o={id:id||uid(),label:f.label.value.trim(),kind:$('input[name="kind"]:checked',s.el).value,time:f.time.value,days,on:true};
    if(id)S.reminders[S.reminders.findIndex(x=>x.id===id)]=o;else S.reminders.push(o);
    save();s.close();rerender();toast('Pengingat disimpan.');
  });
}
function reminderTick(){
  const now=new Date(),hm=pad(now.getHours())+':'+pad(now.getMinutes()),ds=today();let ch=false;
  S.reminders.forEach(r=>{if(!r.on||r.time!==hm||!r.days.includes(wd(now)))return;const k=ds+hm;if(r.last===k)return;r.last=k;ch=true;fireReminder(r);});
  if(ch)save();
}
function fireReminder(r){
  const rest=r.kind==='istirahat',title=rest?'Hari istirahat':'Waktunya latihan',body=r.label||(rest?'Beri tubuhmu waktu untuk pulih.':'Sepatu sudah siap?');
  const b=$('#banner');
  b.innerHTML='<div class="bn" role="alert"><span class="wic" style="--tc:var(--accent)">'+ic('bell')+'</span><span class="wmain"><b>'+esc(title)+'</b><span>'+esc(body)+'</span></span>'+(rest?'':'<button class="btn primary sm" type="button" data-act="bannerGo">Mulai</button>')+'<button class="icon-btn sm" type="button" data-act="bannerClose" aria-label="Tutup pengingat">'+ic('x')+'</button></div>';
  b.hidden=false;sfx('bell');buzz([80,40,80]);
  if(S.notif==='granted'){try{new Notification('PacePath · '+title,{body});}catch(e){}}
}
function exportCSV(){
  const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
  const head=['tanggal','jenis','durasi_detik','jarak_km','langkah','kalori_dicatat','intensitas','jenis_latihan','rute','catatan','data_contoh','sumber'];
  const rows=S.workouts.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(w=>[w.date,w.type,w.durationSec,w.distanceKm,w.steps,w.calories,w.intensity,w.kind,w.route,w.notes,w.demo?'ya':'tidak',w.source].map(q).join(','));
  return head.join(',')+'\n'+rows.join('\n');
}
function openExport(){
  let fmt='json';
  const build=()=>fmt==='json'?JSON.stringify({app:'PacePath',versi:1,diekspor:new Date().toISOString(),data:S},null,1):exportCSV();
  const s=openSheet('<h3 class="sh-title">Ekspor data</h3><p class="sh-msg">Unduh sebagai berkas atau salin teksnya. JSON bisa dipulihkan lagi di PacePath, CSV bisa dibuka di spreadsheet.</p><div class="seg" role="radiogroup"><button type="button" class="on" data-f="json" role="radio" aria-checked="true">JSON</button><button type="button" data-f="csv" role="radio" aria-checked="false">CSV</button></div><textarea class="exp" readonly rows="9" aria-label="Data ekspor"></textarea><div class="row-btns"><button class="btn ghost" type="button" data-close>Tutup</button><button class="btn soft" type="button" data-x="copy">Salin</button><button class="btn primary" type="button" data-x="dl">Unduh</button></div>',{label:'Ekspor data'});
  const ta=$('textarea',s.el);ta.value=build();
  s.el.addEventListener('click',async e=>{
    const f=e.target.closest('[data-f]');
    if(f){fmt=f.dataset.f;$$('[data-f]',s.el).forEach(n=>{n.classList.toggle('on',n===f);n.setAttribute('aria-checked',n===f);});ta.value=build();return;}
    if(e.target.closest('[data-x="dl"]')){
      try{const u=URL.createObjectURL(new Blob([ta.value],{type:fmt==='json'?'application/json':'text/csv'})),a=document.createElement('a');a.href=u;a.download='pacepath-'+today()+'.'+fmt;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('Berkas diunduh.');}catch(err){toast('Unduhan tidak didukung di sini. Pakai tombol Salin.');}
      return;
    }
    if(e.target.closest('[data-x="copy"]')){
      let ok=false;
      try{await navigator.clipboard.writeText(ta.value);ok=true;}catch(err){}
      if(!ok){try{ta.focus();ta.select();ok=document.execCommand('copy');}catch(err){}}
      toast(ok?'Data disalin ke papan klip.':'Tidak bisa menyalin otomatis. Tekan lama teks, pilih semua, lalu salin.',{long:!ok});
    }
  });
}
function openImport(){
  const s=openSheet('<h3 class="sh-title">Pulihkan data</h3><p class="sh-msg">Pilih berkas JSON hasil ekspor PacePath, atau tempel teksnya. Semua data saat ini akan diganti.</p><label class="btn soft" style="cursor:pointer"><input type="file" accept=".json,application/json" hidden>'+ic('copy')+'<span>Pilih berkas</span></label><textarea class="exp" rows="8" aria-label="Tempel JSON di sini" placeholder="{ &quot;app&quot;: &quot;PacePath&quot;, ... }"></textarea><span class="err" data-err="i"></span><div class="row-btns"><button class="btn ghost" type="button" data-close>Batal</button><button class="btn primary" type="button" data-x="go">Periksa dan pulihkan</button></div>',{label:'Pulihkan data',persistent:true});
  $('input[type="file"]',s.el).addEventListener('change',async e=>{const f=e.target.files[0];if(f)try{$('textarea',s.el).value=await f.text();}catch(err){}});
  s.el.addEventListener('click',async e=>{
    if(!e.target.closest('[data-x="go"]'))return;
    const er=$('[data-err="i"]',s.el);er.textContent='';
    let o;try{o=JSON.parse($('textarea',s.el).value);}catch(err){er.textContent='Teks bukan JSON yang valid. Pastikan seluruh hasil ekspor tertempel, dari { sampai }.';return;}
    const d=o&&o.data?o.data:o;
    if(!d||!Array.isArray(d.workouts)){er.textContent='Data tidak dikenali. Gunakan hasil ekspor JSON dari PacePath.';return;}
    const num=v=>(v==null||v===''||isNaN(+v)||+v<0)?null:+v;
    const ws=d.workouts.filter(w=>w&&typeof w.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(w.date)&&TYPES[w.type]).map(w=>({id:String(w.id||uid()),type:w.type,date:w.date,durationSec:num(w.durationSec),distanceKm:num(w.distanceKm),steps:num(w.steps),calories:num(w.calories),intensity:INTENS[w.intensity]?w.intensity:null,kind:String(w.kind||'').slice(0,60),route:String(w.route||'').slice(0,120),notes:String(w.notes||'').slice(0,500),source:w.source==='timer'||w.source==='import'?w.source:'manual',imp:!!w.imp,demo:!!w.demo,createdAt:+w.createdAt||Date.now()}));
    const ok=await confirmBox({title:'Ganti semua data?',msg:ws.length+' latihan akan dipulihkan dan data saat ini diganti.',ok:'Pulihkan',danger:true});
    if(!ok)return;
    const b=blank();
    S={...b,profile:{...b.profile,...(d.profile||{}),onboarded:true},workouts:ws,plan:{template:(d.plan&&d.plan.template)||{},overrides:(d.plan&&d.plan.overrides)||{}},goals:Array.isArray(d.goals)?d.goals:[],reminders:Array.isArray(d.reminders)?d.reminders:[],notif:d.notif||'unset',programId:d.programId||'dihapus'};upgradeTypes(S);
    save();s.close();applyTheme();go('beranda');toast('Data dipulihkan: '+ws.length+' latihan.');
  });
}
function openWipe(){
  const s=openSheet('<h3 class="sh-title">Hapus semua data?</h3><p class="sh-msg">Semua latihan, program, target, dan pengingat di perangkat ini akan dihapus permanen. Tindakan ini tidak bisa diurungkan. Ekspor dulu jika perlu.</p>'+(syOn()?'<p class="sh-msg">Jika sinkronisasi aktif, data di akunmu ikut terhapus.</p>':'')+'<label class="fld"><span class="lbl">Ketik HAPUS untuk melanjutkan</span><input name="c" autocomplete="off" autocapitalize="characters"></label><div class="row-btns"><button class="btn ghost" type="button" data-close>Batal</button><button class="btn danger" type="button" data-x="go">Hapus semuanya</button></div>',{center:true,label:'Hapus semua data'});
  s.el.addEventListener('click',e=>{
    if(!e.target.closest('[data-x="go"]'))return;
    if($('input',s.el).value.trim().toUpperCase()!=='HAPUS'){toast('Ketik HAPUS dulu untuk memastikan.');return;}
    const th=S.profile.theme;S=blank();S.profile.onboarded=true;S.profile.theme=th;S.programId='dihapus';
    TS={active:false,running:false,act:'lari',startedAt:0,acc:0,startDate:'',review:null};saveTimer();save();s.close();go('beranda');toast('Semua data sudah dihapus.');
  });
}

/* ---------- tema, router, aksi ---------- */
const origTheme=document.documentElement.getAttribute('data-theme');
function applyTheme(){
  const r=document.documentElement,t=S.profile.theme;
  if(t==='auto'){if(origTheme)r.setAttribute('data-theme',origTheme);else r.removeAttribute('data-theme');}
  else r.setAttribute('data-theme',t);
  const dark=isDark(),b=$('#theme-btn');if(b){b.innerHTML=ic(dark?'sun':'moon');b.setAttribute('aria-label',dark?'Beralih ke tema terang':'Beralih ke tema gelap');}
}
function isDark(){const a=document.documentElement.getAttribute('data-theme');if(a==='dark')return true;if(a==='light')return false;try{return matchMedia('(prefers-color-scheme: dark)').matches;}catch(e){return false;}}
const VIEWS=['beranda','program','catat','riwayat','profil'];
function render(v){({beranda:renderHome,program:renderProgram,catat:renderCatat,riwayat:renderHistory,profil:renderProfil})[v]();}
function rerender(){render(ui.view);updateNavDot();renderSide();}
let goneOnce=false;
function go(v){
  if(!VIEWS.includes(v))v='beranda';
  const pi=VIEWS.indexOf(ui.view),ni=VIEWS.indexOf(v);
  ui.view=v;
  VIEWS.forEach(x=>{$('#v-'+x).hidden=x!==v;});
  $$('.nav-b').forEach(b=>b.setAttribute('aria-current',b.dataset.v===v?'page':'false'));
  if(pi!==ni||!goneOnce){fxFresh=true;goneOnce=true;}
  render(v);fxFresh=false;updateNavDot();renderSide();
  try{$('#main').scrollTo({top:0,left:0,behavior:'instant'});}catch(e){try{$('#main').scrollTo(0,0);}catch(e2){}}
  fxOnGo(pi,ni);
  if(location.hash!=='#'+v){try{history.replaceState(null,'','#'+v);}catch(e){}}
}
function openOnboarding(){
  const s=openSheet('<div class="lang-pick" role="group" aria-label="Bahasa"><button type="button" data-act="setLang" data-l="id" class="'+(LANG==='id'?'on':'')+'" data-u>Indonesia</button><button type="button" data-act="setLang" data-l="en" class="'+(LANG==='en'?'on':'')+'" data-u>English</button></div><div class="welcome">'+logoFull(132,'')+'<h3 class="sh-title">Selamat datang di PacePath</h3><p class="sh-msg">Catat latihan, ikuti jadwal, dan lihat sejauh apa kamu sudah melangkah.</p></div><form class="wform" novalidate><label class="fld"><span class="lbl">Nama panggilan <small>opsional</small></span><input name="n" maxlength="30" autocomplete="off" placeholder="mis. Dina"></label><fieldset class="fld"><legend class="lbl">Mau mulai dari mana?</legend><div class="opts"><label class="opt"><input type="radio" name="st" value="prog" checked><span><b>Program half marathon</b><small>Jadwal 30 minggu yang dihitung mundur dari tanggal lombamu.</small></span></label><label class="opt"><input type="radio" name="st" value="kosong"><span><b>Jadwal kosong</b><small>Catat latihan bebas dan susun rencanamu sendiri.</small></span></label></div></fieldset><div data-race>'+raceFld(defaultRace())+'</div><button class="btn primary big" type="submit">Mulai</button><div class="alt-row"><button class="lnk" type="button" data-x="login">Sudah punya akun? Masuk</button>'+(ONSITE?'<a class="lnk" href="?demo=1">Lihat dengan data contoh</a>':'')+'</div><p class="calc-note c">Data tersimpan di perangkat ini. Sinkronisasi antarperangkat bersifat opsional.</p></form>',{label:'Selamat datang',center:true,persistent:true,wide:true});
  const f=$('form',s.el);
  f.addEventListener('change',()=>{$('[data-race]',s.el).hidden=f.elements.st.value==='kosong';});
  $('[data-x="login"]',s.el).addEventListener('click',()=>{S.profile.onboarded=true;s.close();rerender();setTimeout(openSyncLogin,240);});
  f.addEventListener('submit',e=>{
    e.preventDefault();const E=f.elements,prog=E.st.value!=='kosong',v=E.race.value;
    if(prog&&(!v||v<=today())){$('[data-err="race"]',s.el).textContent='Pilih tanggal setelah hari ini.';return;}
    S.profile.name=E.n.value.trim();S.profile.onboarded=true;
    if(prog)installProgram(v);else{S.programId='dihapus';save();}
    s.close();fxFresh=true;rerender();fxFresh=false;sfx('success');
  });
}
const ACTIONS={
  go:el=>go(el.dataset.v),
  audio:auToggle,
  music:musicToggle,
  toggleTheme:()=>{S.profile.theme=isDark()?'light':'dark';save();applyTheme();if(ui.view==='profil')rerender();},
  theme:el=>{S.profile.theme=el.dataset.t;save();applyTheme();rerender();},
  startTimerHome:()=>{if(!(TS.active||TS.review)){ui.catat.mode='timer';}go('catat');},
  manualHome:()=>{if(!(TS.active||TS.review))ui.catat.mode='manual';go('catat');},
  toHistory:()=>{ui.hist.tab='daftar';go('riwayat');},
  openResume:()=>go('catat'),
  goDay:el=>openDayMenu(el.dataset.date),
  goTargets:()=>{ui.prog.tab='target';go('program');},
  goProgram:()=>{ui.prog.tab='jadwal';ui.prog.ws=startOfWeek(new Date());go('program');},
  remProgram:()=>{const s=openSheet('<h3 class="sh-title">Hapus program Half Marathon?</h3><p class="sh-msg">Pilih apa yang dihapus. Catatan latihan yang kamu isi sendiri tidak ikut terhapus.</p><div class="stack-s"><button class="btn outline" type="button" data-x="plan">Hapus jadwalnya saja</button><button class="btn danger" type="button" data-x="all">Hapus jadwal dan catatan hasil impor</button><button class="btn ghost" type="button" data-close>Batal</button></div>',{center:true,label:'Hapus program'});s.el.addEventListener('click',e=>{const x=e.target.closest('[data-x]');if(!x)return;removeProgram(x.dataset.x==='all');s.close();rerender();toast('Program dihapus.');});},
  startPlan,
  removeDemo:async()=>{const ok=await confirmBox({title:'Hapus data contoh?',msg:'Latihan, program, dan target berlabel “Contoh” akan dihapus. Data sungguhanmu tidak ikut terhapus.',ok:'Hapus data contoh',danger:true});if(ok){removeDemo();rerender();toast('Data contoh dihapus.');}},
  detail:el=>openDetail(el.dataset.id),
  pickType:el=>{if(TS.active||TS.review){toast('Selesaikan atau batalkan sesi yang berjalan dulu.');return;}
    const f=$('#catat-panel .wform');if(f){const sv=softVals(f,ui.catat.type);ui.catat.draft={date:f.elements.date.value,durationSec:sv.durationSec,calories:parseNum(f.elements.kcal.value),notes:f.elements.notes.value};}
    ui.catat.type=el.dataset.type;renderCatat();},
  setMode:el=>{ui.catat.mode=el.dataset.mode;renderCatat();},
  tStart,tPause,tResume,tFinish,tCancel,
  discardReview:async()=>{const ok=await confirmBox({title:'Buang ringkasan ini?',msg:'Latihan yang barusan dicatat tidak akan disimpan.',ok:'Buang',danger:true});if(ok){TS.review=null;saveTimer();renderCatat();toast('Ringkasan dibuang.');}},
  logDay:el=>{ui.catat.mode='manual';ui.catat.draft={date:el.dataset.date};go('catat');},
  progTab:el=>{ui.prog.tab=el.dataset.tab;renderProgram();revealView();},
  addProgram:openAddProgram,
  openWeek:el=>{ui.prog.tab='jadwal';ui.prog.ws=startOfWeek(addDays(pdate(el.dataset.date),2));go('program');},
  fullscreen:()=>{try{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen();}catch(e){}},
  weekPrev:()=>{ui.prog.ws=addDays(ui.prog.ws,-7);renderProgram();slide('.days',-1);},
  weekNext:()=>{ui.prog.ws=addDays(ui.prog.ws,7);renderProgram();slide('.days',1);},
  weekNow:()=>{ui.prog.ws=startOfWeek(new Date());renderProgram();},
  dayMenu:el=>openDayMenu(el.dataset.date),
  addGoal:()=>openGoalEditor(null),
  goalEdit:el=>openGoalEditor(el.dataset.id),
  goalDel:async el=>{const g=S.goals.find(x=>x.id===el.dataset.id);const ok=await confirmBox({title:'Hapus target ini?',msg:goalLabel(g),ok:'Hapus',danger:true});if(ok){S.goals=S.goals.filter(x=>x!==g);save();rerender();toast('Target dihapus.');}},
  histTab:el=>{ui.hist.tab=el.dataset.tab;fxFresh=true;renderHistory();fxFresh=false;revealView();},
  fType:el=>{ui.hist.type=el.dataset.type;renderHistory();},
  clearFilters:()=>{ui.hist.type='all';ui.hist.range='all';ui.hist.from='';ui.hist.to='';renderHistory();},
  calPrev:()=>{const m=ui.hist.month;ui.hist.month=new Date(m.getFullYear(),m.getMonth()-1,1,12);renderHistory();slide('.cal-g',-1);},
  calNext:()=>{const m=ui.hist.month;ui.hist.month=new Date(m.getFullYear(),m.getMonth()+1,1,12);renderHistory();slide('.cal-g',1);},
  calDay:el=>{ui.hist.day=el.dataset.date;renderHistory();},
  metric:el=>{ui.hist.metric=el.dataset.m;renderHistory();},
  weeks:el=>{ui.hist.weeks=+el.dataset.n;renderHistory();},
  editName:()=>openNameSheet(),
  remAdd:()=>openReminderEditor(null),
  remEdit:el=>openReminderEditor(el.dataset.id),
  remDel:async el=>{const ok=await confirmBox({title:'Hapus pengingat ini?',msg:'Pengingat tidak akan berbunyi lagi.',ok:'Hapus',danger:true});if(ok){S.reminders=S.reminders.filter(r=>r.id!==el.dataset.id);save();rerender();toast('Pengingat dihapus.');}},
  remTest:()=>{const r=S.reminders[0];if(r)fireReminder(r);},
  bannerGo:()=>{$('#banner').hidden=true;startPlan();},
  bannerClose:()=>{$('#banner').hidden=true;},
  exportData:openExport,importData:openImport,wipe:openWipe
};
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el)return;const f=ACTIONS[el.dataset.act];if(f){e.preventDefault();f(el,e);}});
document.addEventListener('change',async e=>{
  const el=e.target.closest('[data-chg]');if(!el)return;const k=el.dataset.chg;
  if(k==='range'){ui.hist.range=el.value;renderHistory();}
  else if(k==='from'){ui.hist.from=el.value;renderHistory();}
  else if(k==='to'){ui.hist.to=el.value;renderHistory();}
  else if(k==='sound'){S.profile.sound=el.checked;save();if(el.checked){lastFx=0;sfx('on');}}
  else if(k==='music'){AU.music=el.checked;auSave();if(AU.music)auUnlock();musicSync();renderSide();}
  else if(k==='remToggle'){
    const r=S.reminders.find(x=>x.id===el.dataset.id);if(!r)return;
    if(el.checked){if(!(await ensureConsent())){el.checked=false;return;}}
    r.on=el.checked;save();renderProfil();toast(r.on?'Pengingat aktif.':'Pengingat dimatikan.');
  }
});

function init(){
  loadTimer();
  const had=loadState();
  if(DEMO){S=blank();seedDemo();}
  else if(!had)S=blank();
  applyLangToDocument();startI18n();applyTheme();
  $('#brand-mark').src='data:image/webp;base64,__LOGO_MARK__';$('#brand-mark-d').src='data:image/webp;base64,__LOGO_MARK_DARK__';
  const h=(location.hash||'').slice(1);
  go(VIEWS.includes(h)?h:'beranda');
  window.addEventListener('hashchange',()=>{const x=(location.hash||'').slice(1);if(VIEWS.includes(x)&&x!==ui.view)go(x);});
  try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>applyTheme());}catch(e){}
  setInterval(tick,250);setInterval(reminderTick,15000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){tick();reminderTick();}});
  auBtn();auBoot();
  if(!DEMO&&!S.profile.onboarded)openOnboarding();
  else if(!DEMO&&RACEQ)setTimeout(openAddProgram,500);
  if(DEMO){const b=$('#demo-bar');b.hidden=false;if(EMBED)b.lastElementChild.remove();}
  const fs=$('#fs-btn');if(!document.fullscreenEnabled)fs.remove();else{fs.innerHTML=ic('full');document.addEventListener('fullscreenchange',()=>{const on=!!document.fullscreenElement;fs.innerHTML=ic(on?'unfull':'full');fs.setAttribute('aria-label',on?'Keluar dari layar penuh':'Layar penuh');});}
  let rw=innerWidth,rt=0;window.addEventListener('resize',()=>{if(innerWidth===rw)return;rw=innerWidth;clearTimeout(rt);rt=setTimeout(()=>{if(ui.view==='riwayat'&&ui.hist.tab==='kemajuan')mountCharts($('#v-riwayat'));},160);});
  if(!storageOK)toast('Penyimpanan di perangkat ini tidak tersedia. Data hanya bertahan selama halaman terbuka.',{long:true});
  window.__fittrack={audio:{compose,LOOP,FX,AU,fxLog,renderMusic,init:auInit,state:()=>[AC&&AC.state,!!mSrc]},S:()=>S,go,save:()=>save(),syncNow:()=>syncNow(true)};
}

