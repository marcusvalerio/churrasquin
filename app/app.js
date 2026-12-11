/* churrasquin — app/app.js
 * App de página única (hash router), sem libs. Fluxo: planejar -> comprar -> assar.
 * Dados: window.CORTES, APETITE (data/cortes.js), RECEITAS (data/receitas.js), ALEM (data/alem.js), MAPA (data/mapa.js).
 * Estado salvo em localStorage ('churrasquin.v2'); lembranças via window.Memorias (app/memorias.js).
 *
 * SELOS DE PREÇO (por tercis do preço médio estimado R$/kg dos cortes, (min+max)/2):
 *   ordena os preços médios; T1 = valor no índice floor(n/3), T2 = no índice floor(2n/3).
 *   $ Econômico: média <= T1 · $$ Médio: T1 < média <= T2 · $$$ Nobre: média > T2.
 *   Com os dados atuais (45 cortes): T1 = R$ 37,50, T2 = R$ 65 -> 16 / 16 / 13 cortes.
 */
(function () {
  'use strict';
  var C = window.CORTES || [], R = window.RECEITAS || [], A = window.ALEM || [], AP = window.APETITE, MAPA = window.MAPA || { ANI: {}, REG: {} };
  var byId = {}, rById = {}, aById = {};
  C.forEach(function (c) { byId[c.id] = c; });
  R.forEach(function (r) { rById[r.id] = r; });
  A.forEach(function (a) { aById[a.id] = a; });
  var RM = matchMedia('(prefers-reduced-motion: reduce)');
  var ANIMAL = { boi: 'Boi', porco: 'Porco', cordeiro: 'Cordeiro', frango: 'Frango' };
  var ESPECIE = { boi: 'Bovino', porco: 'Suíno', cordeiro: 'Ovino', frango: 'Frango' };
  var CAT = { nobre: 'Nobre', tradicional: 'Tradicional', steak: 'Steak', popular: 'Popular', miudo: 'Miúdo' };
  var FOTO = { 'colita-de-cuadril': 'maminha', 'tri-tip': 'maminha', 'ojo-de-bife': 'ancho', ribeye: 'ancho', 'bife-de-chorizo': 'contrafile', 'ny-strip': 'contrafile', entrecot: 'contrafile', porterhouse: 't-bone', salsichao: 'linguica-toscana', chorizo: 'linguica-toscana', 'pancetta-suina': 'panceta', 'asa-frango': 'tulipa-frango' };
  function fotoDe(c) { return FOTO[c.id] || c.id; }
  /* nome curto para listas e cards (cabe numa linha); a ficha mostra o nome completo */
  var CURTO = { 'espetinho-romeu-julieta-bacon': 'Romeu e Julieta' };
  function curto(x) { return CURTO[x.id] || String(x.nome).replace(/\s*\(.*\)\s*$/, ''); }

  /* ---------- utilitários ---------- */
  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
  function ico(n) { return '<svg aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }
  function nf(x, d) { return x.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function kg(g) { return nf(g / 1000, g < 10000 ? 2 : 1) + ' kg'; }
  function brl(v) { return 'R$ ' + Math.round(v).toLocaleString('pt-BR'); }
  function pad(n) { return String(n).padStart(2, '0'); }
  /* hora 24 h própria: sempre HH:MM, independente do locale do aparelho */
  function hm(min) { min = ((Math.round(min) % 1440) + 1440) % 1440; return pad(Math.floor(min / 60)) + ':' + pad(min % 60); }
  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }

  /* ---------- selos de preço ---------- */
  function media(c) { return c.precoKg ? (c.precoKg.min + c.precoKg.max) / 2 : null; }
  var PRECOS = C.map(media).filter(function (x) { return x != null; }).sort(function (a, b) { return a - b; });
  var T1 = PRECOS[Math.floor(PRECOS.length / 3)] || 40, T2 = PRECOS[Math.floor(PRECOS.length * 2 / 3)] || 65;
  var SELO = { 1: ['$', 'Econômico'], 2: ['$$', 'Médio'], 3: ['$$$', 'Nobre'] };
  function seloDe(c) { var m = media(c); if (m == null) return 2; return m <= T1 ? 1 : m <= T2 ? 2 : 3; }
  function seloHTML(c) { var s = seloDe(c); return '<span class="selo s' + s + '" title="R$ ' + c.precoKg.min + '–' + c.precoKg.max + '/kg (estimativa)"><b>' + SELO[s][0] + '</b>' + SELO[s][1] + '</span>'; }

  /* ---------- tempo de brasa em minutos (do texto do corte) ---------- */
  function minutos(c) {
    if (c.tempo && typeof c.tempo === 'number') return c.tempo;
    var t = (c.tempo || '').split(';')[0];
    var m = t.match(/(\d+(?:,\d+)?)\s*(?:-|a|–)\s*(\d+(?:,\d+)?)\s*(min|h)/) || t.match(/(\d+(?:,\d+)?)\s*()(min|h)/);
    if (!m) return 30;
    var v = parseFloat((m[2] || m[1]).replace(',', '.'));
    return Math.min(600, Math.round(m[3] === 'h' ? v * 60 : v));
  }

  /* ---------- estado ---------- */
  var KEY = 'churrasquin.v2';
  var DEF = { adultos: 10, criancas: 2, ap: 'confortavel', dur: 4, incluir: null, sel: {}, alem: {}, recs: {}, hora: 13 * 60, check: {}, extra: [], timers: {}, aba: 'carnes', filtro: 'todos', selo: 0, q: '', rcat: 'todas', last: 'picanha', cc: { nome: '', local: '', cortes: true }, brasa0: 0, sol: true };
  var S = (function () { try { var s = JSON.parse(localStorage.getItem(KEY)); return Object.assign({}, DEF, s || {}); } catch (e) { return Object.assign({}, DEF); } })();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  /* ---------- plano ---------- */
  function brasaAlemIds() {
    var ids = {};
    if (S.incluir) Object.keys(S.alem).forEach(function (id) { if (aById[id]) ids[id] = 'você'; });
    Object.keys(S.recs).forEach(function (rid) { var r = rById[rid]; if (r && r.brasa) r.brasa.forEach(function (id) { if (aById[id] && !ids[id]) ids[id] = r.nome; }); });
    return ids;
  }
  function qtdAlem(a, por) {
    var q = a.porPessoa[0] * por, un = a.porPessoa[1];
    if (un === 'g' || un === 'ml') { q = Math.ceil(q / 50) * 50; return q >= 1000 ? nf(q / 1000, 1) + (un === 'g' ? ' kg' : ' L') : q + ' ' + un; }
    q = Math.max(1, Math.ceil(q - 0.05));
    var plural = { 'unid.': 'unid.', 'cabeça': 'cabeças', espiga: 'espigas', espeto: 'espetos', disco: 'discos' };
    return q + ' ' + (q > 1 ? (plural[un] || un) : un);
  }
  function plano() {
    var DF = { 2: 0.85, 4: 1, 6: 1.2 }[S.dur] || 1;
    var por = S.adultos + 0.5 * S.criancas, g = AP[S.ap].gramas * DF;
    var ids = Object.keys(S.sel).filter(function (i) { return byId[i]; });
    var sw = ids.reduce(function (s, i) { return s + S.sel[i]; }, 0) || 1;
    var linhas = ids.map(function (id) {
      var c = byId[id], serv = por * g * S.sel[id] / sw;
      var cru = Math.max(100, Math.ceil(serv / (c.rendimento || 0.7) / 50) * 50);
      return { c: c, g: cru, r: cru / 1000 * (media(c) || 40), min: minutos(c) };
    });
    var tg = linhas.reduce(function (s, l) { return s + l.g; }, 0), tr = linhas.reduce(function (s, l) { return s + l.r; }, 0);
    var carvao = tg ? Math.max(3, Math.ceil((tg / 1000 + S.dur * 1.5) / 3) * 3) : Math.ceil(S.dur * 1.5 / 3) * 3;
    var sal = Math.max(0.5, Math.ceil(tg / 1000 / 5 * 2) / 2);
    var gelo = Math.ceil(por * S.dur * 0.4 / 5) * 5;
    var am = brasaAlemIds();
    var alem = Object.keys(am).map(function (id) { var a = aById[id]; return { a: a, de: am[id], q: a.auto ? null : qtdAlem(a, por), min: a.tempo || 0 }; });
    return { por: por, linhas: linhas, tg: tg, tr: tr, carvao: carvao, sal: sal, gelo: gelo, porPessoa: por ? Math.round(tg / por) : 0, alem: alem };
  }
  /* itens que vão pra brasa (carne + além da carne), mais lento primeiro */
  function itensBrasa(p) {
    var it = p.linhas.map(function (l) { return { id: l.c.id, k: 'c', nome: l.c.nome, min: l.min, info: kg(l.g), dica: l.c.brasa ? l.c.brasa.split('.')[0] : l.c.ponto }; });
    p.alem.forEach(function (x) { if (x.a.cat === 'brasa' && x.min) it.push({ id: x.a.id, k: 'a', nome: x.a.nome, min: x.min, info: x.q, dica: x.a.zona }); });
    return it.sort(function (a, b) { return b.min - a.min; });
  }
  function timeline() {
    var p = plano(), T = S.hora, ev = [], it = itensBrasa(p);
    var maxc = it.reduce(function (m, l) { return Math.max(m, l.min); }, 0);
    ev.push({ t: T - maxc - 10 - 40, tipo: 'fire', n: 'Acender o carvão', s: '~' + p.carvao + ' kg · 30–40 min até cobrir de cinza' });
    it.forEach(function (l) {
      ev.push({ t: T - l.min - 10, n: l.nome + ' entra', s: (l.info ? l.info + ' · ' : '') + l.min + ' min · ' + (l.dica || ''), id: l.id, k: l.k, fase: 'entra' });
      if (l.min >= 6) ev.push({ t: T - 10 - Math.round(l.min / 2), tipo: 'vira', n: 'Virar ' + l.nome, s: 'na metade do tempo', id: l.id, k: l.k, fase: 'vira' });
    });
    if (it.length) ev.push({ t: T - 10, n: 'Tudo descansa', s: '5–10 min fora do fogo, corte contra a fibra' });
    var sv = p.linhas.map(function (l) { return l.c; }).filter(function (c) { return phServido(c).src; })[0];
    ev.push({ t: T, tipo: 'serve', n: 'Servir', s: nf(p.por, p.por % 1 ? 1 : 0) + ' porções', serv: sv });
    return ev.sort(function (a, b) { return a.t - b.t; });
  }
  function fmtQ(q, un) {
    if (/unid|dente|ma[cç]o|folha|lata|garrafa/.test(un)) return nf(Math.ceil(q - 0.05), 0) + ' ' + un;
    if (/colher|x[ií]cara|copo/.test(un)) { q = Math.ceil(q * 2) / 2; return nf(q, q % 1 ? 1 : 0) + ' ' + un; }
    if (un === 'g' && q >= 1000) return nf(q / 1000, 2) + ' kg';
    if (un === 'ml' && q >= 1000) return nf(q / 1000, 2) + ' L';
    var d = q < 10 && q % 1 ? 1 : 0; if (un === 'g' || un === 'ml') { q = Math.ceil(q / 10) * 10; d = 0; }
    return nf(q, d) + ' ' + un;
  }
  function lista() {
    var p = plano(), it = [];
    p.linhas.forEach(function (l) { it.push({ k: 'c-' + l.c.id, g: 'Açougue', n: l.c.nome, q: kg(l.g), ph: phCorte(l.c) }); });
    p.alem.forEach(function (x) { if (x.a.auto) return; it.push({ k: 'a-' + x.a.id, g: x.a.cat === 'brasa' ? 'Além da carne' : x.a.cat === 'mesa' ? 'Pra mesa' : 'Temperos e molhos', n: x.a.nome, q: x.q, ph: phAlem(x.a) }); });
    it.push({ k: 'carvao', g: 'Fogo e gelo', n: 'Carvão', q: p.carvao + ' kg' });
    it.push({ k: 'sal', g: 'Fogo e gelo', n: 'Sal grosso', q: nf(p.sal, p.sal % 1 ? 1 : 0) + ' kg' });
    it.push({ k: 'gelo', g: 'Fogo e gelo', n: 'Gelo', q: p.gelo + ' kg' });
    Object.keys(S.recs).forEach(function (rid) {
      var r = rById[rid]; if (!r) return;
      r.ingredientes.forEach(function (x, i) { it.push({ k: 'r-' + rid + '-' + i, g: 'Mercado · ' + r.nome, n: x.item, q: x.q == null ? x.un : fmtQ(x.q * p.por / r.rende, x.un) }); });
    });
    S.extra.forEach(function (e) { it.push({ k: 'x-' + e, g: 'Outros', n: e, q: '', x: true }); });
    return it;
  }
  function faltam() { var p = plano(); if (!p.linhas.length && !p.alem.length) return 0; return lista().filter(function (x) { return !S.check[x.k]; }).length; }

  /* ---------- fotos ----------
   * Manifesto data/fotos.js (scripts/gerar-manifesto.py) diz o que existe: nada de testar URL (zero 404).
   * Cada foto tem versões assets/<pasta>/web/<nome>-{400,800[,1200]}.webp; os originais ficam intocados.
   * Uso das fotos de corte:
   *   cortes/          cru sobre pedra (catálogo, listas, estado "cru" e "na brasa")
   *   cortes-assados/  mesmo enquadramento do cru, já assado: estado "pronto" nos timers e na linha do tempo
   *                    (num thumb de 36–44 px, manter o enquadramento faz a mudança de estado ler na hora)
   *   brasa/           fatiado na tábua = "servido": 3º slide da ficha e o evento "Servir" da linha do tempo,
   *                    onde o que importa é a carne cortada na mesa, não a peça inteira. */
  var FT = {};
  Object.keys(window.FOTOS || {}).forEach(function (k) { FT[k] = {}; window.FOTOS[k].forEach(function (n) { FT[k][n] = 1; }); });
  function tem(p, n) { return !!(FT[p] && FT[p][n]); }
  function foto(p, n, alt, nome, ws, r, key) { return tem(key ? key[0] : p, key ? key[1] : n) ? { src: 'assets/' + p + '/web/' + n, alt: alt, nome: nome, ws: ws, r: r } : { nome: nome }; }
  function phCorte(c) { return foto('cortes', fotoDe(c), c.nome + ' crua sobre pedra clara', c.nome); }
  function phAssado(c) { return foto('cortes-assados', fotoDe(c), c.nome + ' assada', c.nome); }
  function phServido(c) { return foto('brasa', fotoDe(c), c.nome + ' fatiada na tábua', c.nome); }
  /* além da carne sem foto própria usa a foto da receita que o leva */
  var ALEM_REC = { 'alho-azeite': 'alho-confitado-brasa', abacaxi: 'abacaxi-canela', 'banana-da-terra': 'banana-brasa-doce', milho: 'milho-manteiga', batata: 'batata-brasa', mandioca: 'mandioca-manteiga', provoleta: 'provoleta', chimichurri: 'chimichurri', barbecue: 'molho-barbecue', abobrinha: 'legumes-brasa', berinjela: 'legumes-brasa', pimentao: 'legumes-brasa', cebola: 'legumes-brasa', cogumelo: 'legumes-brasa', tomate: 'vinagrete-brasa' };
  function phAlem(a) {
    var pa = a.pasta || 'acompanhamentos';
    if (a.foto && tem(pa, a.foto)) return foto(pa, a.foto, a.nome, a.nome);
    if (ALEM_REC[a.id]) return foto('receitas', ALEM_REC[a.id], a.nome, a.nome);
    return { nome: a.nome };
  }
  function alemBrasaNome(a) { return a.foto && !a.pasta ? a.foto.replace(/-(cru|pre-assado)$/, '') + '-brasa' : ''; }
  function phAlemPronto(a) { var n = alemBrasaNome(a); return tem('acompanhamentos', n) ? foto('acompanhamentos', n, a.nome + ' na brasa', a.nome) : phAlem(a); }
  /* r.fotoPasta: receitas sem foto própria usam a foto de assets/mesa ou assets/temperos */
  function phRec(r) { return foto(r.fotoPasta || 'receitas', r.foto || '', r.nome + ' — prato pronto', r.nome); }
  function temRec(r) { return !!r.foto && tem(r.fotoPasta || 'receitas', r.foto); }
  function rThumb(r) { return temRec(r) ? '<span class="rth">' + ph(Object.assign(phRec(r), { alt: '' }), 400, false, '72px') + '</span>' : '<span class="rth none" aria-hidden="true">' + esc(r.nome.charAt(0)) + '</span>'; }
  function phCena(n, alt) { return foto('cenas', n, alt || '', alt || '', [400, 800, 1200], 1.25); }
  /* ph(o, size, eager, sizes): size = largura do src padrão; o.r = altura/largura; o.ws = larguras do srcset */
  function ph(o, size, eager, sizes) {
    if (!o.src) return '<span class="ph none" role="img" aria-label="' + esc(o.nome) + ' (sem foto)"><span aria-hidden="true">' + esc(o.nome) + '</span></span>';
    var w = size || 400, ws = o.ws || [400, 800];
    var set = ws.map(function (x) { return o.src + '-' + x + '.webp ' + x + 'w'; }).join(', ');
    return '<span class="ph"><img src="' + o.src + '-' + w + '.webp" srcset="' + set + '" sizes="' + (sizes || (w >= 800 ? '(min-width:1000px) 440px, 100vw' : '160px')) + '" width="' + w + '" height="' + Math.round(w * (o.r || 1)) + '" alt="' + esc(o.alt == null ? o.nome : o.alt) + '" ' + (eager ? 'fetchpriority="high"' : (JA[o.src] ? '' : 'loading="lazy"')) + ' decoding="' + (JA[o.src] ? 'sync' : 'async') + '"></span>';
  }

  /* ---------- timers reais ---------- */
  function tmOf(id, min) { var tm = S.timers[id]; if (!tm) { tm = S.timers[id] = { tot: min * 60, left: min * 60, run: false, t0: 0 }; } return tm; }
  function rest(tm) { return tm.run ? Math.max(0, tm.left - (Date.now() - tm.t0) / 1000) : tm.left; }
  function estado(id) { var tm = S.timers[id]; if (!tm) return 'cru'; var r = rest(tm); if (r <= 0) return 'pronto'; if (tm.run || r < tm.tot) return 'brasa'; return 'cru'; }
  var EST = { cru: 'Cru', brasa: 'Na brasa', pronto: 'Pronto' };
  /* foto do item conforme o estado: pronto usa a foto assada quando existe */
  function fotoEst(k, id, e) {
    var o = e === 'pronto' ? (k === 'c' ? phAssado(byId[id]) : phAlemPronto(aById[id])) : null;
    var asd = !!(o && o.src);
    if (!asd) o = k === 'c' ? phCorte(byId[id]) : phAlem(aById[id]);
    return { o: o, asd: asd };
  }
  function thumb(k, id) {
    var e = estado(id), tm = S.timers[id], f = tm ? 1 - rest(tm) / tm.tot : 0, C2 = 2 * Math.PI * 21;
    var fe = fotoEst(k, id, e), o = fe.o, asd = fe.asd;
    if (e === 'brasa') f = Math.max(f, .04);
    return '<span class="st st-' + e + (asd ? ' assada' : '') + '" data-st="' + k + ':' + id + '">' + ph({ src: o.src, ws: o.ws, alt: o.nome + ' — ' + EST[e].toLowerCase(), nome: o.nome }, 400, false, '44px') +
      '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" class="rb"/>' + (e === 'cru' ? '' : '<circle cx="24" cy="24" r="21" class="rf" stroke-dasharray="' + C2.toFixed(1) + '" stroke-dashoffset="' + (C2 * (1 - f)).toFixed(1) + '"/>') + '</svg>' +
      '<em>' + EST[e] + '</em></span>';
  }

  /* ---------- roteamento ---------- */
  var main = $('#main'), tabs = $('#tabs'), top = $('#top'), toastEl = $('#toast');
  function route() { var h = location.hash; if (h.indexOf('#/') !== 0) return ['inicio']; return h.slice(2).split('/').map(decodeURIComponent); }
  var lastName = '', lastRot = '';
  /* imagens já carregadas voltam sem lazy/async: re-render não pisca */
  var JA = {};
  document.addEventListener('load', function (e) { var t = e.target; if (t && t.tagName === 'IMG') { var m = (t.currentSrc || t.src).match(/\/assets\/(.+?)-\d+\.webp/); if (m) JA['assets/' + m[1]] = 1; } }, true);
  function render(soft) {
    var r = route(), n = r[0], html;
    if (n === 'abertura') { abertura(true); location.replace('#/inicio'); return; }
    if (n === 'planejar') html = vPlan(+r[1] || 1);
    else if (n === 'cortes') html = vCortes(r[1] === 'alem' ? 'alem' : 'carnes');
    else if (n === 'corte') html = vFicha(r[1]);
    else if (n === 'alem') html = vAlem(r[1]);
    else if (n === 'brasa') html = vBrasa();
    else if (n === 'receitas') html = vReceitas();
    else if (n === 'receita') html = vReceita(r[1]);
    else if (n === 'lista') html = vLista();
    else if (n === 'fim') html = vFim();
    else { n = 'inicio'; html = vInicio(); }
    var sol = n === 'brasa' && S.sol !== false;
    main.className = sol ? 'sol' : '';
    document.body.classList.toggle('sol', sol); document.documentElement.classList.toggle('sol', sol);
    main.innerHTML = html;
    var fo = $('.folha', main), rot = fo ? fo.dataset.rot : '';
    if (!soft) {
      if (!RM.matches) {
        main.classList.remove('enter');
        if (fo) {
          /* rótulo antigo sai, novo entra (troca de aba principal) */
          if (lastRot && lastRot !== rot) { var b = document.createElement('b'); b.className = 'sai'; b.setAttribute('aria-hidden', 'true'); b.textContent = lastRot; $('.aba span', fo).appendChild(b); fo.classList.add('troca'); }
          fo.classList.add('abre');
        } else { void main.offsetWidth; main.classList.add('enter'); }
      }
      if (lastName) window.scrollTo(0, 0);
    }
    lastRot = rot;
    if (n === 'fim') ccMontar();
    lastName = n;
    top.classList.toggle('sol', sol);
    setupHero(n === 'inicio');
    renderTabs(n);
    bag();
    if (n === 'inicio') fillMem();
    setupCapa();
    tick();
  }
  function topRolou() { top.classList.toggle('rolou', window.scrollY > 4); }
  window.addEventListener('scroll', topRolou, { passive: true });
  function rerender() { var y = window.scrollY; render(true); window.scrollTo(0, y); }
  function go(p) { location.hash = '#/' + p; }
  window.addEventListener('hashchange', function () { render(); });

  function renderTabs(cur) {
    var t = [['inicio', 'Início', 'home', 'inicio'], ['planejar', 'Planejar', 'plan', 'planejar/1'], ['cortes', 'Cortes', 'cut', 'cortes'], ['brasa', 'Na brasa', 'fire', 'brasa'], ['receitas', 'Receitas', 'book', 'receitas']];
    var map = { corte: 'cortes', alem: 'cortes', receita: 'receitas', lista: '', fim: 'brasa' };
    var on = map[cur] != null ? map[cur] : cur;
    /* ícones do Muse (assets/icones/nav/<nome>[-ativo].svg, traço #111 em grade 24): ativo = versão preenchida */
    var NI = { inicio: 'inicio', planejar: 'planejar', cortes: 'cortes', brasa: 'na-brasa', receitas: 'receitas' };
    tabs.innerHTML = '<a class="wm side-wm" href="#/inicio" aria-label="churrasquin, início">churrasquin</a>' + t.map(function (x) {
      var cur = on === x[0], a = cur ? ' aria-current="page"' : '', src = 'assets/icones/nav/' + NI[x[0]] + (cur ? '-ativo' : '') + '.svg';
      if (x[0] === 'brasa') return '<a href="#/brasa" class="fire"' + a + '><span class="k"><i class="ni-m" style="--m:url(../' + src + ')"></i></span>' + x[1] + '</a>';
      return '<a href="#/' + x[3] + '"' + a + '><img class="ni" src="' + src + '" width="24" height="24" alt="">' + x[1] + '</a>';
    }).join('');
  }
  function bag() {
    var n = faltam(), b = $('#bagn');
    b.hidden = !n; b.textContent = n > 99 ? '99+' : n;
    $('#bag').setAttribute('aria-label', 'Lista de compras' + (n ? ', ' + n + ' itens a comprar' : ''));
    $('#bag').toggleAttribute('aria-current', route()[0] === 'lista');
  }

  /* ---------- vídeo do topo e da abertura (abertura-leve, muted/playsinline/loop, com poster) ----------
   * Só entra se o manifesto listar o arquivo. c-picanha*-leve.mp4 fica guardado para uso futuro (não usado). */
  var VID = (window.FOTOS && window.FOTOS.video) || [];
  var POSTER = VID.indexOf('abertura-poster-800.webp') >= 0 ? 'assets/video/web/abertura-poster-800.webp' : 'assets/inicio/quintal-1.webp';
  function mediaHTML() {
    return '<img src="' + POSTER + '" width="800" height="1422" alt="" fetchpriority="high" decoding="async">';
  }
  function attachVideo(box) {
    if (!box || RM.matches || VID.indexOf('abertura-leve.mp4') < 0) return;
    var v = document.createElement('video');
    v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true; v.preload = 'auto'; v.poster = POSTER;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.width = 720; v.height = 1280;
    v.innerHTML = (VID.indexOf('abertura-leve.webm') >= 0 ? '<source src="assets/video/abertura-leve.webm" type="video/webm">' : '') + '<source src="assets/video/abertura-leve.mp4" type="video/mp4">';
    box.appendChild(v); var pr = v.play && v.play(); if (pr && pr.catch) pr.catch(function () {});
  }
  var heroObs;
  function setupHero(on) {
    if (heroObs) { heroObs.disconnect(); heroObs = null; }
    top.classList.toggle('clear', on);
    if (!on) return;
    var h = $('.hero'); if (!h) return;
    attachVideo($('.hero .media'));
    heroObs = new IntersectionObserver(function (es) { top.classList.toggle('clear', es[0].isIntersecting); }, { rootMargin: '-64px 0px 0px 0px', threshold: 0.35 });
    heroObs.observe(h);
  }

  /* ---------- abertura ---------- */
  function abertura(force) {
    try { if (!force && sessionStorage.getItem('churrasquin.abriu')) return; sessionStorage.setItem('churrasquin.abriu', '1'); } catch (e) {}
    var o = document.createElement('div'); o.className = 'open'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Abertura');
    o.innerHTML = '<div class="media">' + mediaHTML() + '</div><div class="txt"><h1 class="wm" aria-label="churrasquin">churrasquin</h1><p>Quanto comprar, quando acender, quando virar, quando tirar.</p></div>';
    document.body.appendChild(o);
    attachVideo($('.media', o));
    var done = false;
    function close() { if (done) return; done = true; if (RM.matches) { o.remove(); return; } o.classList.add('out'); setTimeout(function () { o.remove(); }, 340); }
    o.addEventListener('click', close);
    setTimeout(close, RM.matches ? 700 : 1700);
  }

  /* ---------- início ---------- */
  function vInicio() {
    var p = plano(), tem = p.linhas.length > 0, ev = timeline();
    var falta = faltam(), tot = tem ? lista().length : 0;
    var etapa = !tem ? 1 : falta ? 2 : 3;
    var nx, cena = phCena(['cena-turma', 'cena-maos-picanha', 'cena-acendendo'][etapa - 1], '');
    var nxm = cena.src ? '<div class="nx-media">' + ph(cena, 800, false, '(min-width:1000px) 840px, calc(100vw - 40px)') + '</div>' : '';
    if (etapa === 1) nx = '<section class="panel next" aria-labelledby="nx">' + nxm + '<div><span class="kick">Etapa 1 de 4</span><h2 id="nx">Planejar o churrasco</h2></div><a class="btn pri" href="#/planejar/1">Começar</a></section>';
    else if (etapa === 2) nx = '<section class="panel next" aria-labelledby="nx">' + nxm + '<div><span class="kick">Agora · etapa 2 de 4</span><h2 id="nx">Comprar ' + kg(p.tg) + '</h2><p class="muted num">' + (tot - falta) + ' de ' + tot + ' itens na sacola</p></div><a class="btn pri" href="#/lista">Abrir lista</a></section>';
    else nx = '<section class="panel next" aria-labelledby="nx">' + nxm + '<div><span class="kick">Agora · etapa 3 de 4</span><h2 id="nx">Acender às <span class="num">' + hm(ev[0].t) + '</span></h2></div><a class="btn amb" href="#/brasa">Na brasa</a></section>';
    var dest = ['picanha', 'fraldinha', 'ancho', 'costela', 'cupim', 'coxa-sobrecoxa', 'linguica-toscana', 'carre-cordeiro'].map(function (id) { return byId[id]; }).filter(Boolean);
    var ft = tem ? 'Churrasco de ' + S.adultos + (S.criancas ? ' + ' + S.criancas : '') : 'Bora planejar o próximo?';
    var fs = tem ? kg(p.tg) + ' · ' + p.linhas.length + ' cortes · servir às ' + hm(S.hora) : 'Turma, fome e duração viram a lista';
    return '<div class="hero"><div class="media">' + mediaHTML() + '</div></div>' + folha('Início', esc(ft), fs,
      '<nav class="rail" aria-label="Etapas do churrasco"><a class="' + (etapa > 1 ? 'done' : 'now') + '" href="#/planejar/1"><i></i>1 Planejar</a><a class="' + (etapa > 2 ? 'done' : etapa === 2 ? 'now' : '') + '" href="#/lista"><i></i>2 Comprar</a><a class="' + (etapa === 3 ? 'now' : '') + '" href="#/brasa"><i></i>3 Na brasa</a><a href="#/brasa"><i></i>4 Servir</a></nav>' +
      nx +
      '<div class="sect-t"><h2>Cortes em destaque</h2><a class="link" href="#/cortes">Ver os ' + C.length + '</a></div>' +
      '<div class="hscroll">' + dest.map(function (c) { return '<a class="mini" href="#/corte/' + c.id + '">' + ph(phCorte(c)) + '<b>' + esc(curto(c)) + '</b>' + seloHTML(c) + '</a>'; }).join('') + '</div>' +
      '<div class="sect-t"><h2>Lembranças</h2><span class="kick">fotos ficam só neste aparelho</span></div><div class="mem" id="mem"></div>');
  }
  function fillMem() {
    var box = $('#mem'); if (!box || !window.Memorias) return;
    var l = Memorias.list().slice(0, 7);
    box.innerHTML = '<label class="memadd">' + ico('camera') + 'Guardar foto<input type="file" accept="image/*" id="memf" class="vh"></label>' +
      l.map(function (m) { var d = new Date(m.data); return '<figure>' + '<span class="ph none" data-mem="' + m.id + '"><span>' + esc(m.nota || 'Churrasco') + '</span></span><figcaption><b>' + esc(m.nota || 'Churrasco') + '</b><span class="num">' + pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear() + (m.pessoas ? ' · ' + m.pessoas + ' pessoas' : '') + '</span></figcaption></figure>'; }).join('');
    l.forEach(function (m) { Memorias.foto(m.id).then(function (u) { var el = box.querySelector('[data-mem="' + m.id + '"]'); if (u && el) { el.className = 'ph'; el.innerHTML = '<img src="' + u + '" alt="Foto do churrasco ' + esc(m.nota || '') + '" loading="lazy" decoding="async">'; } }); });
  }

  /* ---------- planejar ---------- */
  function stepsBar(n) { var s = ''; for (var i = 1; i <= 4; i++) s += '<span class="' + (i <= n ? 'on' : '') + (i === n ? ' now' : '') + '"></span>'; return '<div class="steps" role="progressbar" aria-label="Etapa do planejamento" aria-valuemin="1" aria-valuemax="4" aria-valuenow="' + n + '">' + s + '</div>'; }
  function stepper(k, v, u, lab, min, max, dir) { return '<div class="stepper" role="group" aria-labelledby="' + lab + '"><button type="button" data-dial="' + k + '" data-d="-1" aria-label="Menos"' + (v <= min ? ' disabled' : '') + '>' + ico('minus') + '</button><output class="val" aria-live="polite"><b class="num"><span class="tick" style="--dir:' + (dir || '-8px') + '">' + v + '</span></b>' + (u ? '<span>' + u + '</span>' : '') + '</output><button type="button" data-dial="' + k + '" data-d="1" aria-label="Mais"' + (v >= max ? ' disabled' : '') + '>' + ico('plus') + '</button></div>'; }
  var LIM = { adultos: [1, 99], criancas: [0, 99] };
  var lastDir = {};
  /* diagrama real da região do corte (assets/diagramas/<animal>/<animal>-<arquivo>.png).
   * região de data/cortes.js -> sufixo do arquivo. Sem diagrama (cordeiro, filé mignon, cupim, coração)
   * mostra a foto do animal recortada, com o nome da região na legenda. */
  var DIAG = {
    boi: { picanha: 'picanha', maminha: 'maminha', fraldinha: 'fralda', contrafile: 'contra-file', alcatra: 'alcatra', costela: 'costela', acem: 'acem', peito: 'peito', paleta: 'paleta', coxao: 'coxao-mole', patinho: 'coxao-mole', musculo: 'lagarto' },
    porco: { barriga: 'panceta', 'costela-suina': 'costela', lombo: 'lombo', copa: 'copa-lombo', 'paleta-suina': 'paleta', pernil: 'pernil' },
    frango: { coxa: 'coxa', asa: 'asa', 'peito-frango': 'peito' }
  };
  function diagNome(c) { var d = DIAG[c.animal] && DIAG[c.animal][c.regiao]; return d && tem('diagramas', c.animal + '/' + c.animal + '-' + d) ? c.animal + '-' + d : ''; }
  function mapa(c, eager) {
    var reg = MAPA.REG[c.regiao] || c.nome, d = diagNome(c), an = ANIMAL[c.animal].toLowerCase(), o;
    if (d) o = foto('diagramas/' + c.animal, d, 'Diagrama do ' + an + ' com a região ' + reg + ' destacada', reg, [400, 800, 1200], 2 / 3, ['diagramas', c.animal + '/' + d]);
    else o = foto('animais', c.animal + '-transparente', (c.animal === 'cordeiro' ? 'Cordeiro' : 'Silhueta do ' + an) + ', região ' + reg, reg, [400, 800, 1200], 2 / 3);
    return '<figure class="map' + (d ? '' : ' ani') + '">' + ph(o, 800, eager, '(min-width:1000px) 420px, calc(100vw - 40px)') + '<figcaption><b>' + esc(reg) + '</b><span>' + ANIMAL[c.animal] + '</span></figcaption></figure>';
  }
  function askAlem() {
    if (S.incluir === null) return '<section class="ask" aria-labelledby="askt"><h2 id="askt">Quer incluir itens de Além da carne?</h2><p>Pão de alho, queijo coalho, legumes, abacaxi, temperos e molhos entram na lista e na linha do tempo.</p><div class="row"><button type="button" class="btn pri" data-incl="1">Incluir</button><button type="button" class="btn" data-incl="0">Só carne, pode passar</button></div></section>';
    return '<div class="ask done"><span>' + (S.incluir ? 'Com itens de Além da carne' : 'Só carne') + '</span><button type="button" class="link" data-incl="' + (S.incluir ? '0' : '1') + '" style="padding:0 var(--space-2)">' + (S.incluir ? 'Tirar' : 'Incluir além da carne') + '</button></div>';
  }
  function vPlan(n) {
    var capa = capaTopo('planejar', 'Planejar', '<a class="ib back" href="' + (n > 1 ? '#/planejar/' + (n - 1) : '#/inicio') + '" aria-label="Voltar">' + ico('back') + '</a>');
    var p = plano(), body = '', next = '';
    var tit = ['', 'Quem vem e quanto tempo?', 'O que vai pra grelha?', S.incluir ? 'O que vai além da carne?' : 'Alguma receita junto?', 'Que horas servir?'][n];
    var sub = ['', 'Turma, fome e duração', p.linhas.length + ' cortes · ' + kg(p.tg), Object.keys(S.recs).length + ' receitas no plano', 'Servir às ' + hm(S.hora)][n] + ' · ' + n + ' de 4';
    if (n === 1) {
      body = '<span class="lbl" id="la">Adultos</span>' + stepper('adultos', S.adultos, 'adultos', 'la', 1, 99, lastDir.adultos) +
        '<span class="lbl" id="lc">Crianças <small>meia porção</small></span>' + stepper('criancas', S.criancas, 'crianças', 'lc', 0, 99, lastDir.criancas) +
        '<span class="lbl" id="lap">Fome <small>carne pronta por adulto</small></span><div class="seg" role="group" aria-labelledby="lap">' + Object.keys(AP).map(function (k) { return '<button type="button" data-ap="' + k + '" aria-pressed="' + (S.ap === k) + '">' + AP[k].label + '<small>' + AP[k].gramas + ' g</small></button>'; }).join('') + '</div>' +
        '<span class="lbl" id="ldur">Duração <small>muda carvão e gelo</small></span><div class="seg" role="group" aria-labelledby="ldur">' + [2, 4, 6].map(function (h) { return '<button type="button" data-dur="' + h + '" aria-pressed="' + (S.dur === h) + '"><span class="num">' + h + ' h</span><small>' + ({ 2: 'almoço rápido', 4: 'tarde', 6: 'até a noite' })[h] + '</small></button>'; }).join('') + '</div>' +
        '<div class="calc" aria-live="polite"><div><small>carne crua</small><b class="num">' + (p.tg ? nf(p.tg / 1000, 1) : nf(p.por * AP[S.ap].gramas * ({ 2: 0.85, 4: 1, 6: 1.2 }[S.dur]) / 1000 / 0.7, 1)) + '</b><span>kg</span></div><div><small>carvão</small><b class="num">' + p.carvao + '</b><span>kg</span></div><div><small>sal grosso</small><b class="num">' + nf(p.sal, p.sal % 1 ? 1 : 0) + '</b><span>kg</span></div><div><small>gelo</small><b class="num">' + p.gelo + '</b><span>kg</span></div></div>' +
        '<p class="kick" style="margin-top:var(--space-2)">Carne estimada antes de escolher os cortes (rendimento médio de 70%).</p>';
      next = '<a class="btn pri full" href="#/planejar/2">Escolher cortes</a>';
    } else if (n === 2) {
      var pop = ['picanha', 'fraldinha', 'contrafile', 'maminha', 'ancho', 'alcatra', 'costela', 'cupim', 'costelinha-suina', 'linguica-toscana', 'coracao-frango', 'coxa-sobrecoxa', 'panceta', 'carre-cordeiro'];
      Object.keys(S.sel).forEach(function (i) { if (pop.indexOf(i) < 0 && byId[i]) pop.unshift(i); });
      body = '<div class="pick">' + pop.map(function (id) { var c = byId[id], l = p.linhas.filter(function (x) { return x.c.id === id; })[0]; return '<div class="pk"><button type="button" data-sel="' + id + '" aria-pressed="' + (!!S.sel[id]) + '">' + ph(Object.assign(phCorte(c), { alt: '' })) + '<span class="t">' + esc(curto(c)) + '</span><small>' + (l ? kg(l.g) : SELO[seloDe(c)][0] + ' · rende ' + Math.round(c.rendimento * 100) + '%') + '</small></button><button type="button" class="info" data-info="' + id + '" aria-label="Saber mais sobre ' + esc(c.nome) + '" aria-haspopup="dialog"><span aria-hidden="true">i</span></button></div>'; }).join('') + '</div>' +
        '<a class="btn full" style="margin-top:var(--space-4)" href="#/cortes">' + ico('search') + 'Buscar entre os ' + C.length + ' cortes</a>' +
        '<div style="margin-top:var(--gap-secao)">' + askAlem() + '</div>';
      next = '<div class="row" style="justify-content:space-between;margin-bottom:var(--space-2)"><span class="kick num">' + p.linhas.length + ' cortes</span><span class="num" style="font-weight:600">' + kg(p.tg) + '</span></div><a class="btn pri full" href="#/planejar/3"' + (p.linhas.length ? '' : ' aria-disabled="true"') + '>' + (S.incluir ? 'Além da carne e receitas' : 'Receitas') + '</a>';
    } else if (n === 3) {
      var br = A.filter(function (a) { return a.cat === 'brasa'; }), tm = A.filter(function (a) { return a.cat !== 'brasa' && !a.auto; });
      var am = brasaAlemIds();
      body = (S.incluir ? '<p class="muted" style="margin-bottom:var(--space-3)">Entra na lista e, se vai pra brasa, na linha do tempo.</p>' +
        '<div class="agrid">' + br.map(function (a) { var on = !!am[a.id]; return '<button type="button" class="acard" data-alem="' + a.id + '" aria-pressed="' + on + '">' + ph(phAlem(a)) + '<b>' + esc(curto(a)) + '</b><small class="num">' + a.tempo + ' min' + (on && am[a.id] !== 'você' ? ' · da receita' : '') + '</small></button>'; }).join('') + '</div>' +
        '<h3 class="glabel">Temperos e molhos</h3><div class="chips" style="flex-wrap:wrap;overflow:visible">' + tm.map(function (a) { return '<button type="button" class="chip" data-alem="' + a.id + '" aria-pressed="' + (!!S.alem[a.id]) + '">' + esc(a.nome) + '</button>'; }).join('') + '</div>'
        : '<div class="ask done" style="margin-bottom:var(--space-3)"><span>Só carne. Receitas com itens de brasa ainda podem entrar.</span><button type="button" class="link" data-incl="1" style="padding:0 var(--space-2)">Incluir além da carne</button></div>') +
        '<h3 class="glabel">Receitas<span class="num">' + Object.keys(S.recs).length + ' no plano</span></h3>' +
        R.filter(function (r) { return r.categoria !== 'bebida'; }).map(function (r) { var on = !!S.recs[r.id]; return '<div class="rtog"><div><b>' + esc(r.nome) + '</b><small>' + esc(r.resumo) + '</small>' + (r.brasa.length ? '<div class="bthumbs">' + r.brasa.map(function (id) { return ph(phAlem(aById[id])); }).join('') + '<span class="tagb">' + ico('fire') + 'na brasa</span></div>' : '') + '</div><button type="button" class="btn sm tgl" data-rec="' + r.id + '" aria-pressed="' + on + '">' + (on ? ico('check') + 'No plano' : ico('plus') + 'Incluir') + '</button></div>'; }).join('');
      next = '<a class="btn pri full" href="#/planejar/4">Hora e linha do tempo</a>';
    } else {
      var hh = Math.floor(S.hora / 60), mm = S.hora % 60;
      body = '<div class="clock24" role="group" aria-label="Hora de servir, formato 24 horas"><div>' + stepper('h', pad(hh), '', 'lh', -1, 99, lastDir.h).replace('aria-labelledby="lh"', 'aria-label="Hora"') + '</div><i aria-hidden="true">:</i><div>' + stepper('m', pad(mm), '', 'lm', -1, 99, lastDir.m).replace('aria-labelledby="lm"', 'aria-label="Minutos"') + '</div></div>' +
        '<div class="sub"><b>Linha do tempo da brasa</b><span>entra · vira · descansa</span></div><ol class="tl">' + tlItems() + '</ol>' +
        '<div class="sub" style="margin-top:var(--gap-secao)"><b>Resumo</b><span>preço é estimativa</span></div>' +
        '<div class="grid2"><div class="readout"><span class="big">' + nf(p.tg / 1000, 1) + '</span><small>kg de carne crua</small></div><div class="readout"><span class="big">' + Math.round(p.tr).toLocaleString('pt-BR') + '</span><small>R$ em carne (est.)</small></div></div>' +
        '<table class="sumtab"><caption class="vh">Quantidade por item</caption><tbody>' + p.linhas.map(function (l) { return '<tr><td>' + esc(l.c.nome) + '<br><small>rende ' + Math.round(l.c.rendimento * 100) + '% · ' + brl(l.r) + '</small></td><td>' + kg(l.g) + '</td></tr>'; }).join('') +
        p.alem.filter(function (x) { return !x.a.auto; }).map(function (x) { return '<tr><td>' + esc(x.a.nome) + '<br><small>' + (x.de === 'você' ? 'além da carne' : 'para ' + esc(x.de)) + '</small></td><td>' + esc(x.q) + '</td></tr>'; }).join('') +
        '<tr class="tot"><td>Carne</td><td>' + kg(p.tg) + '</td></tr></tbody></table>';
      next = '<div class="row"><a class="btn pri" href="#/lista">' + ico('bag') + 'Lista de compras</a><a class="btn amb" href="#/brasa">' + ico('fire') + 'Na brasa</a></div>';
    }
    return capa + folha('Planejar', esc(tit), sub, stepsBar(n) + body + '<div class="foot">' + next + '</div>');
  }
  function tlItems(withNow) {
    var now = new Date(), nm = now.getHours() * 60 + now.getMinutes(), marked = false;
    return timeline().map(function (e) {
      var cls = (e.tipo || '') + ((e.id && e.fase === 'entra') || e.serv ? ' has' : '');
      if (withNow) { if (e.t < nm) cls += ' past'; else if (!marked) { cls += ' nowline'; marked = true; } }
      return '<li class="' + cls + '"><time class="num">' + hm(e.t) + '</time><i></i><div><b>' + esc(e.n) + '</b>' + (e.id && e.fase === 'entra' ? thumb(e.k, e.id) : e.serv ? '<span class="st st-pronto assada">' + ph(phServido(e.serv), 400, false, '44px') + '</span>' : '') + '<small>' + esc(e.s) + '</small></div></li>';
    }).join('');
  }

  /* ---------- cortes ---------- */
  function seg5(n) { var s = ''; for (var i = 1; i <= 5; i++) s += '<i class="' + (i <= n ? 'on' : '') + '"></i>'; return '<span class="seg5" aria-hidden="true">' + s + '</span>'; }
  function listaCortes() {
    var q = norm(S.q.trim());
    return C.filter(function (c) {
      if (S.filtro !== 'todos' && c.animal !== S.filtro) return false;
      if (S.selo && seloDe(c) !== S.selo) return false;
      if (!q) return true;
      var t = norm(c.nome + ' ' + Object.values(c.nomes || {}).join(' ') + ' ' + (c.mercado ? c.mercado.rotulos.join(' ') : ''));
      return t.indexOf(q) >= 0;
    });
  }
  function vazioCena(txt) {
    var c = phCena('cena-vazia', '');
    return '<div class="empty">' + (c.src ? ph(c, 400, false, '120px') : '') + '<p>' + txt + '</p></div>';
  }
  function rowsCortes() {
    var l = listaCortes();
    if (!l.length) return vazioCena('Nenhum corte com esse filtro' + (S.q ? ' e “' + esc(S.q) + '”' : '') + '. Tente “costela” ou tire o selo.');
    return l.map(function (c) {
      return '<a class="frow" href="#/corte/' + c.id + '">' + ph(phCorte(c)) + '<div><span class="code">' + ANIMAL[c.animal] + ' · ' + (CAT[c.categoria] || c.categoria) + '</span><h3>' + esc(curto(c)) + '</h3><div class="bars">' + seloHTML(c) + '<span>Maciez ' + seg5(c.maciez) + '</span></div></div>' + (S.sel[c.id] ? '<span class="added">' + ico('check') + 'No plano</span>' : '<span></span>') + '</a>';
    }).join('');
  }
  function abas(cur) { return '<div class="seg" role="tablist" aria-label="Tipo" style="margin-bottom:var(--space-3)"><button type="button" role="tab" data-aba="carnes" aria-selected="' + (cur === 'carnes') + '">Carnes<small class="num">' + C.length + '</small></button><button type="button" role="tab" data-aba="alem" aria-selected="' + (cur === 'alem') + '">Além da carne<small class="num">' + A.length + '</small></button></div>'; }
  function vCortes(aba) {
    var capa = capaTopo(aba === 'alem' ? 'feira' : 'acougue', aba === 'alem' ? 'Além da carne' : 'Carnes');
    var head = abas(aba);
    var fo = aba === 'alem'
      ? function (b) { return capa + folha('Cortes', 'Legumes, queijos e molhos', A.length + ' itens · ' + A.filter(function (a) { return a.cat === 'brasa'; }).length + ' vão na brasa', b); }
      : function (b) { return capa + folha('Cortes', 'Do boi ao cordeiro', C.length + ' cortes · preço, maciez e ponto', b); };
    if (aba === 'alem') {
      var g = { brasa: [], mesa: [], tempero: [], molho: [], fogo: [] };
      A.forEach(function (a) { g[a.cat].push(a); });
      return fo(head + Object.keys(g).filter(function (k) { return g[k].length; }).map(function (k) {
        return '<h2 class="glabel">' + window.ALEM_CAT[k] + '<span class="num">' + g[k].length + '</span></h2><div class="agrid">' + g[k].map(function (a) {
          return '<a class="acard" href="#/alem/' + a.id + '">' + ph(phAlem(a)) + '<b>' + esc(curto(a)) + '</b><small class="num">' + (a.tempo ? a.tempo + ' min · ' + esc(a.zona.split(/,| ou /)[0]) : a.auto ? 'calculado no plano' : window.ALEM_CAT[a.cat]) + '</small></a>';
        }).join('') + '</div>';
      }).join(''));
    }
    var f = [['todos', 'Todos'], ['boi', 'Boi'], ['porco', 'Porco'], ['frango', 'Frango'], ['cordeiro', 'Cordeiro']];
    return fo(head +
      '<label class="search">' + ico('search') + '<span class="vh">Buscar corte</span><input type="search" id="q" name="q" placeholder="Picanha, vacío, ribeye…" value="' + esc(S.q) + '" autocomplete="off" spellcheck="false"></label>' +
      '<div class="chips" role="group" aria-label="Animal">' + f.map(function (x) { return '<button type="button" class="chip" data-f="' + x[0] + '" aria-pressed="' + (S.filtro === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      '<div class="seg" role="group" aria-label="Selo de preço" style="margin-bottom:var(--space-1)">' + [0, 1, 2, 3].map(function (s) { return '<button type="button" data-selo="' + s + '" aria-pressed="' + (S.selo === s) + '">' + (s ? SELO[s][0] + '<small>' + SELO[s][1] + '</small>' : 'Todos<small>preço</small>') + '</button>'; }).join('') + '</div>' +
      '<p class="kick num" style="margin-bottom:var(--space-3)">$ até R$ ' + nf(T1, T1 % 1 ? 2 : 0) + '/kg · $$ até R$ ' + nf(T2, T2 % 1 ? 2 : 0) + ' · $$$ acima. Preço médio estimado, por tercis.</p>' +
      '<div class="flist two" id="flist">' + rowsCortes() + '</div>');
  }
  var FLAG = {
    BR: '<svg class="flag" viewBox="0 0 28 19" aria-hidden="true"><rect width="28" height="19" fill="#009B3A"/><path d="M14 2.5 25 9.5 14 16.5 3 9.5z" fill="#FEDF00"/><circle cx="14" cy="9.5" r="4" fill="#002776"/><path d="M10.2 8.7c2.5-.6 5.3-.2 7.6 1.1" stroke="#fff" stroke-width=".8" fill="none"/></svg>',
    AR: '<svg class="flag" viewBox="0 0 28 19" aria-hidden="true"><rect width="28" height="19" fill="#74ACDF"/><rect y="6.33" width="28" height="6.34" fill="#fff"/><circle cx="14" cy="9.5" r="2" fill="#F6B40E"/></svg>',
    UY: '<svg class="flag" viewBox="0 0 28 19" aria-hidden="true"><rect width="28" height="19" fill="#fff"/><g fill="#0038A8"><rect y="2.1" width="28" height="2.1"/><rect y="6.3" width="28" height="2.1"/><rect y="10.5" width="28" height="2.1"/><rect y="14.7" width="28" height="2.1"/></g><rect width="11" height="10.5" fill="#fff"/><circle cx="5.5" cy="5.2" r="2.4" fill="#FCD116"/></svg>',
    US: '<svg class="flag" viewBox="0 0 28 19" aria-hidden="true"><rect width="28" height="19" fill="#fff"/><g fill="#B22234"><rect width="28" height="1.46"/><rect y="2.92" width="28" height="1.46"/><rect y="5.84" width="28" height="1.46"/><rect y="8.76" width="28" height="1.46"/><rect y="11.68" width="28" height="1.46"/><rect y="14.6" width="28" height="1.46"/><rect y="17.52" width="28" height="1.48"/></g><rect width="12" height="10.2" fill="#3C3B6E"/></svg>'
  };
  function vFicha(id) {
    var c = byId[id]; if (!c) return vCortes('carnes');
    S.last = id;
    var on = !!S.sel[id], l = plano().linhas.filter(function (x) { return x.c.id === id; })[0];
    var nomes = [['BR', 'Brasil', c.nome]].concat([['AR', 'Argentina', c.nomes.ar], ['UY', 'Uruguai', c.nomes.uy], ['US', 'EUA', c.nomes.us]].filter(function (x) { return x[2]; }));
    var recs = R.filter(function (r) { return r.combinaCom && r.combinaCom.indexOf(id) >= 0; }).slice(0, 4);
    var fotos = [[phCorte(c), 'Cru'], [phAssado(c), 'Assado'], [phServido(c), 'Servido']].filter(function (x, i) { return !i || x[0].src; });
    return '<div class="ft-wrap">' + carHTML(fotos, 'Fotos de ' + c.nome + ': cru, assado e servido', 'quad', '<a class="ib back" href="#/cortes" aria-label="Voltar para cortes">' + ico('back') + '</a>') +
      '<article class="ft-card">' + folha(ESPECIE[c.animal] + ' · ' + (CAT[c.categoria] || c.categoria), esc(c.nome), seloHTML(c) + ' ' + esc(MAPA.REG[c.regiao] && norm(MAPA.REG[c.regiao]) !== norm(c.nome) ? 'Região: ' + MAPA.REG[c.regiao] : ANIMAL[c.animal]), '' +
      '<ul class="paises" aria-label="Nomes por país">' + nomes.map(function (x) { return '<li>' + FLAG[x[0]] + '<code>' + x[0] + '</code><span><span class="vh">' + x[1] + ': </span>' + esc(x[2]) + '</span></li>'; }).join('') + '</ul>' +
      '<div class="spec"><div><b>' + minutos(c) + '</b><span>min na brasa</span></div><div><b>' + Math.round(c.rendimento * 100) + '%</b><span>rende</span></div><div><b>' + c.precoKg.min + '–' + c.precoKg.max + '</b><span>R$/kg est.</span></div></div>' +
      '<div class="bars" style="gap:var(--space-4);margin-bottom:var(--space-3)"><span>Maciez ' + seg5(c.maciez) + '</span><span>Gordura ' + seg5(c.gordura) + '</span><span>Sabor ' + seg5(c.sabor) + '</span></div>' +
      (on ? '<div class="row" style="justify-content:space-between;border-top:1px solid var(--tinta);padding-top:var(--space-2)"><div><span class="kick">No seu churrasco</span><div class="num" style="font-size:32px;font-weight:600;letter-spacing:-.04em">' + (l ? kg(l.g) : '') + '</div></div><button type="button" class="btn" data-add="' + id + '">Tirar</button></div>' : '<button type="button" class="btn pri full" data-add="' + id + '">' + ico('plus') + 'Adicionar ao churrasco</button>') +
      '<div class="sub">De onde vem</div>' + mapa(c, false) +
      '<dl class="kv"><dt>Ponto</dt><dd>' + esc(c.ponto) + '</dd><dt>Tempo</dt><dd>' + esc(c.tempo) + '</dd>' + (c.brasa ? '<dt>Brasa</dt><dd>' + esc(c.brasa) + '</dd>' : '') + '<dt>Preparo</dt><dd>' + esc(c.preparo) + '</dd><dt>Por quê</dt><dd>' + esc(c.porque) + '</dd><dt>Peça</dt><dd>' + esc(c.pesoPeca) + '</dd>' + (c.mercado ? '<dt>Mercado</dt><dd>' + esc(c.mercado.escolha) + '</dd>' : '') + '</dl>' +
      (recs.length ? '<div class="sub">Combina com</div><div class="hscroll rcombs">' + recs.map(function (r) { return '<a class="rcomb' + (temRec(r) ? '' : ' none') + '" href="#/receita/' + r.id + '">' + (temRec(r) ? ph(Object.assign(phRec(r), { alt: '' }), 400, false, '136px') : '') + '<b>' + esc(r.nome) + '</b></a>'; }).join('') + '</div>' : '')) +
      '</article></div>';
  }
  function vAlem(id) {
    var a = aById[id]; if (!a) return vCortes('alem');
    var on = !!brasaAlemIds()[id], p = plano();
    var recs = R.filter(function (r) { return r.brasa && r.brasa.indexOf(id) >= 0; });
    var p0 = phAlem(a), p1 = phAlemPronto(a), fa = [[p0, a.foto ? 'Cru' : '']].concat(p1.src && p1.src !== p0.src ? [[p1, 'Na brasa']] : []);
    return '<div class="ft-wrap">' + carHTML(fa, 'Fotos de ' + a.nome, 'quad', '<a class="ib back" href="#/cortes/alem" aria-label="Voltar para além da carne">' + ico('back') + '</a>') +
      '<article class="ft-card">' + folha(window.ALEM_CAT[a.cat], esc(a.nome), a.tempo ? a.tempo + ' min na brasa' : '', '' +
      '<div class="spec"><div><b>' + (a.tempo || '—') + '</b><span>min na brasa</span></div><div><b>' + (a.auto ? (a.id === 'carvao' ? p.carvao + ' kg' : nf(p.sal, p.sal % 1 ? 1 : 0) + ' kg') : esc(qtdAlem(a, p.por))) + '</b><span>para ' + nf(p.por, p.por % 1 ? 1 : 0) + ' porções</span></div><div><b>' + (a.auto ? 'plano' : nf(a.porPessoa[0], a.porPessoa[0] % 1 ? 2 : 0)) + '</b><span>' + (a.auto ? 'calculado' : 'por pessoa') + '</span></div></div>' +
      (a.auto ? '' : on ? '<button type="button" class="btn full" data-alemf="' + id + '">' + ico('check') + 'No churrasco · tirar</button>' : '<button type="button" class="btn pri full" data-alemf="' + id + '">' + ico('plus') + 'Adicionar ao churrasco</button>') +
      '<dl class="kv">' + (a.zona ? '<dt>Brasa</dt><dd>' + esc(a.zona) + '</dd>' : '') + '<dt>Como</dt><dd>' + esc(a.dica) + '</dd></dl>' +
      (recs.length ? '<div class="sub">Vai nas receitas</div><div class="chips">' + recs.map(function (r) { return '<a class="chip" href="#/receita/' + r.id + '">' + esc(r.nome) + '</a>'; }).join('') + '</div>' : '')) +
      '</article></div>';
  }

  /* ---------- na brasa ---------- */
  function fmt(s) { s = Math.max(0, Math.ceil(s)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ':' + pad(m) : pad(m)) + ':' + pad(s % 60); }
  function vBrasa() {
    var p = plano(), it = itensBrasa(p);
    var cnt = { cru: 0, brasa: 0, pronto: 0 };
    var vis = 0, ch = it.map(function (l, i) { var tm = tmOf(l.id, l.min), e = estado(l.id); cnt[e]++; var hid = bFil && bFil !== e; if (!hid) vis++; return chCard(l, tm, e, hid); }).join('');
    if (it.length && !vis) ch += '<p class="bvazio">' + { cru: 'Nada cru: tudo já foi pra grelha.', brasa: 'Nada na brasa agora.', pronto: 'Nada pronto ainda.' }[bFil] + '</p>';
    if (!it.length) ch = vazioCena('Grelha vazia. <a href="#/planejar/1">Planeje o churrasco</a> e os timers aparecem aqui.');
    var fim = it.length && cnt.pronto === it.length, cf = phCena('cena-fatiando', '');
    if (fim) ch = '<section class="fim" aria-labelledby="fimt">' + (cf.src ? ph(cf, 800, false, '(min-width:1000px) 840px, calc(100vw - 40px)') : '') + '<div><h2 id="fimt">Fim de brasa</h2><p>Descansa 5 min e fatia contra a fibra.</p><a class="btn amb full" href="#/fim" style="margin-top:var(--space-3)">Encerrar e compartilhar</a></div></section>' + ch;
    return capaTopo('brasa', 'Na brasa') + folha('Na brasa', esc(brasaTit()), it.length ? it.length + ' itens na grelha · servir às ' + hm(S.hora) : 'Planeje e os timers aparecem aqui',
      '<div class="bsum"><div class="bseg" role="group" aria-label="Filtrar por estado">' + ['cru', 'brasa', 'pronto'].map(function (k) { return '<button type="button" data-bf="' + k + '" aria-pressed="' + (bFil === k) + '">' + EST[k] + ' <b class="num">' + cnt[k] + '</b></button>'; }).join('') + '</div>' +
      '<button type="button" class="bsol" data-bsol aria-pressed="' + (S.sol !== false) + '" aria-label="Modo sol (alto contraste)">' + ico('sun') + '</button></div>' +
      '<div class="chs">' + ch + '</div>' +
      (it.length ? '<div class="sub" style="margin-top:var(--gap-secao)"><b>Linha do tempo</b><span>servir ' + hm(S.hora) + ' · <a class="link" href="#/planejar/4">mudar</a></span></div><ol class="tl">' + tlItems(true) + '</ol>' +
        (fim ? '' : '<a class="btn full" href="#/fim" style="margin-top:var(--space-4)">Encerrar e compartilhar</a>') : ''));
  }
  /* título vivo da Na brasa: o próximo evento (vira/sai de um timer rodando; senão o próximo da linha do tempo) */
  function brasaTit() {
    var it = itensBrasa(plano()), best = null, prontos = 0;
    if (!it.length) return 'Monte o churrasco primeiro';
    it.forEach(function (l) {
      var tm = S.timers[l.id], nm = curto(byId[l.id] || aById[l.id] || l); if (estado(l.id) === 'pronto') prontos++;
      if (!tm || !tm.run) return; var r = rest(tm); if (r <= 0) return;
      var v = r - tm.tot / 2, o = l.min >= 6 && v > 0 ? [v, nm + ' vira em '] : [r, nm + ' sai em '];
      if (!best || o[0] < best[0]) best = o;
    });
    if (best) return best[1] + fmt(best[0]);
    if (prontos === it.length) return 'Hora de fatiar e servir';
    var d = new Date(), nmin = d.getHours() * 60 + d.getMinutes(), e = timeline().filter(function (x) { return x.t >= nmin; })[0];
    if (!e || e.tipo === 'serve') return 'Hora de pôr na grelha';
    return (e.tipo === 'fire' ? 'Acender o carvão' : e.n) + ' às ' + hm(e.t);
  }
  /* ---------- cartão de compartilhamento (fim do churrasco) ----------
   * Foto do churrasco (a última lembrança; sem ela, uma cena) ocupando o cartão e a folha com aba em vidro escuro.
   * Dados: nome (editável), local (digitado), data de hoje, horas de brasa (do 1º timer até agora; sem timer, a duração
   * planejada) e os cortes do plano (mostrar/ocultar). Sem pessoas nem kg. Exporta stories 1080×1920, quadrado 1080×1080
   * e só a folha (PNG transparente); compartilha o PNG via Web Share (files) e cai para download.
   * Medidas em px de base: largura do cartão = 320 (stories) ou 400 (quadrado). */
  var MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'], DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  var TAB = 34, CP = 20, LH = 20, LW = LH * 618 / 112, VIDRO = 'rgba(15,20,18,.6)', ccRes = {}, ccFoto = null;
  function ccImg(src) { if (!ccRes[src]) ccRes[src] = new Promise(function (ok) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = function () { ok(null); }; im.src = src; }); return ccRes[src]; }
  function ccNome() { return (S.cc.nome || '').trim() || 'Churrasco de ' + DIAS[new Date().getDay()]; }
  function ccHoras() { var t = S.brasa0 ? (Date.now() - S.brasa0) / 36e5 : 0; return t >= 0.5 && t <= 24 ? Math.max(1, Math.round(t)) : S.dur; }
  function ccData() { var d = new Date(); return d.getDate() + ' ' + MES[d.getMonth()] + ' ' + d.getFullYear(); }
  var mc = document.createElement('canvas').getContext('2d');
  function mw(f, ls, t) { mc.font = f; mc.letterSpacing = ls + 'px'; return mc.measureText(t).width; }
  function bl(top, lh, f) { mc.font = f; mc.letterSpacing = '0px'; var m = mc.measureText('Hg'), a = m.fontBoundingBoxAscent, d = m.fontBoundingBoxDescent; return top + (lh - a - d) / 2 + a; }
  function ccDados(W) {
    var p = plano(), l = (S.cc.local || '').trim(), aba = ccNome().toUpperCase(), af = 14;
    while (af > 11 && CP + 4 + mw('500 ' + af + 'px Inter', af * .01, aba) > W - 44 - 24) af -= .5;
    var meta = []; if (l) meta.push({ i: 'local', t: l }); meta.push({ i: 'data', t: ccData() });
    function mww(f) { var w = 0; meta.forEach(function (m, i) { w += 20 + mw('500 ' + f + 'px Inter', 0, m.t) + (i ? 16 + mw('500 ' + f + 'px Inter', 0, '·') : 0); }); return w; }
    var mf = 16; while (mf > 11 && mww(mf) > W - 2 * CP) mf -= .5;
    var nomes = p.linhas.map(function (x) { return curto(x.c); }), cs = '';
    if (S.cc.cortes !== false && nomes.length) for (var k = nomes.length; k >= 1; k--) { cs = nomes.slice(0, k).join(' · ') + (k < nomes.length ? ' +' + (nomes.length - k) : ''); if (k === 1 || mw('400 14px Inter', 0, cs) <= W - 2 * CP) break; }
    var cf = 14; while (cs && cf > 11 && mw('400 ' + cf + 'px Inter', 0, cs) > W - 2 * CP) cf -= .5;
    return { aba: aba, af: af, big: ccHoras() + 'h de brasa', meta: meta, mf: mf, cs: cs, cf: cf };
  }
  function ccLay(H, D, bottom) { var ch = TAB + 12 + 44 + 8 + 20 + (D.cs ? 24 : 0) + 16 + LH, t = H - bottom - ch; return { top: t, h: t + TAB + 12, m: t + TAB + 64, c: t + TAB + 88, s: t + TAB + (D.cs ? 128 : 104), end: t + ch }; }
  function ccPath(x, W, top, bot, aw, round) {
    x.beginPath(); x.moveTo(0, top + 16); x.arcTo(0, top, 16, top, 16); x.lineTo(aw, top); x.bezierCurveTo(aw + 20, top, aw + 24, top + TAB, aw + 44, top + TAB); x.lineTo(W - 16, top + TAB); x.arcTo(W, top + TAB, W, top + TAB + 16, 16);
    if (round) { x.lineTo(W, bot - 16); x.arcTo(W, bot, W - 16, bot, 16); x.lineTo(16, bot); x.arcTo(0, bot, 0, bot - 16, 16); } else { x.lineTo(W, bot); x.lineTo(0, bot); }
    x.closePath();
  }
  function ccDraw(c, k, bottom, mode, R) {
    var W = c.width / k, H = c.height / k, D = ccDados(W), L, foto = R.foto;
    if (mode === 'folha') { var L0 = ccLay(0, D, 0); c.height = Math.round((L0.end - L0.top + 22) * k); H = c.height / k; L = ccLay(H, D, 22); } else L = ccLay(H, D, bottom);
    var x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.setTransform(k, 0, 0, k, 0, 0);
    function cover(z) { var s = Math.max(W / foto.naturalWidth, H / foto.naturalHeight) * z, iw = foto.naturalWidth * s, ih = foto.naturalHeight * s; x.drawImage(foto, (W - iw) / 2, (H - ih) / 2, iw, ih); }
    if (mode !== 'folha' && foto) cover(1);
    var aw = CP + 4 + mw('500 ' + D.af + 'px Inter', D.af * .01, D.aba), bot = mode === 'folha' ? H : H + 1;
    x.save(); ccPath(x, W, L.top, bot, aw, mode === 'folha'); x.clip();
    if (mode !== 'folha' && foto) { x.filter = 'blur(' + (20 * k) + 'px) saturate(1.2)'; cover(1.08); x.filter = 'none'; }
    x.fillStyle = VIDRO; x.fillRect(0, 0, W, H); x.restore();
    x.fillStyle = '#fff'; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    x.font = '500 ' + D.af + 'px Inter'; x.letterSpacing = (D.af * .01) + 'px'; x.fillText(D.aba, CP, bl(L.top + 2, 32, '500 ' + D.af + 'px Inter'));
    x.font = '600 40px Inter'; x.letterSpacing = '-1px'; x.fillText(D.big, CP, bl(L.h, 44, '600 40px Inter')); x.letterSpacing = '0px';
    var cx = CP, mf = '500 ' + D.mf + 'px Inter'; x.font = mf;
    D.meta.forEach(function (m, i) { if (i) { cx += 8; x.fillText('·', cx, bl(L.m, 20, mf)); cx += x.measureText('·').width + 8; } if (R[m.i]) x.drawImage(R[m.i], cx, L.m + 2, 16, 16); cx += 20; x.fillText(m.t, cx, bl(L.m, 20, mf)); cx += x.measureText(m.t).width; });
    if (D.cs) { x.fillStyle = 'rgba(255,255,255,.7)'; x.font = '400 ' + D.cf + 'px Inter'; x.fillText(D.cs, CP, bl(L.c, 20, '400 ' + D.cf + 'px Inter')); x.fillStyle = '#fff'; }
    if (R.logo) x.drawImage(R.logo, CP, L.s, LW, LH);
  }
  function ccFotoSrc() {
    var l = window.Memorias ? Memorias.list() : [], cena = 'assets/cenas/web/' + (tem('cenas', 'cena-fatiando') ? 'cena-fatiando' : 'cena-grelha-cheia') + '-1200.webp';
    return (l.length ? Memorias.foto(l[0].id) : Promise.resolve(null)).then(function (u) { return u || cena; }, function () { return cena; });
  }
  function ccRecursos() {
    return Promise.all([ccFotoSrc().then(function (u) { ccFoto = u; return ccImg(u); }), ccImg('assets/brand/logo-branco.svg'), ccImg('assets/brand/local.svg'), ccImg('assets/brand/data.svg'),
      document.fonts ? Promise.all([document.fonts.load('500 14px Inter'), document.fonts.load('600 40px Inter'), document.fonts.load('400 14px Inter')]).catch(function () {}) : 0])
      .then(function (r) { return { foto: r[0], logo: r[1], local: r[2], data: r[3] }; });
  }
  /* cartão vivo na tela (DOM), com a folha recortada no mesmo desenho do PNG */
  function ccVivo() {
    var box = $('#cc'); if (!box) return;
    var W = box.clientWidth, H = box.clientHeight, D = ccDados(W), L = ccLay(H, D, 80), aw = CP + 4 + mw('500 ' + D.af + 'px Inter', D.af * .01, D.aba), f = $('.fl', box), hh = H - L.top;
    $('#cab').textContent = D.aba; $('#cab').parentNode.style.fontSize = D.af + 'px'; $('#ch').textContent = D.big;
    var cm = $('#cm'); cm.style.fontSize = D.mf + 'px';
    cm.innerHTML = D.meta.map(function (m, i) { return (i ? '<i>·</i>' : '') + '<img src="assets/brand/' + m.i + '.svg" alt="" width="16" height="16">' + esc(m.t); }).join('');
    $('#cc2').textContent = D.cs; $('#cc2').style.fontSize = D.cf + 'px'; $('#cc2').hidden = !D.cs;
    f.style.top = L.top + 'px';
    f.style.clipPath = "path('M0 16 A16 16 0 0 1 16 0 L" + aw + ' 0 C' + (aw + 20) + ' 0 ' + (aw + 24) + ' ' + TAB + ' ' + (aw + 44) + ' ' + TAB + ' L' + (W - 16) + ' ' + TAB + ' A16 16 0 0 1 ' + W + ' ' + (TAB + 16) + ' L' + W + ' ' + (hh + 2) + ' L0 ' + (hh + 2) + " Z')";
  }
  function ccMontar() {
    var box = $('#cc'); if (!box) return;
    ccRecursos().then(function () { var im = $('#ccimg'); if (im && ccFoto) im.src = ccFoto; ccVivo(); var f = $('.fl', box); if (f && !RM.matches) { f.classList.remove('abre'); void f.offsetWidth; f.classList.add('abre'); } });
  }
  function ccExportar(kind) {
    ccRecursos().then(function (R) {
      var c = document.createElement('canvas'), n = 'churrasquin-' + { s: 'stories', q: 'quadrado', f: 'folha' }[kind] + '.png';
      if (kind === 's') { c.width = 1080; c.height = 1920; ccDraw(c, 1080 / 320, 80, 's', R); }
      else if (kind === 'q') { c.width = 1080; c.height = 1080; ccDraw(c, 2.7, 22, 'q', R); }
      else { c.width = 1080; c.height = 10; ccDraw(c, 1080 / 320, 0, 'folha', R); }
      c.toBlob(function (b) {
        if (!b) return;
        var file = window.File ? new File([b], n, { type: 'image/png' }) : null;
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: ccNome() }).catch(function () {}); return; }
        var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = n; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
        toast('Imagem salva: ' + n);
      }, 'image/png');
    });
  }
  function vFim() {
    var p = plano();
    var cc = '<div class="cc" id="cc"><img id="ccimg" src="assets/cenas/web/cena-fatiando-800.webp" alt="Foto do churrasco"><div class="fl"><div class="cc-aba"><span><b id="cab"></b></span>' + ABA_SVG + '</div><div class="cc-corpo"><div class="k-h seq" id="ch"></div><div class="k-m seq" id="cm"></div><div class="k-c seq" id="cc2"></div><div class="k-s seq"><img src="assets/brand/logo-branco.svg" alt="churrasquin" width="110" height="20"></div></div></div></div>';
    var form = '<div class="cc-form">' +
      '<label class="lbl" for="ccn">Nome do churrasco</label><input class="campo" id="ccn" maxlength="34" autocomplete="off" value="' + esc(ccNome()) + '">' +
      '<label class="lbl" for="ccl">Local</label><input class="campo" id="ccl" maxlength="28" autocomplete="off" placeholder="Bairro · cidade" value="' + esc(S.cc.local || '') + '">' +
      (p.linhas.length ? '<label class="cc-tg"><span>Mostrar os cortes</span><input type="checkbox" id="ccc"' + (S.cc.cortes !== false ? ' checked' : '') + '></label>' : '') +
      '<label class="btn full cc-foto">' + ico('camera') + 'Trocar foto<input type="file" accept="image/*" id="ccf" class="vh"></label>' +
      '<p class="kick">A foto vira lembrança e fica só neste aparelho.</p>' +
      '<div class="cc-acts"><button type="button" class="btn pri" data-cc="s">Stories</button><button type="button" class="btn" data-cc="q">Quadrado</button><button type="button" class="btn" data-cc="f">Só a folha</button></div></div>';
    return capaTopo('brasa', 'Fim de brasa', '<a class="ib back" href="#/brasa" aria-label="Voltar para Na brasa">' + ico('back') + '</a>') +
      folha('Na brasa', 'Bora guardar esse dia', ccHoras() + 'h de brasa · ' + ccData(), '<div class="cc-box">' + cc + form + '</div>');
  }
  document.addEventListener('input', function (e) {
    var t = e.target; if (t.id !== 'ccn' && t.id !== 'ccl') return;
    S.cc[t.id === 'ccn' ? 'nome' : 'local'] = t.value; save(); ccVivo();
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.id === 'ccc') { S.cc.cortes = t.checked; save(); ccVivo(); }
    else if (t.id === 'ccf' && t.files && t.files[0] && window.Memorias) {
      Memorias.add({ nota: ccNome() }, t.files[0]).then(function (res) { toast(res.fotoOk ? 'Foto guardada nas lembranças.' : 'Sem espaço para a foto.'); ccMontar(); });
    }
  });
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-cc]'); if (b) ccExportar(b.dataset.cc); });
  window.addEventListener('resize', function () { if (route()[0] === 'fim') ccVivo(); });
  var bFil = null; /* filtro da faixa: null = todos; tocar seleciona, tocar de novo limpa */
  var RC = 2 * Math.PI * 34;
  /* anel: nunca menos de 4% visível enquanto há tempo (o relógio diz o tempo real) */
  function ringOff(r, tot) { var q = Math.max(0, r) / tot; return (RC * (q > 0 ? Math.min(q, .96) : 0)).toFixed(1); }
  function chCard(l, tm, e, hid) {
    var r = rest(tm), done = r <= 0, cru = e === 'cru' && !tm.run;
    var vira = !done && tm.run && r <= tm.tot / 2 && r > tm.tot / 2 - 45;
    var fe = fotoEst(l.k, l.id, e), o = fe.o;
    var av = '<span class="bav' + (fe.asd ? ' assada' : '') + '"><svg viewBox="0 0 72 72" aria-hidden="true"><circle class="bg" cx="36" cy="36" r="34"/>' +
      (cru ? '' : '<circle class="fg" data-ring="' + l.id + '" cx="36" cy="36" r="34" stroke-dasharray="' + RC.toFixed(1) + '" stroke-dashoffset="' + ringOff(r, tm.tot) + '"/>') + '</svg>' +
      ph({ src: o.src, ws: o.ws, alt: o.nome + ' — ' + EST[e].toLowerCase(), nome: o.nome }, 400, false, '56px') + '</span>';
    var meta = esc(l.info || '') + (cru ? (l.info ? ' · ' : '') + '~' + l.min + ' min' : '');
    var top = '<div class="bc-top">' + av + '<div class="bc-id"><span class="bchip">' + EST[e] + '</span><b class="bc-nm">' + esc(l.nome) + '</b><span class="bc-meta num">' + meta + '</span></div></div>';
    var acts = done
      ? '<div class="bc-acts">' + (tm.tir ? '' : '<button type="button" class="pr" data-ttir="' + l.id + '">Tirei</button>') + '<button type="button" data-tadd="' + l.id + '" aria-label="Mais 1 minuto em ' + esc(l.nome) + '">+1 min</button><button type="button" class="ic" data-treset="' + l.id + '" aria-label="Desfazer: zerar ' + esc(l.nome) + '">' + ico('reset') + '</button></div>'
      : cru
      ? '<div class="bc-acts"><button type="button" class="pr" data-tgo="' + l.id + '">' + ico('play') + 'Começar</button></div>'
      : '<div class="bc-acts"><button type="button" class="pr" data-tgo="' + l.id + '">' + (tm.run ? ico('pause') + 'Pausar' : ico('play') + (done ? 'De novo' : 'Seguir')) + '</button><button type="button" data-tadd="' + l.id + '" aria-label="Mais 1 minuto em ' + esc(l.nome) + '">+1 min</button><button type="button" class="ic" data-treset="' + l.id + '" aria-label="Zerar ' + esc(l.nome) + '">' + ico('reset') + '</button></div>';
    var body = done ? '<p class="bc-done" data-hint="' + l.id + '"><b>' + (tm.tir ? 'Tirado' : 'Pronto') + '</b> · ' + (tm.tir ? 'descansando 5 min' : 'tirar e descansar 5 min') + '</p>' : cru ? (l.dica ? '<p class="bc-hint">' + esc(l.dica) + '</p>' : '') :
      '<span class="bc-clock num" data-clock="' + l.id + '" role="timer" aria-live="off">' + fmt(r) + '</span><p class="bc-hint' + (done || vira ? ' go' : '') + '" data-hint="' + l.id + '">' + (done ? 'Tirar e descansar 5 min' : vira ? 'Virar agora' : esc(l.dica || '')) + '</p>';
    return '<section class="bc bc-' + e + (done ? ' bc-fim' : '') + '" id="ch-' + l.id + '" aria-label="Timer ' + esc(l.nome) + '"' + (hid ? ' hidden' : '') + '>' + top + body + acts + '</section>';
  }
  var lastSt = {};
  function tick() {
    var need = false;
    Object.keys(S.timers).forEach(function (id) {
      var tm = S.timers[id], r = rest(tm), e = estado(id);
      if (lastSt[id] && lastSt[id] !== e) { need = true; if (e === 'pronto') { var nm = (byId[id] || aById[id] || {}).nome; toast(nm + ': pronto, tirar do fogo.'); try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (x) {} } }
      lastSt[id] = e;
      if (tm.run && r <= 0) { tm.run = false; tm.left = 0; save(); }
      var ck = $('[data-clock="' + id + '"]'); if (ck) ck.textContent = fmt(r);
      var rg = $('[data-ring="' + id + '"]'); if (rg) rg.setAttribute('stroke-dashoffset', ringOff(r, tm.tot));
      if (tm.run) { var h = $('[data-hint="' + id + '"]'); if (h && r <= tm.tot / 2 && r > tm.tot / 2 - 45 && h.textContent !== 'Virar agora') { h.textContent = 'Virar agora'; h.classList.add('go'); } }
    });
    if (need && route()[0] === 'brasa') rerender();
    else if (route()[0] === 'brasa') { var ft = $('.folha .f-t'), tt = brasaTit(); if (ft && ft.textContent !== tt) ft.textContent = tt; }
  }
  setInterval(tick, 500);

  /* ---------- receitas ---------- */
  var RCAT = { farofa: 'Farofas', molho: 'Molhos', maionese: 'Maioneses', acompanhamento: 'Acompanhamentos', tempero: 'Temperos', bebida: 'Bebidas' };
  function vReceitas() {
    var cats = ['todas'].concat(Object.keys(RCAT)), l = R.filter(function (r) { return S.rcat === 'todas' || r.categoria === S.rcat; });
    var ck = Object.keys(RCAT);
    l = l.map(function (r, i) { return [r, i]; }).sort(function (a, b) { return (ck.indexOf(a[0].categoria) - ck.indexOf(b[0].categoria)) || (temRec(b[0]) - temRec(a[0])) || (a[1] - b[1]); }).map(function (x) { return x[0]; });
    return capaTopo('receitas', 'Receitas') + folha('Receitas', 'O que vai junto da carne', R.length + ' receitas · ' + R.filter(function (r) { return r.brasa.length; }).length + ' usam a brasa', '<div class="chips" role="group" aria-label="Categoria">' + cats.map(function (c) { return '<button type="button" class="chip" data-rc="' + c + '" aria-pressed="' + (S.rcat === c) + '">' + (c === 'todas' ? 'Todas' : RCAT[c]) + '</button>'; }).join('') + '</div>' +
      '<div class="rlist">' + l.map(function (r) { return '<a class="rcard" href="#/receita/' + r.id + '">' + rThumb(r) + '<div><span class="code">' + (RCAT[r.categoria] || r.categoria) + ' · ' + r.tempo + ' min' + (S.recs[r.id] ? ' · no plano' : '') + '</span><h3>' + esc(r.nome) + '</h3><p>' + esc(r.resumo) + '</p>' + (r.brasa.length ? '<p style="margin-top:var(--space-1)"><span class="tagb">' + ico('fire') + 'na brasa: ' + (r.brasa.length > 2 ? r.brasa.length + ' itens' : r.brasa.map(function (i) { return esc(curto(aById[i]).toLowerCase()); }).join(', ')) + '</span></p>' : '') + '</div></a>'; }).join('') + '</div>');
  }
  function alemDoIngrediente(r, txt) {
    var t = norm(txt);
    for (var i = 0; i < r.brasa.length; i++) { var a = aById[r.brasa[i]]; if (a && a.match.some(function (m) { return t.indexOf(norm(m)) >= 0; })) return a; }
    return null;
  }
  function vReceita(id) {
    var r = rById[id]; if (!r) return vReceitas();
    var por = Math.max(1, Math.round(plano().por)), f = por / r.rende;
    var rf = temRec(r) ? [[phRec(r), 'Prato pronto'], [foto('receitas', (r.foto || '') + '-ingredientes', r.nome + ' — ingredientes', 'Ingredientes'), 'Ingredientes']].filter(function (x, i) { return !i || x[0].src; }) : [[phCena('cena-mesa', ''), '']];
    var car = carHTML(rf, 'Fotos da receita', 'wide', '<a class="ib back" href="#/receitas" aria-label="Voltar para receitas">' + ico('back') + '</a>');
    return car + folha(RCAT[r.categoria] || r.categoria, esc(r.nome), r.tempo + ' min · ' + (r.brasa.length ? 'usa a brasa' : 'sem brasa'), '' +
      '<p class="muted" style="margin-bottom:var(--space-3)">' + esc(r.resumo) + '</p><div class="grid2" style="margin-bottom:var(--space-3)"><div class="readout"><span class="big">' + r.tempo + '</span><small>minutos</small></div><div class="readout"><span class="big">' + por + '</span><small>porções (sua turma)</small></div></div>' +
      '<section class="panel"><h2 class="ptitle">Ingredientes<span>×' + nf(f, 1) + ' para ' + por + '</span></h2><ul class="ing">' + r.ingredientes.map(function (x) {
        var a = alemDoIngrediente(r, x.item), q = '<b>' + (x.q == null ? esc(x.un) : fmtQ(x.q * f, x.un)).replace('colher (sopa)', 'c. sopa').replace('colher (chá)', 'c. chá').replace('xícara', 'xíc.') + '</b>';
        if (a) return '<li>' + q + '<a class="lnk" href="#/alem/' + a.id + '">' + ph(phAlem(a)) + '<span><span class="t">' + esc(x.item) + '</span> <span class="tagb">' + ico('fire') + 'na brasa</span></span></a></li>';
        return '<li>' + q + '<span>' + esc(x.item) + '</span></li>';
      }).join('') + '</ul></section>' +
      '<section class="panel"><h2 class="ptitle">Passo a passo<span>' + r.passos.length + ' passos</span></h2><ol class="passos">' + r.passos.map(function (p) { return '<li><span>' + esc(p) + '</span></li>'; }).join('') + '</ol>' + (r.dica ? '<p class="dica"><b>Dica:</b> ' + esc(r.dica) + '</p>' : '') + '</section>' +
      (r.brasa.length ? '<p class="kick" style="margin:var(--space-1) 0 0">Ao incluir, ' + r.brasa.map(function (i) { return esc(aById[i].nome.toLowerCase()); }).join(', ') + ' entra' + (r.brasa.length > 1 ? 'm' : '') + ' na linha do tempo da brasa.</p>' : '') +
      (r.combinaCom && r.combinaCom.length ? '<p class="kick" style="margin:var(--space-4) 0 var(--space-2)">Combina com</p><div class="chips">' + r.combinaCom.filter(function (i) { return byId[i]; }).map(function (i) { return '<a class="chip" href="#/corte/' + i + '">' + esc(byId[i].nome) + '</a>'; }).join('') + '</div>' : '') +
      '<div class="foot"><button type="button" class="btn ' + (S.recs[id] ? '' : 'pri ') + 'full" data-rec="' + id + '" aria-pressed="' + !!S.recs[id] + '">' + (S.recs[id] ? ico('check') + 'No plano · tirar' : ico('plus') + 'Incluir no churrasco') + '</button></div>');
  }

  /* ---------- capa: mídia do topo + folha com aba ----------
   * Toda tela principal e as fichas abrem com uma mídia de ponta a ponta e a folha de conteúdo
   * subindo por cima (folha): aba justa ao rótulo da seção, curva de 44×34 e título que não repete a aba.
   * A mídia passa sozinha (4,5 s, deslizando), sem setas nem bolinhas: swipe nativo (scroll-snap),
   * pausa ao tocar, fora da tela ou com a aba do navegador oculta; reduced-motion = primeira foto parada.
   * Vídeo por etapa: se o manifesto listar assets/video/etapas/<nome>-leve.mp4 (e .webm), ele entra no lugar das fotos
   * (nomes: planejar, acougue = Carnes, feira = Além da carne, brasa, receitas, mesa). */
  /* folha(rótulo, título, subtítulo, corpo): rótulo em texto; título, subtítulo e corpo já em HTML seguro */
  var ABA_SVG = '<svg viewBox="0 0 44 34" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 C20 0 24 34 44 34 L0 34 Z"/></svg>';
  function folha(rot, tit, sub, body) {
    return '<div class="folha" data-rot="' + esc(rot) + '"><div class="aba"><span><b>' + esc(rot) + '</b></span>' + ABA_SVG + '</div><div class="corpo"><h1 class="f-t">' + tit + '</h1>' + (sub ? '<p class="f-s">' + sub + '</p>' : '') + (body || '') + '</div></div>';
  }
  function carHTML(fotos, label, forma, extra, video) {
    var n = fotos.length, slides;
    var EV = (window.FOTOS && window.FOTOS.etapas) || [];
    if (video && !RM.matches && EV.indexOf(video + '-leve.mp4') >= 0) {
      var pst = EV.indexOf(video + '-poster-800.webp') >= 0 ? 'assets/video/etapas/web/' + video + '-poster-800.webp' : fotos[0] && fotos[0][0].src ? fotos[0][0].src + '-800.webp' : '';
      slides = '<div class="car-slide"><video muted loop autoplay playsinline preload="metadata" aria-hidden="true"' + (pst ? ' poster="' + pst + '"' : '') + '>' + (EV.indexOf(video + '-leve.webm') >= 0 ? '<source src="assets/video/etapas/' + video + '-leve.webm" type="video/webm">' : '') + '<source src="assets/video/etapas/' + video + '-leve.mp4" type="video/mp4"></video></div>';
      n = 1;
    } else slides = fotos.map(function (x, i) {
      return '<div class="car-slide" role="group" aria-roledescription="slide" aria-label="' + (i + 1) + ' de ' + n + (x[1] ? ': ' + x[1] : '') + '">' + ph(x[0], 800, i === 0, '(min-width:1000px) 420px, 100vw') + (n > 1 && x[1] ? '<span class="car-tag">' + esc(x[1]) + '</span>' : '') + '</div>';
    }).join('');
    return '<section class="car ' + forma + '" aria-roledescription="carrossel" aria-label="' + esc(label) + '"><div class="car-track"' + (n > 1 ? ' data-auto tabindex="0"' : '') + '>' + slides + '</div>' + (extra || '') + '</section>';
  }
  /* fotos de reserva de cada etapa enquanto o vídeo não existe */
  function capaTopo(etapa, aba, extra) {
    var L = {
      planejar: [['cenas', 'cena-turma'], ['cenas', 'cena-acendendo'], ['cenas', 'cena-mesa']],
      acougue: [['cortes', 'picanha'], ['cortes', 'fraldinha'], ['cortes', 'ancho'], ['cortes', 'costela']],
      feira: [['acompanhamentos', 'abacaxi-brasa'], ['temperos', 'chimichurri'], ['acompanhamentos', 'queijo-coalho-brasa'], ['mesa', 'farofa'], ['acompanhamentos', 'milho-brasa']],
      brasa: [['cenas', 'cena-grelha-cheia'], ['cenas', 'cena-virando'], ['cenas', 'cena-brasa-detalhe']],
      receitas: [['receitas', 'farofa-bacon'], ['receitas', 'chimichurri'], ['receitas', 'vinagrete-brasa'], ['receitas', 'provoleta']]
    }[etapa];
    var f = L.map(function (x) { return [foto(x[0], x[1], '', '', x[0] === 'cenas' ? [400, 800, 1200] : null), '']; }).filter(function (x) { return x[0].src; });
    if (!f.length) f = [[{ nome: aba }, '']];
    return carHTML(f, aba, 'topo', extra, etapa);
  }
  var capaStop = [];
  function setupCapa() {
    capaStop.forEach(function (f) { f(); }); capaStop = [];
    $$('.car').forEach(function (box) {
      var t = $('.car-track', box), vid = $('video', box), n = t ? t.children.length : 0, vis = true, hold = false, t0 = Date.now();
      var io = new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vid) { if (vis && !RM.matches) { var pr = vid.play(); if (pr && pr.catch) pr.catch(function () {}); } else vid.pause(); } }, { threshold: 0.2 });
      io.observe(box); capaStop.push(function () { io.disconnect(); });
      if (n < 2) return;
      function idx() { return Math.round(t.scrollLeft / Math.max(1, t.clientWidth)); }
      function goTo(k) { t.scrollTo({ left: k * t.clientWidth, behavior: RM.matches ? 'auto' : 'smooth' }); t0 = Date.now(); }
      function on() { hold = true; } function off() { hold = false; t0 = Date.now(); }
      t.addEventListener('pointerdown', on); t.addEventListener('pointerup', off); t.addEventListener('pointercancel', off);
      t.addEventListener('touchstart', on, { passive: true }); t.addEventListener('touchend', off, { passive: true });
      t.addEventListener('focusin', on); t.addEventListener('focusout', off);
      t.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); goTo(Math.max(0, Math.min(n - 1, idx() + (e.key === 'ArrowRight' ? 1 : -1)))); } });
      t.addEventListener('click', function () { goTo((idx() + 1) % n); });
      if (RM.matches) return;
      var iv = setInterval(function () { if (hold || !vis || document.hidden || Date.now() - t0 < 4400) return; goTo((idx() + 1) % n); }, 250);
      capaStop.push(function () { clearInterval(iv); });
    });
  }

  /* ---------- lista ---------- */
  function vLista() {
    var p = plano(), vazio = !p.linhas.length && !p.alem.length;
    var vazioHTML = vazio ? vazioCena('Lista vazia. <a href="#/planejar/1">Planeje o churrasco</a> e ela se monta sozinha.') : '';
    var it = vazio ? [] : lista(), g = {}, ok = it.filter(function (x) { return S.check[x.k]; }).length;
    it.forEach(function (x) { (g[x.g] = g[x.g] || []).push(x); });
    return '<div class="bar"><a class="ib" href="javascript:history.back()" aria-label="Voltar">' + ico('back') + '</a><h1>Lista de compras</h1></div>' +
      (vazio ? vazioHTML :
      '<div style="margin-bottom:var(--space-4)"><div class="lhead"><span class="kick num">gerada do plano · ' + S.adultos + '+' + S.criancas + ' · ' + S.dur + ' h</span><span class="num">' + ok + '<span style="font-size:20px;color:var(--tinta2)">/' + it.length + '</span></span></div><div class="meter"><i style="transform:scaleX(' + (ok / Math.max(1, it.length)) + ')"></i></div></div>' +
      '<form id="addf" class="search" autocomplete="off"><label class="vh" for="addi">Adicionar item</label><input id="addi" name="item" placeholder="Adicionar: cerveja, guardanapo…" autocomplete="off"><button type="submit" class="ib" aria-label="Adicionar item">' + ico('plus') + '</button></form>' +
      Object.keys(g).map(function (k) {
        return '<h2 class="glabel">' + esc(k) + '</h2>' + g[k].map(function (x) {
          var on = !!S.check[x.k];
          return '<div class="row" style="gap:0"><label class="chk' + (on ? ' ok' : '') + '" style="flex:1"><input type="checkbox" data-chk="' + esc(x.k) + '"' + (on ? ' checked' : '') + '><span class="lf">' + (x.ph ? ph(x.ph) : '') + '<span>' + esc(x.n) + '</span></span><b>' + esc(x.q) + '</b></label>' + (x.x ? '<button type="button" class="xrm" data-rmx="' + esc(x.n) + '" aria-label="Remover ' + esc(x.n) + '">' + ico('x') + '</button>' : '') + '</div>';
        }).join('');
      }).join('') +
      '<div class="foot"><a class="btn ' + (ok === it.length ? 'amb' : '') + ' full" href="#/brasa">' + ico('fire') + 'Tudo comprado? Ir pra brasa</a></div>');
  }

  /* ---------- toast ---------- */
  var tmo;
  function toast(msg, undo) {
    toastEl.innerHTML = '<span>' + esc(msg) + '</span>' + (undo ? '<button type="button" id="undo">Desfazer</button>' : '');
    toastEl.classList.add('on'); clearTimeout(tmo); tmo = setTimeout(function () { toastEl.classList.remove('on'); }, 4000);
    if (undo) $('#undo').onclick = function () { undo(); toastEl.classList.remove('on'); };
  }

  /* ---------- ficha rápida do corte (bottom sheet; fora de #app, não re-renderiza a grade) ---------- */
  var fq = null, fqVolta = null;
  function fichaRapida(id, volta) {
    var c = byId[id]; if (!c) return;
    if (!fq) { fq = document.createElement('div'); fq.className = 'fq-ov'; fq.hidden = true; document.body.appendChild(fq);
      fq.addEventListener('click', function (e) { if (e.target === fq || e.target.closest('[data-fqx]')) fecharFicha(); else if (e.target.closest('a')) fecharFicha(true); });
      fq.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { e.preventDefault(); fecharFicha(); }
        else if (e.key === 'Tab') { var f = fq.querySelectorAll('button,a[href]'), a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
      }); }
    fqVolta = volta || null;
    var on = !!S.sel[id], reg = MAPA.REG[c.regiao] || c.nome, txt = c.porque || c.preparo || '';
    fq.innerHTML = '<div class="fq" role="dialog" aria-modal="true" aria-labelledby="fqt"><div class="fq-grab" aria-hidden="true"></div><button type="button" class="fq-x" data-fqx aria-label="Fechar">' + ico('x') + '</button>' +
      '<p class="fq-eb">' + esc(reg) + ' · ' + ANIMAL[c.animal] + '</p><h2 id="fqt">' + esc(c.nome) + '</h2>' + mapa(c, true) +
      '<div class="fq-notas">' + [['Maciez', c.maciez], ['Gordura', c.gordura], ['Sabor', c.sabor]].map(function (x) { return '<div><span>' + x[0] + '</span><span class="fq-bar" role="img" aria-label="' + x[0] + ' ' + x[1] + ' de 5"><i style="width:' + x[1] * 20 + '%"></i></span><b class="num">' + x[1] + '</b></div>'; }).join('') + '</div>' +
      (txt ? '<p class="fq-txt">' + esc(txt) + '</p>' : '') +
      '<button type="button" class="btn ' + (on ? '' : 'pri ') + 'full" data-fqsel="' + id + '">' + (on ? 'Tirar da lista' : 'Levar pro churrasco') + '</button>' +
      '<a class="link fq-lk" href="#/cortes/' + id + '">Ver ficha completa</a></div>';
    fq.hidden = false; void fq.offsetWidth; fq.classList.add('on');
    document.documentElement.classList.add('fq-lock');
    fq.querySelector('[data-fqx]').focus({ preventScroll: true });
  }
  function fecharFicha(nav) {
    if (!fq || fq.hidden) return; var o = fq;
    o.classList.remove('on'); document.documentElement.classList.remove('fq-lock');
    var rm = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 300;
    setTimeout(function () { if (!o.classList.contains('on')) { o.hidden = true; o.innerHTML = ''; } }, rm);
    if (!nav && fqVolta && document.contains(fqVolta)) fqVolta.focus({ preventScroll: true });
  }
  window.addEventListener('hashchange', function () { if (fq && !fq.hidden) fecharFicha(true); });
  document.addEventListener('click', function (e) {
    var i = e.target.closest('[data-info]'); if (i) { e.stopPropagation(); fichaRapida(i.dataset.info, i); return; }
    var b = e.target.closest('[data-fqsel]'); if (b) { e.stopPropagation(); var id = b.dataset.fqsel; fecharFicha(true); S.last = id; if (S.sel[id]) delete S.sel[id]; else S.sel[id] = 1; upd(); var v = document.querySelector('[data-info="' + id + '"]'); if (v) v.focus({ preventScroll: true }); }
  }, true);

  /* ---------- eventos ---------- */
  function upd() { save(); rerender(); }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var d = b.dataset;
    if (d.dial) {
      var k = d.dial, dd = +d.d; lastDir[k] = dd > 0 ? '8px' : '-8px';
      if (k === 'h') S.hora = (S.hora + dd * 60 + 1440) % 1440;
      else if (k === 'm') S.hora = (S.hora - S.hora % 15 + dd * 15 + 1440) % 1440;
      else S[k] = Math.max(LIM[k][0], Math.min(LIM[k][1], S[k] + dd));
      upd(); var nb = $('[data-dial="' + k + '"][data-d="' + d.d + '"]'); if (nb && !nb.disabled) nb.focus({ preventScroll: true });
    }
    else if (d.incl) { S.incluir = d.incl === '1'; upd(); }
    else if (d.dur) { S.dur = +d.dur; upd(); }
    else if (d.ap) { S.ap = d.ap; upd(); }
    else if (d.sel) { S.last = d.sel; if (S.sel[d.sel]) delete S.sel[d.sel]; else S.sel[d.sel] = 1; upd(); }
    else if (d.add) { var id = d.add, w = S.sel[id]; if (w) { delete S.sel[id]; upd(); toast(byId[id].nome + ' saiu do churrasco.', function () { S.sel[id] = w; upd(); }); } else { S.sel[id] = 1; upd(); toast(byId[id].nome + ' entrou no churrasco.'); } }
    else if (d.alem) { if (S.alem[d.alem]) delete S.alem[d.alem]; else S.alem[d.alem] = 1; upd(); }
    else if (d.alemf) { var ai = d.alemf; if (brasaAlemIds()[ai]) { delete S.alem[ai]; Object.keys(S.recs).forEach(function (rid) { if (rById[rid].brasa.indexOf(ai) >= 0) delete S.recs[rid]; }); upd(); toast(aById[ai].nome + ' saiu do churrasco.'); } else { S.incluir = true; S.alem[ai] = 1; upd(); toast(aById[ai].nome + ' entrou no churrasco.'); } }
    else if (d.aba) { go(d.aba === 'alem' ? 'cortes/alem' : 'cortes'); }
    else if (d.f) { S.filtro = d.f; save(); $$('[data-f]').forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.f === d.f)); }); $('#flist').innerHTML = rowsCortes(); }
    else if (d.selo != null) { S.selo = +d.selo; save(); $$('[data-selo]').forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.selo === d.selo)); }); $('#flist').innerHTML = rowsCortes(); }
    else if (d.rc) { S.rcat = d.rc; upd(); }
    else if (d.rec) { var rr = rById[d.rec]; if (S.recs[d.rec]) { delete S.recs[d.rec]; upd(); toast(rr.nome + ' saiu do plano.'); } else { S.recs[d.rec] = 1; upd(); toast(rr.nome + ' no plano' + (rr.brasa.length ? ', com ' + rr.brasa.map(function (i) { return aById[i].nome.toLowerCase(); }).join(', ') + ' na brasa.' : '.')); } }
    else if (d.bf) { bFil = bFil === d.bf ? null : d.bf; rerender(); var fb = $('[data-bf="' + d.bf + '"]'); if (fb) fb.focus({ preventScroll: true }); }
    else if (b.hasAttribute('data-bsol')) { S.sol = S.sol === false; upd(); var sb = $('[data-bsol]'); if (sb) sb.focus({ preventScroll: true }); }
    else if (d.tgo) { var tm = S.timers[d.tgo], r = rest(tm); if (!S.brasa0 || Date.now() - S.brasa0 > 864e5) S.brasa0 = Date.now(); if (r <= 0) { tm.left = tm.tot; tm.run = true; tm.t0 = Date.now(); tm.tir = false; } else if (tm.run) { tm.left = r; tm.run = false; } else { tm.run = true; tm.t0 = Date.now(); } lastSt[d.tgo] = estado(d.tgo); upd(); }
    else if (d.ttir) { var t4 = S.timers[d.ttir]; t4.tir = true; upd(); toast('Tirado do fogo.', function () { t4.tir = false; upd(); }); }
    else if (d.tadd) { if (S.timers[d.tadd]) S.timers[d.tadd].tir = false; var t2 = S.timers[d.tadd], r2 = rest(t2) + 60; if (t2.run) { t2.left = r2; t2.t0 = Date.now(); } else t2.left = r2; t2.tot = Math.max(t2.tot, r2); if (r2 > 0 && !t2.run && t2.left === 60) { t2.run = false; } lastSt[d.tadd] = estado(d.tadd); upd(); }
    else if (d.treset) { var t3 = S.timers[d.treset], prev = { left: rest(t3), run: t3.run, t0: Date.now() }; t3.left = t3.tot; t3.run = false; t3.tir = false; lastSt[d.treset] = 'cru'; upd(); toast('Timer zerado.', function () { t3.left = prev.left; t3.run = prev.run; t3.t0 = Date.now(); lastSt[d.treset] = estado(d.treset); upd(); }); }
    else if (d.rmx) { var n = d.rmx, ix = S.extra.indexOf(n); S.extra.splice(ix, 1); upd(); toast('“' + n + '” removido.', function () { S.extra.splice(ix, 0, n); upd(); }); }
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.dataset.chk) { S.check[t.dataset.chk] = t.checked; upd(); }
    else if (t.id === 'memf' && t.files && t.files[0]) {
      var p = plano(), nota = p.linhas.length ? p.linhas.slice(0, 2).map(function (l) { return l.c.nome; }).join(' e ') : 'Churrasco';
      Memorias.add({ nota: nota, pessoas: S.adultos + S.criancas, kg: p.tg / 1000 }, t.files[0]).then(function (res) { toast(res.fotoOk ? 'Lembrança guardada.' : 'Guardada sem foto (sem espaço).'); fillMem(); });
    }
  });
  document.addEventListener('input', function (e) { if (e.target.id === 'q') { S.q = e.target.value; $('#flist').innerHTML = rowsCortes(); } });
  document.addEventListener('submit', function (e) { if (e.target.id === 'addf') { e.preventDefault(); var v = $('#addi').value.trim(); if (v && S.extra.indexOf(v) < 0) { S.extra.push(v); upd(); toast('“' + v + '” na lista.'); var i = $('#addi'); if (i) i.focus(); } } });
  document.addEventListener('click', function (e) { var a = e.target.closest('a[aria-disabled="true"]'); if (a) e.preventDefault(); }, true);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) tick(); });

  /* ---------- início ---------- */
  render(true);
  if (route()[0] !== 'abertura') abertura(false);
})();
