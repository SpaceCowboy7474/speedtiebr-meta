---
description: Confere os dados e o site atrás de problemas e corrige
---
Revise o site inteiro e corrija o que achar.

1. `git pull`.
2. Rode `node tools/check.js`. Corrija cada problema no DATA, usando `tools/data.js`.
3. Confira os números citados nos textos do DATA contra os times de `events`: `sub`, `tldr`, `stats`, `megaNote`, `zmegas`, as contagens em `arch[k][4]`, `heatran.lead` e `archNote`. Exemplo: se um texto diz "metade dos 40", conte quantos são.
4. Rode `python tools/test.py`, que cobre todas as abas em celular e computador. Corrija o CSS ou o JS do que der problema.
5. Rode `node tools/check.js` e `node tools/build-share.js` de novo.
6. Liste pro Lucas em tópicos curtos: o que tava errado, o que você corrigiu e o que precisa de decisão dele. Só dê commit depois do "pode".
