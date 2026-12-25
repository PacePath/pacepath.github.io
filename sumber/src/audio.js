/* ===== Suara: musik latar & efek ketuk. Semuanya disintesis di perangkat, tanpa berkas audio. =====
   Nada efek memakai tangga pentatonik D, kunci yang sama dengan musiknya, jadi selalu selaras. */
/* Musik latar ditunda atas permintaan pemilik. Ubah ke true untuk memasangnya lagi: musik, tombolnya, dan layar pembuka kembali;
   build.py membaca baris ini dan hanya menyertakan audio/musik.mp3 bila true. Efek suara tidak terpengaruh. */
const MUSIK=false;
const AKEY='pacepath.audio';
const AU=(()=>{const d={mute:false,music:true,vol:40};try{return Object.assign(d,JSON.parse(LS.getItem(AKEY)||'{}'));}catch(e){return d;}})();
const auSave=()=>{try{LS.setItem(AKEY,JSON.stringify(AU));}catch(e){}};
const auOff=()=>EMBED||AU.mute;
let AC=null,busM=null,busS=null,mBuf=null,mBufP=null,mSrc=null,mGain=null,greeted=false,lastFx=0;
const fxLog=[];
/* penguat harus mulai dari 0: nilai bawaannya 1 dan bisa lolos satu sampel sebagai bunyi klik */
const env0=c=>{const g=c.createGain();g.gain.value=0;return g;};
const mtof=m=>440*Math.pow(2,(m-69)/12);
const PENTA=[62,64,66,69,71],penta=i=>{i=Math.max(0,Math.round(i));return PENTA[i%5]+12*Math.floor(i/5);};
const MUS=.56;
const volOf=()=>Math.pow(Math.max(0,Math.min(100,AU.vol))/100,1.4);

/* ---- pembentuk bunyi ---- */
function mallet(c,out,m,t,g,len,bright){
  const f=mtof(m);len=len||.5;
  [[1,1,len],[bright?2:3.98,bright?.35:.18,len*.32]].forEach(h=>{const o=c.createOscillator(),a=env0(c);o.type='sine';o.frequency.value=f*h[0];a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g*h[1],t+.006);a.gain.exponentialRampToValueAtTime(.0001,t+h[2]);o.connect(a);a.connect(out);o.start(t);o.stop(t+h[2]+.03);});
}
function noiseBuf(c){const b=c.createBuffer(1,Math.round(c.sampleRate*.4),c.sampleRate),d=b.getChannelData(0);let s=7;for(let i=0;i<d.length;i++){s=(s*16807)%2147483647;d[i]=s/1073741823.5-1;}return b;}
function puff(c,out,t,type,f0,f1,g,len){
  const n=c.createBufferSource(),f=c.createBiquadFilter(),a=env0(c);n.buffer=c._n||(c._n=noiseBuf(c));f.type=type;f.Q.value=type==='bandpass'?1.1:.5;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+len);
  a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+Math.min(.03,len*.3));a.gain.exponentialRampToValueAtTime(.0001,t+len);n.connect(f);f.connect(a);a.connect(out);n.start(t);n.stop(t+len+.02);
}
/* daftar efek: (konteks, keluaran, waktu, nada) */
const FX={
  tick:(c,o,t)=>mallet(c,o,81,t,.10,.09),
  nav:(c,o,t,i)=>{mallet(c,o,penta(i+3),t,.17,.34);mallet(c,o,penta(i+5),t+.055,.10,.3);},
  note:(c,o,t,i)=>mallet(c,o,penta(i),t,.17,.42),
  scrub:(c,o,t,i)=>mallet(c,o,penta(i),t,.075,.16),
  on:(c,o,t)=>{mallet(c,o,69,t,.14,.18);mallet(c,o,76,t+.07,.14,.26);},
  off:(c,o,t)=>{mallet(c,o,71,t,.13,.18);mallet(c,o,64,t+.07,.12,.24);},
  open:(c,o,t)=>{puff(c,o,t,'bandpass',500,1900,.07,.16);mallet(c,o,74,t+.03,.12,.3);},
  close:(c,o,t)=>{puff(c,o,t,'bandpass',1500,420,.055,.14);mallet(c,o,62,t+.02,.10,.18);},
  swish:(c,o,t)=>puff(c,o,t,'bandpass',700,2600,.34,.17),
  start:(c,o,t)=>[62,69,74].forEach((m,i)=>mallet(c,o,m,t+i*.09,.19,.5,true)),
  pause:(c,o,t)=>[69,64].forEach((m,i)=>mallet(c,o,m,t+i*.09,.16,.34)),
  finish:(c,o,t)=>[74,71,69,74].forEach((m,i)=>mallet(c,o,m,t+i*.1,.17,.55,true)),
  success:(c,o,t)=>[62,66,69,74,78].forEach((m,i)=>mallet(c,o,m,t+i*.075,.17,.7,true)),
  fanfare:(c,o,t)=>{[62,66,69,74,69,74,78,81].forEach((m,i)=>mallet(c,o,m,t+i*.095,.17,.7,true));[62,66,69,74].forEach(m=>mallet(c,o,m+12,t+.82,.07,1.5,true));puff(c,o,t+.78,'highpass',5000,9000,.035,.6);},
  drop:(c,o,t)=>[66,62,57].forEach((m,i)=>mallet(c,o,m,t+i*.08,.14,.3)),
  error:(c,o,t)=>[57,56].forEach((m,i)=>mallet(c,o,m,t+i*.11,.15,.2)),
  bell:(c,o,t)=>[78,74,78,74].forEach((m,i)=>mallet(c,o,m,t+i*.17,.2,.8,true)),
  spark:(c,o,t)=>[74,78,81,86].forEach((m,i)=>mallet(c,o,m,t+i*.05,.09,.45)),
  hello:(c,o,t)=>[62,69,71,74,81].forEach((m,i)=>mallet(c,o,m,t+i*.11,.15,.9,true))
};

