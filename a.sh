# a17son
python3 - <<'P'
from ui import *
O=os.environ['OUT']; D=json.load(open('/tmp/cz/veri.json'))
W1="document.querySelector('#splash')&&document.querySelector('#splash').classList.contains('gone')"
sh('pm uninstall com.talha.cuzdan'); print('1.7:',adb('install','-r','-g','eski.apk',t=300)); a=App(); a.start(); a.wait("document.readyState==='complete'&&!!document.querySelector('#app')"); time.sleep(1)
a.js("localStorage.setItem('cuzdan_name','Deneme');localStorage.setItem('cuzdan_permasked','1');localStorage.setItem('cuzdan_theme','peach');localStorage.setItem('cuzdan_v1',"+json.dumps(json.dumps(D))+")"); time.sleep(3); a.ws.close(); sh('am force-stop com.talha.cuzdan'); a.start(); a.wait(W1); time.sleep(1); n0=a.js("JSON.parse(localStorage.cuzdan_v1).txs.length"); t0=a.js("document.querySelector('.hero .big').textContent"); a.ws.close()
print('SON APK, 1.7 üstüne:',adb('install','-r','/tmp/cz/yeni.apk',t=300)); print(sh('dumpsys package com.talha.cuzdan | grep -E "versionName|versionCode"').replace('\n',' ')); a.start(); a.wait(W1); time.sleep(1.2); print('kayıt',n0,'->',a.js("JSON.parse(localStorage.cuzdan_v1).txs.length"),'net varlık',t0,'->',a.js("document.querySelector('.hero .big').textContent"),'tema',a.js("document.documentElement.dataset.theme||localStorage.cuzdan_theme")); shot(O+'/19a.png')
# parmakla gider ekle: gerçek dokunuş
def tik(q,w=.9):
    r=a.js(f"(()=>{{const e=[...document.querySelectorAll({json.dumps(q)})].filter(x=>x.offsetParent||getComputedStyle(x).position==='fixed')[0];if(!e)return null;const r=e.getBoundingClientRect();return [(r.left+r.width/2)*devicePixelRatio,(r.top+r.height/2)*devicePixelRatio]}})()")
    if not r: print('  yok:',q); return False
    sh(f'input tap {int(r[0])} {int(r[1])}'); time.sleep(w); return True
tik('.fab',1.2); tik('.qm-it[data-v=expense]',1.3)
for k in ('1','2','5'): tik(f'[data-act=np][data-v="{k}"]',.35)
shot(O+'/19b.png'); tik('[data-act=wzNext]',1.2); tik('[data-act=wzPick]',1.2); shot(O+'/19c.png')
for i in range(4):
    if a.js("[...document.querySelectorAll('[data-act=qasave]')].some(e=>e.offsetParent)"): break
    tik('[data-act=wzNext]',1.2)
tik('[data-act=qasave]',0); a.ws.close(); sh('kill -9 $(pidof com.talha.cuzdan)'); print('Kaydet e basar basmaz uygulama öldürüldü'); time.sleep(1.5); a.start(); a.wait(W1); time.sleep(1); print('kayıt',a.js("JSON.parse(localStorage.cuzdan_v1).txs.length"),'son kayıt',a.js("(()=>{const t=JSON.parse(localStorage.cuzdan_v1).txs.slice(-1)[0];return [t.kind,t.amount,t.date]})()")); shot(O+'/19d.png')
a.click('nav.tabs button[data-v=hesap]',1.2) or a.click('nav.tabs button:nth-of-type(2)',1.2); a.click('nav.tabs button[data-v=borc]',1.2); a.click('nav.tabs button[data-v=butce]',1.2); print('hata kaydı:',sh("logcat -d | grep -iE 'chromium.*(Uncaught|TypeError|ReferenceError)|FATAL EXCEPTION' | grep -i -E 'cuzdan|localhost' | tail -3") or 'yok')
P
