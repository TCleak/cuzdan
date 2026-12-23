# hatirlat
python3 - <<'P'
from ui import *
O=os.environ['OUT']
def ac(a): a.start(); a.wait("document.querySelector('#splash')&&document.querySelector('#splash').classList.contains('gone')"); time.sleep(.7)
def alarm(): return re.findall(r'(?:origWhen|when)=([0-9:\- .]+)',sh("dumpsys alarm | grep -A3 'com.talha.cuzdan/.ReminderReceiver' | grep -oE 'origWhen=[0-9: .-]+'"))[:3]
def dene(ad):
    a=App(); ac(a); sh('cmd notification cancel_all; service call notification 1 >/dev/null 2>&1')
    a.js("localStorage.setItem('cuzdan_lastadd','2026-01-01')"); a.click('header [data-act=tab][data-v=ayar]',.8); a.click('[data-act=hide]',1.6); a.click('[data-act=hide]',1.6)
    n=int(sh('date +%s')); h=sh(f"date -d @{n+130} +%H:%M" ) ; sec=int(sh('date +%S')); 
    a.js(f"(()=>{{const e=document.querySelector('#rem_t1');e.value='{h}';e.dispatchEvent(new Event('change',{{bubbles:true}}))}})()"); time.sleep(1); print(ad,'kuruldu',h,'şimdi',sh('date +%T'),alarm())
    a.ws.close(); hedef=(n+130)//60*60
    while int(sh('date +%s'))<hedef-35: time.sleep(1)
    sh('am force-stop com.talha.cuzdan') if False else None
    sh('kill -9 '+pid()); time.sleep(1); ac(a); print(ad,'35 sn kala uygulama yeniden açıldı',sh('date +%T'),alarm()); a.ws.close(); sh('input keyevent 3')
    while int(sh('date +%s'))<hedef+25: time.sleep(1)
    r=sh("dumpsys notification --noredact | grep -A25 'pkg=com.talha.cuzdan' | grep -m2 -E 'android.title=|android.text='"); print(ad,'bildirim ->',r.replace('\n',' ') or 'GELMEDİ',sh('date +%T'))
dene('1.7.1'); sh('cmd statusbar expand-notifications'); time.sleep(1.5); shot(O+'/5a.png'); sh('cmd statusbar collapse')
P
