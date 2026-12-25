/* ===== PacePath: inti (utilitas, tanggal, data, timer) ===== */
const KEY='fittrack.v1', TKEY='fittrack.timer.v1';
/* Mode contoh (?demo=1): semua data rekaan, hanya di memori, tidak menyentuh data sungguhan. */
const DEMO=/[?&]demo=1/.test(location.search),EMBED=/[?&]embed=1/.test(location.search);
const LS=(()=>{const m={},mem={getItem:k=>k in m?m[k]:null,setItem:(k,v)=>{m[k]=String(v);},removeItem:k=>{delete m[k];}};if(DEMO)return mem;try{const l=window.localStorage;return l||mem;}catch(e){return null;}})();
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const reduceMotion=(()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){return false;}})();
const mkNF=d=>{let l,f;return{format:v=>{if(l!==LANG){l=LANG;f=new Intl.NumberFormat(NUMLOC(),{maximumFractionDigits:d});}return f.format(v);}};};
const nf0=mkNF(0),nf1=mkNF(1),nf2=mkNF(2);
const U=s=>'<span data-u>'+esc(s)+'</span>';
const DAYS=LOC[LANG].d.slice();
const DAYS_LONG=LOC[LANG].dl.slice();
const MONTHS=LOC[LANG].m.slice();
const MONTHS_S=LOC[LANG].ms.slice();
const QUOTES=['Langkah kecil tetap dihitung.','Konsisten lebih penting daripada cepat.','Catat sekarang, bangga nanti.','Istirahat juga bagian dari program.','Mulai pelan, selesaikan dengan senyum.','Sepatu sudah siap? Jejak berikutnya menunggumu.','Hari ini cukup lebih baik sedikit dari kemarin.'];

const TYPES={
  lari:{label:'Lari',icon:'run',color:'--t-lari',dist:true,steps:true,route:true},
  jalan:{label:'Jalan kaki',icon:'walk',color:'--t-jalan',dist:true,steps:true,route:true},
  sepeda:{label:'Bersepeda',icon:'bike',color:'--t-sepeda',dist:true,route:true},
  kekuatan:{label:'Latihan kekuatan',icon:'dumbbell',color:'--t-kekuatan',kind:'Jenis latihan',kinds:['Seluruh tubuh','Tubuh atas','Tubuh bawah','Inti']},
  peregangan:{label:'Peregangan',icon:'stretch',color:'--t-peregangan',kind:'Jenis peregangan',kinds:['Pemanasan','Pendinginan','Yoga','Mobilitas']},
  renang:{label:'Berenang',icon:'swim',color:'--t-renang',dist:true,meters:true},
  badminton:{label:'Badminton',icon:'shuttle',color:'--t-badminton',kind:'Jenis permainan',kinds:['Tunggal','Ganda','Latihan teknik']},
  luar:{label:'Aktivitas luar ruang',icon:'mount',color:'--t-jalan',dist:true,optDist:true,steps:true,route:true,kind:'Nama aktivitas',kinds:['Hiking','Jalan kaki','Kemah']},
  /* jalan, peregangan, lain: tidak ditawarkan lagi, disimpan supaya catatan lama tetap terbaca */
  lain:{label:'Aktivitas lain',icon:'star',color:'--t-lain',dist:true,kind:'Nama aktivitas',kinds:[],optDist:true}
};
const TYPE_ORDER=['lari','kekuatan','sepeda','renang','badminton','luar'];
/* pilihan yang tampil + jenis lama yang masih dipakai datanya */
const typeList=used=>TYPE_ORDER.concat(['jalan','peregangan','lain'].filter(k=>used.includes(k)));
/* badminton dulu dicatat sebagai "Aktivitas lain" */
function upgradeTypes(s){
  const bm=x=>/^badminton$/i.test(String(x||'').trim());
  s.workouts.forEach(w=>{if(w.type==='lain'&&bm(w.kind)){w.type='badminton';w.kind='';}});
  [s.plan.overrides,s.plan.template].forEach(m=>Object.keys(m||{}).forEach(k=>{const p=m[k];if(p&&p.type==='lain'&&bm(p.title))p.type='badminton';}));
}
const typeOf=t=>TYPES[t]||TYPES.lain;
const INTENS={ringan:'Ringan',sedang:'Sedang',berat:'Berat'};

