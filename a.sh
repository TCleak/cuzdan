# widget4
python3 - <<'P'
from ui import *
O=os.environ['OUT']
sh('input tap 540 1950'); time.sleep(1.5); shot(O+'/3d.png'); print([t for t in texts() if 'dd' in t[0]]); ok=tapt('Add',w=3)
if not ok: sh('input draganddrop 540 1950 540 900 2500'); time.sleep(3)
shot(O+'/3e.png'); print(sh("dumpsys appwidget | grep -iE 'cuzdan' | head -8"))
P
