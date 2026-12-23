# widget6
python3 - <<'P'
from ui import *
O=os.environ['OUT']
print(sh('date +%T'),sh("dumpsys notification --noredact | grep -A40 'NotificationRecord.*com.talha.cuzdan' | grep -m2 -E 'android.text=|when='"))
print(adb('install','-r','/tmp/cz/yeni.apk',t=300)); sh('input keyevent 3'); time.sleep(3); shot(O+'/6b.png'); print(sh("dumpsys appwidget | grep -A12 'ProviderId.*CuzdanWidget}' | grep -iE 'options|bundle|size' | head -4"))
P
