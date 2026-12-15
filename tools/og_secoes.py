# Gera og/<seção>.png (1200x630), a imagem que aparece quando alguém compartilha o link de uma seção.
# Visual "arena de transmissão" (assets/marca.md, 13/12): logo das setas, Big Shoulders, etiqueta vermelha,
# fundo na cor da página com holofote e o chão da arena em perspectiva com o Pokémon do cartão da capa.
# Só usa Pillow (sem navegador). Os sprites vêm do PokeAPI na hora e não ficam salvos no repositório.
# Uso: python tools/og_secoes.py [pasta-de-cache-dos-sprites]   Depois suba o OGV no tools/build-share.js e rode ele.
import io, os, sys, urllib.request
from PIL import Image, ImageDraw, ImageFilter, ImageFont

D = os.path.dirname(os.path.abspath(__file__))
R = os.path.join(D, '..')
F = lambda n: os.path.join(R, 'fonts', n)
W, H, K = 1200, 630, 2  # K = desenha em 2x e reduz, pra borda ficar lisa

# página: (rótulo, cor, Pokémon do cartão da capa = HUB do index.html)
PG = {'meta': ('Meta', '#1d48a8', 812), 'torneios': ('Torneios', '#0d6e48', 478),
      'jogar': ('Jogar', '#5130b4', 26), 'md': ('M-D', '#a33a22', 485)}
S = [('resumo', 'O meta em 5 pontos', 'Tudo que você precisa saber do VGC agora.', 'meta'),
     ('mudou', 'O que mudou', 'Quem subiu, quem caiu e quem chegou no top 8.', 'meta'),
     ('md', 'A regulation nova', 'Pokémon novos, Megas novas e o patch.', 'md'),
     ('tiers', 'Tier list', 'Quem mais aparece no top 8 dos maiores torneios.', 'meta'),
     ('uso', 'Os mais usados', 'Uso nos torneios e quem tá subindo.', 'meta'),
     ('megas', 'As Megas do meta', 'Quais Megas tão ganhando torneio.', 'meta'),
     ('ameaca', 'Ameaça da vez', 'O Pokémon que tá dando trabalho e como vencer.', 'meta'),
     ('torneios', 'Top 8 dos torneios', 'Todos os times de top 8, com os jogadores.', 'torneios'),
     ('teamids', 'Team IDs prontos', 'Times de torneio pra copiar e jogar.', 'jogar'),
     ('testador', 'Testa seu time', 'Cola o time do Showdown e vê as fraquezas contra o meta.', 'jogar'),
     ('estilos', 'Os arquétipos', 'As peças-chave e como vencer cada um.', 'meta'),
     ('agenda', 'Agenda do VGC', 'Os próximos torneios grandes.', 'torneios'),
     ('brasil', 'VGC no Brasil', 'Os brasileiros nos torneios grandes e onde jogar.', 'torneios')]

BG = (11, 13, 18)
RED, TAGRED, YEL, INK = (227, 53, 13), (196, 45, 10), (255, 210, 63), (200, 204, 214)


def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def mix(a, b, t): return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))
def font(n, s): return ImageFont.truetype(F(n), s * K)


def sprite(pid, cache):
    p = os.path.join(cache, f'{pid}.png') if cache else None
    if p and os.path.exists(p):
        return Image.open(p).convert('RGBA')
    url = f'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home/{pid}.png'
    data = urllib.request.urlopen(url, timeout=30).read()
    if p:
        os.makedirs(cache, exist_ok=True)
        open(p, 'wb').write(data)
    return Image.open(io.BytesIO(data)).convert('RGBA')


def spaced(d, xy, txt, f, fill, track):
    """Texto com espaço entre letras (cara de placar). Devolve a largura."""
    x, y = xy
    for ch in txt:
        d.text((x, y), ch, font=f, fill=fill)
        x += d.textlength(ch, font=f) + track * K
    return x - xy[0] - track * K


def wrap(d, txt, f, maxw):
    lines, cur = [], ''
    for w in txt.split():
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=f) <= maxw * K or not cur:
            cur = t
        else:
            lines.append(cur); cur = w
    return lines + [cur]


def balanced(d, txt, f, maxw):
    """Quebra em linhas do mesmo tamanho, sem palavra sozinha na última linha."""
    best = wrap(d, txt, f, maxw)
    n = len(best)
    if n < 2 or len(best[-1].split()) > 1:
        return best
    for mw in range(maxw, 260, -10):
        L = wrap(d, txt, f, mw)
        if len(L) != n:
            break
        best = L
        if len(L[-1].split()) > 1:
            break
    return best


def glow(size, center, radius, color, alpha):
    """Holofote: brilho redondo e borrado na cor da página."""
    g = Image.new('RGBA', size, color + (0,))
    m = Image.new('L', size, 0)
    ImageDraw.Draw(m).ellipse([center[0] - radius[0], center[1] - radius[1], center[0] + radius[0], center[1] + radius[1]], fill=alpha)
    g.putalpha(m.filter(ImageFilter.GaussianBlur(radius[0] * 0.45)))
    return g


def logo(d, x, y, s):
    """Símbolo do assets/logo.svg (viewBox 48): duas setas vermelhas batendo na barra amarela."""
    P = lambda pts: [(x + px * s, y + py * s) for px, py in pts]
    d.polygon(P([(3, 8), (12, 8), (21, 24), (12, 40), (3, 40), (12, 24)]), fill=RED)
    d.polygon(P([(45, 8), (36, 8), (27, 24), (36, 40), (45, 40), (36, 24)]), fill=RED)
    d.rectangle(P([(22, 3), (26, 45)]), fill=YEL)


