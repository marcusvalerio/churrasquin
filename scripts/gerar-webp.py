#!/usr/bin/env python3
"""churrasquin — gera versões WebP otimizadas em <pasta>/web/<nome>-<largura>.webp.
Originais ficam intactos. Idempotente: só regera se o original for mais novo.
Larguras: 400/800 para fotos de produto; 400/800/1200 para cenas, animais e diagramas.
Uso: python3 scripts/gerar-webp.py  (a partir da raiz do projeto)"""
import os, glob
from PIL import Image

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
PASTAS = {
    'cortes': (400, 800), 'cortes-assados': (400, 800), 'brasa': (400, 800),
    'receitas': (400, 800), 'acompanhamentos': (400, 800),
    'temperos': (400, 800), 'mesa': (400, 800), 'selo': (400, 800),
    'cenas': (400, 800, 1200), 'animais': (400, 800, 1200),
    'diagramas/boi': (400, 800, 1200), 'diagramas/porco': (400, 800, 1200), 'diagramas/frango': (400, 800, 1200),
}

def gerar(pasta, larguras):
    src_dir = os.path.join(RAIZ, pasta); out = os.path.join(src_dir, 'web'); os.makedirs(out, exist_ok=True)
    n = 0
    for f in sorted(glob.glob(os.path.join(src_dir, '*.jpg')) + glob.glob(os.path.join(src_dir, '*.png'))):
        base = os.path.splitext(os.path.basename(f))[0]
        im = None
        for w in larguras:
            dst = os.path.join(out, '%s-%d.webp' % (base, w))
            if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(f):
                continue
            if im is None:
                im = Image.open(f); im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB')
            h = round(im.height * w / im.width)
            im.resize((w, h), Image.LANCZOS).save(dst, 'WEBP', quality=80 if w <= 400 else 76, method=6)
            n += 1
    print('%-18s %d arquivos novos' % (pasta, n))

if __name__ == '__main__':
    for p, l in PASTAS.items():
        gerar(p, l)
