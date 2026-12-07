/* churrasquin — data/alem.js
 * "Além da carne": o que vai pra brasa junto (legumes, frutas, queijos, pão), temperos e molhos.
 * Campos:
 *   id, nome, cat: 'brasa' (vai pra brasa) | 'tempero' | 'molho' | 'fogo'
 *   tempo: minutos na brasa (só cat 'brasa'); zona: onde fica na grelha
 *   porPessoa: [quantidade, unidade] por adulto (criança conta meia)
 *   foto: nome-base em assets/acompanhamentos/web/<foto>-400|800.webp (sem foto: placeholder)
 *   match: palavras que ligam o item a ingredientes de receita
 *   auto: true quando a quantidade já sai do cálculo do plano (carvão, sal grosso)
 * Estado pronto na brasa: se existir assets/acompanhamentos/<id>-brasa.jpg, o app troca a foto.
 * Conteúdo de culinária geral, sem medição. */
(function () {
  function a(id, nome, cat, o) { o = o || {}; o.id = id; o.nome = nome; o.cat = cat; return o; }
  window.ALEM = [
    a('pao-de-alho', 'Pão de alho', 'brasa', { tempo: 10, zona: 'Borda, brasa média; vire a cada 2 min', porPessoa: [1, 'unid.'], foto: 'pao-de-alho-pre-assado', match: ['pão francês', 'pão de alho'], dica: 'Embrulhe em papel-alumínio nos primeiros 5 min e abra para dourar.' }),
    a('alho-azeite', 'Alho com azeite', 'brasa', { tempo: 30, zona: 'Canto, brasa fraca, em papel-alumínio', porPessoa: [0.25, 'cabeça'], match: ['cabeça de alho', 'cabeças de alho'], dica: 'Corte a tampa da cabeça, regue com azeite e sal grosso e feche no alumínio. Pronto quando os dentes amassam com o garfo.' }),
    a('abacaxi', 'Abacaxi', 'brasa', { tempo: 15, zona: 'Espeto, 1 palmo, brasa forte', porPessoa: [0.12, 'unid.'], match: ['abacaxi'], dica: 'Fatias grossas com canela e açúcar mascavo. Sai quando caramelizar nas pontas.' }),
    a('banana-da-terra', 'Banana-da-terra', 'brasa', { tempo: 15, zona: 'Grelha, brasa média, com casca', porPessoa: [0.5, 'unid.'], match: ['banana-da-terra', 'bananas-da-terra', 'banana'], dica: 'Com casca até ela ficar preta; abra e finalize com queijo ou canela.' }),
    a('cebola', 'Cebola', 'brasa', { tempo: 40, zona: 'Direto na brasa ou na borda, com casca', porPessoa: [0.3, 'unid.'], match: ['cebola'], dica: 'Inteira com casca no meio do carvão; a casca queima e o miolo fica doce.' }),
    a('pimentao', 'Pimentão', 'brasa', { tempo: 15, zona: 'Grelha, brasa forte, virando', porPessoa: [0.2, 'unid.'], match: ['pimentão', 'pimentões'], dica: 'Deixe a pele tostar, abafe num pote e descasque.' }),
    a('milho', 'Milho', 'brasa', { tempo: 20, zona: 'Grelha, brasa média, girando', porPessoa: [0.5, 'espiga'], match: ['milho'], dica: 'Cozido antes, só 8 min para tostar. Manteiga e sal no fim.' }),
    a('abobrinha', 'Abobrinha', 'brasa', { tempo: 8, zona: 'Grelha, brasa forte', porPessoa: [0.2, 'unid.'], match: ['abobrinha'], dica: 'Fatias de 1 cm no comprido, azeite e sal só na hora de servir.' }),
    a('berinjela', 'Berinjela', 'brasa', { tempo: 25, zona: 'Direto na brasa, inteira', porPessoa: [0.15, 'unid.'], match: ['berinjela'], dica: 'Inteira até murchar e a casca carbonizar; a polpa vira pasta defumada.' }),
    a('cogumelo', 'Cogumelo', 'brasa', { tempo: 10, zona: 'Espeto ou grelha, brasa média', porPessoa: [60, 'g'], match: ['cogumelo', 'champignon'], dica: 'Paris ou portobello, com manteiga de alho na cavidade.' }),
    a('tomate', 'Tomate', 'brasa', { tempo: 10, zona: 'Grelha, brasa média, corte pra cima', porPessoa: [0.4, 'unid.'], match: ['tomate', 'tomates'], dica: 'Meio tomate com sal e orégano; vira molho rústico ou vinagrete defumado.' }),
    a('batata', 'Batata', 'brasa', { tempo: 45, zona: 'Na brasa, em papel-alumínio', porPessoa: [0.5, 'unid.'], match: ['batata'], dica: 'Embrulhada no alumínio, entra com a costela; pronta quando o palito entra sem esforço.' }),
    a('mandioca', 'Mandioca', 'brasa', { tempo: 15, zona: 'Grelha, brasa forte (já cozida)', porPessoa: [100, 'g'], match: ['mandioca'], dica: 'Cozinhe antes até abrir, depois só doure na grelha com manteiga.' }),
    a('espetinho-queijo-coalho', 'Queijo coalho', 'brasa', { tempo: 6, zona: 'Espeto, 1 palmo, brasa forte', porPessoa: [1, 'espeto'], foto: 'espetinho-queijo-coalho-cru', match: ['queijo coalho', 'queijo de coalho'], dica: 'Brasa bem forte e perto: dourou, virou. Longe demais ele derrete.' }),
    a('provoleta', 'Provoleta', 'brasa', { tempo: 8, zona: 'Grelha ou frigideira de ferro, brasa forte', porPessoa: [0.25, 'disco'], match: ['provolone'], dica: 'Disco de 1,5 cm gelado direto na grelha quente; orégano e pimenta por cima.' }),
    a('espetinho-romeu-julieta-bacon', 'Romeu e Julieta com bacon', 'brasa', { tempo: 6, zona: 'Espeto, brasa média', porPessoa: [0.5, 'espeto'], foto: 'espetinho-romeu-julieta-bacon-cru', match: ['goiabada'], dica: 'Queijo coalho e goiabada enrolados no bacon; sai quando o bacon estalar.' }),
    a('carvao', 'Carvão', 'fogo', { porPessoa: [0, 'kg'], auto: true, match: ['carvão'], dica: 'Calculado no plano pela carne e pela duração. Prefira saco com pedaços grandes e pouco pó.' }),
    a('sal-grosso', 'Sal grosso', 'tempero', { porPessoa: [0, 'kg'], auto: true, match: ['sal grosso'], dica: 'Calculado no plano. Sal grosso na hora de ir pra brasa, bata o excesso antes de fatiar.' }),
    a('sal-parrilla', 'Sal de parrilla', 'tempero', { porPessoa: [8, 'g'], foto: 'sal-parrilla', match: ['sal de parrilla'], dica: 'Grão médio, entre o grosso e o fino. Bom para bifes que passam pouco tempo no fogo.' }),
    a('chimichurri', 'Chimichurri', 'molho', { porPessoa: [25, 'ml'], match: ['chimichurri'], dica: 'Melhor feito na véspera. Serve à mesa, não vai pra brasa.' }),
    a('fumaca-em-po', 'Fumaça em pó', 'tempero', { porPessoa: [1, 'g'], match: ['fumaça'], dica: 'Pouquinho dá muito sabor. Use em carne de panela ou no barbecue, não na peça que já vai pra brasa.' }),
    a('dry-rub', 'Dry rub', 'tempero', { porPessoa: [10, 'g'], match: ['dry rub', 'páprica'], dica: 'Açúcar mascavo, páprica defumada, sal, alho e pimenta. Para costela suína e peito em fogo lento.' }),
    a('barbecue', 'Barbecue', 'molho', { porPessoa: [30, 'ml'], match: ['barbecue', 'ketchup'], dica: 'Pincele só nos últimos 10 min: o açúcar queima rápido.' }),
    a('molho-ingles', 'Molho inglês', 'molho', { porPessoa: [5, 'ml'], match: ['molho inglês'], dica: 'Na marinada de fraldinha e acém ou no barbecue caseiro.' })
  ];
  window.ALEM_CAT = { brasa: 'Vai pra brasa', tempero: 'Tempero', molho: 'Molho', fogo: 'Pro fogo' };
})();
