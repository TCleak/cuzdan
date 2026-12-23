# a17j
python3 - <<'P'
from ui import *
O=os.environ['OUT']
a=App(); a.connect(); time.sleep(.5)
print(a.js("(()=>{const q=document.querySelector('.qm');if(!q)return 'menü yok';const c=getComputedStyle(q),r=q.getBoundingClientRect();return [q.className,c.opacity,c.visibility,c.display,c.transform,[r.left,r.top,r.width,r.height].map(Math.round),document.querySelector('.fab').className,document.body.className,document.visibilityState,document.hasFocus()]})()"))
print(a.js("(()=>{const q=document.querySelector('.qm');return q?q.outerHTML.slice(0,600):''})()"))
shot(O+'/15c.png'); time.sleep(1); shot(O+'/15d.png')
print(a.js("[...document.getAnimations()].slice(0,12).map(x=>[x.animationName||x.transitionProperty||'waapi',x.playState,Math.round(x.currentTime||0),(x.effect&&x.effect.target&&x.effect.target.className)||''])"))
P
