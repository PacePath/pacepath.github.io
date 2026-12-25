const {JSDOM,VirtualConsole}=require('jsdom');
const fs=require('fs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace(/<link[^>]*fonts[^>]*>/g,'');
const errors=[];
const vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push('JSDOM:'+(e.detail&&e.detail.stack||e.message)));vc.on('error',e=>errors.push('ERR:'+e));
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.test/',virtualConsole:vc,beforeParse(w){w.localStorage.setItem('pacepath.lang',process.env.LT||'id');
  w.matchMedia=w.matchMedia||(q=>({matches:false,addEventListener(){},removeEventListener(){}}));
  w.HTMLCanvasElement.prototype.getContext=()=>null;
  w.Element.prototype.scrollTo=function(){};w.Element.prototype.scrollIntoView=function(){};
  w.addEventListener('error',e=>errors.push('WIN:'+e.message));
}});
const w=dom.window,d=w.document;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const $=s=>d.querySelector(s),$$=s=>[...d.querySelectorAll(s)];
const click=e=>e.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
const log=(...a)=>console.log(...a);
const IDW=/\b(yang|dan|untuk|dengan|atau|tidak|sudah|belum|akan|kamu|kamu|ini|itu|dari|pada|hari|minggu|latihan|catat|simpan|hapus|batal|pilih|isi|jam|menit|jarak|target|rencana|pengingat|data|tanggal|semua|ada|bisa|lagi|saja|mulai|selesai|lihat|ubah|tambah|tampilan|sesi|riwayat|beranda|tutup|salin|dihitung|dicatat|durasi|langkah|catatan|rute|jenis|nama|aktivitas|program|jadwal|kemajuan|bulan|sampai|setiap|tanpa|jika|bukan|harus|angka|lebih|besar|periksa|kembali|dilewati|istirahat|ketuk|atur|buang|lanjut|jeda|siap|berjalan|dijeda|tersimpan|dihapus|dipulihkan|diizinkan|ditolak|notifikasi|izin|suara|getar|terang|gelap|otomatis|lencana|diraih|tahun|kemarin|selamat|pagi|siang|sore|malam|semangat|teman|baru|pertama|terakhir|bagus|kerja|mingguan|tercapai|sisa|tombol|gambar|menunggu|diimpor|diisi|kalori|intensitas|ringan|sedang|berat)\b/i;
const LEFT=new Set();
function sweep(){
  const wk=d.createTreeWalker(d.body,w.NodeFilter.SHOW_TEXT|w.NodeFilter.SHOW_ELEMENT);let n;
  while((n=wk.nextNode())){
    if(n.nodeType===3){const p=n.parentNode;if(!p||['SCRIPT','STYLE'].includes(p.nodeName)||p.closest('[data-u]'))continue;const t=n.nodeValue.trim();if(t&&IDW.test(t))LEFT.add(t.slice(0,200));}
    else{if(n.closest&&n.closest('[data-u]'))continue;for(const a of ['placeholder','aria-label','title','alt']){const v=n.getAttribute&&n.getAttribute(a);if(v&&IDW.test(v))LEFT.add('['+a+'@'+n.nodeName+'.'+(n.getAttribute('class')||'')+'] '+v.slice(0,200));}}
  }
}
setInterval(sweep,30);

