# a17a
adb shell "cmd overlay enable-exclusive --category com.android.internal.systemui.navbar.threebutton; sleep 3; settings get secure navigation_mode; setprop persist.sys.locale tr-TR; settings put system screen_off_timeout 2147483647; svc power stayon true; ps -A -o PID,ETIME,NAME | grep -E 'surfaceflinger|system_server'"
sleep 20; adb shell "ps -A -o PID,ETIME,NAME | grep -E 'surfaceflinger|system_server'; dumpsys activity activities | grep -m1 topResumed"
[ -f ui.py ] || true
python3 - <<'P'
from ui import *
O=os.environ['OUT']; D=json.load(open('/tmp/cz/veri.json'))
W1="document.querySelector('#splash')&&document.querySelector('#splash').classList.contains('gone')"
sh('cmd uimode night no'); print('1.7:',adb('install','-r','-g','eski.apk',t=300)); a=App(); a.start(); a.wait("document.readyState==='complete'&&!!document.querySelector('#app')"); time.sleep(1); print(a.js('navigator.userAgent')[-60:])
a.js("localStorage.setItem('cuzdan_name','Deneme');localStorage.setItem('cuzdan_permasked','1');localStorage.setItem('cuzdan_theme','dark');localStorage.setItem('cuzdan_v1',"+json.dumps(json.dumps(D))+")"); time.sleep(6); a.ws.close(); sh('am force-stop com.talha.cuzdan'); a.start(); a.wait(W1); time.sleep(1)
print('1.7',a.js("(()=>{const d=document.createElement('div');d.style.cssText='position:fixed;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)';document.body.appendChild(d);const c=getComputedStyle(d);const r=[innerWidth,innerHeight,c.paddingTop,c.paddingBottom];d.remove();return r})()")); shot(O+'/12a.png'); a.ws.close()
print('1.7.1:',adb('install','-r','/tmp/cz/yeni.apk',t=300)); a.start(); a.wait(W1); time.sleep(1); print('1.7.1 kayıt',a.js("[JSON.parse(localStorage.cuzdan_v1).txs.length,localStorage.cuzdan_no,CuzdanKasa.no()]")); shot(O+'/12b.png')
P
