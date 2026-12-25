import base64,subprocess
from playwright.sync_api import sync_playwright
from siap import HASIL,MUSIK
ok=lambda n,c,x='':print('PASS' if c else 'FAIL',n,x)
if not MUSIK:   # musik ditunda: layar pembuka tidak boleh muncul di jalur mana pun
    with sync_playwright() as p:
        b=p.chromium.launch(channel='chrome',args=['--no-sandbox','--autoplay-policy=document-user-activation-required'])
        for w,h,u in ((1366,768,'app/?demo=1'),(1366,768,'app/'),(390,844,'app/')):
            g=b.new_context(viewport={'width':w,'height':h},locale='id-ID',timezone_id='Asia/Makassar').new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e))); g.on('request',lambda r:er.append(r.url) if '/audio/' in r.url else None)
            g.goto('http://127.0.0.1:8123/'+u); g.wait_for_timeout(1500); ok(f'{w} {u} tanpa layar pembuka dan musik',g.locator('#splash,.sx-mus').count()==0 and not er,er)
            if 'demo' in u: g.screenshot(path=HASIL+'/sisi.png'); g.click('.sx-run'); g.wait_for_timeout(500); ok('kartu rute ke Program',g.locator('#v-program').is_visible())
        b.close()
    raise SystemExit
with sync_playwright() as p:
    for pol in ('document-user-activation-required','no-user-gesture-required'):
        b=p.chromium.launch(channel='chrome',args=['--no-sandbox','--autoplay-policy='+pol]); c=b.new_context(viewport={'width':1366,'height':768},locale='id-ID',timezone_id='Asia/Makassar'); g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
        st=lambda:g.evaluate("__fittrack.audio.state()")
        g.goto('http://127.0.0.1:8123/app/?demo=1'); g.wait_for_timeout(3000)
        if pol[0]=='n': ok('autoplay langsung',st()==['running',True] and g.locator('#splash').count()==0,st())
        else:
            ok('layar pembuka',g.locator('#splash').count()==1); g.screenshot(path=HASIL+'/sp.png'); g.click('.sp-b',force=True); g.wait_for_timeout(1500); ok('ketuk -> musik',st()==['running',True] and g.locator('#splash').count()==0,st())
            g.reload(); g.wait_for_timeout(1500); ok('tidak muncul lagi di sesi ini',g.locator('#splash').count()==0)
            c2=b.new_context(viewport={'width':1366,'height':768},locale='id-ID'); q=c2.new_page(); q.goto('http://127.0.0.1:8123/'); q.wait_for_timeout(800); q.click('.cta .b2'); q.wait_for_timeout(3000); ok('dari halaman depan langsung bunyi',q.evaluate("__fittrack.audio.state()")==['running',True],[q.evaluate("__fittrack.audio.state()"),q.locator('#splash').count()])
            c3=b.new_context(viewport={'width':390,'height':844},locale='id-ID'); q=c3.new_page(); q.goto('http://127.0.0.1:8123/app/'); q.wait_for_timeout(1500); q.screenshot(path=HASIL+'/sp2.png'); q.click('.sp-q'); q.wait_for_timeout(1200); ok('masuk tanpa musik',not q.evaluate("__fittrack.audio.state()")[1] and q.evaluate("JSON.parse(localStorage['pacepath.audio']).music")==False); q.reload(); q.wait_for_timeout(900); ok('pilihan diingat',q.locator('#splash').count()==0)
        if pol[0]=='n':
            g.wait_for_timeout(800); g.screenshot(path=HASIL+'/eq.png',clip={'x':0,'y':480,'width':280,'height':288}); g.click('.sx-mus'); g.wait_for_timeout(1000); ok('tombol musik mati',not st()[1]); g.click('.sx-mus'); g.wait_for_timeout(700); ok('tombol musik nyala',st()[1]); g.click('.sx-run'); g.wait_for_timeout(500); ok('kartu rute ke Program',g.locator('#v-program').is_visible())
            pass
        ok('error',not er,er); b.close()
for v in (40,100):
    o=subprocess.run(['ffmpeg','-hide_banner','-i',HASIL+'/../../src/audio/musik.mp3','-af',f'volume={(v/100)**1.4*.56},ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
    print(v,[l.strip() for l in o.splitlines()[-14:] if 'I:' in l or 'Peak:' in l])
