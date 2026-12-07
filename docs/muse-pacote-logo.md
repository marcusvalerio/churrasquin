# Pacote LOGO para o Muse — o "c" de picanha

Referência obrigatória para tudo deste pacote:
**assets/simbolo/c-picanha-referencia.jpg** (no branch main) — fatias de picanha no ponto, com capa de gordura dourada, formando a letra "c" sobre pedra clara.

Princípio da marca: o churrasquin faz parte do lifestyle do churrasco, como o copo de cerveja na mesa — presente e natural, nunca forçado, para qualquer churrasco (caro ou econômico).

Regras gerais: um arquivo por vez; nada de grade/colagem (exceto onde pedido "prancha"); sem marca d'água; manter SEMPRE o mesmo desenho do "c" (mesmo arco, mesmo número e inclinação das fatias, mesma abertura); salvar no repositório marcusvalerio/churrasquin, branch **main**, na pasta indicada, e confirmar com o link do commit.

---

## 1. O "c" em carne (fotográfico)
Pasta: `assets/simbolo/foto/` · 2048×2048

1. `c-carne-pedra.jpg` — versão final refinada da referência: as duas pontas do "c" equilibradas (terminando de forma parecida), espaço uniforme entre as fatias, "c" centralizado com margem igual em volta.
2. `c-carne-transparente.png` — o mesmo "c", fundo TRANSPARENTE (recorte limpo, com sombra suave opcional numa camada separada `c-carne-sombra.png`).
3. `c-carne-cru.jpg` — o mesmo "c" feito de fatias de picanha CRUA (mesma posição), para usar no par cru/brasa.

## 2. O "c" em vetor (logotipo)
Pasta: `assets/simbolo/vetor/` · **SVG de verdade** (caminhos vetoriais, sem imagem embutida) + PNG 2048×2048 transparente

Construção: cada fatia vira uma forma chapada; a capa de gordura vira uma faixa separada por um pequeno vão em cada fatia, para continuar lendo como picanha mesmo em uma cor. Formas limpas, curvas suaves, sem textura.

1. `c-preto.svg` — preto #111111, versão principal.
2. `c-branco.svg` — branco #FFFFFF (para usar sobre foto, vídeo e cor escura).
3. `c-duas-cores.svg` — carne em vermelho-carne e gordura em creme (cores naturais, não saturadas).
4. `c-brasa.svg` — monocromático na cor brasa (#B8410F).
5. `c-verde.svg` — monocromático no verde folha (#24521F).
6. `c-icone.svg` — versão SIMPLIFICADA para tamanhos pequenos: menos fatias (5 a 6), mais grossas, sem faixa fina de gordura se ela sumir pequena; precisa ser lida como "c" a 16 px.

Prancha de conferência (só para aprovação): `_prancha-vetor.png` com todas as versões lado a lado em 16, 32, 64, 256 e 1024 px, sobre fundo claro e escuro.

## 3. Logo completo (símbolo + nome)
Pasta: `assets/simbolo/logo/` · SVG + PNG transparente

O nome "churrasquin" em letras minúsculas, sem serifa moderna (estilo Inter, peso semibold), bem espaçado.
1. `logo-horizontal-preto.svg` — "c" à esquerda + nome à direita.
2. `logo-vertical-preto.svg` — "c" em cima, nome embaixo, centralizados.
3. `logo-horizontal-branco.svg` e `logo-vertical-branco.svg`.
4. `logo-so-nome-preto.svg` e `logo-so-nome-branco.svg`.
Proporção: altura do "c" ≈ 1,6× a altura das letras minúsculas; espaço entre "c" e nome = largura de uma fatia. Área de proteção em volta = metade da altura do "c".

## 4. Ícone do app
Pasta: `assets/simbolo/app/` · PNG 1024×1024 (sem transparência, cantos retos — o sistema arredonda) + SVG
1. `icone-claro.png` — `c-icone` preto sobre fundo pedra clara (#EEEBE4).
2. `icone-escuro.png` — `c-icone` branco sobre grafite (#2B2F31).
3. `icone-foto.png` — o "c" em carne (foto) recortado sobre fundo pedra clara, para teste (pode não ler pequeno).
Prancha de conferência `_prancha-icone.png`: os 3 ícones numa tela de celular entre outros apps, em 60, 40 e 29 px.

## 5. O "c" na churrasqueira (lifestyle)
Pasta: `assets/simbolo/cena/` · mesma parrilla de inox, jardim e luz de dia do primeiro vídeo (assets/video e cenas de referência), 1600×2000 (4:5)
1. `c-na-grelha.jpg` — as fatias de picanha formando o "c" sobre a grelha da parrilla, brasa embaixo, jardim ao fundo desfocado.
2. `c-na-tabua.jpg` — o "c" montado sobre uma tábua de madeira ao lado da parrilla, mesa de quintal.
3. `c-gravado-tabua.jpg` — o logo vetorial (preto) gravado a fogo numa tábua de madeira, sobre a bancada da churrasqueira.
4. `c-avental.jpg` — avental de lona clara com o logo horizontal em preto, pendurado na parrilla.
5. `c-celular-mesa.jpg` — celular sobre a mesa do quintal com o ícone do app na tela, carne e copo ao lado (lifestyle natural).

## 6. Vídeo: o "c" sendo montado
Pasta: `assets/video/`
```
Vídeo realista, câmera fixa de cima (90°), mesmo fundo de pedra clara e luz da referência.
1. Entra uma tábua de madeira com picanha assada fatiada (capa de gordura dourada, centro rosado).
2. A mão de um homem (só mão e antebraço, sem rosto, sem anel, sem relógio) inclina a tábua e, num movimento contínuo em arco, desliza as fatias para a pedra formando a letra "c".
3. A tábua sai; as fatias ficam formando o "c" idêntico à referência; segurar o quadro final 1,5 s.
Realismo: fatias mantêm forma e quantidade (não se multiplicam, não se deformam, não atravessam a tábua); leve vapor no início; movimento natural.
Sem texto, sem logo, sem música. 4–6 s.
```
Arquivos: `c-picanha-quadrado.mp4` (1080×1080), `c-picanha-vertical.mp4` (1080×1920) e versões `-leve` (até 3 MB).

---

Ordem sugerida: 1.1 → 2 (prancha-vetor para aprovação) → 3 → 4 → 1.2/1.3 → 5 → 6.
