# cokme
python3 - <<'P'
from ui import *
O=os.environ['OUT']
W1="document.querySelector('#splash')&&document.querySelector('#splash').classList.contains('gone')"
def rend(): return sh("ps -A -o PID,NAME | grep -i 'sandboxed_process' | awk '{print $1}'").split()
a=App(); a.start(); a.wait(W1); p0=pid(); print('süreç',p0,'çizim süreçleri',sh("ps -A -o PID,PPID,NAME | grep -iE 'sandboxed|webview'"))
a.ws.close(); sh('logcat -c'); [sh('kill -9 '+x) for x in rend()]; time.sleep(3); print('ÖNDEYKEN çizim süreci öldü -> süreç',pid() or 'YOK',sh("dumpsys activity activities | grep -m1 topResumed")[-70:]); print(sh("logcat -d | grep -iE 'cuzdan.*(crash|died|FATAL)|Process com.talha|has died|Render process' | head -6")[:600]); shot(O+'/10a.png')
a.start(); a.wait(W1); sh('input keyevent 3'); time.sleep(2); p1=pid(); [sh('kill -9 '+x) for x in rend()]; time.sleep(3); print('ARKADAYKEN öldü -> önce',p1,'sonra',pid() or 'YOK')
P
adb reboot; sleep 5; adb wait-for-device; for i in $(seq 1 90); do [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ] && break; sleep 1; done; sleep 12; adb root; sleep 2; adb wait-for-device; adb shell input keyevent 82; sleep 2
python3 - <<'P'
from ui import *
O=os.environ['OUT']
print('yeniden başlatma sonrası (uygulama açılmadan) süreç:',pid() or 'yok'); print(re.findall(r'origWhen=([0-9:\- ]+)\.000 window=(\S+)',sh("dumpsys alarm | grep -A2 'tag=.walarm.:com.talha.cuzdan/.ReminderReceiver' | grep origWhen"))); shot(O+'/10b.png')
P
