# Imagens de cortes para gerar no Muse

## Padrão (igual para todas, para a vitrine ficar consistente)

> Foto de produto de [CORTE], peça crua isolada, sobre fundo neutro cinza-claro levemente texturizado (pedra clara), vista 3/4 de cima a ~35°, luz de estúdio suave vinda da esquerda, sombra curta e macia, sem tábua, sem tempero, sem mãos, sem texto, carne centralizada ocupando ~70% do quadro, realista, nítida, 2048×2048, formato quadrado.

- Mesmo fundo, mesma luz, mesmo ângulo e mesma escala em todas.
- Sem marca d'água, sem logotipo de frigorífico.
- Entregar em `assets/cortes/<id>.jpg` (o `<id>` é a primeira coluna abaixo).

## Lista (32 imagens)

Alguns cortes do app são a mesma peça com nome de outro país; uma foto serve para todos os nomes da linha.

### Boi
| id do arquivo | Corte | Também serve para | Detalhe para o prompt |
|---|---|---|---|
| picanha | Picanha inteira | — | formato triangular, capa de gordura branca grossa em cima |
| maminha | Maminha | colita-de-cuadril, tri-tip | peça em gota/triângulo, fibras visíveis |
| fraldinha | Fraldinha | — | peça achatada, fibras longas e abertas |
| vazio | Vazio | — | manta larga e fina com fibras longas |
| contrafile | Contrafilé (peça) | bife-de-chorizo, ny-strip, entrecot | bloco com faixa de gordura numa borda |
| ancho | Bife ancho | ojo-de-bife, ribeye | bife grosso redondo, muito marmoreio, olho de gordura no centro |
| file-mignon | Filé-mignon | — | medalhão alto, magro |
| alcatra | Alcatra (miolo) | — | bloco magro, fibras curtas |
| cupim | Cupim | — | bloco arredondado, gordura entremeada |
| costela | Costela ripa | — | bloco com ossos e camadas de carne e gordura |
| costela-minga | Costela minga | — | ponta da costela, mais carne e menos osso |
| costela-janela | Costela janela | — | peça larga com ossos longos aparentes |
| acem | Acém | — | peça grande, magra |
| peito | Peito | — | peça com camada de gordura |
| ponta-de-peito | Ponta de peito | — | peça com bastante capa de gordura |
| entrana | Entraña (diafragma) | — | tira longa e fina, membrana fina |
| tira-de-asado | Tira de asado | — | tira estreita com 3–4 discos de osso cortado |
| matambre | Matambre | — | manta fina e larga |
| t-bone | T-bone | porterhouse | bife com osso em T |
| tomahawk | Tomahawk | — | bife grosso com osso longo exposto |
| flat-iron | Flat iron | — | bife retangular uniforme |
| denver | Denver steak | — | bife marmorizado do acém |
| short-rib | Short rib | — | pedaços curtos com osso |

### Porco
| id do arquivo | Corte | Também serve para | Detalhe |
|---|---|---|---|
| panceta | Panceta / barriga | pancetta-suina | camadas de carne e gordura com pele |
| costelinha-suina | Costelinha | — | ripa com ossos |
| lombo-suino | Lombo | — | peça cilíndrica rosada, capa fina |
| copa-lombo | Copa-lombo | — | peça marmorizada |
| linguica-toscana | Linguiça toscana | salsichao, chorizo | gomos crus, um cortado mostrando o recheio |
| morcilla | Morcilla | — | gomo escuro em ferradura |

### Cordeiro e frango
| id do arquivo | Corte | Detalhe |
|---|---|---|
| carre-cordeiro | Carré de cordeiro | ossos limpos e alinhados |
| pernil-cordeiro | Pernil de cordeiro | peça inteira com osso |
| coxa-sobrecoxa | Coxa e sobrecoxa | com pele |
| asa-frango | Asa (meio da asa) | com pele |
| coracao-frango | Coraçãozinho | um punhado pequeno |

Se quiser economizar, faça primeiro os 10 mais usados: picanha, fraldinha, maminha, contrafile, ancho, costela, cupim, linguica-toscana, coxa-sobrecoxa, coracao-frango.

## Vídeo da abertura
Pasta: `assets/video/`. Ideal: vertical 1080×1920, 6–10 s, loop sem corte, sem texto, e uma versão leve (até ~3 MB, H.264/MP4 e WebM) para celular.
