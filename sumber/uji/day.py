from playwright.sync_api import sync_playwright
ok=lambda n,c,x='':print('PASS' if c else 'FAIL',n,x)
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    for w,h in ((390,844),(1440,900)):
        g=b.new_context(viewport={'width':w,'height':h},locale='id-ID',timezone_id='Asia/Makassar').new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
        g.goto('http://127.0.0.1:8123/app/?demo=1'); g.wait_for_timeout(1300)
        home=lambda:g.locator('#v-beranda').is_visible() and not g.locator('#v-program').is_visible() and g.evaluate("location.hash")=='#beranda' and g.locator('.layer.in').count()==0
        day=lambda i:(g.click(f'.dayb >> nth={i}'),g.wait_for_timeout(350))
        day(2); ok(f'{w} menu di atas Beranda',g.locator('.sheet').count()==1 and g.locator('#v-beranda').is_visible()); g.keyboard.press('Escape'); g.wait_for_timeout(400); ok('tutup',home())
        day(3); g.click('[data-x=skip]'); g.wait_for_timeout(400); ok('lewati',home())
        day(4); g.click('[data-x=rest]'); g.wait_for_timeout(400); ok('istirahat',home() and 'rest' in g.get_attribute('.dayb >> nth=4','class'))
        day(5); g.click('[data-x=edit]'); g.wait_for_timeout(400); g.fill('.sheet [name=min]','45'); g.click('.sheet [type=submit]'); g.wait_for_timeout(400); ok('edit rencana',home())
        day(6); g.click('[data-x=move]'); g.wait_for_timeout(400); g.click('.sheet [type=submit]'); g.wait_for_timeout(500)
        if g.locator('[data-r="1"]').count(): g.click('[data-r="1"]'); g.wait_for_timeout(400)
        ok('jadwalkan ulang',home())
        day(1); g.click('.sheet .wcard'); g.wait_for_timeout(600); ok('hasil latihan terbuka',g.locator('.rd-hero').count()==1); g.click('.rd-nav [data-close]'); g.wait_for_timeout(400); ok('kembali dari hasil',home())
        g.click('.nav-b[data-v=program]'); g.wait_for_timeout(500); g.click('.daycard >> nth=2'); g.wait_for_timeout(300); g.keyboard.press('Escape'); g.wait_for_timeout(300); ok('dari Program tetap di Program',g.locator('#v-program').is_visible()); ok('error',not er,er)