/* ---- musik: 32 birama asli, 128 ketuk per menit, dirender sekali lalu diulang ----
   0-7 dorongan awal, 8-15 melodi, 16-19 jeda menanjak, 20-31 puncak */
const BEAT=60/128,BAR=BEAT*4,LOOP=BAR*32;
function compose(c,out){
  const bus=(g,to)=>{const n=c.createGain();n.gain.value=g;n.connect(to||out);return n;};
  const filt=(ty,f,q,to)=>{const n=c.createBiquadFilter();n.type=ty;n.frequency.value=f;n.Q.value=q||.7;n.connect(to);return n;};
  /* lebih terang di atas, lebih ramping di dada: terasa lincah tanpa harus keras */
  {const hi=c.createBiquadFilter(),lo=c.createBiquadFilter();hi.type='highshelf';hi.frequency.value=2400;hi.gain.value=7;lo.type='peaking';lo.frequency.value=240;lo.Q.value=.8;lo.gain.value=-4;hi.connect(lo);lo.connect(out);out=hi;}
  const pump=bus(1),dry=bus(1,pump),dl=c.createDelay(1),fb=bus(.34,dl),wet=bus(.26,pump);dl.delayTime.value=BEAT*.75;dry.connect(dl);dl.connect(fb);dl.connect(wet);
  const stab=filt('lowpass',2300,1.2,dry),pad=filt('lowpass',1500,.6,pump),bassF=filt('lowpass',720,2.5,pump),lead=filt('lowpass',3600,.8,dry);
  const tone=(to,ty,f,a,len,g,det)=>{const o=c.createOscillator(),e=env0(c);o.type=ty;o.frequency.value=f;o.detune.value=det||0;e.gain.setValueAtTime(0,a);e.gain.linearRampToValueAtTime(g,a+.008);e.gain.setValueAtTime(g,a+len*.45);e.gain.linearRampToValueAtTime(0,a+len);o.connect(e);e.connect(to);o.start(a);o.stop(a+len+.02);};
  const kick=(a,g)=>{const o=c.createOscillator(),e=env0(c);o.frequency.setValueAtTime(165,a);o.frequency.exponentialRampToValueAtTime(48,a+.1);e.gain.setValueAtTime(0,a);e.gain.linearRampToValueAtTime(g,a+.003);e.gain.exponentialRampToValueAtTime(.001,a+.24);o.connect(e);e.connect(out);o.start(a);o.stop(a+.26);puff(c,out,a,'highpass',3000,2500,g*.16,.02);
    pump.gain.setValueAtTime(.42,a);pump.gain.linearRampToValueAtTime(1,a+BEAT*.62);};
  const clap=(a,g)=>[0,.011,.024].forEach((d,k)=>puff(c,out,a+d,'bandpass',1700,1300,g*(k===2?1:.6),k===2?.14:.03));
  const hat=(a,g,l)=>puff(c,out,a,'highpass',7500,8200,g,l);
  /* Bm - G - D - A */
  const CH=[[35,59,62,66,69],[31,59,62,67,71],[38,57,62,66,69],[33,57,61,64,69]];
  const SB=[0,.75,1.5,2.5,3.25],AR=[1,3,2,4,3,1,4,2];
  /* melodi: [birama relatif, ketuk, nada, panjang] */
  const M1=[[0,0,74,.75],[0,.75,78,.75],[0,1.5,81,1],[0,2.5,78,.5],[0,3,76,1],[1,0,74,1.5],[1,1.5,71,.5],[1,2,74,1],[1,3,76,1],[2,0,78,.75],[2,.75,78,.75],[2,1.5,76,1],[2,2.5,74,.5],[2,3,69,1],[3,0,76,1.5],[3,1.5,74,.5],[3,2,73,1],[3,3,76,1]];
  const M2=[[0,0,83,.75],[0,.75,81,.75],[0,1.5,78,1],[0,2.5,81,.5],[0,3,83,1],[1,0,86,1.5],[1,1.5,83,.5],[1,2,81,1],[1,3,78,1],[2,0,81,.75],[2,.75,78,.75],[2,1.5,74,1],[2,2.5,76,.5],[2,3,78,1],[3,0,81,1.5],[3,1.5,78,.5],[3,2,76,2]];
  for(let b=0;b<32;b++){
    const t=b*BAR+.02,ch=CH[b%4],brk=b>=16&&b<20,full=b>=20,mel=b>=8&&b<16;
    if(!brk)for(let k=0;k<4;k++)kick(t+k*BEAT,.4);else if(b===16)kick(t,.34);
    if(!brk&&b>=2)[1,3].forEach(k=>clap(t+k*BEAT,.26));
    if(b===7||b===15||b===31)[3.25,3.5,3.75].forEach(k=>clap(t+k*BEAT,.15));
    if(!brk)for(let k=0;k<4;k++)hat(t+(k+.5)*BEAT,.15,.09);
    if(b>=4&&!brk)for(let k=0;k<16;k++)if(k%4!==2)hat(t+k*BEAT/4,k%4?.045:.07,.035);
    if(brk){const n=b<18?4:b<19?8:16;for(let k=0;k<n;k++)puff(c,out,t+k*BAR/n,'bandpass',1500+400*(b-16),1900+400*(b-16),.05+.03*(b-16)+.05*k/n,.07);}
    if(b===19)puff(c,out,t,'highpass',1200,9000,.16,BAR*.98);
    if(b===0||b===8||b===20)puff(c,out,t,'highpass',5200,6500,.17,.9);
    /* bas lompat oktaf di antara ketukan */
    if(!brk)for(let k=0;k<4;k++){tone(bassF,'sawtooth',mtof(ch[0]),t+k*BEAT,BEAT*.42,.13);tone(bassF,'sawtooth',mtof(ch[0]+12),t+(k+.5)*BEAT,BEAT*.44,.17);}else tone(bassF,'triangle',mtof(ch[0]+12),t,BAR*.96,.16);
    ch.slice(1).forEach(m=>[-7,7].forEach(d=>{tone(pad,'sawtooth',mtof(m),t,BAR*1.02,brk?.02:.012,d);if(!brk)SB.forEach(p=>tone(stab,'sawtooth',mtof(m),t+p*BEAT,BEAT*.3,full?.034:.029,d));}));
    for(let k=0;k<8;k++)if(b>=4||k%2)mallet(c,dry,ch[AR[(k+b)%8]]+12+(brk&&k>3?12:0),t+k*BEAT/2,brk?.11:.075,.32,true);
    if(mel||full)(full&&b>=24&&b<28||mel&&b<12||b>=20&&b<24?M1:M2).filter(n=>n[0]===b%4).forEach(n=>{const a=t+n[1]*BEAT,l=n[2+1]*BEAT*.92;tone(lead,'square',mtof(n[2]),a,l,full?.052:.044,-5);tone(lead,'sawtooth',mtof(n[2]),a,l,full?.054:.046,6);if(full)tone(lead,'sawtooth',mtof(n[2]-12),a,l,.036,0);});
  }
}
function renderMusic(){
  if(mBufP)return mBufP;
  mBufP=(async()=>{
    /* di situs: berkas siap putar (hasil render compose), jauh lebih cepat daripada merender di ponsel */
    if(window.PP_SITE)try{
      const x=await fetch('../audio/musik.mp3');if(x.ok){const a=await x.arrayBuffer();if(auInit()){const b=await new Promise((ok,no)=>{const p=AC.decodeAudioData(a,ok,no);if(p&&p.catch)p.catch(no);});b._ls=.3;return mBuf=b;}}
    }catch(e){}
    const SR=24000,N=Math.round(LOOP*SR),OC=window.OfflineAudioContext||window.webkitOfflineAudioContext,c=new OC(1,N+SR*2,SR);
    compose(c,c.destination);
    const r=await new Promise((ok,no)=>{c.oncomplete=e=>ok(e.renderedBuffer);const p=c.startRendering();if(p&&p.catch)p.catch(no);}),d=r.getChannelData(0),b=c.createBuffer(1,N,SR),o=b.getChannelData(0);
    o.set(d.subarray(0,N));for(let i=N;i<d.length;i++)o[i-N]+=d[i]; /* gema akhir disambung ke awal supaya ulangannya mulus */
    return mBuf=b;
  })();
  mBufP.catch(()=>{mBufP=null;});return mBufP;
}

