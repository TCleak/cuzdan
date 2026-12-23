# widget8
python3 - <<'P'
from ui import *
O=os.environ['OUT']
print(adb('install','-r','/tmp/cz/yeni.apk',t=300)); sh('input keyevent 3'); time.sleep(3); shot(O+'/7a.png')
# boyutlandır: uzun bas, alt tutamağı aşağı çek
sh('input swipe 440 700 440 701 900'); time.sleep(1.2); shot(O+'/7b.png'); r=[n for n in dump().iter('node') if 'Resize' in (n.get('text') or '')+(n.get('content-desc') or '')]; print([(n.get('text'),n.get('content-desc'),n.get('bounds')) for n in r])
P
