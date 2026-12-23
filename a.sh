# a17may
python3 - <<'P'
from ui import *
O=os.environ['OUT']
W1="document.querySelector('#splash')&&document.querySelector('#splash').classList.contains('gone')"
for sd in (11,12,13):
    a=App(); a.start(); a.wait(W1); time.sleep(.5); p0=pid(); a.js("window.__h=[];addEventListener('error',e=>__h.push(String(e.message)+' '+((e.error&&e.error.stack)||'').split('\\n')[1]));addEventListener('unhandledrejection',e=>__h.push('söz '+String(e.reason)));0"); a.ws.close(); sh('logcat -c')
    r=sh(f'monkey -p com.talha.cuzdan -s {sd} --pct-syskeys 0 --pct-appswitch 0 --pct-touch 62 --pct-motion 28 --pct-nav 0 --pct-majornav 6 --pct-anyevent 0 --pct-trackball 0 --pct-rotation 0 --pct-flip 0 --pct-pinchzoom 4 --throttle 90 --ignore-crashes 900',t=400); time.sleep(1.5)
    p1=pid(); print('tohum',sd,'süreç aynı' if p0==p1 else f'SÜREÇ DEĞİŞTİ {p0}->{p1}',[l for l in r.split('\n') if 'inject' in l or 'crash' in l.lower() or 'dropped' in l.lower()][:3])
    a=App(); a.start(); 
    try: print('  hatalar',a.js("window.__h||'sayfa yenilenmiş'"),'sekme',a.js("document.querySelector('header h1')&&document.querySelector('header h1').textContent"),'pencere',a.js("document.querySelector('#sheet').classList.contains('on')"),'kilit',a.js("document.body.className"),'yana taşma',a.js("document.documentElement.scrollWidth>innerWidth+1"),'kayıt',a.js("(JSON.parse(localStorage.cuzdan_v1||'{}').txs||[]).length"))
    except Exception as e: print('  okunamadı',str(e)[:100])
    print('  çökme',sh("logcat -d -b crash | grep -c 'com.talha.cuzdan'")); shot(O+f'/20_{sd}.png'); a.ws.close()
P