/* ---- pemutar ---- */
function auInit(){
  if(AC)return AC;try{AC=new(window.AudioContext||window.webkitAudioContext)();}catch(e){return null;}
  const lim=AC.createDynamicsCompressor();lim.threshold.value=-14;lim.ratio.value=12;lim.attack.value=.002;lim.release.value=.12;lim.connect(AC.destination);
  busM=AC.createGain();busS=AC.createGain();busM.connect(lim);busS.connect(lim);auLevels();return AC;
}
function auLevels(){if(!AC)return;const v=volOf(),t=AC.currentTime;busM.gain.setTargetAtTime(v*MUS,t,.05);busS.gain.setTargetAtTime(v*1.2,t,.02);}
/* musik berhenti saat pencatat waktu berjalan, supaya tidak bertabrakan dengan lagu lari pengguna */
const musicWanted=()=>MUSIK&&!auOff()&&AU.music&&!document.hidden&&!(TS&&TS.active);
let mTok=0;
async function musicSync(){
  if(!AC||AC.state!=='running')return;const tok=++mTok;
  if(musicWanted()){
    if(mSrc)return;let b;try{b=await renderMusic();}catch(e){return;}
    if(tok!==mTok||mSrc||!musicWanted())return;
    mSrc=AC.createBufferSource();mSrc.buffer=b;mSrc.loop=true;const ls=b._ls||0;mSrc.loopStart=ls;mSrc.loopEnd=ls+LOOP;mGain=AC.createGain();const t=AC.currentTime;mGain.gain.setValueAtTime(0,t);mGain.gain.linearRampToValueAtTime(1,t+1.2);mSrc.connect(mGain);mGain.connect(busM);mSrc.start(t,ls);renderSide();
  }else if(mSrc){
    const s=mSrc,g=mGain,t=AC.currentTime;mSrc=mGain=null;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+(document.hidden?.08:.7));s.stop(t+.8);renderSide();
  }
}
function sfx(name,i){
  if(auOff()||!S||!S.profile.sound||!FX[name]||!AC)return;
  const n=performance.now();if(n-lastFx<(name==='scrub'?55:35))return;lastFx=n;
  const go=()=>{try{FX[name](AC,busS,AC.currentTime+.004,i||0);}catch(e){}};
  fxLog.push(name);if(fxLog.length>60)fxLog.shift();
  if(AC.state==='running')go();else AC.resume().then(go).catch(()=>{});
}
/* Musik dimulai begitu aplikasi dibuka bila browser mengizinkan (terpasang, datang dari halaman depan, atau sering dipakai).
   Bila tidak, layar pembuka meminta satu ketukan, karena tanpa itu browser menahan semua suara. */
