# yeni171
python3 - <<'P'
from cihaz import *
O=os.environ['OUT']
def ac(a): a.start(); a.wait("document.querySelector('#splash')&&document.querySelector('#splash').classList.contains('gone')"); time.sleep(.7)
a=App(); ac(a); print('1.7 kayıt:',a.js("[JSON.parse(localStorage.cuzdan_v1).txs.length,localStorage.cuzdan_no]")); a.ws.close()
print('güncelle:',adb('install','-r','/tmp/cz/yeni.apk',t=300)); print(sh('dumpsys package com.talha.cuzdan | grep versionName'))
ac(a); print('1.7.1 kayıt:',a.js("[JSON.parse(localStorage.cuzdan_v1).txs.length,localStorage.cuzdan_no,!!window.CuzdanKasa,window.CuzdanKasa&&CuzdanKasa.no()]")); shot(O+'/2a.png'); print(sh('ls -la /data/data/com.talha.cuzdan/files/ | tail -3'))
r=[]
for i,(w,peş) in enumerate([(0.0,1),(0.0,1),(0.1,1),(0.0,3)]):
    ac(a); time.sleep(.5); n0=a.js("JSON.parse(localStorage.cuzdan_v1).txs.length")
    for j in range(peş):
        a.click('.fab',.6); a.click('.qm-it[data-v=expense]',.6)
        for k in str(500+i*10+j): a.click(f'#npd [data-v="{k}"]',.06)
        for q in range(4): a.click('[data-act=wzNext]',.45 if q<3 else 0)
        if j<peş-1: time.sleep(.6)
    p=pid(); time.sleep(w); sh('kill -9 '+p); time.sleep(.6); a.ws.close(); ac(a); v=a.js("(()=>{const t=JSON.parse(localStorage.cuzdan_v1).txs;return [t.length,t[t.length-1].amount]})()"); r.append(f"{w} sn, {peş} harcama ({n0}+{peş}) -> {v} {'duruyor' if v==[n0+peş,500+i*10+peş-1] else 'KAYIP'}"); a.ws.close()
print('\n'.join(r))
P
