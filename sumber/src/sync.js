
/* ===== Sinkronisasi antarperangkat (opsional, lewat akun Supabase milikmu sendiri) =====
   Data tetap disimpan di perangkat. Jika sinkronisasi dinyalakan, salinannya juga disimpan di
   tabel pacepath_data pada proyek Supabase yang kamu buat, dilindungi aturan satu baris per akun. */
const SYNC_DEFAULT={url:'__SYNC_URL__',key:'__SYNC_KEY__'};
const SKEY='pacepath.sync',SBASE='pacepath.syncbase';
function loadSY(){try{return JSON.parse(LS.getItem(SKEY))||{};}catch(e){return {};}}
let SY=loadSY(),syBusy=false,syTimer=0,syMsg='',syErr=false;
const saveSY=()=>{try{LS.setItem(SKEY,JSON.stringify(SY));}catch(e){}};
const syDef=v=>(v&&!/^__SYNC_/.test(v))?v:'';
const syCfg=()=>({url:String(SY.url||syDef(SYNC_DEFAULT.url)||'').replace(/\/+$/,''),key:String(SY.key||syDef(SYNC_DEFAULT.key)||'')});
const syReady=()=>{const c=syCfg();return !!(c.url&&c.key);};
const syOn=()=>syReady()&&!!SY.refresh;

