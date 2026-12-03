# Atualiza o relatório de meta do site usando a API do Claude.
#
# O que faz:
#   1. Lê o DATA atual do index.html.
#   2. Pede pro Claude pesquisar na web o que mudou no meta de Pokémon Champions
#      desde a última data do relatório (torneios grandes, uso, Team IDs, agenda...).
#   3. Recebe só as partes do DATA que mudaram, confere se estão no formato certo
#      e grava de volta no index.html.
#   4. Roda tools/build-share.js pra refazer as páginas de compartilhar, o sitemap e o feed.
#
# Uso (na raiz do repositório):
#   ANTHROPIC_API_KEY=... python tools/atualizar_meta.py
#   python tools/atualizar_meta.py --teste      # não grava nada, só mostra o que mudaria
#
# Variáveis opcionais:
#   MODELO        modelo do Claude (padrão: claude-sonnet-5-5)
#   MAX_BUSCAS    máximo de buscas na web por execução (padrão: 20)
#   RESUMO_PATH   arquivo onde salvar o resumo das mudanças (usado no Pull Request)

import json
import os
import re
import subprocess
import sys
from datetime import datetime, timedelta, timezone

import anthropic

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX = os.path.join(RAIZ, "index.html")
INICIO = "const DATA="
FIM = "/* ================= fim do DATA"

MODELO = os.environ.get("MODELO", "claude-sonnet-5-5")
MAX_BUSCAS = int(os.environ.get("MAX_BUSCAS", "20"))
TESTE = "--teste" in sys.argv


# ---------- ler e gravar o DATA ----------

def ler_data():
    """Avalia o bloco DATA com o Node (é JS, não JSON puro) e devolve como dict."""
    js = (
        "const fs=require('fs');const h=fs.readFileSync(process.argv[1],'utf8');"
        f"const a=h.indexOf({json.dumps(INICIO)}),b=h.indexOf({json.dumps(FIM)});"
        "if(a<0||b<0)throw new Error('Bloco DATA não encontrado');"
        "const D=new Function(h.slice(a,b)+';return DATA;')();"
        "process.stdout.write(JSON.stringify(D));"
    )
    saida = subprocess.run(["node", "-e", js, INDEX], capture_output=True, text=True, check=True)
    return json.loads(saida.stdout)


def gravar_data(data):
    with open(INDEX, encoding="utf-8") as f:
        html = f.read()
    a, b = html.index(INICIO), html.index(FIM)
    corpo = json.dumps(data, ensure_ascii=False, indent=1)
    corpo = corpo.replace("</", "<\\/")  # não deixa nenhum texto fechar o <script> sem querer
    html = html[:a] + INICIO + corpo + ";\n" + html[b:]
    with open(INDEX, "w", encoding="utf-8") as f:
        f.write(html)


# ---------- conversa com o Claude ----------

