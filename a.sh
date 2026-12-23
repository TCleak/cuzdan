# a17i
python3 - <<'P'
from ui import *
O=os.environ['OUT']
W1="document.querySelector('#splash')&&document.querySelector('#splash').classList.contains('gone')"
print('süreç',pid() or 'yok'); sh('cmd statusbar expand-notifications'); time.sleep(2); print(tapt('Bugün henüz harcama',w=5)); print('süreç',pid() or 'yok',sh("dumpsys activity activities | grep -m1 topResumed")[-90:])
a=App(); a.connect(); a.wait(W1); time.sleep(1.2); print('KAPALIYKEN bildirime dokununca + menüsü açıldı mı:',a.js("!!document.querySelector('.qm')")); shot(O+'/15b.png'); print('bildirim kalktı mı:',not sh("dumpsys notification --noredact | grep -A3 'NotificationRecord' | grep com.talha.cuzdan"))
P
