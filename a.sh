# kur17b
adb root >/dev/null 2>&1; sleep 2; adb wait-for-device
sed -i 's/        t0=time.time()$/        t0=time.time(); err=""/' cihaz.py
python3 - <<'P'
from cihaz import *
O=os.environ['OUT']
sh('cmd uimode night no; settings put system screen_off_timeout 2147483647; cmd locale set-app-locales com.talha.cuzdan --locales tr-TR')
print('kur 1.7:',adb('install','-r','-g','eski.apk',t=300)); print(sh('dumpsys package com.talha.cuzdan | grep -E "versionName|versionCode"'))
a=App(); a.start(); print(a.js('navigator.userAgent')); print(a.js('[innerWidth,innerHeight,devicePixelRatio,document.documentElement.className,!!document.querySelector("#sp_form")]')); time.sleep(1.5); shot(O+'/1a.png')
print(a.js('(()=>{const c=getComputedStyle(document.body);return [c.paddingTop,matchMedia("(prefers-reduced-motion: reduce)").matches,!!document.startViewTransition]})()'))
P
