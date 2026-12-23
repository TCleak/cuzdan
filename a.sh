# a17s
python3 - <<'P'
from ui import *
O=os.environ['OUT']
sh('input keyevent 3'); time.sleep(1.5); sh('input swipe 540 1250 540 1251 1200'); time.sleep(2); tapt('Widget',w=3.5); tapt('Göz at',w=2); r=find('Cüzdan'); sh(f'input tap {r[0][0]} {r[0][1]}'); time.sleep(2.5)
sh('input swipe 540 1700 540 700 500'); time.sleep(2); T=find('Cüzdan (küçük)'); print(T[:2]); y=T[0][3][1]-250 if T else 1000; sh(f'input tap 540 {y}'); time.sleep(2); K=[x for x in find('ekle') if 'küçük' in x[2]]; print(K[:1])
if K: sh(f'input tap {K[0][0]} {K[0][1]}'); time.sleep(3)
sh('input keyevent 3'); time.sleep(2); d=sh('dumpsys appwidget'); w=d[d.find('Widgets:'):d.find('Hosts:')]; print('cüzdan widget sayısı',w.count('com.talha.cuzdan/')); shot(O+'/18a.png')
P
adb reboot; sleep 5; adb wait-for-device; for i in $(seq 1 90); do [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ] && break; sleep 1; done; sleep 25; adb root; sleep 2; adb wait-for-device; adb shell input keyevent 82; sleep 6
python3 - <<'P'
from ui import *
O=os.environ['OUT']
sh('input keyevent 3'); time.sleep(3); print('yeniden başlatma sonrası süreç (uygulama açılmadı):',pid() or 'yok'); print(re.findall(r'origWhen=([0-9:\- ]+)\.000 window=(\S+)',sh("dumpsys alarm | grep -A2 'tag=.walarm.:com.talha.cuzdan/.ReminderReceiver' | grep origWhen"))); shot(O+'/18b.png')
W1="document.querySelector('#splash')&&document.querySelector('#splash').classList.contains('gone')"
a=App(); a.start(); a.wait(W1); print('kayıt',a.js("[JSON.parse(localStorage.cuzdan_v1).txs.length,localStorage.cuzdan_no,CuzdanKasa.no()]"))
P
