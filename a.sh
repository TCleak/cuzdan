# wid2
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
sh('input tap 540 1200'); time.sleep(2); K=find('Add'); print(K[:2]); 
if K: sh(f'input tap {K[0][0]} {K[0][1]}'); time.sleep(3)
# büyük
sh('input keyevent 3'); time.sleep(2); sh('input swipe 540 1500 540 1501 1200'); time.sleep(2); tapt('Widgets',w=3.5); r=find('Search'); 
if r: sh(f'input tap {r[0][0]} {r[0][1]}'); time.sleep(1.5); sh('input text cuz'); time.sleep(3); sh('input keyevent 4'); time.sleep(1.5)
r=find('Cüzdan'); sh(f'input tap {r[-1][0]} {r[-1][1]}'); time.sleep(2.5); sh('input swipe 540 1900 540 1000 500'); time.sleep(2); T=[x for x in find('Cüzdan (büyük)') if 'wide' not in x[2] and 'küçük' not in x[2]]; print(T[:2]); y=T[0][3][1]-250 if T else 1200
sh(f'input tap 540 {y}'); time.sleep(2); K=[x for x in find('Add') ]; print(K[:3])
if K: sh(f'input tap {K[-1][0]} {K[-1][1]}'); time.sleep(3)
sh('input keyevent 3'); time.sleep(2.5); d=sh('dumpsys appwidget'); w=d[d.find('Widgets:'):d.find('Hosts:')]; print('widget sayısı',w.count('com.talha.cuzdan/')); print([t[0] for t in texts()][:30]); shot(O+'/32a.png')
P
