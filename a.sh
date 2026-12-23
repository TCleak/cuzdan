# cokme2
python3 - <<'P'
from ui import *
O=os.environ['OUT']
W1="document.querySelector('#splash')&&document.querySelector('#splash').classList.contains('gone')"
def rend(): return sh("ps -A -o PID,NAME | grep -i 'sandboxed_process' | awk '{print $1}'").split()
print(adb('install','-r','/tmp/cz/yeni.apk',t=300)); sh('input keyevent 82'); a=App(); a.start(); a.wait(W1); n0=a.js("JSON.parse(localStorage.cuzdan_v1).txs.length"); p0=pid(); a.click('nav.tabs button[data-v=borc]',.6); a.ws.close(); sh('logcat -c'); [sh('kill -9 '+x) for x in rend()]; time.sleep(1.2); shot(O+'/11a.png'); time.sleep(5); print('ÖNDEYKEN öldü -> süreç önce',p0,'sonra',pid() or 'YOK'); a.connect(); a.wait(W1); time.sleep(.8); print('yeniden açıldı, kayıt',n0,'->',a.js("JSON.parse(localStorage.cuzdan_v1).txs.length"),a.js("document.querySelector('header h1').textContent")); shot(O+'/11b.png')
a.click('.fab',.8); print('menü çalışıyor',a.js("!!document.querySelector('.qm')")); sh('input keyevent 4'); time.sleep(.8); print('geri tuşu çalışıyor',a.js("!document.querySelector('.qm')")); a.ws.close(); sh('input keyevent 3'); time.sleep(2); p1=pid(); [sh('kill -9 '+x) for x in rend()]; time.sleep(3); print('ARKADAYKEN öldü ->',p1,'->',pid() or 'kapandı'); a.start(); print('yeniden açılış',a.wait(W1))
P