const ICONS={
 home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 hist:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
 run:'<circle cx="15" cy="4.5" r="1.8"/><path d="M6 12l3.5-3 4 1.5 2 3 3 1M13 10.5l-2.5 4.5-4 5M14.5 13.5l1.5 4 4 2.5"/>',
 walk:'<circle cx="13" cy="4.5" r="1.8"/><path d="M12 8.5l-1 5.5 3 3v4M12 8.5l3 3.5 2.5 1M11 14l-3.5 2"/>',
 bike:'<circle cx="6" cy="16.5" r="3.5"/><circle cx="18" cy="16.5" r="3.5"/><path d="M6 16.5l4-8h5l3 8M10 8.5L9 6H7M15 8.5l-3 8"/>',
 dumbbell:'<path d="M6.5 7v10M3.5 9.5v5M17.5 7v10M20.5 9.5v5M6.5 12h11"/>',
 stretch:'<circle cx="12" cy="4.5" r="1.8"/><path d="M12 7.5V14M12 10.5L6.5 7.5M12 10.5l5.5-3M12 14l-4 6.5M12 14l4 6.5"/>',
 swim:'<circle cx="16.5" cy="6" r="1.8"/><path d="M5 12.5l5-3 4 2.5M2.5 17c2 0 2-1.3 4.5-1.3S9.5 17 12 17s2.5-1.3 5-1.3 2 1.3 4.500 1.3M2.5 21c2 0 2-1.3 4.5-1.3S9.5 21 12 21s2.5-1.3 5-1.3 2 1.3 4.5 1.3"/>',
 shuttle:'<path d="M9.5 14.500L6 4.500M14.500 14.500L18 4.500M12 14V3.500M6 4.500c2-1.300 4-1.300 6-1 2-.3 4-.3 6 1M7.700 9.500h8.600"/><path d="M8.500 14.500h7v2.500a3.500 3.500 0 0 1-7 0z"/>',
 mount:'<path d="M2.500 19.500L9 7l4 7.500 2.500-4 6 9z"/><path d="M6.700 11.500l2.300 1.500 2-1.700"/><circle cx="17.500" cy="5.500" r="1.800"/>',
 vol:'<path d="M4 9.5v5h3.5L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/>',
 mute:'<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 10l5 5M21 10l-5 5"/>',
 star:'<path d="M12 3l2.6 5.9 6.400.6-4.800 4.300 1.400 6.300L12 16.800 6.400 20.100l1.400-6.300L3 9.500l6.400-.6z"/>',
 flame:'<path d="M12 3c.5 3 4.500 5 4.500 9.500a4.500 4.500 0 0 1-9 0c0-2 1-3.200 2-4 0 1.800.8 2.800 1.800 2.800C11.300 8.700 11 6 12 3z"/>',
 check:'<path d="M5 12.500l4.500 4.500L19 7"/>',
 play:'<path d="M7 4.500v15l12-7.500z" fill="currentColor" stroke="none"/>',
 pause:'<path d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z" fill="currentColor" stroke="none"/>',
 stop:'<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/>',
 left:'<path d="M15 5l-7 7 7 7"/>',
 right:'<path d="M9 5l7 7-7 7"/>',
 trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
 edit:'<path d="M4 20l1-4L16.500 4.500a2.100 2.100 0 0 1 3 3L8 19z"/>',
 bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500L19 19M19 5l-1.500 1.500M6.500 17.500L5 19"/>',
 moon:'<path d="M20 14.500A8 8 0 0 1 9.500 4a8 8 0 1 0 10.500 10.500z"/>',
 copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
 x:'<path d="M6 6l12 12M18 6L6 18"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
 trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 13v4M8 21h8M10 17h4"/>',
 pin:'<path d="M12 21s7-6.200 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
 undo:'<path d="M9 7L4 12l5 5M4 12h10a6 6 0 0 1 0 12"/>',
 moonrest:'<path d="M20 14.500A8 8 0 0 1 9.500 4a8 8 0 1 0 10.500 10.500z"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 cloud:'<path d="M7 18a4 4 0 0 1-.6-7.95A5.5 5.5 0 0 1 17.4 8.6 4.5 4.5 0 0 1 17.5 18H7z"/>',
 up:'<path d="M5 15l7-7 7 7"/>',
 full:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
 unfull:'<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
 shield:'<path d="M12 3l8 3v6c0 4.500-3.500 8-8 9-4.500-1-8-4.500-8-9V6z"/><path d="M9 12l2 2 4-4"/>'
};
const ic=(n,cls)=>'<svg class="ic'+(cls?' '+cls:'')+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ICONS[n]||'')+'</svg>';

