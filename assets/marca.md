# Marca Speed Tie BR (kit pro Claude Code)

Use isto antes de mexer no visual do site. Não troque a identidade: melhore dentro dela.

## Clima

Persona 5 com Pokémon: recorte de revista, bilhete de resgate, preto, branco e vermelho, tudo meio torto.

- **Ousadia num lugar só:** a capa ("A M-D chegou", em letras recortadas). Dentro das páginas, tudo calmo e fácil de ler no celular.
- **Público:** jogador brasileiro de VGC, quase sempre no celular, que quer saber o que tá forte e um time pra jogar hoje.
- **Tarefa principal do site:** achar um time e copiar o Team ID em menos de 1 minuto.

## Cores

| Nome | Hex | Uso |
|---|---|---|
| Vermelho Speed Tie | `#e3350d` | Destaque, aba ativa, botão principal |
| Preto | `#111111` | Cartões da capa, barra do canal, rodapé |
| Branco | `#ffffff` | Cartões recortados da capa, texto sobre preto |
| Fundo escuro | `#0f0f12` | Fundo do modo escuro |
| Fundo claro | `#f4f3ef` | Fundo do modo claro |

Cada página tem um tom de fundo: Meta azul, Torneios verde, Jogar roxo, M-D vermelho. As cores dos tipos dos Pokémon ficam no objeto `TY` do JS.

## Fontes (arquivos em `fonts/`)

| Fonte | Uso |
|---|---|
| Anton | Títulos das seções, em caixa alta |
| Bungee | Selos pequenos (só na capa) |
| Archivo Black, Bowlby One SC e Permanent Marker | As letras recortadas do título da capa |
| Rubik | Botões, nomes e textos curtos |
| Inter | Texto corrido |

## Formas

- Cartões com o canto de baixo cortado (`clip-path`) e levemente tortos (`rotate(-1deg)`), só na capa.
- O Team ID aparece como canhoto de ingresso: código entre duas linhas picotadas.
- Sem sombra cinza genérica, sem gradiente de enfeite e sem emoji.

## Voz

Frases curtas, português falado do Nordeste ("tá", "pra", "bora", "fica ligado"). Botão diz o que acontece: "Copiar ID", "Testar", "Ver o post".

## Logo

O ícone do site fica em `icons/icon-512.png`. Se tiver o logo do canal em PNG transparente ou SVG, salve como `assets/logo.png` ou `assets/logo.svg`.
