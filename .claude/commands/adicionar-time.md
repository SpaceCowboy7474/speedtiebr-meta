---
description: Adiciona um time com Team ID nos "Times da M-D pra jogar agora"
argument-hint: <link do post ou vídeo, ou o Team ID + prints>
---
Adicione um time em `DATA.ids.mdplay` a partir disto: $ARGUMENTS

Passos:
1. `git pull`.
2. Leia o time na fonte original: link do post no X, descrição do vídeo no YouTube, ou os prints que o Lucas colou. Pegue o Team ID, os 6 Pokémon, os itens, as habilidades, os golpes, a natureza e os pontos de status. Se faltar alguma coisa, pergunte ou deixe sem `pro: true`. Nunca invente.
3. Confira os pontos de status: cada Pokémon soma 66, no máximo 32 por status. Se tiver o print dos status, confira os números com a fórmula do nível 50 que está no CLAUDE.md.
4. Monte o item com `t, tag, p, r, u, m, w, c, pro, paste` e, se for time de outra pessoa, `src`. `u` é o link direto do post ou vídeo. O `paste` vai no formato do Showdown com `Level: 50`, `EVs:` e `Nature`. O `w` começa com `<b>Por que jogar:</b>`, na voz do Lucas.
5. Coloque o item depois dos outros de `pro: true` e antes dos times de top 8 sem Team ID. Atualize `DATA.ids.mdNote`, que diz quantos e quais têm Team ID conferido. Grave com `tools/data.js`.
6. Rode `node tools/check.js`, `node tools/build-share.js` e `python tools/test.py --rapido`.
7. Mostre ao Lucas o card em 4 linhas: título, Team ID, time e link. Só dê commit depois do "pode".
