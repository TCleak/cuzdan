# a17g
python3 - <<'P'
from ui import *
O=os.environ['OUT']
W1="document.querySelector('#splash')&&document.querySelector('#splash').classList.contains('gone')"
def ac(a): a.start(); a.wait(W1); time.sleep(.7)
def alarm(): return re.findall(r'origWhen=([0-9:\- ]+)\.000 window=(\S+)',sh("dumpsys alarm | grep -A2 'tag=.walarm.:com.talha.cuzdan/.ReminderReceiver' | grep origWhen"))
a=App(); ac(a); a.js("localStorage.setItem('cuzdan_lastadd','2026-01-01')"); a.click('header [data-act=tab][data-v=ayar]',.8); 
print('hatırlatma açık mı',a.js("[!!document.querySelector('#rem_t1'),(document.querySelector('#rem_t1')||{}).value,(document.querySelector('#rem_on')||{}).checked]"),[x for x in a.js("[...document.querySelectorAll('main input[type=checkbox],main [role=switch],main [data-act]')].map(e=>(e.id||'')+':'+(e.dataset.act||'')+':'+(e.dataset.v||'')).filter(x=>/rem/i.test(x))")])
P
