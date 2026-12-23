# hatirlat4
python3 - <<'P'
from ui import *
O=os.environ['OUT']
print(sh('date +%T')); print(sh("dumpsys notification --noredact | grep -A40 'NotificationRecord.*com.talha.cuzdan' | grep -m4 -E 'android.title=|android.text=|when='"))
print(sh("dumpsys alarm | grep -A2 'tag=.walarm.:com.talha.cuzdan/.ReminderReceiver' | grep origWhen")); sh('cmd statusbar expand-notifications'); time.sleep(1.5); shot(O+'/5a.png'); sh('cmd statusbar collapse')
P
