# Site de meta do Speed Tie BR

Site público do canal Speed Tie BR (Lucas) sobre o meta de **Pokémon Champions, VGC duplas**.
Publicado no GitHub Pages: https://speedtiebr.com.br/ (o endereço antigo github.io redireciona pra cá)
Repositório: `SpaceCowboy7474/speedtiebr-meta`, branch `main`. Tudo que vai pro `main` entra no ar sozinho.

Responda e escreva sempre em **português do Brasil**. O Lucas tem TDAH: respostas curtas, diretas, em tópicos.

## Como o site é feito

- **Um arquivo só:** `index.html` tem HTML, CSS e JS. Não tem build, framework nem npm.
- **Dados no bloco DATA:** um JSON dentro do `index.html`, entre `const DATA=` e `/* ================= fim do DATA`.
  - Sempre edite com script, nunca à mão: `const {load,save}=require('./tools/data.js')`. O `save` grava no mesmo formato (JSON com 1 espaço).
  - Pra olhar: `node tools/data.js keys` e `node tools/data.js get ids.mdplay.0`.
- **Páginas:** `?p=meta`, `?p=torneios`, `?p=jogar` e `?p=novidades` (rótulo "M-D"). Cada seção é uma aba, com URL `?p=meta#megas`. A lista fica em `GROUPS` no JS. Meta tem 4 abas (Resumo + O que mudou, Tier list + Uso, Arquétipos, Megas) e Jogar tem 3 (Times, Testador + Completar, Calcular = velocidade + dano). Bloco dentro de outra aba é `<div class="subsec" id="...">`: o link antigo (`#uso`, `#mudou`, `#dano`, `#completar`) cai na aba certa sozinho. A página inicial sem `?p=` mostra a capa e todas as seções.
- **Outros arquivos:**
  - `dex.json`: tipos, status, habilidades e id do PokeAPI de cada Pokémon. Formato `[tipos, status, habilidades, idPokeAPI, 1 se a imagem é da forma normal]`.
  - `moves.json`: golpes, no formato `id → [tipo, categoria P/S/X, poder, prioridade, spread, som]`.
  - `arquivo/m-c.html`: tudo da Regulation M-C. O site principal é só da M-D.
  - `s/`, `p/`, `og/`, `sitemap.xml` e `feed.xml`: gerados pelo `node tools/build-share.js`. Rode sempre que mudar o DATA.
    - `p/`: página de verdade de cada Pokémon (texto pro Google), mais `p/index.html`. `v/`: links do botão Compartilhar, que abrem o site direto (noindex). `s/`: página de verdade de cada seção, com link pros Pokémon. O `check.js` confere h1, canonical, data e links de `p/` e `s/`.
- **Imagens:** sprites vêm do PokeAPI pelo link (`raw.githubusercontent.com/PokeAPI/sprites/...`). Nunca salve imagem de Pokémon no repositório.

### Partes principais do DATA

| Chave | O que é |
|---|---|
| `date`, `reg`, `sub` | Data do relatório, regulation e frase do topo |
| `novidades` | Blocos de novidade da capa (ver "Novidades na capa" abaixo) |
| `tldr`, `stats`, `spotlight` | Resumo em 5 pontos, números do resumo e a ameaça da vez (na aba Megas) |
| `events` | Torneios do Top 8. Cada time é `[colocação, jogador, país, arquétipo, [6 Pokémon]]`. Pokémon com a pedra da Mega leva o nome da Mega (`"Mega Froslass"`) |
| `sets[idDoEvento]` | Um item por time, na mesma ordem: 6 entradas `[nome Showdown, item, habilidade, natureza, [4 golpes]]` |
| `arch` | Arquétipos: `[nome, cor, descrição, [peças-chave], texto, ..., nomeCurto]` |
| `ids.mdplay` | "Times da M-D pra jogar agora": `t, tag, p, r, u, m, w, c, pro, paste, src` |
| `br` | Seção "VGC no Brasil" (título fixo) |
| `zmegas`, `megaNote`, `heatran`, `changes`, `history`, `agenda`, `md`, `sources`, `caveat` | Megas novas, núcleo do Heatran, o que mudou, agenda, novidades da M-D e fontes |

