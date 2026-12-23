# oldur17
python3 - <<'P'
from cihaz import *
O=os.environ['OUT']
def ekle(a,tutar):
    a.click('.fab',.7); a.click('.qm-it[data-v=expense]',.7)
    for k in tutar: a.click(f'#npd [data-v="{k}"]',.08)
    for i in range(4): a.click('[data-act=wzNext]',.5)
    return a.js("JSON.parse(localStorage.cuzdan_v1).txs.length+' / '+document.querySelector('#toast').textContent")
def son(a): return a.js("(()=>{const t=JSON.parse(localStorage.cuzdan_v1).txs;return [t.length,t[t.length-1].amount]})()")
def ac(a): a.start(); a.wait("document.querySelector('#splash')&&document.querySelector('#splash').classList.contains('gone')"); time.sleep(.5)
a=App(); ac(a); print('başta',son(a))
# 1) ekle, 2 sn sonra süreç ölür (bellek yetmeyince ya da son uygulamalardan kapatınca olan)
print('eklendi:',ekle(a,'111')); time.sleep(8); print('eklendi:',ekle(a,'222')); time.sleep(2); a.ws.close(); sh('kill -9 '+pid()); time.sleep(1)
ac(a); print('111 ve 222 eklendi, 2 sn sonra öldürüldü -> açılışta son:',son(a))
# 2) ekle, ana ekrana dön, 20 sn sonra süreç ölür
print('eklendi:',ekle(a,'333')); time.sleep(1); print('eklendi:',ekle(a,'444')); a.ws.close(); sh('input keyevent 3'); time.sleep(20); print('durum',sh("dumpsys activity processes com.talha.cuzdan | grep -m3 -iE 'frozen|curAdj|state='")); sh('kill -9 '+pid()); time.sleep(1)
ac(a); print('333 ve 444 eklendi, ana ekran, 20 sn sonra öldürüldü -> açılışta son:',son(a))
P
