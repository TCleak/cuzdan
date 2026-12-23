# bar
python3 - <<'P'
from cihaz import *
O=os.environ['OUT']
def ac(a): a.start(); a.wait("document.querySelector('#splash')&&document.querySelector('#splash').classList.contains('gone')"); time.sleep(.7)
def tema(a,t):
    a.js(f"(()=>{{const b=document.createElement('button');b.dataset.act='setTheme';b.dataset.v='{t}';document.body.appendChild(b);b.click();b.remove()}})()"); time.sleep(1.6)
def tur(ad):
    a=App(); ac(a)
    sh('cmd uimode night no'); time.sleep(1); tema(a,'dark'); shot(f'{O}/{ad}_acik_telefon_koyu_tema.png'); print(ad,'telefon açık, uygulama koyu ->',sh("dumpsys window displays | grep -m3 -oE 'LIGHT_STATUS_BARS|mLastAppearance=[^ ]*'").replace('\n',' '))
    # klavye: metin kutusu olan pencere
    a.click('.fab',.7); a.click('.qm-it[data-v=text]',1.0); r=a.js("(()=>{const r=document.querySelector('#qt_text').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,devicePixelRatio,innerHeight]})()"); print('kutu',r)
    sh(f'input tap {int(r[0]*r[2])} {int(r[1]*r[2])+0}'); time.sleep(2); print('klavye:',sh("dumpsys input_method | grep -m1 -oE 'mInputShown=[a-z]*'"),a.js('[innerHeight,visualViewport.height,scrollY]')); shot(f'{O}/{ad}_klavye.png')
    sh('input keyevent 4'); time.sleep(1.2); print('geri 1 (klavye kapanır) ->',a.js("[innerHeight,document.querySelector('#sheet').classList.contains('on')]"))
    sh('input keyevent 4'); time.sleep(1); print('geri 2 (menüye döner) ->',a.js("[!!document.querySelector('.qm'),document.querySelector('#sheet').classList.contains('on')]"))
    sh('input keyevent 4'); time.sleep(1); print('geri 3 (menü kapanır) ->',a.js("[!!document.querySelector('.qm'),document.querySelector('header h1').textContent]"))
    a.click('nav.tabs button[data-v=borc]',.8); sh('input keyevent 4'); time.sleep(1); print('sekmede geri ->',a.js("document.querySelector('header h1').textContent"))
    a.ws.close(); sh('input keyevent 4'); time.sleep(1.5); print('Özette geri (uygulamadan çıkar) ->',sh("dumpsys activity activities | grep -m1 topResumed")[-90:])
tur('y171')
print(adb('install','-r','-d','eski.apk',t=300)); tur('e17'); print(adb('install','-r','/tmp/cz/yeni.apk',t=300))
P
