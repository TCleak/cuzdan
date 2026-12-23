# widget3
python3 - <<'P'
from ui import *
O=os.environ['OUT']
tapt('Clear text',w=1); sh('input text cuz'); time.sleep(2.5); sh('input keyevent 4'); time.sleep(1); print(texts()[:12]); r=find('Cüzdan'); print(r[:6])
if r: sh(f'input tap {r[-1][0]} {r[-1][1]}'); time.sleep(2.5)
shot(O+'/3c.png'); print(texts()[:30])
P
