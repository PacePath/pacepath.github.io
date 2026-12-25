const {JSDOM}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace(/<link[^>]*fonts[^>]*>/g,'');
const server={row:null,users:{}};
function mockFetch(url,opts){
  opts=opts||{};const u=new URL(url);const p=u.pathname+u.search;
  const ok=(j,s)=>Promise.resolve({ok:(s||200)<400,status:s||200,json:()=>Promise.resolve(j)});
  if(p.startsWith('/auth/v1/token?grant_type=refresh_token'))return ok({access_token:'tok',refresh_token:'r2',expires_in:3600,user:{id:'u1',email:'a@b.c'}});
  if(p.startsWith('/auth/v1/token?grant_type=password'))return ok({access_token:'tok',refresh_token:'r2',expires_in:3600,user:{id:'u1',email:'a@b.c'}});
  if(p.startsWith('/rest/v1/pacepath_data')&&(!opts.method||opts.method==='GET'))return ok(server.row?[{data:server.row}]:[]);
  if(p.startsWith('/rest/v1/pacepath_data')&&opts.method==='POST'){server.row=JSON.parse(opts.body).data;return ok(null,201);}
  return ok({msg:'nf'},404);
}
function boot(){
  const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.test/',beforeParse(w){
    w.localStorage.setItem('pacepath.lang','id');if(!global.__first){global.__first=1;w.localStorage.setItem('fittrack.v1',require('fs').readFileSync(__dirname+'/hasil/data_rekaan.json','utf8'));}
    w.localStorage.setItem('pacepath.sync',JSON.stringify({url:'https://m.supabase.co',key:'k'.repeat(40),refresh:'r',uid:'u1',email:'a@b.c',exp:0}));
    w.matchMedia=q=>({matches:false,addEventListener(){},removeEventListener(){}});w.HTMLCanvasElement.prototype.getContext=()=>null;w.Element.prototype.scrollTo=function(){};w.fetch=mockFetch;}});
  return dom.window;
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const chk=(n,c)=>console.log(c?'PASS':'FAIL',n);
(async()=>{
  const A=boot();await sleep(2500);
  const sa=()=>A.__fittrack.S();
  chk('A pushed initial',server.row&&Object.keys(server.row.workouts).length>0);
  const n0=Object.keys(server.row.workouts).length;
  sa().workouts.push({id:'w1',type:'lari',date:'2026-12-18',durationSec:1800,distanceKm:5,notes:'dari A',source:'manual'});
  sa().workouts.push({id:'w2',type:'jalan',date:'2026-12-17',durationSec:1200,distanceKm:2,notes:'w2',source:'manual'});
  sa().workouts.push({id:'w3',type:'jalan',date:'2026-12-16',durationSec:1200,distanceKm:2,notes:'w3',source:'manual'});
  A.__fittrack.save();await sleep(3800);
  chk('server has w1',!!server.row.workouts.w1);
  const B=boot();await sleep(2600);const sb=()=>B.__fittrack.S();
  chk('B got w1 (adopt)',sb().workouts.some(w=>w.id==='w1'&&w.notes==='dari A'));
  chk('B count',sb().workouts.length===n0+3);
  // B edit w2, delete an imported one
  sb().workouts.find(w=>w.id==='w2').notes='edit B';
  const victim=sb().workouts.find(w=>w.imp).id;sb().workouts=sb().workouts.filter(w=>w.id!==victim);
  B.__fittrack.save();
  // A concurrently edits w3 (before B synced)
  sa().workouts.find(w=>w.id==='w3').notes='edit A';A.__fittrack.save();
  await sleep(3800);
  await A.__fittrack.syncNow();await sleep(300);await B.__fittrack.syncNow();await sleep(300);await A.__fittrack.syncNow();await sleep(300);
  const get=(W,id)=>W.__fittrack.S().workouts.find(w=>w.id===id);
  chk('A sees B edit w2',get(A,'w2').notes==='edit B');
  chk('B sees A edit w3',get(B,'w3').notes==='edit A');
  chk('A sees deletion',!get(A,victim));
  chk('equal counts',A.__fittrack.S().workouts.length===B.__fittrack.S().workouts.length);
  // delete w1 on A -> propagates
  sa().workouts=sa().workouts.filter(w=>w.id!=='w1');A.__fittrack.save();await sleep(3800);await B.__fittrack.syncNow();await sleep(300);
  chk('B w1 deleted',!get(B,'w1'));
  process.exit(0);
})();
