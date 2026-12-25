"""Bangun PacePath.
  index.html        aplikasi satu berkas (font ditanam), untuk artifact
  site/             GitHub Pages: halaman depan di /, aplikasi di /app/
"""
import os,shutil,json,base64,hashlib,glob
os.chdir(os.path.dirname(os.path.abspath(__file__)))
r=lambda p:open(p,encoding='utf-8').read()
def w(p,s):
    os.makedirs(os.path.dirname(p) or '.',exist_ok=True); open(p,'w',encoding='utf-8',newline='\n').write(s)   # LF di semua sistem, supaya kode versi sama
FACE="@font-face{font-family:'Archivo';font-style:normal;font-weight:100 900;font-stretch:62%% 125%%;font-display:swap;src:url(%s) format('woff2')}\n@font-face{font-family:'Jakarta';font-style:normal;font-weight:200 800;font-display:swap;src:url(%s) format('woff2')}\n"
LOGO={'__LOGO_FULL__':'logo_full','__LOGO_MARK__':'logo_mark','__LOGO_FULL_DARK__':'logo_full_dark','__LOGO_MARK_DARK__':'logo_mark_dark'}
def logos(s):
    for k,v in LOGO.items(): s=s.replace(k,r(f'src/{v}.b64').strip())
    return s
cfg=json.load(open('src/sync.cfg.json')) if os.path.exists('src/sync.cfg.json') else {}
js=''.join(r(f'src/{f}.js') for f in ('app0','i18n','course','app1','app2','audio','app3','result','app4','sync','versi','appz'))
js=js.replace('__SYNC_URL__',cfg.get('url','__SYNC_URL__')).replace('__SYNC_KEY__',cfg.get('key','__SYNC_KEY__'))
css=r('src/tokens.css')+r('src/style.css')+r('src/skin.css')
def app(font): return logos(r('src/shell.html').replace('__CSS__',FACE%font+css).replace('__JS__',js))

font64=tuple('data:font/woff2;base64,'+base64.b64encode(open(f'src/fonts/{n}.woff2','rb').read()).decode() for n in ('archivo','jakarta'))
w('index.html',app(font64))

# ---------- situs ----------
S='site'; shutil.rmtree(S,ignore_errors=True); os.makedirs(S)
shutil.copytree('src/fonts',S+'/fonts')
if 'const MUSIK=true' in r('src/audio.js') and os.path.isdir('src/audio'): shutil.copytree('src/audio',S+'/audio')
if os.path.isdir('src/shots'): shutil.copytree('src/shots',S+'/shots')
for f in ('icon-192.png','icon-512.png','icon-maskable-512.png'): shutil.copy('pwa/'+f,S)
if os.path.exists('pwa/og.png'): shutil.copy('pwa/og.png',S)
shutil.copy('src/SINKRONISASI.md',S)
HEAD='''<link rel="preload" href="%(p)sfonts/jakarta.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="%(p)sfonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="manifest" href="%(p)smanifest.webmanifest">
<link rel="apple-touch-icon" href="%(p)sicon-192.png">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="PacePath">
'''
SW="<script>if('serviceWorker' in navigator&&(location.protocol==='https:'||window.PP_SW))addEventListener('load',()=>navigator.serviceWorker.register('%ssw.js').catch(()=>{}));</script>\n</body>"
a=app(('../fonts/archivo.woff2','../fonts/jakarta.woff2'))
a=a.replace('<link rel="icon"',HEAD%{'p':'../'}+'<meta name="robots" content="noindex">\n<script>window.PP_SITE=1;window.PP_VER="__VER__"</script>\n<link rel="icon"',1).replace('</body>',SW%'../',1)
w(S+'/app/index.html',a)
if os.path.exists('src/landing.html'):
    rows=json.loads(js[js.index('const PROGRAM=')+14:js.index(']]',js.index('const PROGRAM='))+2])
    wk={}
    for x in rows:
        k=wk.setdefault(x[7],{'w':x[7],'phase':x[6],'km':0,'max':0,'runs':0,'n':0}); k['n']+=1
        if x[1]=='lari': k['runs']+=1; k['km']=round(k['km']+(x[3] or 0),1); k['max']=max(k['max'],x[3] or 0)
    l=r('src/landing.html').replace('__CSS__',FACE%('fonts/archivo.woff2','fonts/jakarta.woff2')+r('src/tokens.css')+r('src/landing.css')).replace('__JS__',r('src/course.js')+r('src/landing.js').replace('__WEEKS__',json.dumps(list(wk.values()),ensure_ascii=False,separators=(',',':'))))
    l=logos(l).replace('<link rel="icon"',HEAD%{'p':''}+'<link rel="icon"',1).replace('</body>',SW%'',1)
    w(S+'/index.html',l)
json.dump({"id":"/","name":"PacePath","short_name":"PacePath","description":"Pencatat latihan dan jadwal half marathon 30 minggu","lang":"id","start_url":"/app/","scope":"/","display":"standalone","background_color":"#FFFFFF","theme_color":"#FFFFFF","categories":["health","fitness","sports"],
 "icons":[{"src":"/icon-192.png","sizes":"192x192","type":"image/png","purpose":"any"},{"src":"/icon-512.png","sizes":"512x512","type":"image/png","purpose":"any"},{"src":"/icon-maskable-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}],
 "shortcuts":[{"name":"Catat latihan","url":"/app/#catat"},{"name":"Program","url":"/app/#program"}]},open(S+'/manifest.webmanifest','w',encoding='utf-8',newline='\n'),ensure_ascii=False,indent=1)
ver=hashlib.sha1(b''.join(open(p,'rb').read() for p in sorted(glob.glob(S+'/**/*',recursive=True)) if os.path.isfile(p))).hexdigest()[:10]
w(S+'/sw.js',r('src/sw.js').replace('__VER__',ver)); w(S+'/app/index.html',a.replace('__VER__',ver))
w(S+'/404.html',r('src/404.html') if os.path.exists('src/404.html') else '')
w(S+'/robots.txt','User-agent: *\nAllow: /\nSitemap: https://pacepath.github.io/sitemap.xml\n')
w(S+'/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://pacepath.github.io/</loc></url></urlset>\n')
w(S+'/.nojekyll','')
if os.path.exists('src/README.md'): shutil.copy('src/README.md',S)
print('artifact',os.path.getsize('index.html')//1024,'KB | app',os.path.getsize(S+'/app/index.html')//1024,'KB | versi',ver)
