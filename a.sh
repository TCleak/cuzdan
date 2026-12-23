# a17k
python3 - <<'P'
from ui import *
O=os.environ['OUT']
a=App(); a.connect(); a.click('.fab',1); a.ws.close()
sh('input keyevent 3'); time.sleep(2); sh('input swipe 540 1250 540 1251 1200'); time.sleep(2); print([t[0] for t in texts()][:12])
ok=tapt('Widget',w=4) ; print(ok,[t for t in texts()][:14]); shot(O+'/16a.png')
P