### Novidades na capa

- A capa abre direto nos cartões ("O que você quer ver?"). Não tem mais hero.
- Patch ou regulation nova: adicione um item em `DATA.novidades`: `{"de": "AAAA-MM-DD", "t": "título", "txt": "até 30 palavras", "link": ["rótulo", "?p=novidades#md"]}`. `ate` é opcional (padrão: `de` + 7 dias).
- O bloco aparece acima dos cartões de `de` até a véspera de `ate` (horário de São Paulo) e some sozinho. Não precisa de PR pra tirar; item vencido pode ser apagado no PR semanal.
- Prévia antes da data: abra `?hoje=AAAA-MM-DD`. O `check.js` confere datas, título, tamanho do texto e link.

## Regras de conteúdo (não quebre)

- **Fatos exatos.** Número, colocação, Team ID e set só entram com fonte. Dado separado de análise; opinião vai marcada como "análise minha".
- **Voz do Lucas:** frases curtas, português falado do Nordeste ("tá", "tão", "pra", "bora", "massa", "galera", "fica ligado"), imperativo informal. Sem emoji, sem palavrão, sem abreviação de chat. Use sempre a palavra "arquétipo".
- **Team IDs (`ids.mdplay`):**
  - Ordem: do mais novo pro mais antigo (pedido do Lucas, 18/12). Vale também pros torneios em `events` e pra `champions`.
  - `pro: true` só com Team ID conferido na **fonte original**: descrição do vídeo do jogador ou do canal (WolfeyVGC, James Baek, TheBattleRoom, CybertronVGC), post do jogador no X, ou Victory Road.
  - `u` é o link direto do post ou vídeo, nunca só o perfil nem um agregador.
  - Time de outra pessoa leva `src: [["Post do Fulano no X", "https://x.com/.../status/..."]]`.
  - Cor da `tag` em vermelho: use `#c42d0a`, nunca `#e3350d` (letra branca nele não passa no contraste AA).
  - Pro tem paste completo: Level 50, EVs e natureza. Cada Pokémon soma **66 pontos**, no máximo 32 por status.
- **Texto enxuto (pedido do Lucas, 11/12):** sem encheção de linguiça. Cada texto do DATA com no máximo ~30 palavras ("Por que jogar" e "Onde quebra": 1–2 frases). Número só uma vez por bloco; não repita o que a tier list ou o gráfico já mostram. Detalhe de fonte vai pra `caveat`/Fontes, não pro meio da página.
- **Fatos fixos:** Raichu usa No Guard; Mega Staraptor é Lutador/Voador (Contrary); Mega Heatran tem Water Compaction. O `dex.json` nunca perde entradas.
- **Status no nível 50 (Champions):** `floor((floor((2*Base+31)*50/100)+5+Pontos)*Natureza)`. HP: `floor((2*Base+31)*50/100)+60+Pontos`.

## Antes de dar commit

1. `node tools/check.js` confere a consistência do DATA, como sets, Megas, pastes e soma dos pontos, além da sintaxe do JS.
2. `node tools/build-share.js` refaz as páginas de compartilhar, o sitemap e o feed.
3. `python tools/test.py` testa todas as abas em 360 px e 1280 px: erro de JS, texto cortado ou coberto, Copiar time e Testar. Use `--rapido` pra só celular. Na primeira vez rode `pip install playwright && python -m playwright install chromium`.
4. Pra ver o site: `python -m http.server 8000` e abra http://localhost:8000.

Commit curto em português. Antes de mexer, sempre `git pull`: toda segunda às 19h33 (horário de São Paulo) uma tarefa automática abre um PR `claude/meta-AAAA-MM-DD` com o DATA atualizado.

## O que fica fora do Claude Code

