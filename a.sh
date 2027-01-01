# kur18
python3 - <<'P'
from ui import *
import datetime as DT
O=os.environ['OUT']
W1="document.querySelector('#splash')&&document.querySelector('#splash').classList.contains('gone')"
print(adb('install','-r','-g','eski.apk',t=300)); a=App(); a.start(); a.wait("document.readyState==='complete'&&!!document.querySelector('#app')"); time.sleep(1.5)
g=lambda n: sh(f"date -d @$(( $(date +%s) - {n}*86400 )) +%F")
T=g(0); D={'accounts':[{'id':'a1','name':'Nakit','type':'cash','asset':'TRY','opening':20000}],'cards':[],'debts':[],'goals':[],'budget':15000,'budgetDay':1,'txs':[]}
import calendar
# dönem bu takvim ayı: bugün ayın d. günü; günlük 500 olsun diye bütçeyi gün sayısına göre kur
y,m,d=map(int,T.split('-')); dim=calendar.monthrange(y,m)[1]; print('telefon tarihi',T,'ay',dim,'gün')
D['budget']=500*dim
for i in range(1,d): D['txs'].append({'id':f'p{i}','kind':'expense','accountId':'a1','catId':'market','amount':500 if i<d-1 else 400,'date':f'{y}-{m:02d}-{i:02d}','ts':i})
a.js("localStorage.setItem('cuzdan_name','Deneme');localStorage.setItem('cuzdan_permasked','1');localStorage.setItem('cuzdan_theme','dark');const E=JSON.parse(localStorage.cuzdan_v1||'{}');localStorage.setItem('cuzdan_v1',JSON.stringify(Object.assign({cats:undefined,prices:undefined},"+json.dumps(D)+")));0"); time.sleep(3); a.ws.close(); sh('am force-stop com.talha.cuzdan'); a.start(); a.wait(W1); time.sleep(1.2)
K="(()=>{const c=document.querySelector('.bcard');return c?[c.querySelector('.bbig').textContent,c.querySelector('.bsub').innerText]:document.querySelector('main').innerText.slice(0,200)})()"
print('1.7.2 kart:',a.js(K),'kayıt',a.js("JSON.parse(localStorage.cuzdan_v1).txs.length")); shot(O+'/30a.png'); a.ws.close()
print('1.8:',adb('install','-r','/tmp/cz/yeni.apk',t=300),sh('dumpsys package com.talha.cuzdan | grep -m1 versionName')); a.start(); a.wait(W1); time.sleep(1.5); print('1.8 kart:',a.js(K),'kayıt',a.js("JSON.parse(localStorage.cuzdan_v1).txs.length"),a.js("JSON.parse(localStorage.cuzdan_v1).carryFrom")); shot(O+'/30b.png')
P
