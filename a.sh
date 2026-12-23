# a17e
ls; adb shell "cmd overlay enable-exclusive --category com.android.internal.systemui.navbar.gestural; sleep 4; settings get secure navigation_mode; ps -A -o PID,ETIME,NAME | grep -E 'surfaceflinger|system_server'"
python3 - <<'P'
from ui import *
O=os.environ['OUT']
W1="document.querySelector('#splash')&&document.querySelector('#splash').classList.contains('gone')"
def ac(a): a.start(); a.wait(W1); time.sleep(.7)
def tema(a,t):
    a.js(f"(()=>{{const b=document.createElement('button');b.dataset.act='setTheme';b.dataset.v='{t}';document.body.appendChild(b);b.click();b.remove()}})()"); time.sleep(1.6)
INS="(()=>{const d=document.createElement('div');d.style.cssText='position:fixed;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)';document.body.appendChild(d);const c=getComputedStyle(d);const r=[innerWidth,innerHeight,c.paddingTop,c.paddingBottom];d.remove();return r})()"
a=App(); ac(a); tema(a,'dark'); print('boşluklar',a.js(INS)); shot(O+'/13a.png'); tema(a,'peach'); shot(O+'/13b.png')
a.click('.fab',.7); a.click('.qm-it[data-v=text]',1.0); r=a.js("(()=>{const r=document.querySelector('#qt_text').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,devicePixelRatio,innerHeight]})()"); print('kutu',r)
sh(f'input tap {int(r[0]*r[2])} {int(r[1]*r[2])}'); time.sleep(2.5); print('klavye:',sh("dumpsys input_method | grep -m1 -oE 'mInputShown=[a-z]*'"),a.js('[innerHeight,visualViewport.height,scrollY]'),'pencere alt kenarı',a.js("Math.round(document.querySelector('#sheet .panel').getBoundingClientRect().bottom)")); shot(O+'/13c.png')
sh('input keyevent 4'); time.sleep(1.5); print('geri 1 ->',a.js("[innerHeight,document.querySelector('#sheet').classList.contains('on')]")); shot(O+'/13d.png')
sh('input keyevent 4'); time.sleep(1.2); print('geri 2 ->',a.js("[!!document.querySelector('.qm'),document.querySelector('#sheet').classList.contains('on')]"))
sh('input keyevent 4'); time.sleep(1.2); print('geri 3 ->',a.js("[!!document.querySelector('.qm'),document.querySelector('#sheet').classList.contains('on')]")); a.ws.close()
P
