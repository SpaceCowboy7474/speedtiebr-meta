---
description: Testa e publica as mudanças no site (commit + push)
argument-hint: [mensagem do commit]
---
Publique as mudanças que estão no repositório.

1. `git pull --rebase`. Se der conflito no bloco DATA, pare e explique ao Lucas.
2. Rode `node tools/check.js`, `node tools/build-share.js` e `python tools/test.py --rapido`. Se algum falhar, não publique: mostre o problema.
3. Mostre `git status` e um resumo do `git diff --stat`.
4. Faça o commit com a mensagem "$ARGUMENTS". Se ela estiver vazia, escreva uma frase curta em português dizendo o que mudou.
5. `git push`. O GitHub Pages atualiza o site em 1 a 2 minutos.
6. Responda com o link do site: https://spacecowboy7474.github.io/speedtiebr-meta/

Lembrete: a cópia do relatório no claude.ai não é atualizada por aqui. Se o Lucas quiser, ele pede no app do Claude.