SISTEMA = """Você atualiza o site de meta de Pokémon Champions (VGC duplas) do Speed Tie BR, um canal brasileiro.
O conteúdo do site inteiro vem de um objeto DATA. Você recebe o DATA atual e pesquisa na web o que mudou desde a data dele.

O que procurar:
- Torneios grandes (Regionais, Internacionais, Worlds, Special Events) que terminaram desde a última data: top 8 com jogador, país, arquétipo e os 6 Pokémon (com a Mega).
- Dados de uso (Munchstats, Pikalytics, Limitless, Victory Road, MetaVGC), mudanças de regulation, patches e Pokémon novos.
- Team IDs novos de times de torneio, brasileiros nos torneios, próximos torneios da agenda.

Regras do DATA:
- Devolva SÓ as chaves de primeiro nível que mudaram, cada uma com o valor COMPLETO novo (não mande pedaços de lista).
- Mantenha exatamente o mesmo formato de cada chave: mesmas listas, mesma ordem dos campos, mesmos tipos. Olhe o valor atual e copie a estrutura.
- Nunca invente chave nova de primeiro nível.
- "history": nunca apague nem mude entradas antigas; só acrescente o torneio novo no fim.
- "changes": compare a presença no top 8 de antes com a de agora, como o texto do "label" atual explica.
- "date": a data de hoje no formato dd/mm/aaaa, sempre que mudar qualquer coisa.
- Coloque cada fonte nova que você usou em "sources" e atualize "caveat" com o que ainda é palpite ou não foi confirmado.
- Nomes de Pokémon em inglês, como já estão no DATA (ex.: "Mega Raichu Y", "Arcanine-Hisui").
- Só coloque resultado que você achou numa fonte. Se não achou, não preencha: deixe como está e explique no "caveat".

Voz dos textos:
- Português do Brasil, do jeito que o Lucas escreve no WhatsApp: direto, frases curtas, informal ("tá", "pra", "bora", "fica ligado"), sem enrolação.
- Imite o tom dos textos que já estão no DATA.
- Pouca informação por bloco: os leitores reclamaram de excesso. Prefira cortar a acrescentar.

Formato da resposta final:
Depois de pesquisar, responda com um único bloco <json>...</json> contendo um objeto JSON válido.
Inclua a chave "_resumo": 3 a 6 linhas em português dizendo o que mudou e de onde veio (isso vira a descrição do Pull Request).
Se não houver nada novo desde a data do DATA, responda <json>{"_resumo": "sem novidades"}</json>."""


def perguntar_ao_claude(data):
    cliente = anthropic.Anthropic()
    hoje = datetime.now(timezone(timedelta(hours=-3))).strftime("%d/%m/%Y")
    pedido = (
        f"Hoje é {hoje}. O DATA atual do site é de {data.get('date')}.\n"
        "Pesquise o que mudou no meta de Pokémon Champions desde essa data e devolva as chaves que mudaram.\n\n"
        f"DATA atual:\n```json\n{json.dumps(data, ensure_ascii=False)}\n```"
    )
    mensagens = [{"role": "user", "content": pedido}]
    ferramentas = [
        {"type": "web_search_20260318", "name": "web_search", "max_uses": MAX_BUSCAS},
        {"type": "web_fetch_20260318", "name": "web_fetch", "max_uses": MAX_BUSCAS},
    ]

    for _ in range(10):  # a API pode pausar no meio de uma pesquisa longa; aí é só continuar
        with cliente.messages.stream(
            model=MODELO,
            max_tokens=32000,
            system=SISTEMA,
            tools=ferramentas,
            messages=mensagens,
        ) as stream:
            resposta = stream.get_final_message()
        uso = resposta.usage
        print(f"  tokens: {uso.input_tokens} entrada, {uso.output_tokens} saída · parada: {resposta.stop_reason}")
        if resposta.stop_reason == "pause_turn":
            mensagens.append({"role": "assistant", "content": resposta.content})
            continue
        if resposta.stop_reason == "max_tokens":
            raise SystemExit("A resposta passou do limite de tokens. Nada foi gravado.")
        texto = "".join(b.text for b in resposta.content if b.type == "text")
        achado = re.search(r"<json>\s*(\{.*\})\s*</json>", texto, re.S)
        if not achado:
            raise SystemExit("O Claude não devolveu o bloco <json>. Nada foi gravado.\n\n" + texto[-2000:])
        return json.loads(achado.group(1))
    raise SystemExit("A pesquisa não terminou depois de 10 rodadas. Nada foi gravado.")


# ---------- conferência ----------