function auUnlock(){
  if(auOff()||!auInit())return;
  const ready=()=>{if(AC.state!=='running')return;greeted=true;splashOff();musicSync();};
  if(AC.state==='running')ready();else AC.resume().then(ready).catch(()=>{});
}
['pointerup','keydown'].forEach(ev=>document.addEventListener(ev,e=>{if(e.target.closest&&e.target.closest('[data-quiet]'))return;if(!greeted||(AC&&AC.state!=='running'))auUnlock();},{capture:true,passive:true}));
document.addEventListener('visibilitychange',()=>musicSync());
let splashEl=null,splashT=0;
function splashOff(){
  if(!splashEl)return;const e=splashEl;splashEl=null;clearTimeout(splashT);e.classList.add('out');setTimeout(()=>e.remove(),reduceMotion?0:520);
}
function splash(){
  try{if(sessionStorage.getItem('pacepath.splash'))return;sessionStorage.setItem('pacepath.splash','1');}catch(e){}
  const e=splashEl=document.createElement('div');e.id='splash';e.setAttribute('role','dialog');e.setAttribute('aria-label','PacePath');
  e.innerHTML='<div class="sp-in"><img alt="" src="'+$('#brand-mark').src+'"><p class="sp-w" data-u>PacePath</p><svg viewBox="0 0 320 90" aria-hidden="true"><path class="sp-r" pathLength="1" d="M4 74C30 74 34 40 62 44s30 30 56 22 26-46 54-42 26 36 52 32 30-40 58-44c14-2 24 2 34 8"/><circle class="sp-d" r="8"/></svg><button type="button" class="sp-b">'+ic('play')+'<span>Ketuk untuk mulai</span></button><button type="button" class="sp-q" data-quiet>Masuk tanpa musik</button></div>';
  e.addEventListener('click',x=>{if(x.target.closest('[data-quiet]')){AU.music=false;auSave();renderSide();if(ui.view==='profil')rerender();}splashOff();});
  document.body.appendChild(e);$('.sp-b',e).focus({preventScroll:true});splashT=setTimeout(splashOff,7000);
}
function auBoot(){
  if(!MUSIK||auOff()||!AU.music||!(window.AudioContext||window.webkitAudioContext)||!(window.OfflineAudioContext||window.webkitOfflineAudioContext))return;
  if(musicWanted())renderMusic();
  auInit();if(!AC)return;auUnlock();
  setTimeout(()=>{if(AC.state!=='running'&&musicWanted()&&!greeted)splash();},260);
}

