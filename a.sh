# widget7
python3 - <<'P'
from ui import *
O=os.environ['OUT']
s=sh("dumpsys appwidget"); i=s.find('Widgets:'); print(s[i:i+1500]); 
r=[n for n in dump().iter('node') if 'cuzdan' in (n.get('resource-id') or '')]; print([(n.get('resource-id').split('/')[-1],n.get('bounds')) for n in r])
P
