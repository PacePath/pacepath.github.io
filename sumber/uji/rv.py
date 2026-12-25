from playwright.sync_api import sync_playwright
B='http://127.0.0.1:8123/'
ok=lambda n,c,x='':print('PASS' if c else 'FAIL',n,x)
HID="s=>[...document.querySelectorAll(s)].filter(e=>e.offsetParent&&getComputedStyle(e).opacity<1).length"
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    for w,h in ((390,844),(1440,900)):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=w<700,is_mobile=w<700,locale='id-ID',timezone_id='Asia/Makassar'); g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
        for v in ('beranda','program','catat','riwayat','profil'):
            g.goto('about:blank'); g.goto(B+'app/?demo=1#'+v); g.wait_for_timeout(300)
            n0=g.evaluate(HID,'.view .rv')
            g.evaluate("async()=>{const m=document.querySelector('#main');for(let y=0;y<=m.scrollHeight;y+=300){m.scrollTo({top:y,behavior:'instant'});await new Promise(r=>setTimeout(r,60))}m.scrollTo({top:1e6,behavior:'instant'})}"); g.wait_for_timeout(1300)
            left=g.evaluate(HID,'.view .rv'); ok(f'{w} {v}',n0>0 and left==0,f'awal tersembunyi {n0}, sisa {left}')
        g.goto(B); g.wait_for_timeout(500); n0=g.evaluate(HID,'.rv')
        g.evaluate("async()=>{document.documentElement.style.scrollBehavior='auto';for(let y=0;y<=document.documentElement.scrollHeight;y+=300){scrollTo(0,y);await new Promise(r=>setTimeout(r,70))}}"); g.wait_for_timeout(2000)
        ok(f'{w} halaman depan',n0>0 and g.evaluate(HID,'.rv')==0 and g.evaluate("document.querySelectorAll('.words:not(.in)').length")==0,n0); ok(f'{w} tanpa luapan',g.evaluate("document.documentElement.scrollWidth<=innerWidth")); ok(f'{w} tanpa error',not er,er)
        c.close()
    c=b.new_context(viewport={'width':1440,'height':900},locale='id-ID',timezone_id='Asia/Makassar'); g=c.new_page(); g.goto(B); g.fill('#p-date','2027-05-30'); g.wait_for_timeout(200)
    ok('rencana lomba',g.inner_text('#p-start').endswith('4 November 2026') and 'Minggu 8' in g.inner_text('#p-now'),g.inner_text('#p-start')+' | '+g.inner_text('#p-now')+' | '+g.inner_text('#p-pace'))
    g.click('#p-go'); g.wait_for_timeout(1200); ok('tanggal terbawa',g.input_value('input[name=race]')=='2027-05-30',g.url); g.click('.sheet button[type=submit]'); g.wait_for_timeout(500); ok('lomba terpasang','30 Mei 2027' in g.inner_text('.path-h'))
    g.click('.hm[data-t] >> nth=5'); ok('kotak jejak',len(g.inner_text('.heat-r'))>5,g.inner_text('.heat-r'))
    b.close()
