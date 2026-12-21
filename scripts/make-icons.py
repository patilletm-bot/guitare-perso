"""Génère les icônes PNG à partir du même dessin que favicon.svg. Usage : python3 scripts/make-icons.py"""
from PIL import Image, ImageDraw

BG = (17, 19, 21, 255)
ACCENT = (255, 181, 71, 255)

# Contour du médiator (coordonnées 64 x 64, courbes de Bézier cubiques), identique à favicon.svg.
SEGMENTS = [
    ((32, 56), (28, 56), (12, 34), (12, 24)),
    ((12, 24), (12, 16), (20, 12), (32, 12)),
    ((32, 12), (44, 12), (52, 16), (52, 24)),
    ((52, 24), (52, 34), (36, 56), (32, 56)),
]
STRINGS = [((26, 18), (26, 36)), ((32, 18), (32, 40)), ((38, 18), (38, 36))]


def bezier(p0, p1, p2, p3, n=40):
    for i in range(n + 1):
        t = i / n
        a, b, c, d = (1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t ** 2, t ** 3
        yield (a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1])


def icon(size: int, scale: float) -> Image.Image:
    s = size * 4
    img = Image.new('RGBA', (s, s), BG)
    d = ImageDraw.Draw(img)
    k = s / 64 * scale
    off = s / 2 - 32 * k
    tr = lambda p: (p[0] * k + off, p[1] * k + off - 2 * k)
    pts = [tr(p) for seg in SEGMENTS for p in bezier(*seg)]
    d.polygon(pts, fill=ACCENT)
    for a, b in STRINGS:
        d.line([tr(a), tr(b)], fill=BG, width=max(2, int(2.5 * k)))
    return img.resize((size, size), Image.LANCZOS)


icon(192, 1.0).save('public/icons/icon-192.png')
icon(512, 1.0).save('public/icons/icon-512.png')
icon(512, 0.72).save('public/icons/icon-maskable-512.png')
icon(180, 1.0).save('public/icons/apple-touch-icon.png')
