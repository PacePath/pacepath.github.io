import sys,json
from playwright.sync_api import sync_playwright
from siap import HASIL
OUT=HASIL; BASE=sys.argv[1]; jobs=json.loads(sys.argv[2])
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required','--disable-component-update','--disable-background-networking'])
    for j in jobs:
        w=j.get('w',1440)
        c=b.new_context(viewport={'width':w,'height':j.get('h',900)},color_scheme=j.get('scheme','light'),reduced_motion=j.get('rm','no-preference'),timezone_id='Asia/Makassar',locale='id-ID',device_scale_factor=j.get('dpr',1),has_touch=w<700,is_mobile=w<700)
        pg=c.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:errs.append('C:'+m.text[:140]) if m.type=='error' else None)
        pg.add_init_script("try{localStorage.setItem('pacepath.lang','%s')}catch(e){}"%j.get('lang','id'))
        pg.goto(BASE+j.get('u','app/?demo=1')); pg.wait_for_timeout(400)
        if j.get('js'): pg.evaluate(j['js'])
        pg.wait_for_timeout(j.get('wait',2000))
        if j.get('js2'): pg.evaluate(j['js2']); pg.wait_for_timeout(j.get('wait2',900))
        pg.screenshot(path=f"{OUT}/{j['n']}.png",full_page=j.get('full',False))
        m=pg.evaluate("()=>{const f=document.querySelector('#main');return {doc:[document.documentElement.scrollWidth,innerWidth,document.documentElement.scrollHeight,innerHeight],main:f&&[f.scrollWidth,f.clientWidth,f.scrollHeight]}}")
        print(j['n'],m,errs[:4]); c.close()
    b.close()
