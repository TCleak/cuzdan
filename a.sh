# a17d
adb shell "settings put system screen_off_timeout 2147483647; svc power stayon true; input keyevent 82; settings get secure navigation_mode; cmd uimode night no" 
python3 - <<'P'
from ui import *
O=os.environ['OUT']; D=json.load(open('/tmp/cz/veri.json'))
W1="document.querySelector('#splash')&&document.querySelector('#splash').classList.contains('gone')"
sh('pm uninstall com.talha.cuzdan'); print('1.7:',adb('install','-r','-g','eski.apk',t=300)); a=App(); a.start(); a.wait("document.readyState==='complete'&&!!document.querySelector('#app')"); time.sleep(1); print(a.js('navigator.userAgent')[-60:])
def seed(): a.js("localStorage.setItem('cuzdan_name','Deneme');localStorage.setItem('cuzdan_permasked','1');localStorage.setItem('cuzdan_theme','dark');localStorage.setItem('cuzdan_v1',"+json.dumps(json.dumps(D))+")")
seed(); time.sleep(70); a.ws.close(); sh('am force-stop com.talha.cuzdan'); a.start(); a.wait(W1); time.sleep(1); print('1.7 kayıt',a.js("JSON.parse(localStorage.cuzdan_v1).txs.length")); shot(O+'/12a.png')
# kaydetme gecikmesi (yeni WebView)
for w in (0.3,1,2,4,8,16,32):
    k='t'+str(w).replace('.','_'); a.js(f"localStorage.setItem('deneme','{k}')"); time.sleep(w); a.ws.close(); sh('kill -9 $(pidof com.talha.cuzdan)'); time.sleep(.6); a.start(); a.wait("document.readyState==='complete'"); g=a.js("localStorage.getItem('deneme')"); print(f'  WebView 149: yazıldıktan {w} sn sonra öldürüldü ->','DURUYOR' if g==k else f'KAYIP ({g})')
    if g==k and w>=2: break
a.ws.close(); print('1.7.1:',adb('install','-r','/tmp/cz/yeni.apk',t=300)); a.start(); a.wait(W1); time.sleep(1); print('1.7.1 kayıt',a.js("[JSON.parse(localStorage.cuzdan_v1).txs.length,localStorage.cuzdan_no,CuzdanKasa.no()]")); shot(O+'/12b.png')
P
