# Product

<!-- impeccable:product-schema 1 -->

Respostas do init dadas pelo Lucas no chat em 12/12/2026 (sem rodada extra de perguntas, a pedido dele). O resto vem do repositório (`CLAUDE.md`, `MUSE.md`).

## Platform

web

## Users

Jogador competitivo brasileiro de Pokémon Champions (VGC duplas), a maioria no celular. Entra pra montar time e entender o meta rápido: o que tá forte, quais arquétipos existem, que time copiar e testar agora.

## Product Purpose

Site do meta de Pokémon Champions VGC, em português, do canal Speed Tie BR. Junta tier list, uso, arquétipos, Megas, torneios do Top 8 e Team IDs prontos pra jogar, com calculadora de velocidade e dano. Dá certo quando o jogador sai com um time montado e entende por que ele funciona, sem precisar ler conteúdo em inglês.

## Positioning

Meta em português, falado do jeito do Lucas, com dado de torneio conferido na fonte e análise marcada como "análise minha". Atualizado toda semana por PR revisado.

## Operating Context

- Leitura rápida no celular entre partidas; copiar time e Team ID direto pro jogo.
- Links de Pokémon vão pro Serebii; times vindos do X ou do YouTube levam o link do post ou vídeo original.
- Atualização semanal: tarefa agendada no claude.ai (segunda 19h33) abre PR `claude/meta-AAAA-MM-DD`; o Muse revisa, o Lucas aprova.

## Capabilities and Constraints

- Um arquivo só (`index.html`, HTML + CSS + JS), sem build, framework nem npm. Dados no bloco DATA, editado só por script (`tools/data.js`).
- Páginas `?p=meta`, `?p=torneios`, `?p=jogar`, `?p=novidades`, cada seção como aba. Capa é landing page com cartões, não uma página só rolando.
- Páginas geradas em `p/`, `s/`, `v/`, `og/`, `sitemap.xml`, `feed.xml` por `tools/build-share.js`.
- Sprites vêm do PokeAPI por link; nenhuma imagem de Pokémon no repositório.
- Domínio speedtiebr.com.br no GitHub Pages; `main` entra no ar sozinha.
- Monetização: só afiliado da Amazon, com links de busca e o aviso de Associado obrigatório.
- Termos: "arquétipo", "Team ID", "Regulation M-D", nomes de Pokémon em inglês.

## Brand Commitments

- Nome: Speed Tie BR (canal no YouTube e nas lives).
- Voz: direta, falada, nordestina, sem enrolação ("tá", "pra", "bora", "massa", "galera", "fica ligado"). Frases curtas, imperativo informal. Sem emoji, sem palavrão, sem abreviação de chat.
- Visual (escolhido pelo Lucas em 12/12, substitui o "Persona mais suave"): escuro e colorido. Fundo escuro, cartões de cor cheia por página (Meta azul, Torneios verde, Jogar roxo, M-D laranja), títulos em Archivo Black, cantos arredondados, sem inclinação, sem sombra dura e sem corte de canto. Sprites do PokeAPI mantidos.
- Evitar: cara de site gerado por IA, texto de enchimento, emoji, imagem gerada por IA.

## Evidence on Hand

- Dados reais de torneio, sets e Team IDs no bloco DATA, todos com fonte (`sources`, `src`, `caveat`).
- `arquivo/m-c.html`: arquivo da Regulation M-C.
- Não inventar: número, colocação, Team ID, set, depoimento ou estatística de audiência sem fonte.

## Product Principles

1. Fato com fonte, opinião marcada. Dado e análise nunca se misturam.
2. Rápido de usar no celular: o jogador acha o time ou a resposta em poucos toques.
3. Pouco texto por bloco (até ~30 palavras), número uma vez só, nada de encheção.
4. A voz é do Lucas, não de um portal genérico.

## Accessibility & Inclusion

- Testado em 360 px e 1280 px (`tools/test.py`): sem texto cortado ou coberto.
- Baixa carga cognitiva: blocos curtos, hierarquia clara, pouco texto por vez, informação visual (cor, ícone) em vez de caixas de texto longas.
- Alvos de toque grandes no celular.