(async()=>{
  await sleep(300);
  log('view beranda text ok:',$('#v-beranda').textContent.includes('Hari ini'), 'onboarding:',!!$('.welcome'));
  // onboarding
  const f=$('.welcome').closest('.sheet').querySelector('form');f.elements.n.value='Dina';f.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
  await sleep(300);
  log('greeting name:',$('#v-beranda .hello').textContent.replace(/\s+/g,' '));
  const S0=w.__fittrack.S();
  log('workouts',S0.workouts.length,'plan items',Object.keys(S0.plan.overrides).length,'programId',S0.programId,'demo?',S0.workouts.some(x=>x.demo));
  log('home program card:',$('#v-beranda').textContent.replace(/\s+/g,' ').match(/(Menuju Race Day|On the way to Race Day).{0,200}/)[0]);
  log('today:',$('#v-beranda .plan-row')?$('#v-beranda .plan-row').textContent.replace(/\s+/g,' '):'none');
  // timer flow
  click($(`.nav-b[data-v=catat]`));await sleep(50);
  click($('[data-act=pickType][data-type=lari]'));
  click($('[data-act=tStart]'));await sleep(1300);
  log('timer clock:',$('#clock').textContent,'state',$('.timer').dataset.state);
  click($('[data-act=tPause]'));await sleep(50);log('paused',$('.timer').dataset.state);
  click($('[data-act=tResume]'));await sleep(50);
  click($('[data-act=tFinish]'));await sleep(100);
  log('review form:',!!$('#rev-host form'),'minutes field',$('#rev-host form').elements.m.value,'sec',$('#rev-host form').elements.s.value);
  // submit invalid first (no distance, but duration 1s present => valid). set dist
  const form=$('#rev-host form');
  form.elements.h.value='';form.elements.m.value='32';form.elements.s.value='10';form.elements.dist.value='5,2';
  form.dispatchEvent(new w.Event('input',{bubbles:true}));
  log('calc:',form.querySelector('[data-calc]').textContent);
  form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
  await sleep(300);
  log('success sheet:',!!$('.success'),$('.sheet-body').textContent.replace(/\s+/g,' ').slice(0,200));
  click($('[data-x=hist]'));await sleep(300);
  log('history items:',$$('#v-riwayat .wcard').length,'sumline',$('#v-riwayat .sumline')&&$('#v-riwayat .sumline').textContent.replace(/\s+/g,' '));
  // manual invalid
  click($('.nav-b[data-v=catat]'));await sleep(50);
  click($('[data-act=setMode][data-mode=manual]'));await sleep(50);
  click($('[data-act=pickType][data-type=kekuatan]'));await sleep(50);
  let mf=$('#man-host form');mf.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));await sleep(50);
  log('error summary:',$('#man-host .err-sum').textContent,'|',$('#man-host [data-err=dur]').textContent);
  mf.elements.m.value='40';mf.elements.kind.value='Inti';
  mf.querySelector('input[name=intensity][value=sedang]').click();
  mf.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));await sleep(300);
  log('saved strength:',!!$('.success'));
  click($('[data-x=again]'));await sleep(100);
  // charts
  click($('.nav-b[data-v=riwayat]'));await sleep(50);
  for(const t of ['kalender','kemajuan']){click($(`[data-act=histTab][data-tab=${t}]`));await sleep(50);}
  for(const m of ['jarak','durasi','sesi','pace']){click($(`[data-act=metric][data-m=${m}]`));await sleep(50);log('chart',m,!!$('#chart-host svg'),$('#chart-host .readout')&&$('#chart-host .readout').textContent);}
  const ci=$('#chart-host [data-i="2"]');if(ci)click(ci);
  click($('[data-act=histTab][data-tab=kalender]'));await sleep(50);click($('.calday.has'));await sleep(50);log('cal day panel:',!!$('#v-riwayat .card .wcard'));
  click($('[data-act=histTab][data-tab=daftar]'));await sleep(50);
  click($('[data-act=fType][data-type=lari]'));await sleep(50);log('filter lari count',$$('#v-riwayat .wcard').length);
  // detail + delete + undo
  click($('#v-riwayat .wcard'));await sleep(80);log('detail:',$('.rd').textContent.replace(/\s+/g,' ').slice(0,160));
  click($('[data-x=del]'));await sleep(80);click($('[data-r="1"]'));await sleep(300);log('toast:',$('.toast')&&$('.toast').textContent);
  click($('.toast-act'));await sleep(100);
  click($('.nav-b[data-v=program]'));await sleep(50);log('program head:',!!$('.prog-card'));
  click($$('.daycard')[6]);await sleep(80);log('day menu:',$$('.sheet [data-x]').map(b=>b.dataset.x).join(','));click($('.sheet [data-x=skip]')||$('.scrim'));await sleep(100);
  // program
  click($('.nav-b[data-v=program]'));await sleep(50);
  click($$('.daycard')[3]);await sleep(80);log('day menu buttons',$$('.sheet [data-x]').map(b=>b.dataset.x).join(','));
  click($('.sheet [data-x=edit]'));await sleep(150);
  const pf=$('.sheet form');pf.elements.min.value='45';pf.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));await sleep(150);
  click($('[data-act=progTab][data-tab=target]'));await sleep(50);log('goals cards',$$('.goal-card').length);
  click($('[data-act=addGoal]'));await sleep(80);const gf=$('.sheet form');gf.elements.metric.value='durasi';gf.elements.target.value='100';gf.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));await sleep(100);log('goals after',$$('.goal-card').length);
  // profil
  click($('.nav-b[data-v=profil]'));await sleep(50);
  click($('[data-act=exportData]'));await sleep(80);log('export json starts:',$('.sheet textarea').value.slice(0,40));
  click($('[data-f=csv]'));log('csv head:',$('.sheet textarea').value.split('\n')[0]);
  click($('.sheet [data-close]'));await sleep(300);
  click($('[data-act=remAdd]'));await sleep(80);
  const rf=$('.sheet form');rf.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));await sleep(100);log('consent sheet:',!!$('[data-x=in]'));
  click($('[data-x=in]'));await sleep(300);log('reminders:',$$('.rem').length);
  click($('[data-act=theme][data-t=dark]'));await sleep(50);log('theme attr',d.documentElement.dataset.theme);
  
  click($('.nav-b[data-v=beranda]'));await sleep(100);log('home ring/gc:',!!$('.ring'),'goals',w.__fittrack.S().goals.length);
  log('ERRORS:',errors.length?errors:'none');
  sweep();console.log('LEFTOVER',LEFT.size);[...LEFT].forEach(x=>console.log(' *',x));
  process.exit(0);
})().catch(e=>{console.log('TEST FAIL',e.stack);console.log(errors);process.exit(1);});
