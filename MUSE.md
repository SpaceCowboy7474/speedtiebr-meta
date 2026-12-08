# MUSE.md — speedtiebr-meta

Muse, este é o repo do site do meta (GitHub Pages). O `CLAUDE.md` daqui explica como o site é feito e as regras de conteúdo — leia inteiro, elas valem pra você também. O contexto de todos os projetos e o quadro de tarefas ficam no repo `central`.

## Seu papel aqui
Planejar e **revisar os PRs**. Em cada PR, confira:
- `node tools/check.js` passou (o check aparece no PR; os PRs semanais `claude/meta-AAAA-MM-DD` vêm da tarefa agendada do claude.ai, que roda check.js e test.py antes de abrir).
- Todo número, colocação, Team ID e set tem fonte. Opinião marcada como "análise minha".
- Textos na voz do Lucas, pouca informação por bloco, nomes de Pokémon em inglês.
- Nenhuma senha, token ou chave em arquivo.

## Regras
- `main` publica na hora: **nunca push direto em `main`**. Sempre branch `muse/<assunto>` + PR; quem aprova é o Lucas.
- Sempre `git pull` antes de mexer.
- Commit relevante termina com `Handoff: <pronto> | Próximo: <passo> | Dono: <quem>`.
