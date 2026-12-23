# acilis
python3 - <<'P'
from ui import *
O=os.environ['OUT']
def ac(a): a.start(); a.wait("document.querySelector('#splash')&&document.querySelector('#splash').classList.contains('gone')"); time.sleep(.7)
def tema(a,t): a.js(f"(()=>{{const b=document.createElement('button');b.dataset.act='setTheme';b.dataset.v='{t}';document.body.appendChild(b);b.click();b.remove()}})()"); time.sleep(2)
def film(ad):
    p=subprocess.Popen(ADB+['shell','screenrecord --size 540x1170 --bit-rate 8000000 --time-limit 7 /sdcard/r.mp4']); time.sleep(1.2)
    sh('am start -n com.talha.cuzdan/.MainActivity'); p.wait(); adb('pull','/sdcard/r.mp4',f'{O}/{ad}.mp4')
def dene(v):
    for tel,th in (('no','dark'),('yes','peach')):
        sh(f'cmd uimode night {tel}'); a=App(); ac(a); tema(a,th); time.sleep(1.5); a.ws.close(); sh('input keyevent 3'); time.sleep(1); sh('am force-stop com.talha.cuzdan'); time.sleep(1); film(f'{v}_{th}')
        sh('input keyevent 3'); time.sleep(.5)
dene('y'); print(adb('install','-r','-d','eski.apk',t=300)); dene('e'); print(adb('install','-r','/tmp/cz/yeni.apk',t=300)); sh('cmd uimode night no')
P
ls -la $OUT/*.mp4
