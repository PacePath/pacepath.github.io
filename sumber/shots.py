"""Potret layar aplikasi (data contoh) untuk halaman depan."""
import os
from playwright.sync_api import sync_playwright
from PIL import Image
import io
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'src/shots'); os.makedirs(OUT,exist_ok=True); B='http://127.0.0.1:8123/app/?demo=1&embed=1'
CLEAN="document.querySelector('#demo-bar').hidden=true;document.head.insertAdjacentHTML('beforeend','<style>*,*::before,*::after{animation:none!important;transition:none!important}#fs-btn{visibility:hidden}.rv{opacity:1!important}</style>')"
def save(png,name,w): 
    im=Image.open(io.BytesIO(png)).convert('RGB'); im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS); im.save(f'{OUT}/{name}.webp',quality=82,method=6)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for lang in ('id','en'):
        for th in ('light','dark'):
            suf='-'+lang+('-dark' if th=='dark' else '')
            def page(w,h,hash_,js=None,dpr=2):
                c=b.new_context(viewport={'width':w,'height':h},color_scheme=th,timezone_id='Asia/Makassar',locale='id-ID',device_scale_factor=dpr,is_mobile=w<700,has_touch=w<700)
                pg=c.new_page(); pg.add_init_script("try{localStorage.setItem('pacepath.lang','%s')}catch(e){}"%lang)
                pg.goto(B+hash_); pg.wait_for_timeout(1900); pg.evaluate(CLEAN)
                if js: pg.evaluate(js)
                pg.wait_for_timeout(350); return c,pg
            c,pg=page(1440,900,'#beranda'); save(pg.screenshot(),'home-d'+suf,1760); c.close()
            c,pg=page(390,816,'#beranda'); save(pg.screenshot(),'home-m'+suf,640); c.close()
            def crop(hash_,js,name,sel):
                c,pg=page(1352,900,hash_,js); r=pg.evaluate("s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.left,r.top]}",sel)
                x=max(248,r[0]-28); y=max(0,r[1]-28); save(pg.screenshot(clip={'x':x,'y':y,'width':1352-x,'height':(1352-x)*620/1104}),name+suf,1400); c.close()
            crop('#catat',"(()=>{document.querySelector('[data-act=tStart]').click();document.querySelector('#toasts').innerHTML='';const o=Date.now.bind(Date);Date.now=()=>o()+1662000;})()",'catat','#v-catat .act-grid')
            crop('#program',"document.querySelector('#main').scrollTop=430",'jadwal','#v-program .p-sched')
            crop('#riwayat',"(()=>{document.querySelector('[data-tab=kemajuan]').click();document.querySelector('#main').scrollTop=9999})()",'maju','#v-riwayat .chart-card')
            def mcrop(hash_,js,name,sel):
                c,pg=page(390,900,hash_,js); y=pg.evaluate("s=>document.querySelector(s).getBoundingClientRect().top",sel)
                save(pg.screenshot(clip={'x':0,'y':max(0,y-14),'width':390,'height':440}),name+suf,760); c.close()
            mcrop('#catat',"(()=>{document.querySelector('[data-act=tStart]').click();document.querySelector('#toasts').innerHTML='';const o=Date.now.bind(Date);Date.now=()=>o()+1662000;document.querySelector('#main').scrollTop=330;document.querySelector('#nav').style.display='none'})()",'catat-m','#catat-panel')
            mcrop('#program',"document.querySelector('#main').scrollTop=560",'jadwal-m','#v-program .p-sched')
            mcrop('#riwayat',"(()=>{document.querySelector('[data-tab=kemajuan]').click();document.querySelector('#main').scrollTop=430})()",'maju-m','.chart-card')
    b.close()
print(sum(os.path.getsize(OUT+'/'+f) for f in os.listdir(OUT))//1024,'KB',len(os.listdir(OUT)))