/* ---- tanggal ---- */
const pad=n=>String(n).padStart(2,'0');
const dstr=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const pdate=s=>{const a=String(s).split('-').map(Number);return new Date(a[0],a[1]-1,a[2],12,0,0);};
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x;};
const wd=d=>(d.getDay()+6)%7;
const startOfWeek=d=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate(),12);return addDays(x,-wd(x));};
const today=()=>dstr(new Date());
const longDate=d=>DAYS_LONG[wd(d)]+', '+d.getDate()+' '+MONTHS[d.getMonth()]+' '+d.getFullYear();
const shortDate=d=>d.getDate()+' '+MONTHS_S[d.getMonth()];
const rangeLabel=(a,b)=>a.getMonth()===b.getMonth()?a.getDate()+'–'+b.getDate()+' '+MONTHS_S[b.getMonth()]:shortDate(a)+' – '+shortDate(b);
function dateLabel(ds){const d=pdate(ds),t=today();if(ds===t)return 'Hari ini';if(ds===dstr(addDays(new Date(),-1)))return 'Kemarin';return DAYS[wd(d)]+', '+d.getDate()+' '+MONTHS_S[d.getMonth()]+(d.getFullYear()!==new Date().getFullYear()?' '+d.getFullYear():'');}

/* ---- format ---- */
function fmtDur(sec){if(sec==null)return null;sec=Math.round(sec);const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;const E=LANG==='en';if(h>0)return h+(E?' h ':' j ')+pad(m)+(E?' min':' mnt');if(m>0)return m+(E?' min':' mnt')+(s?' '+pad(s)+(E?' s':' dtk'):'');return s+(E?' s':' dtk');}
const clock=sec=>{sec=Math.max(0,Math.floor(sec));return pad(Math.floor(sec/3600))+':'+pad(Math.floor(sec%3600/60))+':'+pad(sec%60);};
function fmtPace(p,unit){let m=Math.floor(p/60),s=Math.round(p%60);if(s===60){m++;s=0;}return m+':'+pad(s)+(unit===''?'':' '+(unit||'/km'));}
function fmtDist(w){if(w.distanceKm==null)return null;return w.type==='renang'?nf0.format(Math.round(w.distanceKm*1000))+' m':nf2.format(w.distanceKm)+' km';}
function paceInfo(w){
  if(!w.durationSec||!w.distanceKm)return null;
  if(w.type==='lari'||w.type==='jalan'){const p=w.durationSec/w.distanceKm;return{label:'Pace rata-rata',value:fmtPace(p),raw:p};}
  if(w.type==='sepeda'){const v=w.distanceKm/(w.durationSec/3600);return{label:'Kecepatan rata-rata',value:nf1.format(v)+' km/jam',raw:v};}
  if(w.type==='renang'){const p=w.durationSec/(w.distanceKm*10);return{label:'Pace per 100 m',value:fmtPace(p,'/100 m'),raw:p};}
  return null;
}
function parseNum(s){s=String(s==null?'':s).trim().replace(',','.');if(s==='')return null;return Number(s);}

/* ---- state ---- */
const blank=()=>({v:1,profile:{name:'',theme:'auto',sound:true,onboarded:false},workouts:[],plan:{template:{},overrides:{}},goals:[],reminders:[],notif:'unset',programId:null});
let S=blank(), storageOK=true, storageWarned=false;
try{LS.setItem('ft.t','1');LS.removeItem('ft.t');}catch(e){storageOK=false;}
function loadState(){
  let raw=null;
  try{raw=LS.getItem(KEY);}catch(e){return false;}
  if(!raw)return false;
  try{
    const o=JSON.parse(raw);if(!o||typeof o!=='object')throw 0;
    const b=blank();
    S={...b,...o,profile:{...b.profile,...(o.profile||{})},plan:{template:{},overrides:{},...(o.plan||{})}};
    ['workouts','goals','reminders'].forEach(k=>{if(!Array.isArray(S[k]))S[k]=[];});
    upgradeTypes(S);
    return true;
  }catch(e){try{LS.setItem(KEY+'.rusak',raw);}catch(_){}return false;}
}
function save(){
  S.ts=Date.now();
  try{LS.setItem(KEY,JSON.stringify(S));}
  catch(e){if(!storageWarned){storageWarned=true;storageOK=false;toast('Penyimpanan di perangkat ini tidak tersedia. Data hanya bertahan selama halaman terbuka.',{long:true});}}
  try{syncSoon();}catch(e){}
}
let TS={active:false,running:false,act:'lari',startedAt:0,acc:0,startDate:'',review:null};
function loadTimer(){try{const o=JSON.parse(LS.getItem(TKEY)||'null');if(o&&typeof o==='object')TS={...TS,...o};}catch(e){}}
function saveTimer(){try{LS.setItem(TKEY,JSON.stringify(TS));}catch(e){}}
const elapsedMs=()=>TS.acc+(TS.running?Date.now()-TS.startedAt:0);

