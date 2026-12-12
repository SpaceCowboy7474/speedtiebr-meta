# Gera og/<seção>.png (1200x630) a partir de tools/og-secao.html. Com --capa gera só o og.png da capa (tools/og-capa.html); depois suba o ?v= nas meta tags. Só precisa rodar de novo se mudar o visual ou os títulos.
import asyncio,urllib.parse,os
from playwright.async_api import async_playwright
D=os.path.dirname(os.path.abspath(__file__))
# seção, título, descrição, página (cartão da capa: cor e Pokémon, igual ao HUB do index.html)
PG={'meta':('Meta','#1d48a8',812),'torneios':('Torneios','#0d6e48',478),'jogar':('Jogar','#5130b4',26),'md':('M-D','#a33a22',485)}
S=[('resumo','O meta em 5 pontos','Tudo que você precisa saber do VGC agora.','meta'),
('mudou','O que mudou','Quem subiu, quem caiu e quem chegou no top 8.','meta'),
('md','A regulation nova','Pokémon novos, Megas novas e o patch.','md'),
('tiers','Tier list','Quem mais aparece no top 8 dos maiores torneios.','meta'),
('uso','Os mais usados','Uso nos torneios e quem tá subindo.','meta'),
('megas','As Megas do meta','Quais Megas tão ganhando torneio.','meta'),
('ameaca','Ameaça da vez','O Pokémon que tá dando trabalho e como vencer.','meta'),
('torneios','Top 8 dos torneios','Todos os times de top 8, com os jogadores.','torneios'),
('teamids','Team IDs prontos','Times de torneio pra copiar e jogar.','jogar'),
('testador','Testa seu time','Cola o time do Showdown e vê as fraquezas contra o meta.','jogar'),
('estilos','Os arquétipos','As peças-chave e como vencer cada um.','meta'),
('agenda','Agenda do VGC','Os próximos torneios grandes.','torneios'),
('brasil','VGC no Brasil','Os brasileiros nos torneios grandes e onde jogar.','torneios')]
async def m():
    os.makedirs(os.path.join(D,'..','og'),exist_ok=True)
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
        pg=await b.new_page(viewport={'width':1200,'height':630})
        for i,t,d,k in S:
            g,c,sp=PG[k]
            await pg.goto('file://'+os.path.join(D,'og-secao.html')+'?'+urllib.parse.urlencode({'t':t,'d':d,'g':g,'c':c,'s':sp}));await pg.wait_for_load_state('networkidle');await pg.wait_for_timeout(500)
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
