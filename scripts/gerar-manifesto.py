#!/usr/bin/env python3
"""churrasquin — gera data/fotos.js: lista dos arquivos de imagem/vídeo que existem.
O app consulta window.FOTOS em vez de testar URLs (acaba com os 404 de detecção).
Uma foto entra no manifesto só se tiver as versões web/<nome>-400.webp e -800.webp.
Rode depois de scripts/gerar-webp.py: python3 scripts/gerar-manifesto.py"""
import os, glob, json

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
A = os.path.join(RAIZ, 'assets')

def web(pasta):
    d = os.path.join(A, pasta, 'web')
    nomes = {os.path.basename(f)[:-len('-400.webp')] for f in glob.glob(os.path.join(d, '*-400.webp'))}
    return sorted(n for n in nomes if os.path.exists(os.path.join(d, n + '-800.webp')))

F = {p: web(p) for p in ('cortes', 'cortes-assados', 'brasa', 'receitas', 'acompanhamentos', 'cenas', 'animais', 'temperos', 'mesa', 'selo')}
F['diagramas'] = sorted(a + '/' + n for a in ('boi', 'porco', 'frango') for n in web('diagramas/' + a))
# vídeos de topo por etapa: assets/video/etapas/<nome>-leve.{webm,mp4} (planejar, acougue, feira, brasa, receitas, mesa)
F['etapas'] = sorted(os.path.basename(f) for f in glob.glob(os.path.join(A, 'video', 'etapas', '*.webm')) + glob.glob(os.path.join(A, 'video', 'etapas', '*.mp4')) + glob.glob(os.path.join(A, 'video', 'etapas', 'web', '*.webp')))
F['video'] = sorted(os.path.basename(f) for f in glob.glob(os.path.join(A, 'video', '*.*')) + glob.glob(os.path.join(A, 'video', 'web', '*.webp')))

out = ('/* churrasquin — data/fotos.js (GERADO por scripts/gerar-manifesto.py; não edite à mão)\n'
       ' * Nomes-base das fotos com versões WebP em assets/<pasta>/web/<nome>-{400,800[,1200]}.webp. */\n'
       'window.FOTOS = ' + json.dumps(F, ensure_ascii=False, separators=(',', ':')) + ';\n')
open(os.path.join(RAIZ, 'data', 'fotos.js'), 'w', encoding='utf-8').write(out)
print({k: len(v) for k, v in F.items()})
