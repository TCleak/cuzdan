# a17p
python3 - <<'P'
from ui import *
O=os.environ['OUT']
d=sh('dumpsys appwidget'); i=d.find('Widgets:'); print(d[i:i+1200])
sh('input swipe 900 1200 150 1200 250'); time.sleep(2.5); shot(O+'/17a.png'); print([t[0] for t in texts()][:20])
sh('cmd uimode night yes'); time.sleep(2.5); shot(O+'/17b.png'); sh('cmd uimode night no')
P
