import base64,struct,subprocess,json
from playwright.sync_api import sync_playwright
from siap import HASIL,MUSIK
ok=lambda n,c,x='':print('PASS' if c else 'FAIL',n,x)
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--no-sandbox','--autoplay-policy=document-user-activation-required'])
    g=b.new_context(viewport={'width':390,'height':844},locale='id-ID',timezone_id='Asia/Makassar').new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e))); mp3=[]; g.on('request',lambda r:mp3.append(r.url) if '/audio/' in r.url else None)
    g.add_init_script("sessionStorage.setItem('pacepath.splash','1')"); g.goto('http://127.0.0.1:8123/app/?demo=1'); g.wait_for_timeout(1200); st=lambda:g.evaluate("__fittrack.audio.state()"); log=lambda:g.evaluate("__fittrack.audio.fxLog.slice(-1)[0]")
    ok('diam sebelum disentuh',st()[1]==False,st()); g.click('.nav-b[data-v=program]'); g.wait_for_timeout(2500); ok('musik mulai setelah ketukan pertama' if MUSIK else 'suara siap, musik tidak ada',st()==['running',MUSIK],st())
    for sel,exp in (('.nav-b[data-v=riwayat]','nav'),('.fchip >> nth=1','note'),('.grp .wcard >> nth=0','open'),('.rd-bars button >> nth=2','note'),('[data-go="-1"]','swish'),('.rd-nav [data-close]','close'),('.nav-b[data-v=beranda]','nav'),('.dayb >> nth=2','note')):
        g.click(sel); g.wait_for_timeout(450); ok(sel,log()==exp,log())
    g.keyboard.press('Escape'); g.wait_for_timeout(300); g.click('.nav-b[data-v=catat]'); g.wait_for_timeout(400); g.click('[data-act=tStart]'); g.wait_for_timeout(900); ok('mulai + musik berhenti',log()=='start' and st()[1]==False,[log(),st()])
    g.click('[data-act=tFinish]'); g.wait_for_timeout(900); ok('selesai + musik lanjut' if MUSIK else 'selesai, tetap tanpa musik',log()=='finish' and st()[1]==MUSIK,[log(),st()])
    g.click('#catat-panel [type=submit]'); g.wait_for_timeout(700); ok('simpan',log() in('success','fanfare'),log()); g.keyboard.press('Escape'); g.wait_for_timeout(400)
    g.click('#au-btn'); g.wait_for_timeout(900); n=g.evaluate("__fittrack.audio.fxLog.length"); g.click('.nav-b[data-v=profil]'); g.wait_for_timeout(500); ok('bisukan',not st()[1] and g.evaluate("__fittrack.audio.fxLog.length")==n); g.locator('.au-card').scroll_into_view_if_needed(); g.wait_for_timeout(700)
    g.click('#au-btn'); g.wait_for_timeout(600); ok('nyalakan',st()[1]==MUSIK and g.evaluate("__fittrack.audio.fxLog.length")>n)
    if MUSIK: g.locator('[data-chg=music]').uncheck(force=True); g.wait_for_timeout(900); ok('musik saja mati',not st()[1])
    else: ok('tombol musik dan unduhan musik tidak ada',g.locator('[data-chg=music],.sx-mus,#splash').count()==0 and not mp3,mp3)
    g.locator('.au-card').scroll_into_view_if_needed(); g.wait_for_timeout(500); g.screenshot(path=HASIL+'/au.png'); ok('error',not er,er)
    if not MUSIK: b.close(); raise SystemExit
    # ukur kerasnya pada volume bawaan & maksimum
    r=g.evaluate("""async()=>{const A=__fittrack.audio,enc=f=>{const u=new Uint8Array(f.buffer,f.byteOffset,f.byteLength);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};const t=performance.now();const m=await A.renderMusic();const pk={};for(const k in A.FX){const c=new OfflineAudioContext(1,48000*2.5,48000);A.FX[k](c,c.destination,.01,4);const d=(await c.startRendering()).getChannelData(0);let x=0;for(const v of d)x=Math.max(x,Math.abs(v));pk[k]=x}return{m:enc(m.getChannelData(0).slice()),sr:m.sampleRate,pk}}""")
    open(HASIL+'/m.f32','wb').write(base64.b64decode(r['m']))
    import math
    for v in (40,100):
        gm=(v/100)**1.4*.56; gs=(v/100)**1.4*1.2
        o=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(int(r['sr'])),'-ac','1','-i',HASIL+'/m.f32','-af',f'volume={gm},ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
        print('volume',v,'musik',[l.strip() for l in o.splitlines()[-14:] if 'I:' in l or 'Peak:' in l],'efek terkeras %.1f dBFS'%(20*math.log10(max(r['pk'].values())*gs)))
    print({k:round(x,2) for k,x in r['pk'].items()}); b.close()
