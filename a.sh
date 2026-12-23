# a17c
adb logcat -d -b crash | grep -E "F DEBUG   : (pid|signal|Abort|Cmdline|      #0[0-5])" | tail -12 | cut -c1-260
python3 - <<'P'
from ui import *
O=os.environ['OUT']; D=json.load(open('/tmp/cz/veri.json'))
W1="document.querySelector('#splash')&&document.querySelector('#splash').classList.contains('gone')"
sh('input keyevent 82'); print('sürüm:',sh("dumpsys package com.talha.cuzdan | grep -m1 versionName"))
a=App(); a.start(); a.wait("document.readyState==='complete'&&!!document.querySelector('#app')"); time.sleep(2)
print('WebView',a.js('navigator.userAgent')[-60:],'kayıt',a.js("(JSON.parse(localStorage.cuzdan_v1||'{\"txs\":[]}').txs||[]).length"),a.js("[localStorage.cuzdan_no||'-',window.CuzdanKasa?CuzdanKasa.no():'kasa yok',localStorage.cuzdan_theme||'-']"))
shot(O+'/12b.png')
P
adb shell "ps -A -o PID,ETIME,NAME | grep -E 'surfaceflinger|system_server|talha'"