/* ---- data contoh, hanya untuk ?demo=1 ---- */
function seedDemo(){
  const t=new Date();let st=t;while(st.getDay()!==3)st=addDays(st,-1);st=addDays(st,-13*7);
  installProgram(dstr(addDays(st,dayDiff(PROG_META.mulai,PROG_META.race))));
  const ts=today(),rnd=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x);};
  const E=LANG==='en',routes=E?['City park','Beachfront','Around the block','Stadium']:['Taman kota','Tepi pantai','Keliling kompleks','Stadion'],notes=E?{3:'Clear skies, legs felt light.',11:'Started slow, finished strong.',25:'Windy on the last lap.',46:'New shoes feel good.',60:'Longest long run so far.',81:'Intervals were tough, but done.'}:{3:'Cuaca cerah, kaki terasa ringan.',11:'Mulai pelan, selesai kuat.',25:'Angin cukup kencang di putaran terakhir.',46:'Sepatu baru nyaman.',60:'Long run terpanjang sejauh ini.',81:'Interval terasa berat, tetapi selesai.'};
  progItems().filter(d=>d<ts).forEach((d,i,all)=>{
    const p=S.plan.overrides[d],late=all.length-i<=6;if(all.length-i===7||all.length-i===16)return;
    if(!late&&p.title!=='Long run'&&rnd(i)<.13){if(rnd(i+500)<.5)p.skip=true;return;}
    const w={id:'d'+i,type:p.type,date:d,durationSec:null,distanceKm:null,steps:null,calories:null,intensity:null,kind:'',route:'',notes:notes[i]||'',source:i%3?'timer':'manual',demo:false,createdAt:Date.parse(d)+i};
    if(p.type==='lari'){
      const km=p.km||[4.8,5.2,5.6][i%3],m=String(p.pace||'7:00–7:30').match(/(\d+):(\d+)\D+(\d+):(\d+)/),mid=m?((+m[1])*60+ +m[2]+(+m[3])*60+ +m[4])/2:430;
      w.distanceKm=Math.round((km+rnd(i+90)*.25)*100)/100;w.durationSec=Math.round(w.distanceKm*(mid+18-i*.32+(rnd(i+40)-.5)*16));w.kind=p.title;w.route=routes[i%4];w.intensity=/Tempo|Interval/.test(p.title)?'berat':/Recovery/.test(p.title)?'ringan':'sedang';
    }else{w.durationSec=Math.round((p.type==='badminton'?70:45)+rnd(i+7)*20)*60;w.kind=p.type==='badminton'?'':p.title.replace(/^Gym\s*–\s*/,'');w.intensity='sedang';}
    S.workouts.push(w);
  });
  S.goals=[{id:'g1',metric:'sesi',target:5},{id:'g2',metric:'jarak',target:20}];
  S.reminders=[{id:'r1',label:E?'Morning run':'Lari pagi',kind:'latihan',time:'05:30',days:[2,3,5,6],on:true}];
  S.profile.name='Raka';S.profile.onboarded=true;S.notif='inapp';
  const th=location.search.match(/[?&]theme=(dark|light)/);if(th)S.profile.theme=th[1];
}
const hasDemo=()=>S.workouts.some(w=>w.demo)||S.goals.some(g=>g.demo)||Object.values(S.plan.template).some(p=>p&&p.demo)||Object.values(S.plan.overrides).some(p=>p&&p.demo);
function removeDemo(){
  S.workouts=S.workouts.filter(w=>!w.demo);
  S.goals=S.goals.filter(g=>!g.demo);
  Object.keys(S.plan.template).forEach(k=>{if(S.plan.template[k]&&S.plan.template[k].demo)delete S.plan.template[k];});
  Object.keys(S.plan.overrides).forEach(k=>{if(S.plan.overrides[k]&&S.plan.overrides[k].demo)delete S.plan.overrides[k];});
  save();
}

