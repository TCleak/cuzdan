# oldur17b
python3 - <<'P'
from cihaz import *
def ac(a): a.start(); a.wait("document.readyState==='complete'&&!!localStorage.getItem('cuzdan_v1')"); time.sleep(.3)
a=App(); r=[]
for i,(w,peş) in enumerate([(0.0,1),(0.0,1),(0.3,1),(0.3,3),(1.0,3),(1.0,6),(2.5,6),(5,6),(0.0,1)]):
    ac(a); time.sleep(1)
    for j in range(peş): a.js(f"localStorage.setItem('deneme','{i}-{j}')"); time.sleep(.25)
    p=pid(); time.sleep(w); sh('kill -9 '+p); time.sleep(.6)
    try: a.ws.close()
    except Exception: pass
    ac(a); v=a.js("localStorage.getItem('deneme')"); r.append(f"{w} sn, art arda {peş} yazım -> beklenen {i}-{peş-1} kalan {v}  {'KAYIP' if v!=f'{i}-{peş-1}' else 'duruyor'}")
print('\n'.join(r))
P
