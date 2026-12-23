# a17l
python3 - <<'P'
from ui import *
O=os.environ['OUT']
sh('input tap 540 400'); time.sleep(2); sh('input text zdan'); time.sleep(3); sh('input keyevent 4'); time.sleep(1.5); T=texts(); print(T[:16]); r=[x for x in find('Cüzdan')]; print(r[:6])
if r: sh(f'input tap {r[0][0]} {r[0][1]}'); time.sleep(3)
print(texts()[:16]); shot(O+'/16b.png')
P
