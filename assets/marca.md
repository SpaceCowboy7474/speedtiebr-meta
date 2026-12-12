# Marca Speed Tie BR (kit pro Claude Code)

Use isto antes de mexer no visual do site. Não troque a identidade: melhore dentro dela.
Visual atual: **escuro e colorido**, escolhido pelo Lucas em 12/12/2026. Substitui o Persona (recorte de revista, tudo torto), que saiu.

## Clima

Fundo escuro, cartões de cor cheia, letra grande e reta. Limpo, mas colorido.

- **Público:** jogador brasileiro de VGC, quase sempre no celular, que quer saber o que tá forte e um time pra jogar hoje.
- **Tarefa principal do site:** achar um time e copiar o Team ID em menos de 1 minuto.
- **Capa:** landing page com cartões ("O que você quer ver?"), um por página. Não é uma página só rolando.

## Cores

| Nome | Hex | Uso |
|---|---|---|
| Fundo | `#0b0d12` | Fundo do site e das imagens de compartilhar |
| Meta | `#1d48a8` | Cartão e tom da página Meta |
| Torneios | `#0d6e48` | Cartão e tom da página Torneios |
| Jogar | `#5130b4` | Cartão e tom da página Jogar |
| M-D | `#a33a22` | Cartão e tom da página M-D |
| Vermelho Speed Tie | `#d7000f` / `#e3350d` | Selo da marca, detalhes e destaque sem texto em cima |
| Vermelho com texto | `#c42d0a` | Fundo vermelho com letra branca (etiqueta, botão): passa no contraste AA (5,6:1); o `#e3350d` dá 4,4:1 e não passa |
| Amarelo | `#ffd23f` | Endereço do site, destaque pequeno, estrela salva |

Dentro de cada página, a cor de destaque e a tinta sobre ela vêm das variáveis `--red` e `--kfg` (classes `.pgM`, `.pgT`, `.pgJ`, `.pgD`). Texto em cima de `--red` usa `--kfg`. As cores dos tipos dos Pokémon ficam no objeto `TY` do JS.

## Fontes (arquivos em `fonts/`)

| Fonte | Uso |
|---|---|
| Archivo Black | Títulos |
| Inter | Texto corrido |
| Rubik | Botões, nomes e textos curtos |

Anton e Bungee ainda aparecem em alguns números e selos: sobra do Persona, em proposta pra sair.

## Formas

- Cantos arredondados (cartões ~24px, botões e abas em pílula).
- Sem inclinação, sem sombra dura, sem corte de canto, sem gradiente de enfeite e sem emoji.
- O Team ID aparece numa faixa escura com o código grande e o botão "Copiar ID".

## Imagens de compartilhar

- `og.png` (capa): `tools/og-capa.html`. As 13 das seções em `og/`: `tools/og-secao.html`. Gera com `python tools/make-og.py` (ou `--capa`).
- Mudou a imagem? Suba o `?v=` no `index.html` e no `tools/build-share.js` e rode o `build-share.js`, senão o WhatsApp e o X mostram a antiga do cache.

## Voz

Frases curtas, português falado do Nordeste ("tá", "pra", "bora", "fica ligado"). Botão diz o que acontece: "Copiar ID", "Testar", "Ver o post".

## Logo

O ícone do site fica em `icons/icon-512.png`. Se tiver o logo do canal em PNG transparente ou SVG, salve como `assets/logo.png` ou `assets/logo.svg`.
