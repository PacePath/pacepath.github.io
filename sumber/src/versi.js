/* ===== Versi baru: periksa sendiri, lalu muat ulang saat aman =====
   Aman = tidak sedang mencatat latihan, tidak ada lembar terbuka, tidak ada isian yang belum disimpan, dan layar tidak sedang dipakai. */
const VER=window.PP_VER||'',VKEY='pacepath.versi';
let vBaru='',vCek=0,vSentuh=0;
const vIsian=new Set();
['pointerdown','keydown','wheel','touchmove'].forEach(n=>document.addEventListener(n,()=>{vSentuh=performance.now();},{capture:true,passive:true}));
document.addEventListener('input',e=>{vSentuh=performance.now();if(e.target.matches('input,textarea,select')&&!e.target.matches('[data-chg],[data-vol]'))vIsian.add(e.target);},true);
function vAman(){
  if(TS.active||TS.review||sheetStack.length||document.fullscreenElement)return false;
  vIsian.forEach(n=>{if(!n.isConnected)vIsian.delete(n);});if(vIsian.size)return false;
  return document.hidden||!vSentuh||performance.now()-vSentuh>8000;
}
/* pasang dulu simpanan luring versi baru, supaya muat ulang tidak mengambil simpanan lama */
async function vPasang(){
  const reg=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();if(!reg)return;
  await reg.update();const w=reg.installing||reg.waiting;if(!w)return;
  await new Promise(ok=>{const f=()=>{if(w.state==='activated'||w.state==='redundant')ok();};w.addEventListener('statechange',f);f();});
}
async function vPeriksa(){
  if(vBaru||Date.now()-vCek<60000)return;vCek=Date.now();
  let v;try{const x=await fetch('../sw.js',{cache:'no-store'});if(!x.ok)return;v=((await x.text()).match(/const C='pacepath-(\w+)'/)||[])[1];}catch(e){return;}
  if(!v||v===VER)return;
  /* sudah dicoba tetapi belum berhasil: tunggu 10 menit, jangan memuat ulang terus-menerus */
  try{const o=JSON.parse(sessionStorage.getItem(VKEY)||'{}');if(o.v===v&&Date.now()-o.t<6e5)return;}catch(e){return;}
  vBaru=v;
  try{await Promise.race([vPasang(),new Promise(ok=>setTimeout(ok,20000))]);}catch(e){}
  (function tunggu(){
    if(!vAman()){setTimeout(tunggu,1500);return;}
    try{sessionStorage.setItem(VKEY,JSON.stringify({v,t:Date.now()}));}catch(e){return;}
    location.reload();
  })();
}
function vMulai(){
  if(!VER||EMBED)return;
  try{const o=JSON.parse(sessionStorage.getItem(VKEY)||'{}');if(o.v===VER){sessionStorage.removeItem(VKEY);toast(Q('PacePath sudah diperbarui ke versi terbaru.','PacePath has been updated to the latest version.'));}}catch(e){}
  vPeriksa();setInterval(vPeriksa,9e5);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)vPeriksa();});
  window.addEventListener('pageshow',e=>{if(e.persisted)vPeriksa();});
  window.addEventListener('online',vPeriksa);
}

