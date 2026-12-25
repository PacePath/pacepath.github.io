"""Render musik latar dari compose() menjadi src/audio/musik.mp3 (awal disambung 0,6 detik agar ulangannya mulus)."""
import base64,subprocess,os
from playwright.sync_api import sync_playwright
D=os.path.dirname(os.path.abspath(__file__))
os.makedirs(D+'/src/audio',exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); g=b.new_page(); g.goto('file://'+D+'/index.html')
    r=g.evaluate("""async()=>{const A=__fittrack.audio,SR=44100,N=Math.round(A.LOOP*SR),c=new OfflineAudioContext(1,N+SR*2,SR);A.compose(c,c.destination);const d=(await c.startRendering()).getChannelData(0),x=Math.round(SR*.6),o=new Float32Array(N+x);o.set(d.subarray(0,N));for(let i=N;i<d.length;i++)o[i-N]+=d[i];o.copyWithin(N,0,x);const u=new Uint8Array(o.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)}"""); b.close()
open('/tmp/pp_full.f32','wb').write(base64.b64decode(r))
subprocess.run('ffmpeg -v error -y -f f32le -ar 44100 -ac 1 -i /tmp/pp_full.f32 -c:a libmp3lame -b:a 80k '+D+'/src/audio/musik.mp3',shell=True,check=True)
print(os.path.getsize(D+'/src/audio/musik.mp3')//1024,'KB')