/* ---- program half marathon ---- */
const dayDiff=(a,b)=>Math.round((pdate(b)-pdate(a))/864e5);
function installProgram(race){
  const sh=dayDiff(PROG_META.race,race);
  Object.keys(S.plan.overrides).forEach(k=>{const o=S.plan.overrides[k];if(o&&(o.demo||o.prog))delete S.plan.overrides[k];});
  PROGRAM.forEach(r=>{
    const d=dstr(addDays(pdate(r[0]),sh));if(S.plan.overrides[d]&&!S.plan.overrides[d].none)return;
    const it={type:r[1],title:r[2],phase:r[6],week:r[7],prog:true};
    if(r[3])it.km=r[3];if(r[4])it.kmText=r[4];if(r[5])it.pace=r[5];
    S.plan.overrides[d]=it;
  });
  S.programId=PID;save();
}
/* hari Minggu terdekat yang memberi waktu 30 minggu penuh */
const RACEQ=(()=>{const m=location.search.match(/[?&]race=(\d{4}-\d{2}-\d{2})/);if(!m||m[1]<=today())return '';try{history.replaceState(null,'',location.pathname+location.hash);}catch(e){}return m[1];})();
function defaultRace(){if(RACEQ)return RACEQ;const n=dayDiff(PROG_META.mulai,PROG_META.race);let d=addDays(new Date(),n);while(d.getDay()!==0)d=addDays(d,1);return dstr(d);}
function removeProgram(withRecords){
  Object.keys(S.plan.overrides).forEach(k=>{const o=S.plan.overrides[k];if(o&&o.prog)delete S.plan.overrides[k];});
  if(withRecords)S.workouts=S.workouts.filter(w=>!w.imp);
  S.programId='dihapus';save();
}
const progItems=()=>Object.keys(S.plan.overrides).filter(k=>S.plan.overrides[k]&&S.plan.overrides[k].prog).sort();
function raceDate(){const ks=progItems(),r=ks.filter(d=>S.plan.overrides[d].phase==='Race Day');return r.length?r[r.length-1]:ks.length?ks[ks.length-1]:PROG_META.race;}
/* ringkasan per minggu program, bahan profil rute */
function progWeeks(){
  const by={},has=new Set(S.workouts.map(w=>w.date));
  progItems().forEach(d=>{const p=S.plan.overrides[d];if(!p.week)return;const w=by[p.week]||(by[p.week]={w:p.week,phase:p.phase,km:0,max:0,runs:0,n:0,done:0,a:d,b:d});w.b=d;w.n++;if(has.has(d))w.done++;if(p.type==='lari'){w.runs++;w.km+=p.km||0;w.max=Math.max(w.max,p.km||0);}});
  return Object.values(by).sort((x,y)=>x.w-y.w);
}
/* posisi hari ini di profil, pecahan antar minggu */
function progPos(ws){const t=today();if(!ws.length||t<ws[0].a)return 0;const i=ws.findIndex(w=>t<=w.b);if(i<0)return ws.length-1;const w=ws[i],k=Math.max(0,dayDiff(w.a,t))/7;return Math.max(0,Math.min(ws.length-1,i-.5+k));}
function progStats(){
  const ks=progItems();if(!ks.length)return null;
  const t=today(),ws=startOfWeek(new Date()),a=dstr(ws),b=dstr(addDays(ws,6));
  const has=d=>S.workouts.some(w=>w.date===d);
  const done=ks.filter(has).length,skipped=ks.filter(d=>!has(d)&&S.plan.overrides[d].skip).length;
  const wkKeys=ks.filter(d=>d>=a&&d<=b),wkDone=wkKeys.filter(has).length;
  const runs=wkKeys.filter(d=>S.plan.overrides[d].type==='lari'&&S.plan.overrides[d].km);
  const planKm=runs.reduce((x,d)=>x+S.plan.overrides[d].km,0),doneKm=runs.filter(has).reduce((x,d)=>x+S.plan.overrides[d].km,0);
  const cur=S.plan.overrides[t]&&S.plan.overrides[t].prog?S.plan.overrides[t]:S.plan.overrides[wkKeys[wkKeys.length-1]]||S.plan.overrides[ks.find(d=>d>=t)]||S.plan.overrides[ks[ks.length-1]];
  const race=raceDate(),days=dayDiff(t,race);
  return{total:ks.length,done,skipped,wkTotal:wkKeys.length,wkDone,planKm,doneKm,phase:cur.phase,week:cur.week,days,race};
}

