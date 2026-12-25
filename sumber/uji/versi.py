"""Muat ulang otomatis saat ada versi baru. Memakai server sendiri, tidak perlu port 8123."""
import json,sys,traceback
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
from siap import DATA_LAMA
from situs_tiruan import Situs
V="document.querySelector('meta[name=uji-versi]')?.content"
DATA=json.dumps(open(DATA_LAMA,encoding='utf-8').read())
class T:
    def __init__(s,b,sw=True,u='app/#beranda'):
        s.out=[]; s.er=[]; s.s=Situs('site'); s.lama=s.s.versi; s.c=b.new_context(viewport={'width':1366,'height':768},locale='id-ID',timezone_id='Asia/Makassar')
        s.c.add_init_script(("window.PP_SW=1;" if sw else "")+"delete window.AudioContext;delete window.webkitAudioContext;{const o=Date.now.bind(Date);window.__maju=0;Date.now=()=>o()+window.__maju}if(location.pathname.startsWith('/app')&&!localStorage.getItem('fittrack.v1'))localStorage.setItem('fittrack.v1',%s)"%DATA)
        s.g=s.c.new_page(); s.g.on('pageerror',lambda e:s.er.append(str(e))); s.buka(u)
        if sw: s.g.evaluate("async()=>{while(!navigator.serviceWorker.controller)await new Promise(r=>setTimeout(r,50))}")
        s.g.wait_for_timeout(600)
    def buka(s,u): s.g.goto(s.s.url+u)
    def cek(s): s.g.evaluate("()=>{__maju+=61000;document.dispatchEvent(new Event('visibilitychange'))}")   # seolah layar dibuka lagi semenit kemudian
    def versi(s): return s.g.evaluate(V)
    def tunggu(s,v,ms=25000):
        try: s.g.wait_for_function(V+"==='%s'&&!!window.__fittrack"%v,timeout=ms); return True
        except Exception: return False
    def ok(s,n,c,x=''): s.out.append(('PASS' if c else 'FAIL',n,x))
def terbuka(t):
    t.g.click('.nav-b[data-v=riwayat]'); t.g.wait_for_timeout(300); t.s.terbitkan(); t.cek(); t.g.wait_for_timeout(3000)
    t.ok('tidak dimuat ulang saat baru saja disentuh',t.versi()==t.lama); t.ok('tab terbuka berganti sendiri',t.tunggu('BARU')); t.g.wait_for_timeout(300)
    t.ok('tetap di halaman yang sama',t.g.locator('#v-riwayat').is_visible() and t.g.evaluate('location.hash')=='#riwayat'); t.ok('ada pemberitahuan','sudah diperbarui' in t.g.inner_text('#toasts'))
    t.ok('data tetap',t.g.evaluate("__fittrack.S().workouts.length")==30)
def lambat(t):
    t.buka('robots.txt'); t.s.terbitkan(); t.s.lambat=4; t.buka('app/'); t.ok('jaringan lambat: simpanan lama tampil dulu',t.versi()==t.lama,t.versi()); t.ok('lalu berganti sendiri',t.tunggu('BARU'))
def kembali(t):
    t.buka('robots.txt'); t.s.terbitkan(); t.g.go_back(); t.g.wait_for_timeout(200); t.ok('kembali ke tab: langsung versi baru',t.versi()=='BARU',t.versi())
def latihan(t):
    t.g.click('.nav-b[data-v=catat]'); t.g.click('[data-act=tStart]'); t.s.terbitkan(); t.cek(); t.g.wait_for_timeout(11000); t.ok('latihan berjalan tidak terputus',t.versi()==t.lama and t.g.locator('[data-act=tFinish]').is_visible())
    t.g.click('[data-act=tFinish]'); t.g.wait_for_timeout(10500); t.ok('ringkasan belum disimpan tidak hilang',t.versi()==t.lama and t.g.locator('#rev-host form').count()==1)
    t.g.click('#catat-panel [type=submit]'); t.g.wait_for_timeout(500); t.g.keyboard.press('Escape'); t.ok('berganti setelah disimpan',t.tunggu('BARU')); t.ok('latihan tersimpan',t.g.evaluate("__fittrack.S().workouts.length")==31)
def isian(t):
    t.g.click('.nav-b[data-v=catat]'); t.g.click('[data-act=setMode][data-mode=manual]'); t.g.fill('#man-host [name=m]','42'); t.s.terbitkan(); t.cek(); t.g.wait_for_timeout(11000)
    t.ok('isian yang belum disimpan tidak hilang',t.versi()==t.lama and t.g.input_value('#man-host [name=m]')=='42'); t.g.click('#man-host [type=submit]'); t.g.wait_for_timeout(500); t.g.keyboard.press('Escape'); t.ok('berganti setelah isian disimpan',t.tunggu('BARU'))
def lembar(t):
    t.g.click('.dayb >> nth=2'); t.s.terbitkan(); t.cek(); t.g.wait_for_timeout(10500); t.ok('lembar terbuka tidak ditutup paksa',t.versi()==t.lama and t.g.locator('.sheet').count()==1); t.g.keyboard.press('Escape'); t.ok('berganti setelah lembar ditutup',t.tunggu('BARU'))
def berulang(t):
    n=lambda:sum(x[0]=='/app/' and x[1]=='BARU' for x in t.s.log)
    t.s.terbitkan(macet=True); m=[]; t.g.on('framenavigated',lambda f:m.append(f.url)); t.cek(); t.g.wait_for_timeout(9000); t.cek(); t.g.wait_for_timeout(4000); t.ok('server belum siap: hanya sekali memuat ulang',len(m)==1,len(m))
def luring(t):
    t.c.set_offline(True); t.g.reload(); t.g.wait_for_timeout(1000); t.ok('tanpa internet tetap terbuka',t.g.locator('#v-beranda').is_visible() and t.versi()==t.lama); t.cek(); t.g.wait_for_timeout(1500); t.ok('tanpa internet tidak memuat ulang',t.versi()==t.lama)
    t.s.terbitkan(); t.c.set_offline(False); t.cek(); t.ok('berganti setelah internet kembali',t.tunggu('BARU'))
def biasa(t):
    m=[]; t.g.on('framenavigated',lambda f:m.append(f.url)); t.cek(); t.g.wait_for_timeout(5000); t.ok('versi sama: tidak memuat ulang',not m,m); t.buka('app'); t.ok('/app diarahkan ke /app/',t.g.url.split('#')[0].endswith('/app/') and t.versi()==t.lama,t.g.url)
def tanpa_sw(t):
    t.s.terbitkan(); t.cek(); t.ok('tanpa penyimpan luring tetap berganti',t.tunggu('BARU'))
def contoh(t):
    t.s.terbitkan(); t.cek(); t.ok('halaman contoh berganti',t.tunggu('BARU') and 'demo=1' in t.g.url)
def jalan(f):
    with sync_playwright() as p:
        b=p.chromium.launch(channel='chrome',args=['--mute-audio']); t=None
        try: t=T(b,sw=f is not tanpa_sw,u='app/?demo=1' if f is contoh else 'app/#beranda'); f(t); t.ok('tanpa error '+f.__name__,not t.er,t.er)
        except Exception: 
            if not t: return [('FAIL',f.__name__,traceback.format_exc()[-400:])]
            t.ok(f.__name__,False,traceback.format_exc()[-400:])
        b.close(); return t.out
if __name__=='__main__':
    with ThreadPoolExecutor(4) as ex:
        for r in ex.map(jalan,[latihan,lambat,isian,lembar,berulang,terbuka,luring,kembali,biasa,tanpa_sw,contoh]):
            for x in r: print(*x)
