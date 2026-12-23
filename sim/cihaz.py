"""Sanal telefon: uygulamayı adb + WebView hata ayıklama kanalı ile sürer"""
import subprocess, json, time, sys, os, re, socket
import websocket, urllib.request
ADB=['adb']; PK='com.talha.cuzdan'
def adb(*a,t=120,raw=False):
    try: r=subprocess.run(ADB+list(a),capture_output=True,timeout=t)
    except subprocess.TimeoutExpired: return b'' if raw else '(süre doldu)'
    return r.stdout if raw else (r.stdout+r.stderr).decode('utf-8','replace').strip()
def sh(c,t=120): return adb('shell',c,t=t)
def pid(): return sh(f'pidof {PK}').strip()
def shot(p): open(p,'wb').write(adb('exec-out','screencap','-p',t=120,raw=True)); return p
class App:
    def __init__(s): s.ws=None; s.i=0
    def start(s,action=None,wait=60):
        t=time.time(); extra=f' --es cuzdan_action {action}' if action else ''
        print('  başlat:',sh(f'am start -W -n {PK}/.MainActivity{extra} | grep -E "TotalTime|LaunchState|Status"',t=180).replace('\n',' '),f'{time.time()-t:.0f} sn'); return s.connect(wait)
    def connect(s,wait=90):
        t0=time.time()
        while time.time()-t0<wait:
            p=pid()
            if p:
                adb('forward','tcp:9333',f'localabstract:webview_devtools_remote_{p.split()[0]}')
                try:
                    j=json.loads(urllib.request.urlopen('http://127.0.0.1:9333/json',timeout=20).read()); u=[x for x in j if x['type']=='page'][0]['webSocketDebuggerUrl']
                    s.ws=websocket.create_connection(u,timeout=120,suppress_origin=True); return s
                except Exception as e: err=e
            time.sleep(2)
        raise SystemExit('bağlanılamadı '+str(err))
    def js(s,x,aw=False):
        s.i+=1; s.ws.send(json.dumps({'id':s.i,'method':'Runtime.evaluate','params':{'expression':x,'returnByValue':True,'awaitPromise':aw}}))
        while True:
            m=json.loads(s.ws.recv())
            if m.get('id')==s.i:
                r=m['result']
                if 'exceptionDetails' in r: raise RuntimeError(r['exceptionDetails'].get('exception',{}).get('description',str(r))[:300])
                return r['result'].get('value')
    def wait(s,x,t=90):
        t0=time.time()
        while time.time()-t0<t:
            try:
                if s.js(x): return True
            except Exception: pass
            time.sleep(1)
        return False
    def click(s,q,w=2): r=s.js(f"(()=>{{const e=document.querySelector({json.dumps(q)});if(!e)return false;e.click();return true}})()"); time.sleep(w); return r