/* ---- kueri & hitungan ---- */
const weekList=ws=>{const a=dstr(ws),b=dstr(addDays(ws,6));return S.workouts.filter(w=>w.date>=a&&w.date<=b);};
const sumKm=l=>l.reduce((a,w)=>a+(w.distanceKm||0),0);
const sumSec=l=>l.reduce((a,w)=>a+(w.durationSec||0),0);
function goalVal(g,list){
  if(g.metric==='sesi')return list.length;
  if(g.metric==='jarak')return sumKm(list);
  if(g.metric==='durasi')return sumSec(list)/60;
  if(g.metric==='aktivitas')return list.filter(w=>w.type===g.activityType).length;
  return 0;
}
function goalLabel(g){
  if(g.metric==='sesi')return nf0.format(g.target)+' sesi per minggu';
  if(g.metric==='jarak')return nf1.format(g.target)+' km per minggu';
  if(g.metric==='durasi')return nf0.format(g.target)+' menit per minggu';
  return nf0.format(g.target)+' sesi '+typeOf(g.activityType).label+' per minggu';
}
function goalUnit(g){return g.metric==='jarak'?'km':g.metric==='durasi'?'menit':'sesi';}
function planFor(ds){
  const o=S.plan.overrides[ds];
  if(o)return o.none?null:o;
  return S.plan.template[wd(pdate(ds))]||null;
}
const planTarget=p=>[p.min?p.min+' menit':'',p.km?nf1.format(p.km)+' km':(p.kmText||''),p.pace?'pace '+p.pace:''].filter(Boolean).join(' · ');
function streak(){
  const days=new Set(S.workouts.filter(w=>!w.demo).map(w=>w.date));
  let d=new Date();d.setHours(12);
  if(!days.has(dstr(d)))d=addDays(d,-1);
  let n=0;while(days.has(dstr(d))){n++;d=addDays(d,-1);}
  return n;
}
function badges(){
  const real=S.workouts.filter(w=>!w.demo);
  const km=sumKm(real);
  const byWeek={};real.forEach(w=>{const k=dstr(startOfWeek(pdate(w.date)));(byWeek[k]=byWeek[k]||[]).push(w);});
  const maxWeek=Math.max(0,...Object.values(byWeek).map(l=>l.length));
  const types=new Set(real.map(w=>w.type)).size;
  let wk=0;{let d=startOfWeek(new Date());if(!byWeek[dstr(d)])d=addDays(d,-7);while(byWeek[dstr(d)]){wk++;d=addDays(d,-7);}}
  const goalHit=S.goals.some(g=>Object.values(byWeek).some(l=>goalVal(g,l)>=g.target));
  const st=streak();
  return[
    {id:'first',t:'Langkah pertama',d:'Catat 1 latihan',got:real.length>=1,p:Math.min(real.length,1)+'/1'},
    {id:'st3',t:'Tiga hari beruntun',d:'Berlatih 3 hari berturut-turut',got:st>=3,p:Math.min(st,3)+'/3'},
    {id:'w3',t:'Minggu bersemangat',d:'3 sesi dalam satu minggu',got:maxWeek>=3,p:Math.min(maxWeek,3)+'/3'},
    {id:'km10',t:'10 kilometer',d:'Total jarak 10 km',got:km>=10,p:nf1.format(Math.min(km,10))+'/10 km'},
    {id:'km50',t:'50 kilometer',d:'Total jarak 50 km',got:km>=50,p:nf1.format(Math.min(km,50))+'/50 km'},
    {id:'var3',t:'Serba bisa',d:'Coba 3 jenis aktivitas',got:types>=3,p:Math.min(types,3)+'/3'},
    {id:'goal',t:'Target tercapai',d:'Capai satu target mingguan',got:goalHit,p:goalHit?'1/1':'0/1'},
    {id:'wk4',t:'Konsisten 4 minggu',d:'Minimal 1 sesi per minggu, 4 minggu beruntun',got:wk>=4,p:Math.min(wk,4)+'/4'}
  ];
}
