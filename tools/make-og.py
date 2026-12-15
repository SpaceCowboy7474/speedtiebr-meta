# Gera o og.png da capa (1200x630) a partir de tools/og-capa.html com --capa; depois suba o ?v= nas meta tags.
# As 13 imagens das seções (og/<seção>.png) agora saem do tools/og_secoes.py (só Pillow, sem navegador): sem --capa, este script chama ele.
import asyncio,urllib.parse,os,subprocess,sys
D=os.path.dirname(os.path.abspath(__file__))
async def capa():
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
        pg=await b.new_page(viewport={'width':1200,'height':630})
        await pg.goto('file://'+os.path.join(D,'og-capa.html'));await pg.wait_for_load_state('networkidle');await pg.wait_for_timeout(600)
        await pg.screenshot(path=os.path.join(D,'..','og.png'))
        await b.close()
if '--capa' in sys.argv: asyncio.run(capa())
else: subprocess.run([sys.executable,os.path.join(D,'og_secoes.py')],check=True)