async function syFetch(path,opts){
  const c=syCfg();opts=opts||{};
  const h=Object.assign({apikey:c.key,'Content-Type':'application/json'},opts.headers||{});
  const ctl=typeof AbortController!=='undefined'?new AbortController():null;
  const to=ctl?setTimeout(()=>ctl.abort(),20000):0;
  let r;
  try{r=await fetch(c.url+path,Object.assign({},opts,{headers:h,signal:ctl?ctl.signal:undefined}));}
  catch(e){const er=new Error('NET');er.net=true;throw er;}
  finally{clearTimeout(to);}
  let j=null;try{j=await r.json();}catch(e){}
  if(!r.ok){const er=new Error((j&&(j.msg||j.error_description||j.message||j.error))||('HTTP '+r.status));er.status=r.status;throw er;}
  return j;
}
function setSession(j){
  SY.access=j.access_token;SY.refresh=j.refresh_token;SY.exp=Date.now()+Math.max(60,(j.expires_in||3600)-60)*1000;
  if(j.user){SY.uid=j.user.id;if(j.user.email)SY.email=j.user.email;}
  saveSY();
}
async function authToken(){
  if(SY.access&&Date.now()<SY.exp)return SY.access;
  const j=await syFetch('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:SY.refresh})});
  setSession(j);return SY.access;
}
async function syAuth(mode,email,pw){
  if(mode==='up'){
    const j=await syFetch('/auth/v1/signup',{method:'POST',body:JSON.stringify({email,password:pw})});
    if(!j||!j.access_token)throw new Error('CONFIRM');
    SY.email=email;setSession(j);
  }else{
    const j=await syFetch('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email,password:pw})});
    SY.email=email;setSession(j);
  }
}

/* ---- gabung data ---- */
function cj(v){
  if(v===undefined)return 'u';
  if(v===null||typeof v!=='object')return JSON.stringify(v);
  if(Array.isArray(v))return '['+v.map(cj).join(',')+']';
  return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+cj(v[k])).join(',')+'}';
}
const byId=a=>{const o={};(a||[]).forEach(x=>{if(x&&x.id!=null)o[x.id]=x;});return o;};
function mergeMap(base,loc,rem,remWins){
  const out={},keys=[];const seen={};
  [loc,rem,base].forEach(m=>Object.keys(m||{}).forEach(k=>{if(!seen[k]){seen[k]=1;keys.push(k);}}));
  keys.forEach(k=>{
    const l=cj((loc||{})[k]),r=cj((rem||{})[k]),b=cj((base||{})[k]);let pick;
    if(l===r)pick=(loc||{})[k];else if(l===b)pick=(rem||{})[k];else if(r===b)pick=(loc||{})[k];else pick=remWins?(rem||{})[k]:(loc||{})[k];
    if(pick!==undefined)out[k]=pick;
  });
  return out;
}
const SY_LOCALONLY=['theme'];
function snapshot(){
  const pr={};Object.keys(S.profile).forEach(k=>{if(SY_LOCALONLY.indexOf(k)<0)pr[k]=S.profile[k];});
  return{v:1,ts:S.ts||0,scalars:Object.assign({programId:S.programId==null?null:S.programId},Object.fromEntries(Object.keys(pr).map(k=>['p.'+k,pr[k]]))),
    workouts:byId(S.workouts.filter(w=>!w.demo)),goals:byId(S.goals.filter(g=>!g.demo)),reminders:byId(S.reminders),
    overrides:S.plan.overrides||{},template:S.plan.template||{}};
}
function mergeSnap(base,loc,rem){
  const rw=(rem.ts||0)>(loc.ts||0);
  return{v:1,ts:Math.max(loc.ts||0,rem.ts||0),
    scalars:mergeMap(base.scalars,loc.scalars,rem.scalars,rw),
    workouts:mergeMap(base.workouts,loc.workouts,rem.workouts,rw),
    goals:mergeMap(base.goals,loc.goals,rem.goals,rw),
    reminders:mergeMap(base.reminders,loc.reminders,rem.reminders,rw),
    overrides:mergeMap(base.overrides,loc.overrides,rem.overrides,rw),
    template:mergeMap(base.template,loc.template,rem.template,rw)};
}
const stripTs=s=>{const o=Object.assign({},s);delete o.ts;return cj(o);};
function saveLocal(){try{LS.setItem(KEY,JSON.stringify(S));}catch(e){}}
function applySnap(m){
  const demoW=S.workouts.filter(w=>w.demo),demoG=S.goals.filter(g=>g.demo);
  S.workouts=demoW.concat(Object.values(m.workouts));
  S.goals=demoG.concat(Object.values(m.goals));
  S.reminders=Object.values(m.reminders);
  S.plan.overrides=m.overrides;S.plan.template=m.template;upgradeTypes(S);
  Object.keys(m.scalars).forEach(k=>{
    if(k==='programId')S.programId=m.scalars[k];
    else if(k.indexOf('p.')===0)S.profile[k.slice(2)]=m.scalars[k];
  });
  S.ts=m.ts;saveLocal();
}
const loadBase=()=>{try{return JSON.parse(LS.getItem(SBASE))||null;}catch(e){return null;}};
const saveBase=m=>{try{LS.setItem(SBASE,JSON.stringify(m));}catch(e){}};

function syStatus(msg,err){syMsg=msg||'';syErr=!!err;const el=$('#sy-msg');if(el){el.textContent=syMsg;el.classList.toggle('bad',syErr);}}
function syErrText(e){
  if(e&&e.net)return 'Tidak ada koneksi internet. Data tetap aman di perangkat dan akan disinkronkan nanti.';
  if(e&&e.message==='CONFIRM')return 'Akun dibuat. Cek email untuk konfirmasi, lalu masuk.';
  const m=String((e&&e.message)||'');
  if(/Email logins are disabled/i.test(m))return 'Login email dimatikan di Supabase. Nyalakan Authentication, Sign In / Providers, Email.';
  if(/Invalid login/i.test(m))return 'Email atau kata sandi salah.';
  if(/already registered|already been registered/i.test(m))return 'Email ini sudah terdaftar. Pilih Masuk.';
  if(/least 6|weak/i.test(m))return 'Kata sandi minimal 6 karakter.';
  if(/relation .*does not exist|pacepath_data/i.test(m)||(e&&e.status===404))return 'Tabel pacepath_data belum dibuat di Supabase. Jalankan SQL yang ada di panduan.';
  if(e&&(e.status===401||e.status===403))return 'Sesi berakhir atau ditolak. Coba keluar lalu masuk lagi.';
  return 'Sinkronisasi gagal: '+m.slice(0,120);
}
async function syncNow(manual){
  if(!syOn()||syBusy)return;
  syBusy=true;syStatus('Menyinkronkan...');
  try{
    const tok=await authToken();
    const rows=await syFetch('/rest/v1/pacepath_data?select=data&limit=1',{headers:{Authorization:'Bearer '+tok}});
    const rem=rows&&rows[0]&&rows[0].data&&rows[0].data.v?rows[0].data:null;
    const loc=snapshot();let merged,changedRemote;
    const base=loadBase();
    if(!rem){merged=loc;changedRemote=true;}
    else if(!base&&!S.workouts.some(w=>!w.demo&&!w.imp)){merged=rem;changedRemote=false;} /* perangkat baru: pakai data akun */
    else{
      merged=mergeSnap(base||{scalars:{},workouts:{},goals:{},reminders:{},overrides:{},template:{}},loc,rem);
      if(!base){/* penyatuan pertama: data akun menang bila bentrok */
        merged=mergeSnap({scalars:{},workouts:{},goals:{},reminders:{},overrides:{},template:{}},loc,Object.assign({},rem,{ts:Math.max(rem.ts||0,(loc.ts||0)+1)}));
      }
      changedRemote=stripTs(merged)!==stripTs(rem);
    }
    const changedLocal=stripTs(merged)!==stripTs(loc);
    if(changedLocal){applySnap(merged);}
    if(changedRemote){
      merged.ts=Math.max(merged.ts||0,Date.now());S.ts=merged.ts;saveLocal();
      await syFetch('/rest/v1/pacepath_data?on_conflict=user_id',{method:'POST',headers:{Authorization:'Bearer '+tok,Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({user_id:SY.uid,data:merged,updated_at:new Date().toISOString()})});
    }
    saveBase(merged);SY.last=Date.now();saveSY();
    syStatus('');
    if(changedLocal){rerender();if(manual)toast('Data dari perangkat lain sudah digabung.');}
    else if(manual)toast('Sinkronisasi selesai.');
    if(ui.view==='profil')rerender();
  }catch(e){
    if(e&&(e.status===400||e.status===401)&&/refresh|invalid.*token|Invalid Refresh/i.test(String(e.message))){SY.refresh='';SY.access='';saveSY();}
    syStatus(syErrText(e),true);if(manual)toast(syErrText(e),{long:true});
    if(ui.view==='profil')rerender();
  }finally{syBusy=false;}
}
function syncSoon(){
  if(!syOn())return;
  clearTimeout(syTimer);syTimer=setTimeout(()=>syncNow(false),3000);
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&syOn())setTimeout(()=>syncNow(false),400);});
window.addEventListener('online',()=>{if(syOn())syncNow(false);});

