# Plano: páginas que o Google consegue indexar

Status: passo 1 no ar (PR #11). Passos 2 e 3 (seções + checks no check.js e no test.py) no PR #12. Falta o passo 4 (Lucas).
Quem revisa: Muse. Quem aprova: Lucas.

## O problema

- O Google só indexa de verdade a página inicial.
- As 13 páginas de `s/` e as 86 de `p/` mandam pro `index.html` assim que abrem (`meta refresh` com 0 segundos + `location.replace`). O Google trata isso como redirecionamento e junta tudo na inicial. O `#seção` do endereço ele ignora.
- As abas `?p=meta`, `?p=jogar` etc. só existem depois que o JS roda, e não estão no sitemap.
- Resultado: quem procura "Mega Froslass VGC", "tier list Pokémon Champions" ou "team ID Champions" não chega no site, mesmo o site tendo a resposta.

## A ideia

Trocar as páginas de redirecionamento por **páginas de verdade, com texto**, geradas pelo `tools/build-share.js` a partir do DATA. Elas são leves, sem JS pesado, e cada uma tem um botão grande pra abrir a ferramenta completa no site.

O `index.html` continua do jeito que tá: um arquivo só, sem build e sem framework.

## O que muda

### 1. Páginas de Pokémon (`p/<nome>.html`)

Cada uma ganha o conteúdo dela, tirado do DATA, do `dex.json` e do `moves.json`:

- Título `<h1>`: "Mega Froslass no meta VGC".
- Tipos e status base (do `dex.json`).
- Quantos times de top 8 usam e em quais torneios (de `events`).
- Parceiros mais comuns (os mesmos dados que o "Completar time" já usa).
- Os sets dos times de top 8: item, habilidade, natureza e golpes (de `sets`), com o jogador, a colocação e o link da fonte.
- Os Team IDs de `ids.mdplay` que têm esse Pokémon, com o link original.
- Botão: "Abrir no site completo (calculadora, velocidade, testador)" → `../#pokemon=<nome>`.

### 2. Páginas de seção (`s/<seção>.html`)

O texto da seção em HTML simples:

| Página | O que entra |
|---|---|
| resumo | os 5 pontos do `tldr` |
| tiers | a tier list em lista |
| mudou | o que mudou (`changes`) |
| torneios | os top 8 de cada torneio (jogador, colocação, 6 Pokémon) |
| teamids | os Team IDs com descrição e fonte |
| estilos | os arquétipos, as peças-chave e o texto |
| megas, ameaca, uso, md, agenda, brasil | o texto e as listas de cada uma |
| testador | explicação curta + botão (é ferramenta, não tem o que copiar) |

### 3. Detalhes técnicos

- **Sem redirecionamento automático.** Sai o `meta refresh` e o `location.replace`. Fica só o botão. (Ver a decisão 1 abaixo.)
- `<link rel="canonical">` aponta pra própria página, não pra inicial.
- Cabeçalho simples: logo, menu (Meta / Torneios / Jogar / Pokémon) e a data "Atualizado em".
- CSS pequeno embutido em cada página, com as cores do tema escuro do site. Fonte do sistema, sem carregar as fontes do site.
- Links internos: Pokémon citado numa página de seção vira link pra `p/<nome>.html`. Isso ajuda o Google a achar tudo.
- Sprites continuam vindo do PokeAPI por link, com `alt` = nome do Pokémon.
- Dados estruturados (`schema.org` `Article` com `dateModified`) e `<lastmod>` no `sitemap.xml`.
- Uma página `p/index.html` com todos os Pokémon do meta, ligando pras 86.
- Pokémon que saiu do meta: a página continua existindo (links antigos não quebram), mas com o aviso "não aparece no top 8 da Regulation M-D" e sem os sets velhos.

### 4. Testes

- O `tools/check.js` passa a conferir: toda página de `p/` e `s/` tem `<h1>`, canonical, data, e nenhum link interno quebrado.
- O `tools/test.py` abre algumas dessas páginas em 360 px pra conferir texto cortado.
- Conferir no Google Search Console (Inspecionar URL) depois de publicar.

## Ordem de trabalho (cada passo = 1 PR)

1. **Pokémon:** gerar `p/` com conteúdo + `p/index.html` + canonical + sitemap com `lastmod`. É o maior ganho de busca.
2. **Seções:** gerar `s/` com conteúdo.
3. **Checks:** novas conferências no `check.js` e no `test.py`.
4. **Lucas:** ligar o Search Console e mandar o sitemap.

A tarefa agendada de segunda já roda o `build-share.js`, então as páginas se atualizam sozinhas a cada relatório.

## Decisões pro Lucas / Muse

1. **Link compartilhado no WhatsApp/X.** Hoje quem clica cai direto no site. Com o plano, cai na página de texto e precisa tocar no botão. Opções:
   - (a) Fica assim: um toque a mais, mas a página já responde a dúvida.
   - (b) Criar endereços separados só pra compartilhar (ex.: `/v/<seção>`) que continuam redirecionando, e deixar `s/` e `p/` só pro Google. Mais arquivos, mas quem compartilha não sente diferença.
   - Sugestão minha: **(b)**. O botão "Compartilhar" do site passa a usar `/v/`.
2. **Abas `?p=`.** Deixar como estão (o Google indexa as páginas `s/` no lugar delas) ou trocar por caminhos limpos? Sugestão minha: deixar, porque mexer nelas muda muito o `index.html`.
3. **Texto das páginas.** Gerado pelos mesmos dados do site, então segue as regras de fonte e a voz do Lucas. Frases novas (título, botão, aviso) vão no PR pra aprovar.

## Riscos

- **Conteúdo repetido** entre a inicial e as páginas: o canonical em cada página resolve.
- **Tamanho do repositório:** cerca de 100 HTMLs pequenos (uns 10–20 KB cada). Tranquilo pro GitHub Pages.
- **Dado velho:** as páginas só mudam quando o `build-share.js` roda. O `check.js` vai acusar se a data das páginas for diferente da data do DATA.

Handoff: plano escrito | Próximo: Muse revisa e Lucas escolhe as decisões 1–3 | Dono: muse