/* bunyi menurut bagian yang diketuk */
const idx=n=>Array.prototype.indexOf.call(n.parentNode.children,n);
document.addEventListener('click',e=>{
  const q=s=>e.target.closest(s);let n;
  if(q('#splash,[data-act="music"],[data-act="audio"],[data-act^="t"][data-act$="t"],[data-act="tPause"],[data-act="tResume"],[data-act="tFinish"],button[type="submit"]')&&!q('[data-act="target"]'))return;
  if(n=q('.nav-b'))return sfx('nav',idx(n));
  if(n=q('.hm[data-t]'))return sfx('note',2+2*((n.className.match(/\bl(\d)/)||[0,0])[1]));
  if(n=q('.rd-bars button'))return sfx('note',Math.round(parseFloat(n.firstChild.style.height)/12));
  if(n=q('.bargrp')){const b=n.querySelector('.cbar');return sfx('note',b?Math.round((+b.getAttribute('height')||0)/24):3);}
  if(n=q('.dayb,.daycard'))return sfx('note',1+idx(n));
  if(n=q('.calday'))return sfx('note',1+idx(n)%7);
  if(n=q('.tile,.mt,.fchip,.seg button'))return sfx('note',3+idx(n));
  if(q('[data-go],[data-act="weekPrev"],[data-act="weekNext"],[data-act="calPrev"],[data-act="calNext"],[data-act="toTop"]'))return sfx('swish');
  if(q('[data-close],[data-r="0"]'))return sfx('close');
  if(n=q('[data-r="1"]'))return sfx(n.classList.contains('danger')?'drop':'on');
  if(q('.quote'))return sfx('spark');
  if(q('.badge'))return sfx('spark');
  if(q('.wcard,.hrec,[data-act="addGoal"],[data-act="addProgram"],[data-act="remAdd"]'))return sfx('open');
  if(q('button,a,summary'))return sfx('tick');
},true);
document.addEventListener('change',e=>{if(e.target.matches('.switch input,.check input')&&!['music','sound'].includes(e.target.dataset.chg))sfx(e.target.checked?'on':'off');},true);

