# a17h
python3 - <<'P'
from ui import *
O=os.environ['OUT']
W1="document.querySelector('#splash')&&document.querySelector('#splash').classList.contains('gone')"
def ac(a): a.start(); a.wait(W1); time.sleep(.7)
def alarm(): return re.findall(r'origWhen=([0-9:\- ]+)\.000 window=(\S+)',sh("dumpsys alarm | grep -A2 'tag=.walarm.:com.talha.cuzdan/.ReminderReceiver' | grep origWhen"))
sh('appops set com.talha.cuzdan POST_NOTIFICATION allow; pm grant com.talha.cuzdan android.permission.POST_NOTIFICATIONS')
a=App(); ac(a); a.js("localStorage.setItem('cuzdan_lastadd','2026-01-01')"); a.click('header [data-act=tab][data-v=ayar]',.8); a.click('[data-act=remOn][data-v="1"]',1) ; a.click('[data-act=hide]',1.2); a.click('[data-act=hide]',1.2)
n=int(sh('date +%s')); h=sh(f"date -d @{n+100} +%H:%M"); a.js(f"(()=>{{const e=document.querySelector('#rem_t1');e.value='{h}';e.dispatchEvent(new Event('change',{{bubbles:true}}))}})()"); time.sleep(1.5); print('kuruldu',h,'şimdi',sh('date +%T'),alarm()); a.ws.close(); sh('input keyevent 3'); time.sleep(1); sh('kill -9 '+pid())
hedef=(n+100)//60*60; g=None
while int(sh('date +%s'))<hedef+90:
    r=sh("dumpsys notification --noredact | grep -A40 'pkg=com.talha.cuzdan' | grep -m2 -E 'android.title=|android.text='")
    if r: g=int(sh('date +%s'))-hedef; print('bildirim',g,'sn sonra ->',r.replace('\n',' ')); break
    time.sleep(2)
if g is None: print('BİLDİRİM GELMEDİ',alarm())
sh('cmd statusbar expand-notifications'); time.sleep(2.5); shot(O+'/15a.png'); T=[t for t in texts() if 'Cüzdan' in t[0] or 'işlem' in t[0].lower() or 'harcama' in t[0].lower()]; print(T[:4])
if T: sh(f'input tap {T[-1][1] if len(T[-1])>2 else 540} {T[-1][2] if len(T[-1])>2 else 600}'); time.sleep(6); a=App(); a.connect(); a.wait(W1); time.sleep(1.2); print('bildirime dokununca + menüsü açıldı mı:',a.js("!!document.querySelector('.qm')")); shot(O+'/15b.png')
P
