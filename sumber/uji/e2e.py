"""python uji/e2e.py            semua bagian
   python uji/e2e.py alur       alur pengguna saja
   python uji/e2e.py layar 1 4  ukuran layar saja, potongan 1 dari 4 (bisa dijalankan bersamaan)"""
import json,sys
BAGIAN=sys.argv[1] if len(sys.argv)>1 else 'semua'; KE,DARI=(int(sys.argv[2])-1,int(sys.argv[3])) if len(sys.argv)>3 else (0,1)
from playwright.sync_api import sync_playwright
from siap import HASIL,DATA_LAMA
B='http://127.0.0.1:8123/'; old=open(DATA_LAMA,encoding='utf-8').read()
ok=lambda n,c,x='':print('PASS' if c else 'FAIL',n,x)
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    def ctx(w=1440,h=900,init='',**k):
        c=b.new_context(viewport={'width':w,'height':h},timezone_id='Asia/Makassar',locale='id-ID',accept_downloads=True,**k); g=c.new_page(); g.errs=[]; g.on('pageerror',lambda e:g.errs.append(str(e))); g.on('response',lambda r:g.errs.append(f'{r.status} {r.url}') if r.status>=400 else None)
        if init: g.add_init_script(init)
        return c,g
    if BAGIAN!='layar':
        # 1. pengguna lama: data tetap ada
        c,g=ctx(init="if(!localStorage.getItem('fittrack.v1'))localStorage.setItem('fittrack.v1',%s)"%json.dumps(old))
        g.goto(B+'app/'); g.wait_for_timeout(1800); g.screenshot(path=HASIL+'/mig.png')
        s=g.evaluate("()=>{const S=__fittrack.S();return [S.workouts.length,Object.keys(S.plan.overrides).length,Object.values(S.plan.overrides).filter(o=>o.skip).length]}")
        ok('data lama utuh',s==[30,204,15],s); ok('tanpa sambutan ulang',g.locator('.welcome').count()==0); ok('hari lomba',g.locator('.race-n').first.inner_text()==str((__import__('datetime').date(2027,5,30)-__import__('datetime').date.today()).days),g.locator('.race-n').first.inner_text())
        # ganti tanggal lomba
        g.click('.nav-b[data-v=program]'); g.wait_for_timeout(500); g.click('[data-act=addProgram]'); g.fill('input[name=race]','2027-06-06'); g.click('.sheet button[type=submit]'); g.wait_for_timeout(600)
        ok('geser lomba',g.locator('#v-program .race-n').inner_text()==str((__import__('datetime').date(2027,6,6)-__import__('datetime').date.today()).days)); ok('catatan tetap',g.evaluate("__fittrack.S().workouts.length")==30)
        # pilih minggu lewat rute
        bx=g.locator('#prog-path').bounding_box(); g.mouse.click(bx['x']+bx['width']*.8,bx['y']+120); g.wait_for_timeout(400); ok('rute memilih minggu',g.locator('.lnk[data-act=weekNow]').count()==1,g.locator('.wk-l b').inner_text())
        ok('tanpa error 1',not g.errs,g.errs); c.close()
        # 2. pulihkan dari berkas
        c,g=ctx(); g.goto(B+'app/'); g.wait_for_timeout(700); g.check('input[value=kosong]'); ok('tanggal lomba tersembunyi',not g.locator('input[name=race]').is_visible()); g.click('.sheet button[type=submit]'); g.wait_for_timeout(500)
        ok('jadwal kosong',g.evaluate("Object.keys(__fittrack.S().plan.overrides).length")==0); g.screenshot(path=HASIL+'/empty.png')
        g.click('.nav-b[data-v=profil]'); g.click('[data-act=importData]'); g.set_input_files('.sheet input[type=file]',DATA_LAMA); g.wait_for_timeout(300); g.click('[data-x=go]'); g.wait_for_timeout(300); g.click('[data-r="1"]'); g.wait_for_timeout(600)
        ok('pulih 30 latihan',g.evaluate("[__fittrack.S().workouts.length,__fittrack.S().workouts.filter(w=>w.imp).length].join()")=='30,30')
        g.click('.nav-b[data-v=profil]'); g.click('[data-act=exportData]')
        with g.expect_download() as d: g.click('[data-x=dl]')
        ok('unduh ekspor',d.value.suggested_filename.endswith('.json'),d.value.suggested_filename); ok('tanpa error 2',not g.errs,g.errs); c.close()
        # 3. contoh tidak menyentuh data
        c,g=ctx(); g.goto(B+'app/?demo=1'); g.wait_for_timeout(900); g.click('.nav-b[data-v=catat]'); g.click('[data-act=tStart]'); g.wait_for_timeout(1200); g.click('[data-act=tFinish]'); g.wait_for_timeout(200)
        ok('contoh tidak menyimpan',g.evaluate("localStorage.getItem('fittrack.v1')")==None); c.close()
        # 4. halaman depan: installed redirect, tombol, bahasa, iframe
        c,g=ctx(init="window.Capacitor={}"); g.goto(B); g.wait_for_timeout(900); ok('APK langsung ke aplikasi','/app/' in g.url,g.url); c.close()
        c,g=ctx(init=""); g.goto(B); g.wait_for_timeout(500); t=g.locator('h1').inner_text(); g.click('#lang'); g.wait_for_timeout(300); ok('ganti bahasa','Thirty' in g.locator('h1').inner_text(),t[:20])
        g.mouse.wheel(0,900); g.wait_for_timeout(2500); f=g.frame_locator('#live iframe'); ok('ponsel hidup',f.locator('.hello').inner_text().startswith('Good'),f.locator('.hello').inner_text()); f.locator('.nav-b[data-v=riwayat]').click(); g.wait_for_timeout(500); ok('ponsel bisa diketuk',f.locator('#v-riwayat .h1').is_visible())
        g.evaluate("document.documentElement.style.scrollBehavior='auto';scrollTo(0,0)"); g.wait_for_timeout(300); bx=g.evaluate("(()=>{const r=document.querySelector('#rute').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()"); g.wait_for_timeout(700); g.mouse.move(bx[2]*.45,bx[1]+150); g.wait_for_timeout(300); ok('rute mengikuti kursor',g.locator('#r-w').inner_text()!='Week 30 of 30',g.locator('#r-w').inner_text()+' '+g.locator('#r-km').inner_text())
        ok('tanpa error 4',not g.errs,g.errs); c.close()
    if BAGIAN=='alur': b.close(); raise SystemExit
    # 5. tidak ada luapan horizontal
    bad=[]; n=0
    for w,h in ((320,640),(360,740),(390,844),(700,1000),(768,1024),(1024,768),(1100,700),(1280,720),(1366,768),(1536,864),(1920,1080),(2560,1440))[KE::DARI]:
        n+=1; c,g=ctx(w,h)
        for u in ('','app/?demo=1#beranda','app/?demo=1#program','app/?demo=1#catat','app/?demo=1#riwayat','app/?demo=1#profil'):
            g.goto('about:blank'); g.goto(B+u); g.wait_for_timeout(900)
            r=g.evaluate("""()=>{const m=document.querySelector('#main');const o=[];if(document.documentElement.scrollWidth>innerWidth)o.push('doc '+document.documentElement.scrollWidth);if(m){if(m.scrollWidth>m.clientWidth)o.push('main '+m.scrollWidth+'>'+m.clientWidth);if(document.documentElement.scrollHeight>innerHeight)o.push('tinggi');
              m.querySelectorAll('.view:not([hidden]) :is(button,b,h1,h2,h3,p,span)').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.right>innerWidth+1&&!e.closest('.chips-scroll,.td-ic,.rv'))o.push(e.className+':'+Math.round(r.right));});}return o.slice(0,4)}""")
            if r: bad.append((w,u,r))
        c.close()
    ok(f'tidak terpotong di {n} ukuran layar',n>0 and not bad,bad)
    b.close()
