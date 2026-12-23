# hatirlat5
python3 - <<'P'
from ui import *
O=os.environ['OUT']
def ac(a): a.start(); a.wait("document.querySelector('#splash')&&document.querySelector('#splash').classList.contains('gone')"); time.sleep(.7)
def alarm(): return re.findall(r'origWhen=([0-9:\- ]+)\.000 window=(\S+)',sh("dumpsys alarm | grep -A2 'tag=.walarm.:com.talha.cuzdan/.ReminderReceiver' | grep origWhen"))
def dene(ad):
    a=App(); ac(a); a.js("localStorage.setItem('cuzdan_lastadd','2026-01-01')"); a.click('header [data-act=tab][data-v=ayar]',.8); a.click('[data-act=hide]',1.8); a.click('[data-act=hide]',1.8)
    n=int(sh('date +%s')); h=sh(f"date -d @{n+100} +%H:%M"); a.js(f"(()=>{{const e=document.querySelector('#rem_t1');e.value='{h}';e.dispatchEvent(new Event('change',{{bubbles:true}}))}})()"); time.sleep(1); print(ad,'kuruldu',h,'şimdi',sh('date +%T'),alarm())
    a.ws.close(); hedef=(n+100)//60*60
    while int(sh('date +%s'))<hedef-25: time.sleep(1)
    sh('kill -9 '+pid()); time.sleep(1); ac(a); print(ad,'uygulama yeniden açıldı',sh('date +%T'),alarm()); a.ws.close(); sh('input keyevent 3')
print(adb('install','-r','-d','eski.apk',t=300)); dene('1.7')
print(adb('install','-r','/tmp/cz/yeni.apk',t=300)); time.sleep(3); print('güncelleme sonrası alarmlar (uygulama açılmadan):',alarm()); shot(O+'/6a.png'); dene('1.7.1'); time.sleep(50); print(sh('date +%T'),sh("dumpsys notification --noredact | grep -A40 'NotificationRecord.*com.talha.cuzdan' | grep -m2 -E 'android.text=|when='"))
P