def mesmo_formato(velho, novo, caminho):
    """Confere se o valor novo tem a mesma cara do velho (tipos e tamanho das tuplas)."""
    if velho is None or novo is None:
        return
    if isinstance(velho, bool) or isinstance(novo, bool):
        if type(velho) is not type(novo):
            raise ValueError(f"{caminho}: era {type(velho).__name__}, veio {type(novo).__name__}")
        return
    if isinstance(velho, (int, float)) and isinstance(novo, (int, float)):
        return
    if type(velho) is not type(novo):
        raise ValueError(f"{caminho}: era {type(velho).__name__}, veio {type(novo).__name__}")
    if isinstance(velho, list) and velho and novo:
        modelo = velho[0]
        # listas usadas como tupla (ex.: ['24','Pokémon novos']) têm sempre o mesmo tamanho
        tuplas = all(isinstance(x, list) for x in velho) and len({len(x) for x in velho}) == 1
        for i, item in enumerate(novo):
            if tuplas and isinstance(item, list) and len(item) != len(modelo):
                raise ValueError(f"{caminho}[{i}]: esperava {len(modelo)} campos, veio {len(item)}")
            mesmo_formato(modelo, item, f"{caminho}[{i}]")
    if isinstance(velho, dict):
        for k in velho:
            if k in novo:
                mesmo_formato(velho[k], novo[k], f"{caminho}.{k}")


def conferir(data, mudancas):
    for chave, valor in mudancas.items():
        if chave not in data:
            raise ValueError(f"Chave nova que não existe no site: {chave}")
        mesmo_formato(data[chave], valor, chave)

    if "history" in mudancas:
        velho, novo = data["history"], mudancas["history"]
        if len(novo) < len(velho) or novo[: len(velho)] != velho:
            raise ValueError("history: entradas antigas foram apagadas ou mudadas")

    if "events" in mudancas:
        for ev in mudancas["events"]:
            for t in ev.get("teams", []):
                if len(t) != 5 or not isinstance(t[4], list) or len(t[4]) != 6:
                    raise ValueError(f"events/{ev.get('id')}: time fora do formato {t!r}")

    if "date" in mudancas and not re.fullmatch(r"\d{2}/\d{2}/\d{4}", mudancas["date"]):
        raise ValueError(f"date fora do formato dd/mm/aaaa: {mudancas['date']}")


def arquivar_regulation_antiga(reg_antiga):
    """Quando a regulation muda, guarda o relatório antigo em arquivo/ (ex.: arquivo/m-d.html)."""
    sigla = re.sub(r"^Regulation\s+", "", reg_antiga, flags=re.I).strip().lower()
    destino = os.path.join(RAIZ, "arquivo", re.sub(r"[^a-z0-9-]", "", sigla) + ".html")
    if not os.path.exists(destino):
        with open(INDEX, encoding="utf-8") as f, open(destino, "w", encoding="utf-8") as g:
            g.write(f.read())
        print(f"  relatório da {reg_antiga} guardado em {os.path.relpath(destino, RAIZ)}")


# ---------- principal ----------

def main():
    print("Lendo o DATA do index.html...")
    data = ler_data()
    print(f"  relatório atual: {data.get('date')} · {data.get('reg')}")

    print(f"Pesquisando o meta com {MODELO}...")
    mudancas = perguntar_ao_claude(data)
    resumo = mudancas.pop("_resumo", "").strip()
    print("\nResumo:\n" + resumo)

    if not mudancas:
        print("\nSem novidades. Nada foi mudado.")
        return

    conferir(data, mudancas)
    print("\nChaves que mudaram: " + ", ".join(mudancas))

    if TESTE:
        with open(os.path.join(RAIZ, "mudancas-teste.json"), "w", encoding="utf-8") as f:
            json.dump(mudancas, f, ensure_ascii=False, indent=1)
        print("Modo teste: salvei em mudancas-teste.json e não mexi no site.")
        return

    if "reg" in mudancas and mudancas["reg"] != data.get("reg"):
        arquivar_regulation_antiga(data.get("reg", ""))

    data.update(mudancas)
    gravar_data(data)
    subprocess.run(["node", os.path.join("tools", "build-share.js")], cwd=RAIZ, check=True)

    caminho = os.environ.get("RESUMO_PATH")
    if caminho:
        with open(caminho, "w", encoding="utf-8") as f:
            f.write(resumo + "\n")
    print("\nPronto: index.html e páginas de compartilhar atualizados.")


if __name__ == "__main__":
    main()
