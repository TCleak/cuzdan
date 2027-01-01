# kur18c
cat > ui.py <<'P'
from cihaz import *
import xml.etree.ElementTree as ET
def dump():
    for _ in range(4):
        o=sh('uiautomator dump /sdcard/w.xml >/dev/null 2>&1; cat /sdcard/w.xml',t=60)
        i=o.find('<?xml')
        if i>=0:
            try: return ET.fromstring(o[i:o.rindex('>')+1])
            except Exception: pass
        time.sleep(1)
    return None
def find(txt,root=None,cls=None):
    root=root if root is not None else dump(); R=[]
    if root is None: return R
    for n in root.iter('node'):
        t=(n.get('text') or '')+'|'+(n.get('content-desc') or '')
        if txt.lower() in t.lower():
            b=[int(x) for x in re.findall(r'\d+',n.get('bounds'))]; R.append(((b[0]+b[2])//2,(b[1]+b[3])//2,t,b))
    return R
def tapt(txt,k=0,w=1.5):
    r=find(txt)
    if not r: print('  bulunamadı:',txt); return False
    sh(f'input tap {r[k][0]} {r[k][1]}'); time.sleep(w); return True
def texts(root=None):
    root=root if root is not None else dump(); return [((n.get('text') or n.get('content-desc') or ''),n.get('bounds')) for n in (root.iter('node') if root is not None else []) if (n.get('text') or n.get('content-desc'))]
P
python3 - <<'P'
from ui import *
O=os.environ['OUT']
W1="document.querySelector('#splash')&&document.querySelector('#splash').classList.contains('gone')"
sh('pm uninstall com.talha.cuzdan'); print('1.7.2',adb('install','-r','-g','eski.apk',t=300)[-9:]); a=App(); a.start(); a.wait("document.readyState==='complete'&&!!document.querySelector('#app')"); time.sleep(1.5)
import datetime as DT
T=DT.date.fromisoformat(sh('date +%F')); s=DT.date(T.year if T.month>1 or T.day>=5 else T.year-1,(T.month if T.day>=5 else (T.month-2)%12+1),5); n=(T-s).days
D={'accounts':[{'id':'a1','name':'Nakit','type':'cash','asset':'TRY','opening':20000}],'cards':[],'debts':[],'goals':[],'budget':15500,'budgetDay':5,'txs':[]}
for i in range(n): D['txs'].append({'id':f'p{i}','kind':'expense','accountId':'a1','catId':'market','amount':400 if i==n-1 else 500,'date':(s+DT.timedelta(days=i)).isoformat(),'ts':i+1})
print('tarih',T,'dönem başı',s,'gün',n+1); a.js("(()=>{const E=JSON.parse(localStorage.cuzdan_v1||'{}');localStorage.setItem('cuzdan_name','Deneme');localStorage.setItem('cuzdan_permasked','1');localStorage.setItem('cuzdan_theme','dark');localStorage.setItem('cuzdan_v1',JSON.stringify(Object.assign(E,"+json.dumps(D)+")))})()"); time.sleep(3); a.ws.close(); sh('am force-stop com.talha.cuzdan'); a.start(); a.wait(W1); time.sleep(1.2)
K="(()=>{const c=document.querySelector('.bcard');return c?[c.querySelector('.bbig').textContent,c.querySelector('.bsub').innerText,c.querySelectorAll('.bs b')[1].textContent]:document.querySelector('main').innerText.slice(0,200)})()"; N="JSON.parse(localStorage.cuzdan_v1).txs.length"
print('1.7.2 kart:',a.js(K),'kayıt',a.js(N)); a.ws.close()
print('1.8:',adb('install','-r','/tmp/cz/yeni.apk',t=300)[-9:],sh('dumpsys package com.talha.cuzdan | grep -m1 versionName')); a.start(); a.wait(W1); time.sleep(1.5); print('1.8 kart:',a.js(K),'kayıt',a.js(N),a.js("JSON.parse(localStorage.cuzdan_v1).carryFrom")); shot(O+'/30b.png')
P
