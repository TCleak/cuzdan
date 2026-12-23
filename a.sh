# a17r
python3 - <<'P'
from ui import *
O=os.environ['OUT']
sh('input keyevent 3'); time.sleep(1.5); sh('input swipe 540 1250 540 1251 1200'); time.sleep(2); tapt('Widget',w=3.5); tapt('Göz at',w=2); r=find('Cüzdan'); sh(f'input tap {r[0][0]} {r[0][1]}'); time.sleep(2.5)
sh('input swipe 540 1700 540 900 500'); time.sleep(2); T=find('Cüzdan (büyük)'); print(T[:3]); y=T[0][3][1]-250 if T else 1000; sh(f'input tap 540 {y}'); time.sleep(2); K=[x for x in find('ekle') if 'büyük' in x[2]]; print(K[:2]); shot(O+'/16c.png')
if K: sh(f'input tap {K[0][0]} {K[0][1]}'); time.sleep(3)
sh('input keyevent 3'); time.sleep(2); d=sh('dumpsys appwidget'); print('widget eklendi' if 'provider=AppWidgetServiceImpl$ProviderId' in d and 'com.talha.cuzdan/' in d[d.find('Widgets:'):] else 'eklenmedi')
for i in range(3):
    if 'cuzdan' in d[d.find('Widgets:'):]: break
shot(O+'/17a.png'); sh('cmd uimode night yes'); time.sleep(2.5); shot(O+'/17b.png'); sh('cmd uimode night no')
P
