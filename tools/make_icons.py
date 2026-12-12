#!/usr/bin/env python3
"""Erzeugt die App-Symbole (Web und Android) aus dem MenuPilot-Logo – nur mit Pillow, beim Bauen auf GitHub."""
import pathlib, math
from PIL import Image, ImageDraw
root = pathlib.Path(__file__).resolve().parent.parent
PINE, PAPER, LEAF, BEET = (0x1D, 0x4A, 0x37), (0xF5, 0xF7, 0xF4), (0x7C, 0xC3, 0x9C), (0xE0, 0x5A, 0x8C)
def bez(p0, p1, p2, p3, n=40):
    return [tuple((1-t)**3*a + 3*(1-t)**2*t*b + 3*(1-t)*t**2*c + t**3*d for a, b, c, d in zip(p0, p1, p2, p3)) for t in (i/n for i in range(n+1))]
def draw(size, pad=0.06, rnd=False):
    S = size * 4; im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    if rnd: d.ellipse([0, 0, S-1, S-1], fill=PINE)
    else: d.rectangle([0, 0, S, S], fill=PINE)
    k = S * (1 - 2*pad) / 32; o = S * pad; P = lambda x, y: (o + x*k, o + y*k)
    r, w = 9.5*k, 1.8*k; c = P(16, 16)
    d.ellipse([c[0]-r-w/2, c[1]-r-w/2, c[0]+r+w/2, c[1]+r+w/2], outline=PAPER, width=max(1, round(w)))
    leaf = bez((12.5, 18.5), (12.5, 14.5), (14.7, 11.7), (19, 11.3)) + bez((19, 11.3), (19, 15.5), (16.6, 18.1), (12.5, 18.5))
    d.polygon([P(x, y) for x, y in leaf], fill=LEAF)
    b = P(19.5, 19); rr = 2*k; d.ellipse([b[0]-rr, b[1]-rr, b[0]+rr, b[1]+rr], fill=BEET)
    return im.resize((size, size), Image.LANCZOS)
web = root / 'web' / 'icons'; web.mkdir(parents=True, exist_ok=True)
draw(192).save(web / 'icon-192.png'); draw(512).save(web / 'icon-512.png'); draw(512, pad=0.16).save(web / 'icon-maskable-512.png')
for name, px in {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}.items():
    p = root / 'tools' / 'android-res' / f'mipmap-{name}'; p.mkdir(parents=True, exist_ok=True)
    draw(px, 0.08).save(p / 'ic_launcher.png'); draw(px, 0.08, True).save(p / 'ic_launcher_round.png')
print('Symbole erzeugt')
