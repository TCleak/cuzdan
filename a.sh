# veri17
git -C "$ROOT" show FETCH_HEAD:veri.json > /tmp/cz/veri.json 2>/dev/null || git -C "$GITHUB_WORKSPACE" show FETCH_HEAD:veri.json > /tmp/cz/veri.json
python3 - <<'P'
from cihaz import *
O=os.environ['OUT']; D=json.load(open('/tmp/cz/veri.json'))
a=App(); a.start(); a.wait("document.readyState==='complete'&&!!document.querySelector('#app')"); time.sleep(1); shot(O+'/1a.png')
print(a.js('[innerWidth,innerHeight,devicePixelRatio,document.documentElement.className,!!document.querySelector("#sp_form"),matchMedia("(prefers-reduced-motion: reduce)").matches]'))
a.js("localStorage.setItem('cuzdan_name','Deneme');localStorage.setItem('cuzdan_permasked','1');localStorage.setItem('cuzdan_v1',"+json.dumps(json.dumps(D))+")"); time.sleep(8)
print('süreç',pid()); a.ws.close(); sh('am force-stop com.talha.cuzdan'); a.start(); a.wait("document.querySelector('#splash')&&document.querySelector('#splash').classList.contains('gone')"); time.sleep(1.5); shot(O+'/1b.png')
print('kayıt',a.js("JSON.parse(localStorage.cuzdan_v1||'{\"txs\":[]}').txs.length"))
P
