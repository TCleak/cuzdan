# a17f
python3 - <<'P'
from ui import *
O=os.environ['OUT']
W1="document.querySelector('#splash')&&document.querySelector('#splash').classList.contains('gone')"
def ac(a): a.start(); a.wait(W1); time.sleep(.7)
def tema(a,t):
    a.js(f"(()=>{{const b=document.createElement('button');b.dataset.act='setTheme';b.dataset.v='{t}';document.body.appendChild(b);b.click();b.remove()}})()"); time.sleep(2.2)
a=App(); ac(a)
for t in ('dark','peach','amoled'):
    tema(a,t); print(t, sorted(set(re.findall(r'(?:mLastAppearance|mAppearance|appearance|apr)=\S+(?: ?\|? ?\S+)?',sh("dumpsys window | grep -iE 'appearance|apr='"))))[:8]); shot(O+f'/14{t}.png')
P
