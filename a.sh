# widget2
python3 - <<'P'
from ui import *
O=os.environ['OUT']
tapt('Search',w=1.5); sh('input text zdan'); time.sleep(2.5); sh('input keyevent 4'); time.sleep(1); shot(O+'/3c.png'); print(texts()[:20])
r=find('Cüzdan'); print(r[:6])
P
