"""Bekal skrip uji: folder hasil, dan data REKAAN pengganti catatan pribadi pemilik.
Jalankan sendiri (python uji/siap.py) sebelum uji/sync.js agar berkas datanya ada."""
import json,os
D=os.path.dirname(os.path.abspath(__file__))
HASIL=D+'/hasil'; os.makedirs(HASIL,exist_ok=True)
MUSIK='const MUSIK=true' in open(D+'/../src/audio.js',encoding='utf-8').read()   # sakelar musik
DATA_LAMA=HASIL+'/data_rekaan.json'

def data_rekaan():
    """Bentuk data pengguna lama: 204 rencana program, 30 latihan impor tanpa durasi, 15 rencana dilewati."""
    js=open(D+'/../src/app0.js',encoding='utf-8').read(); i=js.index('const PROGRAM=')+14
    ov={}
    for tgl,jenis,judul,km,kmteks,pace,fase,minggu in json.loads(js[i:js.index(']]',i)+2]):
        o={'type':jenis,'title':judul,'phase':fase,'week':minggu,'prog':True}
        if km: o['km']=km
        if kmteks: o['kmText']=kmteks
        if pace: o['pace']=pace
        ov[tgl]=o
    hari=sorted(ov); lewat=set(hari[2:45:3])
    for t in lewat: ov[t]['skip']=True
    ws=[{'id':f'rekaan{n}','type':ov[t]['type'],'date':t,'durationSec':None,'distanceKm':ov[t].get('km') if ov[t]['type']=='lari' else None,'kind':'','notes':'Data rekaan untuk uji','route':'','source':'import','imp':True,'createdAt':n+1}
        for n,t in enumerate([t for t in hari if t not in lewat][:30])]
    return {'v':1,'profile':{'name':'Rekaan','theme':'auto','sound':True,'onboarded':True},'workouts':ws,'plan':{'template':{},'overrides':ov},'goals':[],'reminders':[],'notif':'unset','programId':'uji'}

_tmp=f'{DATA_LAMA}.{os.getpid()}'
with open(_tmp,'w',encoding='utf-8') as f: json.dump(data_rekaan(),f,ensure_ascii=False)
try: os.replace(_tmp,DATA_LAMA)
except PermissionError: os.remove(_tmp)   # sedang dibaca uji lain; isinya sama