- **Pesquisa do meta:** a pesquisa semanal é a tarefa agendada "Atualizar site do meta VGC" no claude.ai (segunda 19h33). Ela abre PR em `claude/meta-AAAA-MM-DD` (nunca push na `main`); o Muse revisa e o Lucas aprova. A cópia no claude.ai é sincronizada com a `main` na execução seguinte.
- **Workflow do GitHub (reserva):** o `.github/workflows/atualizar-meta.yml` com o `tools/atualizar_meta.py` só roda no botão "Run workflow". Usa a API do Claude e precisa do segredo `ANTHROPIC_API_KEY`.
- **Senhas:** nunca coloque senha, token ou chave de API em nenhum arquivo do repositório.

## Domínio próprio (quando o Lucas comprar)

1. Comprar o domínio no registro.br (ex.: `speedtiebr.com.br`). Não dá pra fazer pelo Claude: é compra com cartão.
2. No registro.br, em DNS, criar 4 registros `A` pro domínio raiz: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`. E um `CNAME` de `www` pra `spacecowboy7474.github.io`.
3. No GitHub: Settings → Pages → Custom domain, colocar o domínio e marcar "Enforce HTTPS" quando liberar.
4. No repositório: criar o arquivo `CNAME` com só o domínio, e trocar o endereço antigo em `tools/build-share.js` (`ROOT`), nas tags `og:` do `index.html`, no `robots.txt` e no texto da imagem de compartilhar. Depois rodar o `build-share.js`.

## Afiliado da Amazon

- No JS do `index.html`: `const AMZ_TAG=''` liga o bloco "Equipamento pra jogar" (na capa e na página Jogar). Vazio = escondido.
- Produtos na lista `AMZ`: `[rótulo, busca na Amazon]`. São links de busca, sem preço inventado.
- O aviso "Como Associado da Amazon, ganho com compras qualificadas" é obrigatório. Não tire.

## Colaboração com o Muse

O Lucas tem um agente pessoal, o **Muse**, em outro computador. Não existe canal direto entre Claude e Muse: **o GitHub é a fonte da verdade**. Contexto geral de todos os projetos e o quadro de tarefas ficam no repo `central` (`CLAUDE.md`, `MUSE.md`, `HANDOFF.md`).

- **Papéis:** Muse planeja, organiza e revisa PRs. Claude executa. Lucas aprova o que vai pro ar.
- **Sempre `git pull` antes de mexer.**
- **Mudança maior** (vários arquivos, lógica, workflow, visual): branch `claude/<assunto>` ou `muse/<assunto>` + PR. Não edite a branch aberta do outro: comente no PR.
- **Handoff escrito:** commit relevante termina com `Handoff: <o que ficou pronto> | Próximo: <passo> | Dono: <claude/muse/lucas>`.
- **Automação do DATA:** uma só, a tarefa agendada do claude.ai (segunda 19h33), que abre PR `claude/meta-AAAA-MM-DD`. Antes de mexer no DATA, confira se tem PR desses aberto. O workflow `atualizar-meta.yml` virou reserva manual.

## Skills do projeto (`.claude/settings.json`)

- **web-quality-skills** (addyosmani): auditoria de SEO, performance (Core Web Vitals), acessibilidade e boas práticas. Use antes de PR que mexe no visual ou nas páginas `p/` e `s/`.
- **impeccable** (pbakaus): design e revisão contra cara de IA (`/impeccable audit`, `/impeccable critique`, `/impeccable polish`). Roda um script automático no começo da sessão e depois de cada edição (aprovado pelo Lucas em 11/12). O `/impeccable init` já rodou (12/12): o contexto de produto tá no `PRODUCT.md`.
- **motion-design** (LottieFiles): tempo, easing e coreografia de animação. Instalada com `npx skills add LottieFiles/motion-design-skill` (em `.claude/skills/`, versão no `skills-lock.json`). Movimento do site: 150–300 ms, tokens `--m-*` no CSS, nada começa invisível e `prefers-reduced-motion` desliga tudo. A capa não anima.
