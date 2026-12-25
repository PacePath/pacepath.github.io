import json
from playwright.sync_api import sync_playwright
from siap import HASIL,DATA_LAMA
ok=lambda n,c,x='':print('PASS' if c else 'FAIL',n,x)
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    g=b.new_context(viewport={'width':390,'height':844},locale='id-ID',timezone_id='Asia/Makassar',accept_downloads=True).new_page(); g.add_init_script('delete Navigator.prototype.canShare'); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
    g.goto('http://127.0.0.1:8123/app/?demo=1#riwayat'); g.wait_for_timeout(900)
    g.click('.grp .wcard >> nth=0'); g.wait_for_timeout(500); d=lambda:g.inner_text('.rd-d')
    a=d(); g.click('[data-go="-1"]'); g.wait_for_timeout(500); ok('sebelumnya',d()!=a,d()); g.click('[data-go="1"]'); g.wait_for_timeout(500); ok('berikutnya',d()==a)
    g.click('.rd-bars button >> nth=3'); g.wait_for_timeout(1000); ok('batang',d()!=a and g.locator('.rd-bars .on').count()==1,d())
    with g.expect_download() as f: g.click('[data-x=share]')
    f.value.save_as(HASIL+'/share.png'); ok('bagikan',True,f.value.suggested_filename)
    n=g.evaluate("__fittrack.S().workouts.length"); g.click('[data-x=del]'); g.click('[data-r="1"]'); g.wait_for_timeout(400); ok('hapus',g.evaluate("__fittrack.S().workouts.length")==n-1); g.click('.toast-act'); g.wait_for_timeout(300); ok('urungkan',g.evaluate("__fittrack.S().workouts.length")==n)
    g.click('.hrec >> nth=0'); g.wait_for_timeout(1000); ok('rekor terbuka',g.locator('.rd-hero').count()==1); g.click('.rd-act [data-x=edit]'); g.wait_for_timeout(500); ok('edit',g.locator('#edit-host form').count()==1); ok('error',not er,er)
    # data pengguna: impor tanpa durasi + lari manual 40 menit
    o=json.load(open(DATA_LAMA,encoding='utf-8')); o['workouts'].append({'id':'x','type':'lari','date':'2026-12-22','durationSec':2400,'distanceKm':None,'kind':'','notes':'<b>x</b>','route':'','source':'manual','createdAt':1})
    g=b.new_context(viewport={'width':390,'height':1000},locale='id-ID',timezone_id='Asia/Makassar').new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e))); g.add_init_script("localStorage.setItem('fittrack.v1',%s)"%json.dumps(json.dumps(o)))
    g.goto('http://127.0.0.1:8123/app/#riwayat'); g.wait_for_timeout(1000); g.click('.grp .wcard >> nth=0'); g.wait_for_timeout(1300); g.screenshot(path=HASIL+'/u1.png'); ok('teks aman',g.locator('.rd-note b').count()==0)
    g.click('[data-go="-1"]'); g.wait_for_timeout(1300); g.screenshot(path=HASIL+'/u2.png'); ok('error 2',not er,er); b.close()
