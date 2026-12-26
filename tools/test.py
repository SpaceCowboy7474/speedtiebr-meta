# Teste visual e de funcionamento do site, num navegador de verdade (Playwright).
#
# Instalar uma vez:  pip install playwright && python -m playwright install chromium
# Uso (na raiz do repositório):  python tools/test.py
#                                python tools/test.py --rapido   (só celular, sem conferir sobreposição)
#
# O que confere, em 360 px (celular) e 1280 px (computador):
#  - nenhuma página ou aba dá erro de JavaScript
#  - nenhuma aba mostra "undefined", "NaN" ou "[object"
#  - nada vaza pra fora da tela, texto cortado ou texto em cima de texto
#  - Copiar time e Testar funcionam no 1º e no último time de cada torneio e em todos os Team IDs
#  - o arquivo da M-C abre sem erro
#  - as páginas de texto (s/, p/index e algumas p/) têm h1, não rolam pro lado e não mostram undefined/NaN
# Sai com código 1 se achar problema. Sprites do PokeAPI são bloqueados de propósito (o teste não depende da internet).
import http.server, os, shutil, socketserver, sys, threading
from functools import partial
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAPIDO = '--rapido' in sys.argv
PORT = 8799
CHECK = r"""()=>{const out=[];const W=innerWidth;
const vis=e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return r.width>0&&r.height>0&&cs.visibility!=='hidden'&&cs.display!=='none'&&e.closest('main>section,header.hero')&&!e.closest('.pghide,.tabhide,[hidden]')};
const desc=e=>{const sec=e.closest('[id]');return e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+' em #'+(sec?sec.id:'?')+' «'+(e.innerText||'').trim().slice(0,40).replace(/\n/g,' ')+'»'};
document.querySelectorAll('main *').forEach(e=>{if(!vis(e))return;const r=e.getBoundingClientRect();if(r.right>W+1&&!e.closest('.tabs,#pgsecs,.pgsecs,.navrow,.chips,[style*=overflow]')&&getComputedStyle(e.parentElement).overflowX==='visible')out.push('fora da tela: '+desc(e))});
document.querySelectorAll('p,h2,h3,button,a,b,small').forEach(e=>{if(!vis(e))return;const cs=getComputedStyle(e);if((cs.overflow==='hidden'||cs.overflowY==='hidden')&&cs.webkitLineClamp==='none'&&cs.textOverflow!=='ellipsis'&&e.scrollHeight>e.clientHeight+3&&e.clientHeight>0)out.push('texto cortado: '+desc(e))});
const tt=[...document.querySelectorAll('h2,h3,b,small,p')].filter(e=>vis(e)&&e.innerText.trim().length>1&&!e.closest('#dmout'));
for(let a=0;a<tt.length;a++)for(let b=a+1;b<tt.length;b++){const x=tt[a],y=tt[b];if(x.contains(y)||y.contains(x))continue;const r1=x.getBoundingClientRect(),r2=y.getBoundingClientRect();const ox=Math.min(r1.right,r2.right)-Math.max(r1.left,r2.left),oy=Math.min(r1.bottom,r2.bottom)-Math.max(r1.top,r2.top);if(ox>4&&oy>6){out.push('texto sobre texto: '+desc(x)+' X '+desc(y));if(out.length>50)return out}}
return out}"""

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

def chrome():
    for p in ['/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
              r'C:\Program Files\Google\Chrome\Application\chrome.exe', shutil.which('google-chrome') or '']:
        if p and os.path.exists(p): return p
    return None

