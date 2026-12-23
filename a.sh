# a17m
python3 - <<'P'
from ui import *
O=os.environ['OUT']
tapt('Temizle',w=1.5); sh('input text cuz'); time.sleep(3); sh('input keyevent 4'); time.sleep(1.5); r=[x for x in find('Cüzdan')]; print(r[:6])
if r: sh(f'input tap {r[-1][0]} {r[-1][1]}'); time.sleep(3)
print(texts()[:24]); shot(O+'/16b.png')
P
