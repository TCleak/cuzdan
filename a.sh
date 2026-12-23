# widget9
python3 - <<'P'
from ui import *
O=os.environ['OUT']
print(adb('install','-r','/tmp/cz/yeni.apk',t=300)); sh('input keyevent 3'); time.sleep(3); shot(O+'/8a.png')
sh('input swipe 440 700 440 701 900'); time.sleep(1.2); sh('input swipe 440 1090 440 1330 700'); time.sleep(1.5); shot(O+'/8b.png'); sh('input tap 900 1500'); time.sleep(1.5); shot(O+'/8c.png')
P