def main():
    socketserver.TCPServer.allow_reuse_address = True  # rodar duas vezes seguidas não trava na porta
    srv = socketserver.TCPServer(('127.0.0.1', PORT), partial(Quiet, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{PORT}/'
    probs = []
    with sync_playwright() as p:
        exe = chrome()
        b = p.chromium.launch(executable_path=exe) if exe else p.chromium.launch()
        for w in ([360] if RAPIDO else [360, 1280]):
            pg = b.new_page(viewport={'width': w, 'height': 860})
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            pg.route('https://raw.githubusercontent.com/**', lambda r: r.abort())
            pg.route('https://gc.zgo.at/**', lambda r: r.abort())
            pg.add_init_script("localStorage.setItem('stbr_quick','0');localStorage.setItem('stbr_tour','1');"
                               "navigator.clipboard.writeText=t=>{window.__clip=t;return Promise.resolve()}")
            pg.goto(base); pg.wait_for_timeout(1200)
            for P in ['meta', 'torneios', 'jogar', 'novidades']:
                pg.goto(base + '?p=' + P); pg.wait_for_timeout(900)
                secs = pg.evaluate("[...document.querySelectorAll('#pgsecs a')].map(a=>a.dataset.sec)")
                if not secs: probs.append(f'{w}px {P}: página sem abas')
                for sc in secs:
                    pg.evaluate(f"document.querySelector('#pgsecs a[data-sec=\"{sc}\"]').click()"); pg.wait_for_timeout(350)
                    txt = pg.evaluate(f"document.getElementById('{sc}').innerText")
                    for bad in ('undefined', 'NaN', '[object'):
                        if bad in txt: probs.append(f'{w}px {P}#{sc}: aparece "{bad}"')
                    if not RAPIDO:
                        pg.evaluate("document.querySelectorAll('main details').forEach(d=>d.open=true)"); pg.wait_for_timeout(100)
                        probs += [f'{w}px {P}#{sc}: {x}' for x in pg.evaluate(CHECK)]
            if w == 360:
                ids = pg.evaluate("fetch('index.html').then(r=>r.text()).then(t=>{const a=t.indexOf('const DATA=')+11,b=t.indexOf('/* ================= fim do DATA');const D=JSON.parse(t.slice(a,b).trim().replace(/;\\s*$/,''));return [D.events.map(e=>[e.id,e.teams.length]),D.ids.mdplay.length]})")
                for ev, n in ids[0]:
                    for i in sorted({0, n - 1}):
                        pg.goto(base + f'?p=torneios&t={ev}'); pg.wait_for_timeout(600)
                        pg.evaluate(f"window.__clip='';document.querySelectorAll('#teams [data-tcopy]')[{i}].click()"); pg.wait_for_timeout(150)
                        clip = pg.evaluate("window.__clip||''")
                        if clip.count('\n- ') < 24 or 'undefined' in clip: probs.append(f'Copiar time {ev} #{i+1}: paste incompleto')
                        pg.evaluate(f"document.querySelectorAll('#teams [data-ttest]')[{i}].click()"); pg.wait_for_timeout(800)
                        t = pg.evaluate("document.querySelector('#testador').innerText")
                        if 'Velocidade' not in t or 'NaN' in t: probs.append(f'Testar {ev} #{i+1}: testador não rodou')
                for i in range(ids[1]):
                    pg.goto(base + '?p=jogar#teamids'); pg.wait_for_timeout(600)
                    pg.evaluate(f"document.querySelectorAll('#mdplay [data-test]')[{i}].click()"); pg.wait_for_timeout(800)
                    t = pg.evaluate("document.querySelector('#testador').innerText")
                    if 'Velocidade' not in t or 'NaN' in t: probs.append(f'Testar Team ID #{i+1}: testador não rodou')
                pg.goto(base + 'arquivo/m-c.html'); pg.wait_for_timeout(1000)
            # páginas de texto pro Google: todas as s/, o índice de p/ e algumas p/ (a 1ª, a do meio e a última)
            pf = sorted(f for f in os.listdir(os.path.join(ROOT, 'p')) if f.endswith('.html') and f != 'index.html')
            pags = ['s/' + f for f in sorted(os.listdir(os.path.join(ROOT, 's'))) if f.endswith('.html')]
            pags += ['p/'] + ['p/' + pf[i] for i in sorted({0, len(pf) // 2, len(pf) - 1})] if pf else []
            for u in pags:
                pg.goto(base + u); pg.wait_for_timeout(150)
                txt = pg.evaluate("document.body.innerText")
                for bad in ('undefined', 'NaN', '[object', '{ground}', '{water}'):
                    if bad in txt: probs.append(f'{w}px {u}: aparece "{bad}"')
                if pg.evaluate("document.documentElement.scrollWidth>innerWidth+1"): probs.append(f'{w}px {u}: rolagem pro lado')
                if not pg.evaluate("!!document.querySelector('h1')"): probs.append(f'{w}px {u}: sem h1')
            probs += [f'{w}px erro de JavaScript: {e}' for e in errs]
        b.close()
    srv.shutdown()
    if probs:
        print(f'{len(probs)} problema(s):'); [print(' -', x) for x in probs[:80]]; sys.exit(1)
    print('Site testado: tudo certo.')

if __name__ == '__main__':
    main()
