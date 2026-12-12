# Gera og/<seção>.png (1200x630). Com --capa gera só o og.png da capa (tools/og-capa.html); depois suba o ?v= nas meta tags. Só precisa rodar de novo se mudar o visual ou os títulos.
import asyncio,urllib.parse,os
from playwright.async_api import async_playwright
D=os.path.dirname(os.path.abspath(__file__))
S=[('resumo','O meta em <em>5 pontos</em>','Tudo que você precisa saber do VGC agora.','#19c3ff'),
('mudou','O que <em>mudou</em>','Quem subiu, quem caiu e quem chegou no top 8.','#0fd6c8'),
('md','A regulation <em>nova</em>','Pokémon novos, Megas novas e o patch.','#ffd23f'),
('tiers','Tier <em>list</em>','Quem mais aparece no top 8 dos maiores torneios.','#ffd23f'),
('uso','Os mais <em>usados</em>','Uso nos torneios e quem tá subindo.','#5aa9ff'),
('megas','As <em>Megas</em> do meta','Quais Megas tão ganhando torneio.','#b48cff'),
('ameaca','Ameaça <em>da vez</em>','O Pokémon que tá dando trabalho e como vencer.','#ff6f59'),
('torneios','Top 8 dos <em>torneios</em>','Todos os times de top 8, com os jogadores.','#3ee08f'),
('teamids','Team IDs <em>prontos</em>','Times de torneio pra copiar e jogar.','#ff2942'),
('testador','Testa <em>seu time</em>','Cola o time do Showdown e vê as fraquezas contra o meta.','#ff8a1f'),
('estilos','Os <em>arquétipos</em>','As peças-chave e como vencer cada um.','#ffd23f'),
('agenda','Agenda do <em>VGC</em>','Os próximos torneios grandes.','#5aa9ff'),
('brasil','VGC no <em>Brasil</em>','Os brasileiros nos torneios grandes e onde jogar.','#3ee08f')]
async def m():
    os.makedirs(os.path.join(D,'..','og'),exist_ok=True)
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
        pg=await b.new_page(viewport={'width':1200,'height':630})
        for i,t,d,a in S:
            await pg.goto('file://'+os.path.join(D,'og.html')+'?'+urllib.parse.urlencode({'t':t,'d':d,'a':a}));await pg.wait_for_timeout(400)
            await pg.screenshot(path=os.path.join(D,'..','og',i+'.png'))
        await b.close()
async def capa():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
        pg=await b.new_page(viewport={'width':1200,'height':630})
        await pg.goto('file://'+os.path.join(D,'og-capa.html'));await pg.wait_for_load_state('networkidle');await pg.wait_for_timeout(600)
        await pg.screenshot(path=os.path.join(D,'..','og.png'))
        await b.close()
import sys
asyncio.run(capa() if '--capa' in sys.argv else m())
