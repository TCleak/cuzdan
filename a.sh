# hatirlat2
python3 - <<'P'
from ui import *
O=os.environ['OUT']
print(sh('date +%T')); print(sh("dumpsys alarm | grep -B1 -A4 'com.talha.cuzdan/.ReminderReceiver' | head -40")); print(sh("cat /data/data/com.talha.cuzdan/shared_prefs/cuzdan_native.xml | grep -vE 'snap' "))
print(sh("dumpsys notification --noredact | grep -E 'com.talha.cuzdan' | head -8")); print(sh("dumpsys usagestats | grep -m3 'package=com.talha.cuzdan'")[:300])
P
