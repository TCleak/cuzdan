# cesitli2
python3 - <<'P'
from ui import *
O=os.environ['OUT']
W1="document.querySelector('#splash')&&document.querySelector('#splash').classList.contains('gone')"
sh('cmd uimode night no'); a=App()
# 1) widget +  (uygulama kapalıyken ve açıkken)
a.start(); a.wait(W1); a.ws.close(); sh('input keyevent 3'); time.sleep(2.5); sh('kill -9 '+pid()); time.sleep(1); r=[n for n in dump().iter('node') if (n.get('resource-id') or '').endswith('w_plus')]; b=[int(x) for x in re.findall(r'\d+',r[0].get('bounds'))]; sh(f'input tap {(b[0]+b[2])//2} {(b[1]+b[3])//2}'); time.sleep(4.5); a.connect(); a.wait(W1); time.sleep(1); print('widget + (kapalıyken) -> menü açık mı:',a.js("!!document.querySelector('.qm')"))
a.ws.close(); sh('input keyevent 3'); time.sleep(1.5); sh(f'input tap {(b[0]+b[2])//2} {(b[1]+b[3])//2}'); time.sleep(2); a.connect(); print('widget + (arka planda, menü zaten açıkken) ->',a.js("[document.querySelectorAll('.qm').length,document.body.classList.contains('lock')]"))
a.click('.qm-x',.8); a.click('.fab',.6); a.click('.qm-it[data-v=expense]',.8); a.ws.close(); sh('input keyevent 3'); time.sleep(1.2); sh(f'input tap {(b[0]+b[2])//2} {(b[1]+b[3])//2}'); time.sleep(2); a.connect(); print('yarım pencere açıkken widget + ->',a.js("[document.querySelectorAll('.qm').length,document.querySelector('#sheet').classList.contains('on')]")); a.click('.qm-x',.8)
# 2) yan çevirme
a.click('.fab',.6); a.click('.qm-it[data-v=expense]',.8); sh('cmd window user-rotation lock 1'); time.sleep(2.5); shot(O+'/9a.png'); print('yan:',a.js("[innerWidth,innerHeight,document.querySelector('#sheet .pbody').scrollHeight-document.querySelector('#sheet .pbody').clientHeight,document.documentElement.scrollWidth-innerWidth]")); sh('cmd window user-rotation lock 0'); time.sleep(2.5); print('dik:',a.js("[innerWidth,innerHeight,document.querySelector('#sheet').classList.contains('on')]")); shot(O+'/9b.png'); a.click('#sheet .ghost[data-act=closeSheet]',.6)
# 3) telefonun yazı boyutu büyükken
a.ws.close(); sh('settings put system font_scale 1.3'); time.sleep(3); a.start(); a.wait(W1); time.sleep(1); shot(O+'/9c.png'); print('yazı 1,3:',a.js("[document.documentElement.scrollWidth-innerWidth,getComputedStyle(document.body).fontSize,document.querySelector('header').getBoundingClientRect().height]")); a.click('.fab',.6); a.click('.qm-it[data-v=expense]',.9); shot(O+'/9d.png'); print('sayı tuşları sığıyor mu (taşma):',a.js("document.querySelector('#sheet .pbody').scrollHeight-document.querySelector('#sheet .pbody').clientHeight")); a.ws.close(); sh('settings put system font_scale 1.0'); time.sleep(2)
P
