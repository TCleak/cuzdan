# wid6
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
K="(()=>{const c=document.querySelector('.bcard');return c?[c.querySelector('.bbig').textContent,c.querySelector('.bsub').innerText.replace('\\n',' | '),[...c.querySelectorAll('.bs b')].map(e=>e.textContent)]:null})()"
def wid():
    sh('input keyevent 3'); time.sleep(1.5); t=[x[0] for x in texts()]; i=t.index('Cüzdan (büyük)'); j=t.index('Cüzdan (küçük)'); return {'küçük':t[j+1:j+3],'büyük':[x for x in t[i+1:i+14] if '₺' in x or 'Bugün' in x or 'aş' in x]}
def yenile(): sh('am broadcast -a android.intent.action.TIMEZONE_CHANGED -n com.talha.cuzdan/.BootReceiver'); time.sleep(2)
a=App(); a.start(); a.wait(W1); time.sleep(2.5); shot(O+'/34a.png')
def tik(q,w=.9):
    r=a.js(f"(()=>{{const e=[...document.querySelectorAll({json.dumps(q)})].filter(x=>x.offsetParent||getComputedStyle(x).position==='fixed')[0];if(!e)return null;const r=e.getBoundingClientRect();return [(r.left+r.width/2)*devicePixelRatio,(r.top+r.height/2)*devicePixelRatio]}})()")
    if not r: print('  yok:',q); return
    sh(f'input tap {int(r[0])} {int(r[1])+OFF}'); time.sleep(w)
def gider(t):
    tik('.fab',1.6); tik('.qm-it[data-v=expense]',1.6); [tik(f'[data-act=np][data-v="{k}"]',.4) for k in t]; tik('[data-act=wzNext]',1.3); tik('[data-act=wzPick]',1.3)
    for i in range(4):
        if a.js("[...document.querySelectorAll('[data-act=qasave]')].some(e=>e.offsetParent)"): break
        tik('[data-act=wzNext]',1.2)
    tik('[data-act=qasave]',1.8)
OFF=next(int(re.findall(r'\d+',n.get('bounds'))[1]) for n in dump().iter() if n.get('class')=='android.webkit.WebView'); print('sayfa üst boşluğu',OFF); sh('date 010208302027.00'); time.sleep(1); print(sh('date +%F'),'önce',a.js(K)); gider('250'); print('250 harcandı, kart:',a.js(K),'kayıt',a.js("JSON.parse(localStorage.cuzdan_v1).txs.length")); shot(O+'/34b.png'); a.ws.close(); time.sleep(1); print('  widget:',wid()); sh('kill -9 $(pidof com.talha.cuzdan)')
sh('date 010308302027.00'); time.sleep(1); yenile(); print(sh('date +%F'),'uygulama AÇILMADAN widget:',wid()); a=App(); a.start(); a.wait(W1); time.sleep(2); print('  kart:',a.js(K)); gider('1500'); print('1500 harcandı (aşım), kart:',a.js(K)); a.ws.close(); time.sleep(1); print('  widget:',wid()); sh('kill -9 $(pidof com.talha.cuzdan)')
sh('date 010408302027.00'); time.sleep(1); yenile(); print(sh('date +%F'),'aşımdan sonraki gün widget:',wid()); a=App(); a.start(); a.wait(W1); time.sleep(2); print('  kart:',a.js(K)); print('hata kaydı:',sh("logcat -d | grep -iE 'chromium.*(Uncaught|TypeError|ReferenceError)|FATAL EXCEPTION' | grep -iE 'cuzdan|localhost' | tail -3") or 'yok'); sh('settings put global auto_time 1')
P