/* ---- tampilan ---- */
function syncCardHTML(){
  if(DEMO)return '';
  const c=ic('cloud');
  let body;
  if(syOn()){
    body='<p class="sy-line"><b data-u>'+esc(SY.email||'')+'</b></p><p class="calc-note'+(syErr?' bad':'')+'" id="sy-msg">'+esc(syMsg)+'</p>'+
      '<p class="calc-note">'+(SY.last?'Terakhir disinkronkan: '+fmtClock(new Date(SY.last)):'Belum pernah disinkronkan.')+'</p>'+
      '<div class="stack-s"><button class="btn outline left" type="button" data-act="syncNow">'+c+'<span>Sinkronkan sekarang</span></button><button class="btn outline left" type="button" data-act="syncOut">'+ic('undo')+'<span>Keluar dari akun sinkronisasi</span></button></div>';
  }else if(syReady()){
    body='<p class="sh-msg">Masuk agar latihanmu muncul juga di perangkat lain.</p><p class="calc-note" id="sy-msg"></p><div class="stack-s"><button class="btn primary" type="button" data-act="syncLogin">'+c+'<span>Masuk atau daftar</span></button>'+(SY.url||SY.key?'<button class="btn ghost" type="button" data-act="syncSetup"><span>Ubah server sinkronisasi</span></button>':'')+'</div>';
  }else{
    body='<p class="sh-msg">Ingin data yang sama di ponsel dan laptop? Hubungkan akun Supabase gratis milikmu sendiri. Datamu hanya ada di perangkatmu dan di akunmu.</p><div class="stack-s"><button class="btn outline left" type="button" data-act="syncSetup">'+c+'<span>Siapkan sinkronisasi</span></button></div>';
  }
  return '<section class="card"><div class="card-h"><h2>Sinkronisasi antarperangkat</h2></div>'+body+'</section>';
}
const fmtClock=d=>pad(d.getHours())+':'+pad(d.getMinutes());
function openSyncSetup(){
  const c=syCfg();
  const s=openSheet('<h3 class="sh-title">Server sinkronisasi</h3><p class="sh-msg">Tempel alamat proyek dan kunci publik (anon) dari Supabase: Project Settings, lalu API. Kunci ini memang publik; datamu dilindungi login dan aturan keamanan di tabel.</p><form class="wform" novalidate><label class="fld"><span class="lbl">Project URL</span><input name="u" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://xxxx.supabase.co" value="'+esc(c.url)+'" autofocus></label><label class="fld"><span class="lbl">Anon public key</span><input name="k" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="eyJ..." value="'+esc(c.key)+'"></label><p class="err" id="sy-e" role="alert"></p><div class="row-btns"><button class="btn ghost" type="button" data-close>Batal</button><button class="btn primary" type="submit">Lanjut</button></div></form>',{label:'Server',center:true});
  $('form',s.el).addEventListener('submit',e=>{
    e.preventDefault();const f=e.target.elements;let u=f.u.value.trim().replace(/\/+$/,''),k=f.k.value.trim();
    if(!/^https:\/\/[^\s/]+\.[^\s/]+/.test(u)){$('#sy-e',s.el).textContent='Alamat harus diawali https:// dan berasal dari Supabase.';return;}
    if(k.length<30){$('#sy-e',s.el).textContent='Kunci terlalu pendek. Salin seluruh anon public key.';return;}
    SY.url=u;SY.key=k;saveSY();s.close();rerender();setTimeout(openSyncLogin,260);
  });
}
function openSyncLogin(){
  if(!syReady())return openSyncSetup();
  const s=openSheet('<h3 class="sh-title">Masuk untuk sinkronisasi</h3><p class="sh-msg">Pakai email dan kata sandi yang kamu buat untuk PacePath. Belum punya akun? Pilih Daftar.</p><form class="wform" novalidate><label class="fld"><span class="lbl">Email</span><input name="e" type="email" autocomplete="email" autocapitalize="off" value="'+esc(SY.email||'')+'" autofocus></label><label class="fld"><span class="lbl">Kata sandi</span><input name="p" type="password" autocomplete="current-password" minlength="6"></label><p class="err" id="sy-e" role="alert"></p><div class="row-btns"><button class="btn ghost" type="button" data-m="up">Daftar</button><button class="btn primary" type="submit" data-m="in">Masuk</button></div></form>',{label:'Masuk',center:true});
  const form=$('form',s.el);let mode='in';
  const go2=async m=>{
    const f=form.elements,email=f.e.value.trim(),pw=f.p.value,er=$('#sy-e',s.el);
    if(!/^\S+@\S+\.\S+$/.test(email)){er.textContent='Isi email yang valid.';return;}
    if(pw.length<6){er.textContent='Kata sandi minimal 6 karakter.';return;}
    er.textContent='Memproses...';$$('button',form).forEach(b=>b.disabled=true);
    try{
      await syAuth(m,email,pw);s.close();toast('Berhasil masuk. Menyinkronkan...');await syncNow(true);rerender();
    }catch(x){er.textContent=syErrText(x);$$('button',form).forEach(b=>b.disabled=false);}
  };
  form.addEventListener('submit',e=>{e.preventDefault();go2('in');});
  $('[data-m="up"]',form).addEventListener('click',()=>go2('up'));
}
Object.assign(ACTIONS,{
  syncSetup:openSyncSetup,
  syncLogin:openSyncLogin,
  syncNow:()=>syncNow(true),
  syncOut:()=>confirmBox({title:'Keluar dari akun sinkronisasi?',msg:'Data di perangkat ini tetap ada, tetapi tidak lagi disinkronkan dengan akunmu.',ok:'Keluar',danger:false}).then(y=>{if(!y)return;SY.access='';SY.refresh='';SY.uid='';SY.last=0;saveSY();try{LS.removeItem(SBASE);}catch(e){}rerender();toast('Sudah keluar dari akun sinkronisasi.');})
});
setTimeout(()=>{if(syOn())syncNow(false);},1500);