function auBtn(){const b=$('#au-btn');if(!b)return;if(EMBED){b.remove();return;}b.innerHTML=ic(AU.mute?'mute':'vol');b.setAttribute('aria-label',AU.mute?'Nyalakan suara':'Matikan suara');b.setAttribute('aria-pressed',String(!AU.mute));}
function musicToggle(){
  if(AU.mute){AU.mute=false;AU.music=true;}else AU.music=!AU.music;
  auSave();auBtn();if(AU.music){auUnlock();}musicSync();renderSide();if(ui.view==='profil')rerender();
}
function auToggle(){
  AU.mute=!AU.mute;auSave();auBtn();
  if(AU.mute){musicSync();}else{auUnlock();lastFx=0;sfx('on');}
  if(ui.view==='profil')rerender();toast(AU.mute?'Suara dimatikan.':'Suara dinyalakan.');
}
function audioCardHTML(){
  if(EMBED)return '';
  const sw=(k,t,d,on)=>'<label class="row-sw"><span>'+t+'<small>'+d+'</small></span><span class="switch"><input type="checkbox" data-chg="'+k+'"'+(on?' checked':'')+'><span></span></span></label>';
  return '<section class="card au-card'+(AU.mute?' muted':'')+'"><div class="card-h"><h2>Suara</h2><button class="btn soft sm" type="button" data-act="audio">'+ic(AU.mute?'mute':'vol')+(AU.mute?'Nyalakan':'Matikan semua')+'</button></div>'+
    (MUSIK?sw('music','Musik latar','Diputar saat aplikasi dibuka, berhenti saat pencatat waktu berjalan.',AU.music):'')+sw('sound','Efek suara dan getar','Bunyi singkat saat mengetuk, menyimpan, dan mencapai target.',S.profile.sound)+
    '<label class="fld"><span class="lbl">Volume</span><span class="vol">'+ic('mute')+'<input type="range" min="5" max="100" step="5" value="'+AU.vol+'" data-vol aria-label="Volume">'+ic('vol')+'</span></label></section>';
}
document.addEventListener('input',e=>{if(!e.target.matches('[data-vol]'))return;AU.vol=+e.target.value;auSave();auInit();auLevels();sfx('scrub',Math.round(AU.vol/12));});

/* ===== kartu kecil di bilah sisi: pelari di rute dan pemutar musik ===== */
function renderSide(){
  const el=$('#side-x');if(!el||!S)return;
  const ps=progStats(),on=!!mSrc,want=!AU.mute&&AU.music;let top;
  if(ps){
    const ws=progWeeks(),k=ws.length>1?progPos(ws)/(ws.length-1):0,x=16+k*148,y=v=>58-13*Math.sin(v/174*7.2+.6)-v*.07;
    let d='';for(let i=-10;i<=182;i+=6)d+=(i>-10?'L':'M')+(i+7)+' '+y(i).toFixed(1);
    const yy=y(x-7);
    top='<button type="button" class="sx-run" data-act="go" data-v="program" aria-label="'+(ps.days>0?ps.days+Q(' hari menuju lomba',' days to race day'):Q('Menuju Race Day','Road to race day'))+'"><span class="sx-t" data-u><b>'+(ps.days>0?ps.days:ps.days===0?Q('Hari ini!','Today!'):Q('Selesai','Done'))+'</b>'+(ps.days>0?Q('hari lagi','days to go'):'')+'</span><svg viewBox="0 0 188 84" aria-hidden="true"><circle class="sx-sun" cx="128" cy="17" r="11"/><path class="sx-h2" d="M0 60Q40 30 84 52T188 38V84H0z"/><path class="sx-h1" d="'+d+'L190 84L-3 84z"/><path class="sx-p" d="'+d+'"/><path class="sx-f" d="M167 '+y(160).toFixed(1)+'v-24l13 5.5-13 5.5"/><g class="sx-m" transform="translate('+x.toFixed(1)+' '+(yy-13).toFixed(1)+')"><circle r="12"/><svg x="-8" y="-8" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+ICONS.run+'</svg></g></svg></button>';
  }else top='<button type="button" class="sx-run sx-e" data-act="addProgram"><b>Punya tanggal lomba?</b><span>Susun jadwal 30 minggu</span></button>';
  const mus=EMBED||!MUSIK?'':'<button type="button" class="sx-mus'+(on?' on':'')+'" data-act="music" aria-pressed="'+want+'" aria-label="'+(want?'Matikan musik':'Nyalakan musik')+'"><span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span>Musik</span>'+ic(want?'pause':'play')+'</button>';
  const h=top+mus;if(el._h!==h){el._h=h;el.innerHTML=h;}
}
