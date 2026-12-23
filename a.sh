# a17o
python3 - <<'P'
from ui import *
O=os.environ['OUT']
sh('input tap 540 1780'); time.sleep(2); print([t for t in texts() if 'kle' in t[0]][:6]); ok=tapt('Ekle',w=3); print(ok); sh('input keyevent 3'); time.sleep(2); print(sh("dumpsys appwidget | grep -iE 'provider=.*cuzdan' | head -4")); shot(O+'/17a.png')
sh('cmd uimode night yes'); time.sleep(2.5); shot(O+'/17b.png'); sh('cmd uimode night no')
P
