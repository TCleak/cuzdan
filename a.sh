# kur17
python3 - <<'P'
from cihaz import *
O=os.environ['OUT']
print(sh('getprop ro.build.version.release; getprop ro.build.type; dumpsys webviewupdate | grep "Current WebView package"; wm size; wm density; settings get secure navigation_mode'))
print('kur 1.7:',adb('install','-r','-g','eski.apk',t=300)); print(sh('dumpsys package com.talha.cuzdan | grep -E "versionName|versionCode"'))
sh('cmd uimode night no')
a=App(); a.start(); print(a.js('navigator.userAgent')); print(a.js('[innerWidth,innerHeight,devicePixelRatio,document.documentElement.className,!!document.querySelector("#sp_form")]')); time.sleep(1); shot(O+'/1a.png')
P
