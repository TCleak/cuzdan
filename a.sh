# widget5
python3 - <<'P'
from ui import *
O=os.environ['OUT']
def ac(a): a.start(); a.wait("document.querySelector('#splash')&&document.querySelector('#splash').classList.contains('gone')"); time.sleep(.7)
def tema(a,t): a.js(f"(()=>{{const b=document.createElement('button');b.dataset.act='setTheme';b.dataset.v='{t}';document.body.appendChild(b);b.click();b.remove()}})()"); time.sleep(2.2)
a=App(); ac(a); sh('cmd uimode night no'); tema(a,'auto'); a.ws.close(); sh('input keyevent 3'); time.sleep(2); shot(O+'/4a.png')
sh('cmd uimode night yes'); time.sleep(2.5); shot(O+'/4b.png')
ac(a); time.sleep(.5); shot(O+'/4c.png'); print('uygulama',a.js("[getComputedStyle(document.body).backgroundColor,getComputedStyle(document.documentElement).backgroundColor]")); sh('cmd uimode night no'); time.sleep(2.5); shot(O+'/4d.png'); print('açık telefonda',a.js("[getComputedStyle(document.body).backgroundColor,getComputedStyle(document.documentElement).backgroundColor]"))
tema(a,'peach'); a.ws.close(); sh('input keyevent 3'); time.sleep(2); shot(O+'/4e.png')
P
