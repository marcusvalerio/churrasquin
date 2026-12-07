# Pacote 3 para o Muse

## Princípio da marca (vale para tudo)
O churrasquin faz parte do lifestyle do churrasco, como o copo de cerveja na mesa: está ali porque pertence àquele momento, seja um churrasco caríssimo ou um churrasco econômico de domingo. Nas imagens, cenas e no selo, a marca aparece de forma natural e presente (no celular sobre a mesa, no selo do stories, num detalhe da cena), nunca como anúncio forçado e nunca escondida. Nada de ostentação nem de cara de "churrasco de rico": é para todo mundo que acende a brasa.

Regras gerais: uma imagem por vez; nada de grade/colagem; sem marca d'água; salvar no repositório marcusvalerio/churrasquin, branch **main**, na pasta indicada, e confirmar com o link do commit.

---

## 1. Receitas (lembrete)
Todas as instruções estão em **docs/muse-receitas.md** (no main):
https://github.com/marcusvalerio/churrasquin/blob/main/docs/muse-receitas.md
- 25 receitas, DUAS imagens cada: o prato pronto e os ingredientes alinhados.
- Salvar em `assets/receitas/<arquivo>.jpg` e `assets/receitas/<arquivo>-ingredientes.jpg`.

---

## 2. Ícones da barra de navegação
Pasta: `assets/icones/nav/` · formato **SVG** (vetor) e também PNG 256×256 com fundo transparente.

Estilo (igual para os 5, e duas versões de cada):
- Grade 24×24, área útil 20×20, traço de 1,75 px com pontas e cantos arredondados, sem preenchimento na versão normal.
- Versão **ativa**: mesmo desenho com preenchimento sólido (onde fizer sentido) — para a aba selecionada.
- Uma cor só (preto #111111); o app aplica a cor.
- Desenho simples, reconhecível a 20 px, sem detalhes finos, sem texto, sem sombra, sem gradiente.
- Os 5 precisam parecer da mesma família (mesmo peso, mesmos raios, mesma proporção visual).

| Arquivo | Aba | Ideia do desenho |
|---|---|---|
| `inicio.svg` / `inicio-ativo.svg` | Início | casa simples ou grelha vista de frente com telhadinho (escolher o mais claro) |
| `planejar.svg` / `planejar-ativo.svg` | Planejar | prancheta/lista com um check, ou calendário com uma chama pequena |
| `cortes.svg` / `cortes-ativo.svg` | Cortes | uma peça de carne (bife com a faixa de gordura) — reconhecível como carne |
| `na-brasa.svg` / `na-brasa-ativo.svg` | Na brasa | chama sobre uma grelha (3 barras) |
| `receitas.svg` / `receitas-ativo.svg` | Receitas | tigela com colher, ou livro aberto |
| `lista.svg` / `lista-ativo.svg` | Lista (topo) | sacola de compras |

Antes de fazer os 12 arquivos, gere uma prancha única de prévia (só para aprovação, não vai pro app) com os 6 ícones lado a lado em 24 px e 96 px, normal e ativo: `assets/icones/nav/_previa.png`.

---

## 3. Selo de compartilhamento do churrasco (estilo "Strava")
Ideia: no fim do churrasco o app gera um selo com fundo TRANSPARENTE para a pessoa postar por cima da foto dela (stories). O app escreve os dados; do Muse precisamos da arte-base e dos ícones.

Pasta: `assets/selo/` · PNG com fundo transparente, 1080×1920 (stories) e 1080×1080 (quadrado).

Conteúdo que o app vai preencher (deixar espaço pensado para cada um):
- Título do churrasco: ex. "Churrasco de fim de ano"
- Local: ex. "Guaratiba · RJ"
- Data
- Número em destaque: HORAS DE BRASA (ex. "6h de brasa"). NÃO usar número de pessoas nem kg de carne.
- Cortes do dia (2 a 4 nomes, ex. "Picanha · Costela · Linguiça") — OPCIONAL: a pessoa escolhe se mostra ou não, então o layout precisa ficar bom com e sem essa linha.
- Assinatura "churrasquin": em proporção média, legível e identificável (não minúscula escondida, mas também não gritante); elegante, coerente com a estética clean do app.

Pedidos:
1. `selo-layout-stories.png` e `selo-layout-quadrado.png` — 3 propostas de layout, cada uma em duas versões (com a linha de cortes e sem ela) (fazer uma por vez, numerar -1, -2, -3), em branco puro com sombra leve (para ler sobre qualquer foto), tipografia sem serifa moderna, números grandes, ícones pequenos ao lado de cada dado, organização limpa e muito bem espaçada. Usar texto de exemplo acima.
2. Ícones do selo, mesmo estilo dos ícones de navegação, em branco, SVG + PNG transparente, pasta `assets/selo/icones/`: `pessoas`, `carne`, `brasa` (horas), `local`, `data`, `carvao`, `picanha` (peça), `trofeu` (opcional: "1º churrasco", "10º churrasco").
3. 4 "conquistas" (medalhas simples em linha branca) para aparecer no selo: `primeiro-churrasco`, `mestre-da-costela` (assou costela 6 h+), `turma-grande` (20+ pessoas), `madrugada` (brasa acesa depois das 22h).

---

## 4. Símbolo: o "c" feito de carne
Resgatar a ideia do "c" no espeto, mas construído com carne de verdade, de forma elegante (não grosseira, não cartum): como se alguém tivesse arrumado peças reais sobre a pedra formando a letra "c".
Pasta: `assets/simbolo/` · fundo pedra clara (mesmo das fotos de cortes) E versão com fundo transparente; 2048×2048; vista de cima ou 3/4 suave.

Fazer uma por vez, 4 propostas:
1. `c-costelas.png` — duas tiras de costela (ossos retos, SEM dobrar osso) posicionadas em ângulo formando o "c".
2. `c-picanha.png` — fatias de picanha com capa de gordura dispostas em arco formando o "c".
3. `c-espeto.png` — o "c" formado pelas peças de carne num espeto de inox curvo/posicionado, com o espeto atravessando como no símbolo antigo.
4. `c-linguica.png` — gomos de linguiça formando o arco do "c" (opção mais simples e legível).

Requisitos: o "c" precisa ser lido na hora, inclusive pequeno (ícone de app); composição limpa e simétrica; luz suave de estúdio; sem texto; sem mãos.
Depois da escolha, faremos a versão vetorial/simplificada para ícone.
