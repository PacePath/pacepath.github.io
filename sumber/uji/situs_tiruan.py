"""Server tiruan GitHub Pages (max-age=600, ETag) yang bisa "menerbitkan" versi baru dan dibuat lambat."""
import http.server,threading,os,re,hashlib,time
class Situs:
    def __init__(s,akar):
        s.akar=os.path.abspath(akar); s.lambat=0; s.log=[]; s.halaman_macet=False; s.versi_lama=re.search(r"const C='pacepath-(\w+)'",open(s.akar+'/sw.js',encoding='utf-8').read())[1]; s.versi=s.versi_lama
        S=s
        class H(http.server.SimpleHTTPRequestHandler):
            def log_message(*a): pass
            def do_GET(h):
                p=h.path.split('?')[0]
                if p=='/app': h.send_response(301); h.send_header('Location','/app/'); h.send_header('Content-Length','0'); h.end_headers(); return
                f=S.akar+p+('index.html' if p.endswith('/') else '')
                if not os.path.isfile(f): h.send_response(404); h.send_header('Content-Length','0'); h.end_headers(); return
                b=open(f,'rb').read(); halaman=f.endswith('index.html')
                if p=='/sw.js' or halaman and not S.halaman_macet: b=b.replace(S.versi_lama.encode(),S.versi.encode())
                if halaman: b=b.replace(b'</head>',b'<meta name="uji-versi" content="'+(S.versi_lama if S.halaman_macet else S.versi).encode()+b'"></head>',1)
                S.log.append((p,S.versi,h.headers.get('Cache-Control')))
                if halaman and S.lambat: time.sleep(S.lambat)
                e='"'+hashlib.md5(b).hexdigest()+'"'; sama=h.headers.get('If-None-Match')==e
                try:
                    h.send_response(304 if sama else 200); h.send_header('ETag',e); h.send_header('Cache-Control','max-age=600')
                    if not sama: h.send_header('Content-Type',h.guess_type(f)); h.send_header('Content-Length',str(len(b)))
                    h.end_headers()
                    if not sama: h.wfile.write(b)
                except ConnectionError: pass
        s.srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H); s.srv.daemon_threads=True; s.url=f'http://127.0.0.1:{s.srv.server_port}/'
        threading.Thread(target=s.srv.serve_forever,daemon=True).start()
    def terbitkan(s,v='BARU',macet=False): s.halaman_macet=macet; s.versi=v
    def tutup(s): s.srv.shutdown()