def arena(img, col, quad):
    """Chão de duplas em perspectiva, na cor da página (igual à faixa das páginas internas).
    quad = (topo-esq, topo-dir, baixo-dir, baixo-esq)."""
    tl, tr, br, bl = quad
    lay = Image.new('RGBA', img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.polygon(quad, fill=mix(BG, col, .34) + (255,))

    def at(fx, fy):  # ponto do chão: fx da esquerda pra direita, fy do fundo pra frente
        lx, ly = tl[0] + (bl[0] - tl[0]) * fy, tl[1] + (bl[1] - tl[1]) * fy
        rx = tr[0] + (br[0] - tr[0]) * fy
        return lx + (rx - lx) * fx, ly

    line = mix(col, (255, 255, 255), .45) + (235,)
    lw = 3 * K
    d.line(list(quad) + [tl], fill=line, width=lw, joint='curve')
    a, b = at(0, .5), at(1, .5)
    d.line([a, b], fill=line, width=lw)
    cx, cy = at(.5, .5)
    span = b[0] - a[0]
    d.ellipse([cx - span * .085, cy - span * .035, cx + span * .085, cy + span * .035], outline=line, width=lw)
    # as quatro posições das duplas (dois de cada lado)
    soft = mix(col, (255, 255, 255), .3) + (170,)
    for fx, fy in ((.3, .2), (.7, .2), (.27, .8), (.73, .8)):
        px, py = at(fx, fy)
        l, r = at(0, fy), at(1, fy)
        ew = (r[0] - l[0]) * .07
        d.ellipse([px - ew, py - ew * .36, px + ew, py + ew * .36], outline=soft, width=2 * K)
    img.alpha_composite(lay)


def card(sid, title, desc, pg, cache):
    label, hexc, pid = PG[pg]
    col = rgb(hexc)
    w, h = W * K, H * K
    img = Image.new('RGBA', (w, h), mix(BG, col, .16) + (255,))
    # holofote atrás da arena
    img.alpha_composite(glow((w, h), (920 * K, 330 * K), (330 * K, 250 * K), mix(col, (255, 255, 255), .15), 150))
    # arena na metade direita, encostando embaixo
    arena(img, col, ((690 * K, 408 * K), (1150 * K, 408 * K), (1290 * K, 690 * K), (550 * K, 690 * K)))
    d = ImageDraw.Draw(img)

    # Pokémon do cartão, em pé no centro da arena, com sombra no chão
    sh = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(sh).ellipse([800 * K, 531 * K, 1040 * K, 567 * K], fill=(0, 0, 0, 170))
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(6 * K)))
    sp = sprite(pid, cache)
    bb = sp.getbbox()
    sp = sp.crop(bb)
    tgt = 300 * K
    r = tgt / max(sp.width, sp.height)
    sp = sp.resize((round(sp.width * r), round(sp.height * r)), Image.LANCZOS)
    img.alpha_composite(sp, (920 * K - sp.width // 2, 556 * K - sp.height))
    d = ImageDraw.Draw(img)

    # topo: marca + etiqueta da página
    logo(d, 64 * K, 50 * K, 1.0 * K)
    bs9 = font('big-shoulders-900.woff2', 40)
    tw = spaced(d, (122 * K, 50 * K), 'SPEED TIE', bs9, (255, 255, 255), 1)
    bs8 = font('big-shoulders-900.woff2', 22)
    bx = 122 * K + tw + 14 * K
    bw = d.textlength('BR', font=bs8) + 14 * K
    d.rectangle([bx, 60 * K, bx + bw, 90 * K], fill=YEL)
    d.text((bx + 7 * K, 61 * K), 'BR', font=bs8, fill=BG)

    tag = label.upper()
    tf = font('big-shoulders-900.woff2', 24)
    tlen = sum(d.textlength(c, font=tf) for c in tag) + 2 * K * (len(tag) - 1)
    tx1 = (W - 64) * K
    d.rectangle([tx1 - tlen - 28 * K, 54 * K, tx1, 92 * K], fill=TAGRED)
    spaced(d, (tx1 - tlen - 14 * K, 57 * K), tag, tf, (255, 255, 255), 2)

    # título grande, até 2 linhas, encolhe se precisar
    maxw = 500
    for sz in (124, 112, 100, 90, 80):
        tf2 = font('big-shoulders-900.woff2', sz)
        L = balanced(d, title, tf2, maxw)
        if len(L) <= 2 and all(d.textlength(l, font=tf2) <= maxw * K for l in L):
            break
    lh = round(sz * .92) * K
    df = font('inter-500.woff2', 29)
    DL = balanced(d, desc, df, 540)
    dlh = 39 * K
    block = len(L) * lh + 40 * K + len(DL) * dlh
    y = (338 - (block / K) / 2) * K
    for l in L:
        d.text((64 * K, y), l, font=tf2, fill=(255, 255, 255))
        y += lh
    y += 40 * K
    for l in DL:
        d.text((64 * K, y), l, font=df, fill=INK)
        y += dlh

    # rodapé: endereço em amarelo, letra de placar
    uf = font('big-shoulders-800.woff2', 30)
    spaced(d, (64 * K, 548 * K), 'SPEEDTIEBR.COM.BR', uf, YEL, 2)

    out = img.resize((W, H), Image.LANCZOS).convert('RGB')
    out.save(os.path.join(R, 'og', sid + '.png'), optimize=True)


if __name__ == '__main__':
    cache = sys.argv[1] if len(sys.argv) > 1 else None
    os.makedirs(os.path.join(R, 'og'), exist_ok=True)
    for sid, t, ds, pg in S:
        card(sid, t, ds, pg, cache)
        print('og/' + sid + '.png')
