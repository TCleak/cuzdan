# a17n
python3 - <<'P'
from ui import *
O=os.environ['OUT']
tapt('Temizle',w=1); tapt('Geri',w=1.5); print(tapt('Göz at',w=2)); r=[]
for i in range(8):
    r=[x for x in find('Cüzdan')]
    if r: break
    sh('input swipe 540 1700 540 900 400'); time.sleep(1.5)
print(i,r[:4]); 
if r: sh(f'input tap {r[0][0]} {r[0][1]}'); time.sleep(3)
print([t for t in texts()][:30]); shot(O+'/16b.png')
P
